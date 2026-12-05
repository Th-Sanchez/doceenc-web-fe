import { QueryClient } from "@tanstack/react-query";
import { setUnauthorizedHandler } from "@/api/client";
import { ApiError } from "@/api/problem";
import { sessionKey } from "@/auth/session";

export function createQueryClient() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: (failureCount, error) => {
          if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
          return failureCount < 1;
        },
        staleTime: 30_000,
      },
    },
  });
  // A 401 on any request means the session ended: drop the user and clear cached business data.
  setUnauthorizedHandler(() => {
    queryClient.setQueryData(sessionKey, null);
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== sessionKey[0] });
  });
  return queryClient;
}
