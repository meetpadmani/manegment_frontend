import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach auth token + tenant context for Super Admin
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('bm_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    // ✅ If Super Admin is acting on behalf of a specific tenant, attach tenant ID header
    const activeTenantId = localStorage.getItem('bm_active_tenant_id');
    if (activeTenantId) {
        config.headers['x-tenant-id'] = activeTenantId;
    }

    return config;
});

// Response interceptor — handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const message = error.response?.data?.message || error.message || 'Something went wrong';

        if (error.response?.status === 401) {
            localStorage.removeItem('bm_token');
            localStorage.removeItem('bm_user');
            localStorage.removeItem('bm_tenant');
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }

        // Don't auto-toast 400/403 — components handle these themselves
        const isSilent = [400, 403].includes(error.response?.status);
        if (error.response?.status !== 401 && !isSilent) {
            toast.error(message);
        }

        return Promise.reject(error);
    }
);

export default api;
