import { create } from 'zustand';
import type { User } from '@/types';
import api from '@/services/api';

interface Tenant {
    _id: string;
    businessName: string;
    email: string;
    phone: string;
    planId: any;
    planSlug: string;
    subscriptionStatus: 'trial' | 'active' | 'past_due' | 'cancelled' | 'suspended' | 'expired';
    trialStartedAt?: string;
    trialEndsAt?: string;
    paymentMethodSaved: boolean;
    currentPeriodStart?: string;
    currentPeriodEnd?: string;
    lastPaymentAt?: string;
    lastPaymentAmount?: number;
    accessUntil?: string;
    cancellationDate?: string;
    isActive: boolean;
}

interface AuthState {
    user: User | null;
    tenant: Tenant | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (data: {
        businessName: string;
        gstin?: string;
        ownerName: string;
        email: string;
        phone: string;
        password: string;
        planSlug?: string;
    }) => Promise<{ user: User; token: string; tenant: Tenant }>;
    logout: () => void;
    fetchUser: () => Promise<void>;
    initialize: () => void;
    updateTenant: (updates: Partial<Tenant>) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    tenant: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,

    initialize: () => {
        const token = localStorage.getItem('bm_token');
        const userStr = localStorage.getItem('bm_user');
        const tenantStr = localStorage.getItem('bm_tenant');
        if (token && userStr) {
            try {
                const user = JSON.parse(userStr);
                const tenant = tenantStr ? JSON.parse(tenantStr) : null;
                set({ token, user, tenant, isAuthenticated: true, isLoading: false });
            } catch {
                set({ isLoading: false });
            }
        } else {
            set({ isLoading: false });
        }
    },

    login: async (email: string, password: string) => {
        const res = await api.post('/auth/login', { email, password });
        const { user, token, tenant } = res.data.data;
        localStorage.setItem('bm_token', token);
        localStorage.setItem('bm_user', JSON.stringify(user));
        if (tenant) localStorage.setItem('bm_tenant', JSON.stringify(tenant));
        set({ user, token, tenant: tenant || null, isAuthenticated: true });
    },

    register: async (data) => {
        const res = await api.post('/auth/register', data);
        const { user, token, tenant } = res.data.data;
        localStorage.setItem('bm_token', token);
        localStorage.setItem('bm_user', JSON.stringify(user));
        if (tenant) localStorage.setItem('bm_tenant', JSON.stringify(tenant));
        set({ user, token, tenant: tenant || null, isAuthenticated: true });
        return { user, token, tenant };
    },

    logout: () => {
        localStorage.removeItem('bm_token');
        localStorage.removeItem('bm_user');
        localStorage.removeItem('bm_tenant');
        set({ user: null, token: null, tenant: null, isAuthenticated: false });
    },

    fetchUser: async () => {
        try {
            const res = await api.get('/auth/me');
            const { user, tenant } = res.data.data;
            localStorage.setItem('bm_user', JSON.stringify(user));
            if (tenant) localStorage.setItem('bm_tenant', JSON.stringify(tenant));
            set({ user, tenant: tenant || null, isAuthenticated: true });
        } catch {
            get().logout();
        }
    },

    updateTenant: (updates: Partial<Tenant>) => {
        const current = get().tenant;
        if (!current) return;
        const updated = { ...current, ...updates };
        localStorage.setItem('bm_tenant', JSON.stringify(updated));
        set({ tenant: updated });
    },
}));
