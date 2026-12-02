import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info';

interface ToastState {
  id: number;
  message: string | null;
  type: ToastType;
  duration: number;
  showToast: (message: string, type?: ToastType, duration?: number) => void;
  hideToast: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  id: 0,
  message: null,
  type: 'success',
  duration: 2500,

  showToast: (message, type = 'success', duration = 2500) =>
    set((state) => ({ id: state.id + 1, message, type, duration })),

  hideToast: () => set({ message: null }),
}));

/** Imperative helper so screens can trigger a toast without subscribing. */
export const toast = {
  success: (message: string) => useToastStore.getState().showToast(message, 'success'),
  error: (message: string) => useToastStore.getState().showToast(message, 'error'),
  info: (message: string) => useToastStore.getState().showToast(message, 'info'),
};
