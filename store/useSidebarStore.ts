import { create } from 'zustand';
import { SidebarContext } from '@/types/game-data';

interface SidebarStore extends SidebarContext {
  focusVersion: number;
  openSidebar: (category: string, id: string) => void;
  closeSidebar: () => void;
}

export const useSidebarStore = create<SidebarStore>((set) => ({
  isOpen: false,
  category: null,
  id: null,
  focusVersion: 0,
  
  // 開啟側邊欄並設定要檢視的類別與 ID
  openSidebar: (category, id) => set((state) => ({ isOpen: true, category, id, focusVersion: state.focusVersion + 1 })),
  
  // 關閉側邊欄
  closeSidebar: () => set({ isOpen: false }),
}));