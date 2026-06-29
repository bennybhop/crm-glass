import { create } from 'zustand';

interface SidebarState {
  collapsed: boolean;
  width: number;
  toggle: () => void;
}

export const useSidebarStore = create<SidebarState>((set, get) => ({
  collapsed: false,
  width: 260,
  toggle: () => {
    const collapsed = !get().collapsed;
    set({ collapsed, width: collapsed ? 72 : 260 });
  },
}));
