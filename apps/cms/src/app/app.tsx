import { useSessionBootstrap } from "@/features/auth/hooks/use-session";
import { AppRouter } from "./router/app-router";

export function App() {
  useSessionBootstrap();
  return <AppRouter />;
}
