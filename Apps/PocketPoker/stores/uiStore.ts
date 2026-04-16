import { create } from 'zustand';

type UiState = {
  activeGameId: string | null;
  setActiveGameId: (id: string | null) => void;
  toast: { message: string; kind: 'info' | 'error' | 'success' } | null;
  showToast: (message: string, kind?: 'info' | 'error' | 'success') => void;
  dismissToast: () => void;
};

export const useUiStore = create<UiState>((set) => ({
  activeGameId: null,
  setActiveGameId: (id) => set({ activeGameId: id }),
  toast: null,
  showToast: (message, kind = 'info') => set({ toast: { message, kind } }),
  dismissToast: () => set({ toast: null }),
}));
