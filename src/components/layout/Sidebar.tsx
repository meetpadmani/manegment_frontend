import { NavLink, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import {
    LayoutDashboard, Package, Users, ShoppingCart, FileText, CreditCard,
    Truck, FileSpreadsheet, Settings, UserCog, Bell,
    Receipt, RotateCcw, Wallet, Sun, Moon, LogOut, Menu, X, Building2, ShieldAlert
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const navItems = [
    { label: 'Dashboard', path: '/app', icon: LayoutDashboard, roles: ['tenant_admin', 'tenant_manager', 'tenant_staff'] },
    { label: 'Products', path: '/app/products', icon: Package, roles: ['tenant_admin', 'tenant_manager', 'tenant_staff'] },
    { label: 'Suppliers', path: '/app/suppliers', icon: Building2, roles: ['tenant_admin', 'tenant_manager'] },
    { label: 'Customers', path: '/app/customers', icon: Users, roles: ['tenant_admin', 'tenant_manager', 'tenant_staff'] },
    { label: 'Orders', path: '/app/orders', icon: ShoppingCart, roles: ['tenant_admin', 'tenant_manager', 'tenant_staff'] },
    { label: 'Invoices', path: '/app/invoices', icon: FileText, roles: ['tenant_admin', 'tenant_manager', 'tenant_staff'] },
    { label: 'Payments', path: '/app/payments', icon: CreditCard, roles: ['tenant_admin', 'tenant_manager', 'tenant_staff'] },
    { label: 'Returns', path: '/app/returns', icon: RotateCcw, roles: ['tenant_admin', 'tenant_manager'] },
    { label: 'Expenses', path: '/app/expenses', icon: Wallet, roles: ['tenant_admin', 'tenant_manager', 'tenant_staff'] },
    { label: 'Shipping', path: '/app/shipping', icon: Truck, roles: ['tenant_admin', 'tenant_manager'] },
    { label: 'Reports', path: '/app/reports', icon: FileSpreadsheet, roles: ['tenant_admin', 'tenant_manager'] },
    { label: 'Notifications', path: '/app/notifications', icon: Bell, roles: ['tenant_admin', 'tenant_manager', 'tenant_staff'] },
    { label: 'Users', path: '/app/users', icon: UserCog, roles: ['tenant_admin'] },
    { label: 'Settings', path: '/app/settings', icon: Settings, roles: ['tenant_admin'] },
];


export function Sidebar() {
    const { user, logout } = useAuthStore();
    const { isDark, toggle } = useThemeStore();
    const [collapsed, setCollapsed] = useState(false);
    const location = useLocation();

    const filteredItems = navItems.filter((item) => user && item.roles.includes(user.role));

    return (
        <>
            {/* Mobile overlay */}
            {!collapsed && (
                <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setCollapsed(true)} />
            )}

            {/* Mobile toggle */}
            <button
                className="fixed top-4 left-4 z-50 lg:hidden bg-card border border-border rounded-md p-2 shadow-md cursor-pointer"
                onClick={() => setCollapsed(!collapsed)}
            >
                {collapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
            </button>

            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed top-0 left-0 z-40 h-full glass-sidebar border-r border-border transition-all duration-300 flex flex-col",
                    collapsed ? "-translate-x-full lg:translate-x-0 lg:w-16" : "translate-x-0 w-64",
                    "lg:relative lg:translate-x-0"
                )}
            >
                {/* Logo area */}
                <div className="flex items-center gap-3 px-4 h-16 border-b border-border/50 shrink-0">
                    <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/20">
                        <Receipt className="h-4 w-4 text-primary-foreground" />
                    </div>
                    {!collapsed && <span className="font-heading font-bold text-xl text-foreground tracking-tight">OMNI</span>}
                </div>

                {/* Nav items */}
                <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
                    {filteredItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => window.innerWidth < 1024 && setCollapsed(true)}
                            className={({ isActive }) =>
                                cn(
                                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                                    isActive
                                        ? "bg-primary/10 text-primary shadow-sm"
                                        : "text-sidebar-foreground hover:bg-sidebar-hover/80 hover:text-foreground hover:translate-x-1",
                                    collapsed && "lg:justify-center lg:px-2"
                                )
                            }
                        >
                            <item.icon className={cn("h-4 w-4 shrink-0 transition-transform duration-200", collapsed ? "" : "group-hover:scale-110")} />
                            {!collapsed && <span>{item.label}</span>}
                        </NavLink>
                    ))}
                </nav>

                {/* Bottom actions */}
                <div className="border-t border-border p-3 space-y-2 shrink-0">
                    {user?.superAdmin && (
                        <NavLink
                            to="/super-admin"
                            className={({ isActive }) =>
                                cn(
                                    "flex items-center gap-3 w-full rounded-md px-3 py-2 text-sm font-bold text-primary bg-primary/10 hover:bg-primary/20 transition-colors cursor-pointer mb-2",
                                    isActive && "ring-1 ring-primary"
                                )
                            }
                        >
                            <ShieldAlert className="h-4 w-4" />
                            {!collapsed && <span>Super Admin Portal</span>}
                        </NavLink>
                    )}
                    <button
                        onClick={toggle}
                        className="flex items-center gap-3 w-full rounded-md px-3 py-2 text-sm text-sidebar-foreground hover:bg-sidebar-hover transition-colors cursor-pointer"
                    >
                        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                        {!collapsed && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
                    </button>
                    <button
                        onClick={logout}
                        className="flex items-center gap-3 w-full rounded-md px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                    >
                        <LogOut className="h-4 w-4" />
                        {!collapsed && <span>Logout</span>}
                    </button>
                    {!collapsed && user && (
                        <div className="px-3 py-2 text-xs text-muted-foreground group">
                            <p className="font-medium text-foreground truncate">{user.name}</p>
                            <p className="truncate">{user.email}</p>
                            <div className="flex gap-1 mt-1">
                                <span className="inline-block px-2 py-0.5 bg-primary/10 text-primary rounded-full text-[10px] font-semibold uppercase">{user.role?.replace('tenant_', '')}</span>
                                {user.superAdmin && <span className="inline-block px-2 py-0.5 bg-red-500/10 text-red-500 rounded-full text-[10px] font-semibold uppercase">Super</span>}
                            </div>
                        </div>
                    )}
                </div>

            </aside>

            {/* Desktop collapse button */}
            <button
                onClick={() => setCollapsed(!collapsed)}
                className="hidden lg:flex fixed top-4 z-50 bg-card border border-border rounded-full p-1.5 shadow-sm cursor-pointer hover:bg-accent transition-colors"
                style={{ left: collapsed ? '52px' : '252px' }}
            >
                <Menu className="h-3 w-3" />
            </button>
        </>
    );
}
