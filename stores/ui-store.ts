import { create } from "zustand";
import type { DisplayCurrency } from "@/lib/money";

interface UiStore {
  isSidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  displayCurrency: DisplayCurrency;
  setDisplayCurrency: (currency: DisplayCurrency) => void;
}

export const useUiStore = create<UiStore>((set) => ({
  isSidebarCollapsed: false,
  setSidebarCollapsed: (isSidebarCollapsed) => set({ isSidebarCollapsed }),
  toggleSidebar: () =>
    set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
  displayCurrency: "USD",
  setDisplayCurrency: (displayCurrency) => set({ displayCurrency }),
}));
