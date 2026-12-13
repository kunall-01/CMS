import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Provider as ReduxProvider } from "react-redux";
import { Toaster } from "sonner";
import { store } from "@/app/store/root-store";
import { queryClient } from "@/config/query-client";

/** Composes every provider once. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{ className: "!rounded-lg !border-border !font-sans" }}
        />
      </QueryClientProvider>
    </ReduxProvider>
  );
}
