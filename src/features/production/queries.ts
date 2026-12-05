import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/unwrap";
import { orderKeys } from "@/features/orders/queries";

export interface ProductionPlanParams {
  from?: string;
  to?: string;
  includePending: boolean;
}

export const productionKeys = {
  all: [...orderKeys.all, "production"] as const,
  plan: (params: ProductionPlanParams) => [...productionKeys.all, params] as const,
};

export function useProductionPlan(params: ProductionPlanParams, enabled = true) {
  return useQuery({
    queryKey: productionKeys.plan(params),
    queryFn: () =>
      unwrap(
        api.GET("/api/v1/production", {
          params: {
            query: {
              from: params.from || undefined,
              to: params.to || undefined,
              includePending: params.includePending,
            },
          },
        }),
      ),
    enabled,
    placeholderData: keepPreviousData,
  });
}
