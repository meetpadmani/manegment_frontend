import { useAuthStore } from '@/store/authStore';

export const usePlanFeature = () => {
    const { user } = useAuthStore();

    // Super Admin has access to everything
    if (user?.superAdmin) {
        return {
            hasFeature: (key: string) => true,
            getLimit: (key: string) => 999999,
            isLimited: (key: string, currentCount: number) => false
        };
    }

    // Tenant users are limited by their plan features and limits
    // Note: In a real app, 'plan' would be part of the user object (refreshed) or a separate store
    // For now, we assume 'user' contains the plan info or we'd fetch it
    const plan = (user as any)?.plan || {};

    const hasFeature = (featureKey: string) => {
        if (!plan.features) return false;
        return plan.features[featureKey] === true;
    };

    const getLimit = (limitKey: string) => {
        if (!plan.limits) return 0;
        return plan.limits[limitKey] || 0;
    };

    const isLimited = (limitKey: string, currentCount: number) => {
        const limit = getLimit(limitKey);
        return currentCount >= limit;
    };

    return { hasFeature, getLimit, isLimited };
};
