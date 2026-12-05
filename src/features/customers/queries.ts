import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/client";
import type { CreateCustomerInput, Customer, UpdateCustomerInput } from "@/api/types";
import { unwrap } from "@/api/unwrap";
import { messages } from "@/i18n/messages";
import { toast } from "@/lib/toast";

export const customerKeys = {
  all: ["customers"] as const,
  list: () => [...customerKeys.all, "list"] as const,
  detail: (id: string) => [...customerKeys.all, "detail", id] as const,
};

export function useCustomers() {
  return useQuery({
    queryKey: customerKeys.list(),
    queryFn: () => unwrap(api.GET("/api/v1/customers")),
  });
}

export function useCustomer(id: string | undefined) {
  return useQuery({
    queryKey: customerKeys.detail(id ?? ""),
    queryFn: () => unwrap(api.GET("/api/v1/customers/{id}", { params: { path: { id: id as string } } })),
    enabled: !!id,
  });
}

function useCustomerMutation<TVariables>(
  request: (variables: TVariables) => Promise<Customer>,
  successMessage: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: request,
    onSuccess: (customer) => {
      toast.success(successMessage);
      queryClient.setQueryData(customerKeys.detail(customer.id), customer);
      return queryClient.invalidateQueries({ queryKey: customerKeys.list() });
    },
  });
}

export const useCreateCustomer = () =>
  useCustomerMutation(
    (body: CreateCustomerInput) => unwrap(api.POST("/api/v1/customers", { body })),
    messages.toast.customerCreated,
  );

export const useUpdateCustomer = () =>
  useCustomerMutation(
    ({ id, ...body }: { id: string } & UpdateCustomerInput) =>
      unwrap(api.PUT("/api/v1/customers/{id}", { params: { path: { id } }, body })),
    messages.toast.customerUpdated,
  );

export const useArchiveCustomer = () =>
  useCustomerMutation(
    (id: string) => unwrap(api.POST("/api/v1/customers/{id}/archive", { params: { path: { id } } })),
    messages.toast.customerArchived,
  );

export const useRestoreCustomer = () =>
  useCustomerMutation(
    (id: string) => unwrap(api.POST("/api/v1/customers/{id}/restore", { params: { path: { id } } })),
    messages.toast.customerRestored,
  );
