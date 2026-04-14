import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useThemeStore } from '@/store/themeStore';
import { useAuthStore } from '@/store/authStore';

export default function App() {
    const { initialize: initTheme } = useThemeStore();
    const { initialize: initAuth } = useAuthStore();

    useEffect(() => {
        initTheme();
        initAuth();
    }, [initTheme, initAuth]);

    return <Outlet />;
}
