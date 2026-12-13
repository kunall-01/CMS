import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "@/data/models/auth/user.model";

type AuthState = {
  user: User | null;
  status: "loading" | "authenticated" | "anonymous";
};

const initialState: AuthState = { user: null, status: "loading" };

/** Who is signed in. Filled once at start-up from GET /api/me. */
export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    signedIn(state, action: PayloadAction<User>) {
      state.user = action.payload;
      state.status = "authenticated";
    },
    signedOut(state) {
      state.user = null;
      state.status = "anonymous";
    },
  },
});

export const { signedIn, signedOut } = authSlice.actions;
