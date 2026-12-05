import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import type { CreateIngredientInput, Ingredient, PriceInput, UpdateIngredientInput } from "@/api/types";
import { unwrap } from "@/api/unwrap";
import { messages } from "@/i18n/messages";
import { toast } from "@/lib/toast";

export const ingredientKeys = {
  all: ["ingredients"] as const,
  list: () => [...ingredientKeys.all, "list"] as const,
  prices: (id: string) => [...ingredientKeys.all, "prices", id] as const,
};

/** The whole catalog, archived included: search, category, sorting and pages are done in the client. */
export function useIngredients() {
  return useQuery({
    queryKey: ingredientKeys.list(),
    queryFn: () => unwrap(api.GET("/api/v1/ingredients")),
  });
}

export function useIngredientPrices(id: string | undefined) {
  return useQuery({
    queryKey: ingredientKeys.prices(id ?? ""),
    queryFn: () =>
      unwrap(api.GET("/api/v1/ingredients/{id}/prices", { params: { path: { id: id as string } } })),
    enabled: !!id,
  });
}

/** Every write refreshes the list and the price histories; the promise keeps the mutation pending until then. */
function useIngredientMutation<TVariables>(
  request: (variables: TVariables) => Promise<Ingredient>,
  successMessage: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: request,
    onSuccess: () => {
      toast.success(successMessage);
      return queryClient.invalidateQueries({ queryKey: ingredientKeys.all });
    },
  });
}

export const useCreateIngredient = () =>
  useIngredientMutation(
    (body: CreateIngredientInput) => unwrap(api.POST("/api/v1/ingredients", { body })),
    messages.toast.ingredientCreated,
  );

export const useUpdateIngredient = () =>
  useIngredientMutation(
    ({ id, ...body }: { id: string } & UpdateIngredientInput) =>
      unwrap(api.PUT("/api/v1/ingredients/{id}", { params: { path: { id } }, body })),
    messages.toast.ingredientUpdated,
  );

export const useRegisterPurchase = () =>
  useIngredientMutation(
    ({ id, ...body }: { id: string } & PriceInput) =>
      unwrap(api.POST("/api/v1/ingredients/{id}/prices", { params: { path: { id } }, body })),
    messages.toast.ingredientPriceRegistered,
  );

export const useArchiveIngredient = () =>
  useIngredientMutation(
    (id: string) => unwrap(api.POST("/api/v1/ingredients/{id}/archive", { params: { path: { id } } })),
    messages.toast.ingredientArchived,
  );

export const useRestoreIngredient = () =>
  useIngredientMutation(
    (id: string) => unwrap(api.POST("/api/v1/ingredients/{id}/restore", { params: { path: { id } } })),
    messages.toast.ingredientRestored,
  );

/** One ingredient, read from the catalog cache (there is no GET by id: the list already has everything). */
export function useIngredient(id: string | undefined) {
  return useQuery({
    queryKey: ingredientKeys.list(),
    queryFn: () => unwrap(api.GET("/api/v1/ingredients")),
    select: (all) => all.find((ingredient) => ingredient.id === id) ?? null,
  });
}