import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { unwrap } from "@/api/unwrap";
import { orderKeys } from "@/features/orders/queries";

export interface ReportParams {
  from?: string;
  to?: string;
}

export const reportKeys = {
  all: [...orderKeys.all, "reports"] as const,
  range: (params: ReportParams) => [...reportKeys.all, params] as const,
};

export function useFinancialReport(params: ReportParams, enabled = true) {
  return useQuery({
    queryKey: reportKeys.range(params),
    queryFn: () =>
      unwrap(
        api.GET("/api/v1/reports", {
          params: {
            query: {
              from: params.from || undefined,
              to: params.to || undefined,
            },
          },
        }),
      ),
    enabled,
    placeholderData: keepPreviousData,
  });
}
