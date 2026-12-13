import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { authSlice } from "@/features/auth/store/auth.store";
import { teamSlice } from "@/features/teams/store/team.store";

/** Redux Toolkit store: session + small UI state. Server data is cached by TanStack Query. */
export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    teamUi: teamSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
