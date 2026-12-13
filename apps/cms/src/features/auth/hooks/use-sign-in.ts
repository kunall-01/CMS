import { useMutation, useQuery } from "@tanstack/react-query";
import { useAppDispatch } from "@/app/store/root-store";
import { authRepository } from "@/data/repositories/auth/auth.repository";
import { inviteRepository } from "@/data/repositories/people/people.repository";
import { signedIn } from "../store/auth.store";
import type { SignInValues } from "../schemas/auth.schema";

export function useAuthConfig() {
  return useQuery({ queryKey: ["auth-config"], queryFn: authRepository.config, staleTime: Infinity });
}

export function useSignIn() {
  const dispatch = useAppDispatch();

  const withEmail = useMutation({
    mutationFn: async (values: SignInValues) => {
      await authRepository.signInWithEmail(values.email, values.password);
      return authRepository.me();
    },
    onSuccess: (user) => dispatch(signedIn(user)),
  });

  const withGoogle = useMutation({ mutationFn: () => authRepository.signInWithGoogle("/") });

  return { withEmail, withGoogle };
}

export function useInvite(token: string | null) {
  const dispatch = useAppDispatch();

  const lookup = useQuery({
    queryKey: ["invite", token],
    queryFn: () => inviteRepository.lookup(token!),
    enabled: Boolean(token),
    retry: false,
  });

  const accept = useMutation({
    mutationFn: async (v: { name: string; password: string }) => {
      await authRepository.signUpWithEmail({
        name: v.name,
        email: lookup.data!.email,
        password: v.password,
      });
      return authRepository.me();
    },
    onSuccess: (user) => dispatch(signedIn(user)),
  });

  return { lookup, accept };
}
