import { Outlet, Navigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { useAuthStore } from '@/store/authStore';
import { Toaster } from 'react-hot-toast';
import { TrialBanner } from '@/components/common';
import { useEffect } from 'react';

export function AppLayout() {
    const { isAuthenticated, user, isLoading, tenant } = useAuthStore();

    // ✅ Sync tenant ID so API interceptor can attach x-tenant-id for Super Admin requests
    useEffect(() => {
        const tenantId = tenant?._id || user?.tenantId;
        if (tenantId) {
            localStorage.setItem('bm_active_tenant_id', tenantId);
        } else {
            localStorage.removeItem('bm_active_tenant_id');
        }
    }, [tenant, user]);

    if (isLoading) {
        return (
            <div className="h-screen flex items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                    <p className="text-muted-foreground text-sm">Loading...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="flex h-screen bg-transparent relative z-0">
            <Sidebar />
            <main className="flex-1 overflow-y-auto flex flex-col">
                {/* Internal App Header */}
                <header className="h-16 border-b border-border bg-card/30 backdrop-blur-sm flex items-center justify-between px-6 shrink-0">
                    <div className="flex items-center gap-4">
                        <h2 className="text-xl font-bold font-outfit uppercase tracking-wider text-muted-foreground mr-4">Dashboard</h2>
                        {user?.superAdmin && (
                            <div className="bg-amber-500/10 text-amber-500 border border-amber-500/20 px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                                SUPER ADMIN MODE
                            </div>
                        )}
                        {!user?.superAdmin && (
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold opacity-60">PLAN:</span>
                                <span className="bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                                    {user?.plan?.name || 'Starter'}
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Placeholder for business name or other tenant info */}
                        <span className="text-sm font-medium text-muted-foreground italic">
                            Welcome, {user?.name.split(' ')[0]}
                        </span>
                    </div>
                </header>

                <TrialBanner />
                <div className="p-4 lg:p-6 max-w-7xl mx-auto w-full">
                    <Outlet />
                </div>
            </main>

            <Toaster
                position="top-right"
                toastOptions={{
                    className: 'glass-panel text-card-foreground shadow-xl rounded-xl border-border',
                    duration: 4000,
                }}
            />
        </div>
    );
}
