import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Theme = "dark" | "light";

interface AppState {
  theme: Theme;
  toggleTheme: () => void;
  // UI state
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
  reportOpen: boolean;
  setReportOpen: (open: boolean) => void;
  // Filters (used across dashboard + inventory)
  algorithmFilter: string | null;
  riskFilter: string | null;
  setAlgorithmFilter: (v: string | null) => void;
  setRiskFilter: (v: string | null) => void;
  // Demo state — was the opening scan already played?
  scanCompleted: boolean;
  setScanCompleted: (v: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: "dark",
      toggleTheme: () =>
        set((s) => {
          const next = s.theme === "dark" ? "light" : "dark";
          if (typeof document !== "undefined") {
            document.documentElement.classList.toggle("dark", next === "dark");
          }
          return { theme: next };
        }),
      chatOpen: false,
      setChatOpen: (chatOpen) => set({ chatOpen }),
      paletteOpen: false,
      setPaletteOpen: (paletteOpen) => set({ paletteOpen }),
      reportOpen: false,
      setReportOpen: (reportOpen) => set({ reportOpen }),
      algorithmFilter: null,
      riskFilter: null,
      setAlgorithmFilter: (algorithmFilter) => set({ algorithmFilter }),
      setRiskFilter: (riskFilter) => set({ riskFilter }),
      scanCompleted: false,
      setScanCompleted: (scanCompleted) => set({ scanCompleted }),
    }),
    {
      name: "cryptoatlas-app",
      partialize: (s) => ({ theme: s.theme, scanCompleted: s.scanCompleted }),
    }
  )
);
