import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/app/store/root-store";
import { queryClient } from "@/config/query-client";
import { setUnauthorizedHandler } from "@/data/services/http-client";
import { authRepository } from "@/data/repositories/auth/auth.repository";
import { signedIn, signedOut } from "../store/auth.store";

/** Run once at start-up: load the session and sign out automatically when it expires. */
export function useSessionBootstrap() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    setUnauthorizedHandler(() => {
      queryClient.clear();
      dispatch(signedOut());
    });
    authRepository
      .me()
      .then((user) => dispatch(signedIn(user)))
      .catch(() => dispatch(signedOut()));
  }, [dispatch]);
}

export function useSession() {
  const { user, status } = useAppSelector((s) => s.auth);
  return { user, status, isAdmin: user?.role === "admin" };
}

export function useSignOut() {
  const dispatch = useAppDispatch();
  return async () => {
    await authRepository.signOut().catch(() => undefined);
    queryClient.clear();
    dispatch(signedOut());
  };
}
