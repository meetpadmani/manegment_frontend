import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { AlertTriangle, Clock, Zap, X } from 'lucide-react';
import { useState, useEffect } from 'react';

export function TrialBanner() {
    const { tenant } = useAuthStore();
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        // Reset dismissal on new day
        const lastDismissed = localStorage.getItem('trial_banner_dismissed');
        if (lastDismissed) {
            const dismissedDate = new Date(lastDismissed).toDateString();
            if (dismissedDate !== new Date().toDateString()) {
                localStorage.removeItem('trial_banner_dismissed');
                setDismissed(false);
            } else {
                setDismissed(true);
            }
        }
    }, []);

    if (!tenant || tenant.subscriptionStatus !== 'trial' || dismissed) return null;

    const trialEndsAt = tenant.trialEndsAt ? new Date(tenant.trialEndsAt) : null;
    const now = new Date();

    let daysRemaining = 0;
    if (trialEndsAt) {
        const msLeft = trialEndsAt.getTime() - now.getTime();
        daysRemaining = Math.max(0, Math.ceil(msLeft / (1000 * 60 * 60 * 24)));
    }

    const handleDismiss = () => {
        localStorage.setItem('trial_banner_dismissed', new Date().toISOString());
        setDismissed(true);
    };

    // Determine banner style based on urgency
    if (daysRemaining === 0) {
        return (
            <div className="relative flex items-center gap-3 px-4 py-2.5 text-sm font-medium bg-red-500/15 border-b border-red-500/30 text-red-400">
                <AlertTriangle className="w-4 h-4 shrink-0 animate-pulse" />
                <span className="flex-1">
                    <strong>Trial ends today!</strong> You will be auto-charged tonight.{' '}
                    <Link to="/app/settings" className="underline underline-offset-2 hover:text-red-300 font-bold">
                        Manage subscription →
                    </Link>
                </span>
                <button onClick={handleDismiss} className="ml-2 opacity-60 hover:opacity-100 transition-opacity">
                    <X className="w-4 h-4" />
                </button>
            </div>
        );
    }

    if (daysRemaining === 1) {
        return (
            <div className="relative flex items-center gap-3 px-4 py-2.5 text-sm font-medium bg-amber-500/15 border-b border-amber-500/30 text-amber-400">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span className="flex-1">
                    <strong>Trial ends tomorrow!</strong>{' '}
                    {trialEndsAt && (
                        <>
                            Auto-charge on {trialEndsAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}.{' '}
                        </>
                    )}
                    <Link to="/app/settings" className="underline underline-offset-2 hover:text-amber-300 font-bold">
                        Cancel or manage →
                    </Link>
                </span>
                <button onClick={handleDismiss} className="ml-2 opacity-60 hover:opacity-100 transition-opacity">
                    <X className="w-4 h-4" />
                </button>
            </div>
        );
    }

    // Default green banner
    return (
        <div className="relative flex items-center gap-3 px-4 py-2 text-sm font-medium bg-emerald-500/10 border-b border-emerald-500/20 text-emerald-400">
            <div className="flex items-center gap-2 shrink-0">
                <Zap className="w-4 h-4" />
                <span className="font-bold">Free Trial</span>
            </div>
            <div className="w-px h-4 bg-emerald-500/30" />
            <span className="flex-1">
                <strong>{daysRemaining} days remaining</strong>
                {trialEndsAt && (
                    <span className="text-emerald-500/70">
                        {' '}— Trial ends {trialEndsAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                )}
                {!tenant.paymentMethodSaved && (
                    <span className="ml-2 text-amber-400">
                        ⚠️{' '}
                        <Link to="/pricing" className="underline underline-offset-2 hover:text-amber-300">
                            Add payment method to continue
                        </Link>
                    </span>
                )}
            </span>
            <div className="flex items-center gap-3">
                <Link
                    to="/app/settings"
                    className="text-xs bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 px-3 py-1 rounded-full transition-colors"
                >
                    <Clock className="w-3 h-3 inline mr-1" />
                    Manage
                </Link>
                <button onClick={handleDismiss} className="opacity-60 hover:opacity-100 transition-opacity">
                    <X className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
