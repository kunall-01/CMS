import { QueryClient } from "@tanstack/react-query";
import { AppError } from "@/lib/exceptions/app-error";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      refetchOnWindowFocus: true,
      // don't retry permission / not-found errors
      retry: (count, err) =>
        !(err instanceof AppError && [400, 401, 403, 404].includes(err.status)) && count < 2,
    },
  },
});
