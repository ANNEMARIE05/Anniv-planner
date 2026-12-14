import { create } from 'zustand';

import type { IconName } from '@/components/ui/app-icon';

export type ToastTone = 'default' | 'success' | 'gold' | 'primary';

export type ToastMessage = {
  id: number;
  text: string;
  icon?: IconName;
  tone?: ToastTone;
};

type ToastState = {
  current: ToastMessage | null;
  show: (text: string, options?: { icon?: IconName; tone?: ToastTone; duration?: number }) => void;
  hide: () => void;
};

let hideTimer: ReturnType<typeof setTimeout> | null = null;

export const useToastStore = create<ToastState>((set) => ({
  current: null,
  show: (text, options) => {
    if (hideTimer) clearTimeout(hideTimer);
    const id = Date.now();
    set({
      current: {
        id,
        text,
        icon: options?.icon ?? 'check',
        tone: options?.tone ?? 'default',
      },
    });
    hideTimer = setTimeout(() => {
      set((state) => (state.current?.id === id ? { current: null } : state));
    }, options?.duration ?? 2400);
  },
  hide: () => {
    if (hideTimer) clearTimeout(hideTimer);
    set({ current: null });
  },
}));
