import { create } from 'zustand';

interface ThemeState {
    isDark: boolean;
    toggle: () => void;
    initialize: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
    isDark: false,

    initialize: () => {
        const saved = localStorage.getItem('bm_theme');
        const isDark = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
        if (isDark) {
            document.documentElement.classList.add('dark');
        }
        set({ isDark });
    },

    toggle: () => {
        const next = !get().isDark;
        if (next) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('bm_theme', next ? 'dark' : 'light');
        set({ isDark: next });
    },
}));
