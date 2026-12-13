/** The only place that touches localStorage. Never store tokens or secrets here. */
export const storage = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // storage full or blocked: ignore
    }
  },
};

export const STORAGE_KEYS = {
  selectedTeam: "standup.selectedTeam",
} as const;
