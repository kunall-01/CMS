import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { STORAGE_KEYS, storage } from "@/lib/storage/local-storage";

type TeamUiState = { selectedTeamId: string | null };

const initialState: TeamUiState = { selectedTeamId: storage.get(STORAGE_KEYS.selectedTeam) };

/** UI state only: which team the sidebar switcher points at. Team data lives in TanStack Query. */
export const teamSlice = createSlice({
  name: "teamUi",
  initialState,
  reducers: {
    teamSelected(state, action: PayloadAction<string>) {
      state.selectedTeamId = action.payload;
      storage.set(STORAGE_KEYS.selectedTeam, action.payload);
    },
  },
});

export const { teamSelected } = teamSlice.actions;
