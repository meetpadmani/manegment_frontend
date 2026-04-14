import { useState, useEffect } from 'react';
import { PageHeader, LoadingSkeleton, ErrorState } from '@/components/common';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useForm } from 'react-hook-form';
import api from '@/services/api';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import {
    Building2, CreditCard, ShieldCheck, Zap, AlertTriangle, Calendar,
    CheckCircle2, XCircle, Clock, RefreshCw, Download, AlertCircle,
    TrendingUp, X, Key, Eye, EyeOff, Plug
} from 'lucide-react';
import type { CompanySettings } from '@/types';

// ── Status badge configs ────────────────────────────────────────────────────
const STATUS_CONFIG: Record<string, { label: string; className: string; icon: any }> = {
    trial: { label: 'Free Trial', className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', icon: Clock },
    active: { label: 'Active', className: 'bg-primary/10 text-primary border-primary/20', icon: CheckCircle2 },
    past_due: { label: 'Past Due', className: 'bg-amber-500/10 text-amber-500 border-amber-500/20', icon: AlertTriangle },
    cancelled: { label: 'Cancelled', className: 'bg-muted/50 text-muted-foreground border-border', icon: XCircle },
    suspended: { label: 'Suspended', className: 'bg-red-500/10 text-red-500 border-red-500/20', icon: AlertCircle },
    expired: { label: 'Expired', className: 'bg-muted/50 text-muted-foreground border-border', icon: XCircle },
};

function StatusBadge({ status }: { status: string }) {
    const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.trial;
    const Icon = cfg.icon;
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${cfg.className}`}>
            <Icon className="w-3.5 h-3.5" />
            {cfg.label}
        </span>
    );
}

// ── Cancel Modal ─────────────────────────────────────────────────────────────
function CancelModal({
    open, onClose, onConfirm, loading, isTrial, accessDate
}: {
    open: boolean; onClose: () => void; onConfirm: () => void;
    loading: boolean; isTrial: boolean; accessDate?: string;
}) {
    if (!open) return null;
    const fmtDate = accessDate
        ? new Date(accessDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
        : null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="glass-panel rounded-2xl p-7 max-w-md w-full shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-muted/30 transition-colors">
                    <X className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-3 mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6 text-red-500" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold">Cancel Subscription?</h3>
                        <p className="text-sm text-muted-foreground">This action cannot be undone</p>
                    </div>
                </div>

                <div className="bg-muted/20 border border-border/50 rounded-xl p-4 mb-6 space-y-2 text-sm">
                    {isTrial ? (
                        <>
                            <div className="flex items-center gap-2 text-emerald-500">
                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                <span>You will NOT be charged anything</span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Calendar className="w-4 h-4 shrink-0" />
                                <span>Access ends on {fmtDate || 'your trial end date'}</span>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Calendar className="w-4 h-4 shrink-0" />
                                <span>Access continues until {fmtDate || 'your billing period ends'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-amber-500">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <span>No refund for the current billing period</span>
                            </div>
                        </>
                    )}
                </div>

                <div className="flex gap-3">
                    <Button variant="outline" onClick={onClose} className="flex-1 rounded-xl" disabled={loading}>
                        Keep Subscription
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={onConfirm}
                        className="flex-1 rounded-xl"
                        disabled={loading}
                    >
                        {loading ? 'Cancelling...' : 'Yes, Cancel'}
                    </Button>
                </div>
            </div>
        </div>
    );
}

// ── Test Email Button ─────────────────────────────────────────────────────────
function TestEmailButton() {
    const { user } = useAuthStore();
    const [testing, setTesting] = useState(false);

    const handleTest = async () => {
        setTesting(true);
        const toastId = toast.loading(`Sending test email to ${user?.email}...`);
        try {
            await api.post('/api-settings/test-email', { testTo: user?.email });
            toast.success(`✅ Test email sent to ${user?.email}! Check your inbox.`, { id: toastId, duration: 5000 });
        } catch (err: any) {
            const msg = err?.response?.data?.message || 'Failed to send test email';
            toast.error(msg, { id: toastId, duration: 6000 });
        } finally {
            setTesting(false);
        }
    };

    return (
        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm font-medium">Test Email Configuration</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                    Send a test email to <span className="text-primary">{user?.email}</span>
                </p>
            </div>
            <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-lg gap-2"
                onClick={handleTest}
                disabled={testing}
            >
                {testing ? (
                    <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Sending...</>
                ) : (
                    <><Zap className="w-3.5 h-3.5 text-primary" /> Send Test Email</>
                )}
            </Button>
        </div>
    );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export function SettingsPage() {
    const { user, tenant, updateTenant } = useAuthStore();
    const [settings, setSettings] = useState<CompanySettings | null>(null);
    const [loadingSettings, setLoadingSettings] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settingsError, setSettingsError] = useState('');

    // Subscription state
    const [subData, setSubData] = useState<any>(null);
    const [billingHistory, setBillingHistory] = useState<any[]>([]);
    const [loadingSub, setLoadingSub] = useState(true);
    const [cancelModal, setCancelModal] = useState(false);
    const [cancelling, setCancelling] = useState(false);

    const { register, handleSubmit, reset } = useForm();
    const { register: regApi, handleSubmit: handleApiSubmit, reset: resetApi } = useForm();

    // API Settings state
    const [apiSettings, setApiSettings] = useState<any>(null);
    const [loadingApi, setLoadingApi] = useState(true);
    const [savingApi, setSavingApi] = useState(false);
    const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});

    const toggleSecret = (field: string) => setShowSecrets(p => ({ ...p, [field]: !p[field] }));

    const fetchApiSettings = async () => {
        setLoadingApi(true);
        try {
            const { data } = await api.get('/api-settings');
            setApiSettings(data.data.settings);
            resetApi(data.data.settings);
        } catch { /* ignore for super admin */ }
        finally { setLoadingApi(false); }
    };

    const onSubmitApiSettings = async (data: any) => {
        setSavingApi(true);
        try {
            await api.put('/api-settings', data);
            toast.success('API settings saved!');
            fetchApiSettings();
        } catch {
            toast.error('Failed to save API settings');
        } finally { setSavingApi(false); }
    };

    const fetchSettings = async () => {
        setLoadingSettings(true);
        try {
            const { data } = await api.get('/settings');
            // data.data.settings may be null for super admin (no tenant context)
            setSettings(data.data.settings ?? null);
            if (data.data.settings) reset(data.data.settings);
        } catch (err: any) {
            // Only show error for real failures, not missing tenant context
            if (err?.response?.status !== 403) {
                setSettingsError('Failed to load settings');
            }
        } finally { setLoadingSettings(false); }
    };

    const fetchSubscription = async () => {
        setLoadingSub(true);
        try {
            const [subRes, histRes] = await Promise.all([
                api.get('/subscription/current'),
                api.get('/subscription/billing-history'),
            ]);
            setSubData(subRes.data.data);
            setBillingHistory(histRes.data.data.history || []);
        } catch (err) {
            console.error('Failed to load subscription data', err);
        } finally { setLoadingSub(false); }
    };

    useEffect(() => {
        fetchSettings();
        fetchSubscription();
        fetchApiSettings();
    }, []);

    const onSubmitSettings = async (data: any) => {
        setSaving(true);
        try {
            await api.put('/settings', data);
            toast.success('Settings saved successfully');
        } catch {
            toast.error('Failed to save settings');
        } finally { setSaving(false); }
    };

    const handleCancel = async () => {
        setCancelling(true);
        try {
            const res = await api.post('/subscription/cancel');
            updateTenant({ subscriptionStatus: 'cancelled', accessUntil: res.data.data.accessUntil });
            toast.success('Subscription cancelled');
            setCancelModal(false);
            await fetchSubscription();
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to cancel');
        } finally { setCancelling(false); }
    };

    const plan = subData?.plan;
    const sub = subData?.subscription;
    const status = (sub?.status || tenant?.subscriptionStatus || 'trial') as string;
    const isTrial = status === 'trial';
    const isActive = status === 'active';
    const canCancel = isTrial || isActive;

    const fmtDate = (d?: string | Date | null) => {
        if (!d) return '—';
        return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const fmtAmount = (paise?: number) => {
        if (!paise) return '₹0.00';
        return `₹${(paise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
    };

    return (
        <div className="animate-fade-in max-w-5xl">
            <PageHeader title="Settings" description="Manage your business profile and subscription" />

            <Tabs defaultValue="company" className="space-y-6">
                <div className="overflow-x-auto">
                    <TabsList className="bg-muted/50 p-1 border border-border rounded-xl flex w-max min-w-full">
                        <TabsTrigger value="company" className="rounded-lg px-5 py-2.5 flex items-center gap-2 whitespace-nowrap text-sm">
                            <Building2 className="w-4 h-4" /> Company Profile
                        </TabsTrigger>
                        <TabsTrigger value="subscription" className="rounded-lg px-5 py-2.5 flex items-center gap-2 whitespace-nowrap text-sm">
                            <CreditCard className="w-4 h-4" /> Subscription & Billing
                        </TabsTrigger>
                        <TabsTrigger value="security" className="rounded-lg px-5 py-2.5 flex items-center gap-2 whitespace-nowrap text-sm">
                            <ShieldCheck className="w-4 h-4" /> Security
                        </TabsTrigger>
                        <TabsTrigger value="integrations" className="rounded-lg px-5 py-2.5 flex items-center gap-2 whitespace-nowrap text-sm">
                            <Plug className="w-4 h-4" /> Integrations
                        </TabsTrigger>
                    </TabsList>
                </div>

                {/* ── Company Profile ───────────────────────────────── */}
                <TabsContent value="company">
                    {loadingSettings ? <LoadingSkeleton rows={8} /> : settingsError ? (
                        <ErrorState message={settingsError} onRetry={fetchSettings} />
                    ) : (
                        <form onSubmit={handleSubmit(onSubmitSettings)} className="space-y-6">
                            <Card className="glass-panel border-none">
                                <CardHeader>
                                    <CardTitle>Business Profile</CardTitle>
                                    <CardDescription>These details appear on your invoices and reports</CardDescription>
                                </CardHeader>
                                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Company Name</label>
                                        <Input {...register('companyName')} className="rounded-xl border-white/10" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">GSTIN</label>
                                        <Input {...register('gstin')} className="rounded-xl border-white/10" placeholder="Optional" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Business Email</label>
                                        <Input type="email" {...register('email')} className="rounded-xl border-white/10" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Phone Number</label>
                                        <Input {...register('phone')} className="rounded-xl border-white/10" />
                                    </div>
                                    <div className="md:col-span-2 space-y-2">
                                        <label className="text-sm font-medium">Address</label>
                                        <Input {...register('address.line1')} className="rounded-xl border-white/10" placeholder="Street address" />
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="glass-panel border-none">
                                <CardHeader>
                                    <CardTitle>Bank & Payment Details</CardTitle>
                                    <CardDescription>Shown on invoices to facilitate customer payments</CardDescription>
                                </CardHeader>
                                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Bank Name</label>
                                        <Input {...register('bankName')} className="rounded-xl border-white/10" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Account Number</label>
                                        <Input {...register('accountNumber')} className="rounded-xl border-white/10" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">IFSC Code</label>
                                        <Input {...register('ifsc')} className="rounded-xl border-white/10" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">UPI ID</label>
                                        <Input {...register('upiId')} className="rounded-xl border-white/10" placeholder="verify@upi" />
                                    </div>
                                </CardContent>
                            </Card>

                            <div className="flex justify-end">
                                <Button type="submit" size="lg" className="rounded-xl px-10" disabled={saving}>
                                    {saving ? 'Saving...' : 'Save Settings'}
                                </Button>
                            </div>
                        </form>
                    )}
                </TabsContent>

                {/* ── Subscription & Billing ────────────────────────── */}
                <TabsContent value="subscription" className="space-y-6">
                    {loadingSub ? <LoadingSkeleton rows={6} /> : (
                        <>
                            {/* Current Plan */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <Card className="lg:col-span-2 glass-panel border-none bg-gradient-to-br from-primary/5 to-purple-500/5">
                                    <CardHeader className="flex flex-row items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 flex-wrap mb-2">
                                                <CardTitle className="text-xl md:text-2xl font-bold">
                                                    {plan?.name || user?.plan?.name || 'Starter Plan'}
                                                </CardTitle>
                                                <StatusBadge status={status} />
                                            </div>
                                            <CardDescription className="text-sm">
                                                {isTrial && sub?.trialEndsAt && (
                                                    <>Trial ends {fmtDate(sub.trialEndsAt)}
                                                        {sub.trialDaysRemaining !== null && (
                                                            <span className="ml-2 text-primary font-medium">
                                                                ({sub.trialDaysRemaining} day{sub.trialDaysRemaining !== 1 ? 's' : ''} left)
                                                            </span>
                                                        )}
                                                    </>
                                                )}
                                                {isActive && sub?.currentPeriodEnd && (
                                                    <>Next billing on {fmtDate(sub.currentPeriodEnd)}</>
                                                )}
                                                {status === 'cancelled' && sub?.accessUntil && (
                                                    <>Access until {fmtDate(sub.accessUntil)}</>
                                                )}
                                                {status === 'past_due' && (
                                                    <span className="text-amber-500 font-medium">Payment failed — please update payment method</span>
                                                )}
                                                {status === 'suspended' && (
                                                    <span className="text-red-500 font-medium">Account suspended — contact support to reactivate</span>
                                                )}
                                            </CardDescription>
                                        </div>
                                        <Zap className="w-10 h-10 text-primary opacity-20 shrink-0 hidden sm:block" />
                                    </CardHeader>

                                    <CardContent className="space-y-6">
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                            <div>
                                                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold mb-1">Monthly Price</p>
                                                <p className="text-xl font-bold">
                                                    {plan?.priceMonthly ? `₹${(plan.priceMonthly / 100).toLocaleString('en-IN')}` : '—'}
                                                    <span className="text-xs font-normal text-muted-foreground">/mo</span>
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold mb-1">
                                                    {isTrial ? 'Trial Ends' : isActive ? 'Next Billing' : 'Status Date'}
                                                </p>
                                                <p className="text-sm font-bold flex items-center gap-1">
                                                    <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                                                    {isTrial ? fmtDate(sub?.trialEndsAt) : isActive ? fmtDate(sub?.currentPeriodEnd) : fmtDate(sub?.accessUntil)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold mb-1">Payment Method</p>
                                                <p className="text-sm font-bold flex items-center gap-1.5">
                                                    {sub?.paymentMethodSaved ? (
                                                        <><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Saved</>
                                                    ) : (
                                                        <><AlertCircle className="w-3.5 h-3.5 text-amber-500" /> Not saved</>
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Trial progress bar */}
                                        {isTrial && sub?.trialStartedAt && sub?.trialEndsAt && (
                                            <div className="space-y-2">
                                                <div className="flex justify-between text-xs text-muted-foreground">
                                                    <span>Trial Progress</span>
                                                    <span>{sub.trialDaysRemaining ?? '?'} days remaining</span>
                                                </div>
                                                <Progress
                                                    value={sub.trialDaysRemaining !== null
                                                        ? Math.max(0, ((7 - sub.trialDaysRemaining) / 7) * 100)
                                                        : 0}
                                                    className="h-2 rounded-full"
                                                />
                                                <div className="flex justify-between text-[10px] text-muted-foreground">
                                                    <span>{fmtDate(sub.trialStartedAt)}</span>
                                                    <span>{fmtDate(sub.trialEndsAt)}</span>
                                                </div>
                                            </div>
                                        )}

                                        {/* Usage bars */}
                                        {plan?.limits && (
                                            <div className="space-y-3 pt-2 border-t border-white/5">
                                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Usage This Month</p>
                                                <div className="space-y-2">
                                                    <div className="flex justify-between text-xs mb-1">
                                                        <span>Products</span>
                                                        <span className="text-muted-foreground">
                                                            {plan.limits.maxProducts === 999999 ? 'Unlimited' : `— / ${plan.limits.maxProducts}`}
                                                        </span>
                                                    </div>
                                                    <Progress value={5} className="h-1.5 rounded-full" />
                                                </div>
                                                <div className="space-y-2">
                                                    <div className="flex justify-between text-xs mb-1">
                                                        <span>Monthly Orders</span>
                                                        <span className="text-muted-foreground">
                                                            {plan.limits.maxOrdersPerMonth === 999999 ? 'Unlimited' : `— / ${plan.limits.maxOrdersPerMonth}`}
                                                        </span>
                                                    </div>
                                                    <Progress value={10} className="h-1.5 rounded-full" />
                                                </div>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Quick Actions sidebar */}
                                <div className="space-y-4">
                                    {/* Upgrade */}
                                    <Card className="glass-panel border-none bg-gradient-to-br from-primary/10 to-purple-500/10">
                                        <CardHeader className="pb-3">
                                            <CardTitle className="text-base flex items-center gap-2">
                                                <TrendingUp className="w-4 h-4 text-primary" /> Upgrade Plan
                                            </CardTitle>
                                            <CardDescription className="text-xs">Unlock higher limits and pro features</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <Button variant="default" className="w-full rounded-xl text-sm" asChild>
                                                <a href="/pricing">View All Plans</a>
                                            </Button>
                                        </CardContent>
                                    </Card>

                                    {/* Cancel */}
                                    {canCancel && (
                                        <Card className="glass-panel border-none">
                                            <CardHeader className="pb-3">
                                                <CardTitle className="text-base">
                                                    {isTrial ? 'Cancel Trial' : 'Cancel Subscription'}
                                                </CardTitle>
                                                <CardDescription className="text-xs">
                                                    {isTrial
                                                        ? 'No charge if cancelled before trial ends'
                                                        : 'Access continues until period end'}
                                                </CardDescription>
                                            </CardHeader>
                                            <CardContent>
                                                <Button
                                                    variant="outline"
                                                    className="w-full rounded-xl text-sm text-destructive hover:bg-destructive/10 border-destructive/30"
                                                    onClick={() => setCancelModal(true)}
                                                >
                                                    <AlertTriangle className="w-4 h-4 mr-2" />
                                                    {isTrial ? 'Cancel Before Day 7' : 'Cancel Subscription'}
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    )}

                                    {/* Last payment */}
                                    {sub?.lastPaymentAt && (
                                        <Card className="glass-panel border-none">
                                            <CardHeader className="pb-3">
                                                <CardTitle className="text-base">Last Payment</CardTitle>
                                            </CardHeader>
                                            <CardContent className="text-sm space-y-1">
                                                <p className="font-bold">{fmtAmount(sub.lastPaymentAmount)}</p>
                                                <p className="text-muted-foreground text-xs">{fmtDate(sub.lastPaymentAt)}</p>
                                            </CardContent>
                                        </Card>
                                    )}
                                </div>
                            </div>

                            {/* Billing History */}
                            <Card className="glass-panel border-none">
                                <CardHeader>
                                    <CardTitle>Billing History</CardTitle>
                                    <CardDescription>All charges and refunds for your account</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {billingHistory.length === 0 ? (
                                        <div className="text-center py-10">
                                            <div className="w-14 h-14 rounded-full bg-muted/30 flex items-center justify-center mx-auto mb-3">
                                                <CreditCard className="w-7 h-7 text-muted-foreground" />
                                            </div>
                                            <p className="text-muted-foreground text-sm">No billing history yet</p>
                                            <p className="text-muted-foreground text-xs mt-1">Your invoices will appear here after your first charge</p>
                                        </div>
                                    ) : (
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm">
                                                <thead>
                                                    <tr className="border-b border-border/50">
                                                        <th className="text-left py-3 px-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">Date</th>
                                                        <th className="text-left py-3 px-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">Description</th>
                                                        <th className="text-right py-3 px-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">Amount</th>
                                                        <th className="text-center py-3 px-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">Status</th>
                                                        <th className="text-center py-3 px-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">Receipt</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {billingHistory.map((item) => (
                                                        <tr key={item._id} className="border-b border-border/20 hover:bg-muted/10 transition-colors">
                                                            <td className="py-3 px-2 text-muted-foreground whitespace-nowrap">
                                                                {fmtDate(item.paidAt || item.createdAt)}
                                                            </td>
                                                            <td className="py-3 px-2">
                                                                <p className="font-medium">{item.planName}</p>
                                                                <p className="text-xs text-muted-foreground capitalize">{item.type?.replace('_', ' ')}</p>
                                                            </td>
                                                            <td className="py-3 px-2 text-right font-bold whitespace-nowrap">
                                                                {fmtAmount(item.amount)}
                                                            </td>
                                                            <td className="py-3 px-2 text-center">
                                                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                                                    item.status === 'captured' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                                                                    item.status === 'refunded' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                                                    item.status === 'failed' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                                                    'bg-muted/50 text-muted-foreground border-border'
                                                                }`}>
                                                                    {item.status === 'captured' && <CheckCircle2 className="w-3 h-3" />}
                                                                    {item.status === 'refunded' && <RefreshCw className="w-3 h-3" />}
                                                                    {item.status === 'failed' && <XCircle className="w-3 h-3" />}
                                                                    <span className="capitalize">{item.status}</span>
                                                                </span>
                                                            </td>
                                                            <td className="py-3 px-2 text-center">
                                                                {item.invoiceUrl ? (
                                                                    <a href={item.invoiceUrl} target="_blank" rel="noreferrer"
                                                                        className="inline-flex items-center gap-1 text-primary text-xs hover:underline">
                                                                        <Download className="w-3 h-3" /> PDF
                                                                    </a>
                                                                ) : (
                                                                    <span className="text-muted-foreground text-xs">—</span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </>
                    )}
                </TabsContent>

                {/* ── Integrations ──────────────────────────────── */}
                <TabsContent value="integrations">
                    {loadingApi ? <LoadingSkeleton rows={8} /> : (
                        <form onSubmit={handleApiSubmit(onSubmitApiSettings)} className="space-y-6">

                            {/* Razorpay */}
                            <Card className="glass-panel border-none">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><Key className="w-4 h-4 text-primary" /> Razorpay Payments</CardTitle>
                                    <CardDescription>Accept online payments via Razorpay</CardDescription>
                                </CardHeader>
                                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Key ID</label>
                                        <Input {...regApi('razorpayKeyId')} className="rounded-xl border-white/10" placeholder="rzp_live_..." />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Key Secret</label>
                                        <div className="relative">
                                            <Input
                                                {...regApi('razorpayKeySecret')}
                                                type={showSecrets.rzpSecret ? 'text' : 'password'}
                                                className="rounded-xl border-white/10 pr-10"
                                                placeholder="Leave blank to keep existing"
                                            />
                                            <button type="button" onClick={() => toggleSecret('rzpSecret')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                                                {showSecrets.rzpSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* WhatsApp Evolution */}
                            <Card className="glass-panel border-none">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><Key className="w-4 h-4 text-green-500" /> WhatsApp (Evolution API)</CardTitle>
                                    <CardDescription>Send WhatsApp messages via self-hosted Evolution API</CardDescription>
                                </CardHeader>
                                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Evolution API URL</label>
                                        <Input {...regApi('evolutionApiUrl')} className="rounded-xl border-white/10" placeholder="http://your-server:8080" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">API Key</label>
                                        <div className="relative">
                                            <Input
                                                {...regApi('evolutionApiKey')}
                                                type={showSecrets.evoKey ? 'text' : 'password'}
                                                className="rounded-xl border-white/10 pr-10"
                                                placeholder="Leave blank to keep existing"
                                            />
                                            <button type="button" onClick={() => toggleSecret('evoKey')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                                                {showSecrets.evoKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Instance Name</label>
                                        <Input {...regApi('evolutionInstanceName')} className="rounded-xl border-white/10" placeholder="default" />
                                    </div>
                                </CardContent>
                            </Card>

                            {/* SMS Fast2SMS */}
                            <Card className="glass-panel border-none">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><Key className="w-4 h-4 text-blue-400" /> SMS (Fast2SMS)</CardTitle>
                                    <CardDescription>Send SMS notifications via Fast2SMS</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2 max-w-sm">
                                        <label className="text-sm font-medium">Fast2SMS API Key</label>
                                        <div className="relative">
                                            <Input
                                                {...regApi('fast2smsApiKey')}
                                                type={showSecrets.smsKey ? 'text' : 'password'}
                                                className="rounded-xl border-white/10 pr-10"
                                                placeholder="Leave blank to keep existing"
                                            />
                                            <button type="button" onClick={() => toggleSecret('smsKey')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                                                {showSecrets.smsKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Shiprocket */}
                            <Card className="glass-panel border-none">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><Key className="w-4 h-4 text-orange-400" /> Shiprocket Shipping</CardTitle>
                                    <CardDescription>Manage shipments via Shiprocket</CardDescription>
                                </CardHeader>
                                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Shiprocket Email</label>
                                        <Input {...regApi('shiprocketEmail')} type="email" className="rounded-xl border-white/10" placeholder="you@example.com" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Shiprocket Password</label>
                                        <div className="relative">
                                            <Input
                                                {...regApi('shiprocketPassword')}
                                                type={showSecrets.srPass ? 'text' : 'password'}
                                                className="rounded-xl border-white/10 pr-10"
                                                placeholder="Leave blank to keep existing"
                                            />
                                            <button type="button" onClick={() => toggleSecret('srPass')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                                                {showSecrets.srPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* GSTIN */}
                            <Card className="glass-panel border-none">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><Key className="w-4 h-4 text-yellow-400" /> GSTIN Verification</CardTitle>
                                    <CardDescription>Auto-fill customer details by GSTIN lookup</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2 max-w-sm">
                                        <label className="text-sm font-medium">GSTIN API Key</label>
                                        <div className="relative">
                                            <Input
                                                {...regApi('gstinApiKey')}
                                                type={showSecrets.gstinKey ? 'text' : 'password'}
                                                className="rounded-xl border-white/10 pr-10"
                                                placeholder="Leave blank to keep existing"
                                            />
                                            <button type="button" onClick={() => toggleSecret('gstinKey')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                                                {showSecrets.gstinKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Gmail Simple Mode */}
                            <Card className="glass-panel border-none ring-1 ring-pink-500/20">
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle className="flex items-center gap-2">
                                                <Key className="w-4 h-4 text-pink-400" /> Email Sending (Gmail)
                                            </CardTitle>
                                            <CardDescription className="mt-1">
                                                Use your Gmail + App Password to send emails.{' '}
                                                <a
                                                    href="https://myaccount.google.com/apppasswords"
                                                    target="_blank" rel="noreferrer"
                                                    className="text-primary underline underline-offset-2"
                                                >
                                                    Generate App Password →
                                                </a>
                                            </CardDescription>
                                        </div>
                                        {apiSettings?._emailMode === 'gmail' && (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                                <CheckCircle2 className="w-3.5 h-3.5" /> Active
                                            </span>
                                        )}
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Gmail Address</label>
                                            <Input
                                                {...regApi('gmailUser')}
                                                type="email"
                                                className="rounded-xl border-white/10"
                                                placeholder="yourname@gmail.com"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">App Password</label>
                                            <div className="relative">
                                                <Input
                                                    {...regApi('gmailAppPassword')}
                                                    type={showSecrets.gmailApp ? 'text' : 'password'}
                                                    className="rounded-xl border-white/10 pr-10"
                                                    placeholder="xxxx xxxx xxxx xxxx"
                                                />
                                                <button type="button" onClick={() => toggleSecret('gmailApp')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                                                    {showSecrets.gmailApp ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </button>
                                            </div>
                                            <p className="text-xs text-muted-foreground">16-char app password from Google Account → Security → App Passwords</p>
                                        </div>
                                    </div>

                                    {/* Test Email */}
                                    <div className="pt-2 border-t border-white/5">
                                        <TestEmailButton />
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Advanced SMTP (optional) */}
                            <details className="group">
                                <summary className="cursor-pointer flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors list-none py-1">
                                    <Key className="w-4 h-4" />
                                    Advanced: Custom SMTP Server
                                    <span className="text-xs text-muted-foreground ml-1">(optional — overrides Gmail if set)</span>
                                    <span className="ml-auto group-open:rotate-180 transition-transform">▾</span>
                                </summary>
                                <Card className="glass-panel border-none mt-3">
                                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">SMTP Host</label>
                                            <Input {...regApi('smtpHost')} className="rounded-xl border-white/10" placeholder="smtp.gmail.com" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">SMTP Port</label>
                                            <Input {...regApi('smtpPort')} type="number" className="rounded-xl border-white/10" placeholder="587" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">SMTP Username</label>
                                            <Input {...regApi('smtpUser')} className="rounded-xl border-white/10" placeholder="you@domain.com" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">SMTP Password</label>
                                            <div className="relative">
                                                <Input
                                                    {...regApi('smtpPass')}
                                                    type={showSecrets.smtpPass ? 'text' : 'password'}
                                                    className="rounded-xl border-white/10 pr-10"
                                                    placeholder="Leave blank to keep existing"
                                                />
                                                <button type="button" onClick={() => toggleSecret('smtpPass')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                                                    {showSecrets.smtpPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </button>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">From Email</label>
                                            <Input {...regApi('emailFrom')} type="email" className="rounded-xl border-white/10" placeholder="noreply@yourdomain.com" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </details>

                            {/* Google Sheets */}
                            <Card className="glass-panel border-none">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2"><Key className="w-4 h-4 text-teal-400" /> Google Sheets Export</CardTitle>
                                    <CardDescription>Sync data automatically to a Google Sheet</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Spreadsheet ID</label>
                                        <Input {...regApi('googleSheetsSpreadsheetId')} className="rounded-xl border-white/10" placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Service Account JSON</label>
                                        <textarea
                                            {...regApi('googleServiceAccountJson')}
                                            rows={4}
                                            className="w-full rounded-xl border border-white/10 bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 font-mono"
                                            placeholder='{"type":"service_account","project_id":"..."}'
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            <div className="flex justify-end">
                                <Button type="submit" size="lg" className="rounded-xl px-10" disabled={savingApi}>
                                    {savingApi ? 'Saving...' : 'Save API Settings'}
                                </Button>
                            </div>
                        </form>
                    )}
                </TabsContent>

                {/* ── Security ──────────────────────────────────────── */}
                <TabsContent value="security">
                    <Card className="glass-panel border-none">
                        <CardHeader>
                            <CardTitle>Account Security</CardTitle>
                            <CardDescription>Secure your business account</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between p-4 rounded-xl bg-muted/20 border border-white/5">
                                <div>
                                    <p className="font-bold text-sm">Change Password</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">Update your account password</p>
                                </div>
                                <Button variant="outline" size="sm" className="rounded-lg">Update</Button>
                            </div>
                            <div className="flex items-center justify-between p-4 rounded-xl bg-muted/20 border border-white/5 opacity-50">
                                <div>
                                    <p className="font-bold text-sm">Two-Factor Authentication</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">Add an extra layer of security</p>
                                </div>
                                <Badge variant="secondary" className="text-[10px]">Coming Soon</Badge>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Cancel Modal */}
            <CancelModal
                open={cancelModal}
                onClose={() => setCancelModal(false)}
                onConfirm={handleCancel}
                loading={cancelling}
                isTrial={isTrial}
                accessDate={sub?.trialEndsAt || sub?.currentPeriodEnd || sub?.accessUntil}
            />
        </div>
    );
}
