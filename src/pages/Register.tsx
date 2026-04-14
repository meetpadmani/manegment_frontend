import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'react-hot-toast';
import api from '@/services/api';
import axios from 'axios';
import {
    Rocket, Building2, User, Mail, Phone, Lock, Check, Zap, Sparkles,
    Crown, ChevronRight, ShieldCheck, RefreshCw, CreditCard, AlertCircle,
    CheckCircle2, ArrowLeft
} from 'lucide-react';

declare global {
    interface Window { Razorpay: any; }
}

const STEPS = ['Account', 'Plan', 'Payment', 'Done'];

const PLAN_ICONS: Record<string, any> = {
    starter: Zap,
    growth: Sparkles,
    business: Building2,
    enterprise: Crown,
};

export function RegisterPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { register: signUp, updateTenant } = useAuthStore();

    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [plans, setPlans] = useState<any[]>([]);
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
    const [selectedPlan, setSelectedPlan] = useState<any>(null);
    const [trialData, setTrialData] = useState<{ trialEndsAt?: string; trialStartedAt?: string } | null>(null);

    const [formData, setFormData] = useState({
        businessName: '',
        gstin: '',
        ownerName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        planSlug: searchParams.get('plan') || 'starter',
    });

    // Load Razorpay SDK
    useEffect(() => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        document.body.appendChild(script);
        return () => { document.body.removeChild(script); };
    }, []);

    // Fetch plans
    useEffect(() => {
        axios.get(`${import.meta.env.VITE_API_URL}/plans`)
            .then(res => {
                const fetchedPlans = res.data.data.plans || [];
                setPlans(fetchedPlans);
                const preSelected = fetchedPlans.find((p: any) => p.slug === formData.planSlug);
                if (preSelected) setSelectedPlan(preSelected);
                else if (fetchedPlans.length > 0) setSelectedPlan(fetchedPlans[0]);
            })
            .catch(() => toast.error('Failed to load plans'));
    }, []);

    const update = (field: string, value: string) =>
        setFormData(prev => ({ ...prev, [field]: value }));

    // ── STEP 1: Account details ──────────────────────────────────────────────
    const handleStep1 = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }
        if (formData.password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }
        if (!formData.phone || formData.phone.length < 10) {
            toast.error('Please enter a valid phone number');
            return;
        }
        setStep(2);
    };

    // ── STEP 2: Plan selection ───────────────────────────────────────────────
    const handleStep2 = () => {
        if (!selectedPlan) { toast.error('Please select a plan'); return; }
        setFormData(prev => ({ ...prev, planSlug: selectedPlan.slug }));
        setStep(3);
    };

    // ── STEP 3: Payment — register + start-trial + create-auth-charge + Razorpay checkout ─
    const handleStep3 = async () => {
        setLoading(true);
        try {
            // 1. Register account
            let registeredData: any;
            try {
                registeredData = await signUp({
                    businessName: formData.businessName,
                    gstin: formData.gstin,
                    ownerName: formData.ownerName,
                    email: formData.email,
                    phone: formData.phone,
                    password: formData.password,
                    planSlug: selectedPlan?.slug || formData.planSlug,
                });
            } catch (err: any) {
                const msg = err.response?.data?.message || 'Registration failed';
                if (msg.toLowerCase().includes('already registered')) {
                    toast.error('Email already registered. Please login.');
                    navigate('/login');
                    return;
                }
                throw err;
            }

            // 2. Start Razorpay Subscription (sets start_at = Day 8)
            let subscriptionId = '';
            try {
                const subRes = await api.post('/subscription/start-trial');
                subscriptionId = subRes.data.data.subscriptionId;
            } catch (err) {
                console.warn('Subscription creation issue (non-fatal):', err);
            }

            // 3. Create ₹1 auth charge order
            const chargeRes = await api.post('/subscription/create-auth-charge');
            const { orderId, razorpayKeyId, amount, tenant: tenantInfo } = chargeRes.data.data;

            // 4. Open Razorpay Checkout
            const day8 = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

            await new Promise<void>((resolve, reject) => {
                const options = {
                    key: razorpayKeyId,
                    amount: amount,
                    currency: 'INR',
                    name: 'OMNI',
                    description: '₹1 refundable authorization — 7-Day Free Trial',
                    image: '/logo.png',
                    order_id: orderId,
                    prefill: {
                        name: tenantInfo?.name || formData.ownerName,
                        email: tenantInfo?.email || formData.email,
                        contact: tenantInfo?.phone || formData.phone,
                    },
                    theme: { color: '#6366F1' },
                    modal: {
                        ondismiss: () => {
                            toast('Trial not started — checkout was closed', { icon: '⚠️' });
                            reject(new Error('DISMISSED'));
                        },
                    },
                    handler: async (response: any) => {
                        try {
                            // 5. Verify + activate trial + refund ₹1
                            const verifyRes = await api.post('/subscription/verify-auth-charge', {
                                razorpayPaymentId: response.razorpay_payment_id,
                                razorpayOrderId: response.razorpay_order_id,
                                razorpaySignature: response.razorpay_signature,
                                razorpaySubscriptionId: subscriptionId,
                            });

                            const { trialEndsAt, trialStartedAt } = verifyRes.data.data;
                            setTrialData({ trialEndsAt, trialStartedAt });

                            // Update local tenant state
                            updateTenant({
                                paymentMethodSaved: true,
                                subscriptionStatus: 'trial',
                                trialEndsAt,
                                trialStartedAt,
                            });

                            resolve();
                        } catch (err: any) {
                            reject(err);
                        }
                    },
                };

                if (!window.Razorpay) {
                    // Dev fallback — skip payment if Razorpay not loaded
                    toast('Razorpay not loaded — activating trial in dev mode', { icon: '🔧' });
                    const mockDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
                    setTrialData({ trialEndsAt: mockDate });
                    updateTenant({ paymentMethodSaved: true, subscriptionStatus: 'trial', trialEndsAt: mockDate });
                    resolve();
                    return;
                }

                const rzp = new window.Razorpay(options);
                rzp.on('payment.failed', (response: any) => {
                    toast.error(`Payment failed: ${response.error?.description || 'Unknown error'}`);
                    reject(new Error('PAYMENT_FAILED'));
                });
                rzp.open();
            });

            setStep(4);
        } catch (err: any) {
            if (err.message !== 'DISMISSED' && err.message !== 'PAYMENT_FAILED') {
                toast.error(err.response?.data?.message || err.message || 'Something went wrong');
            }
        } finally {
            setLoading(false);
        }
    };

    const getPrice = (plan: any) =>
        billingCycle === 'monthly' ? plan.priceMonthly / 100 : Math.floor(plan.priceYearly / 1200);

    const day7 = new Date(Date.now() + 6 * 24 * 60 * 60 * 1000);
    const day8 = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const fmtDate = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

    return (
        <div className="min-h-screen flex items-center justify-center py-10 px-4">
            {/* Background glow */}
            <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/8 rounded-full blur-3xl" />
            </div>

            <div className="w-full max-w-2xl">
                {/* Step Indicator */}
                <div className="flex items-center justify-center gap-0 mb-10">
                    {STEPS.map((label, i) => {
                        const num = i + 1;
                        const isActive = step === num;
                        const isDone = step > num;
                        return (
                            <div key={label} className="flex items-center">
                                <div className="flex flex-col items-center gap-1.5">
                                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300 ${
                                        isDone ? 'bg-primary border-primary text-primary-foreground' :
                                        isActive ? 'border-primary text-primary' :
                                        'border-border text-muted-foreground'
                                    }`}>
                                        {isDone ? <Check className="w-4 h-4" /> : num}
                                    </div>
                                    <span className={`text-[10px] font-semibold uppercase tracking-wider ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                                        {label}
                                    </span>
                                </div>
                                {i < STEPS.length - 1 && (
                                    <div className={`w-16 h-0.5 mx-2 mb-5 transition-all duration-500 ${step > num ? 'bg-primary' : 'bg-border'}`} />
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* ── STEP 1: Account Details ─────────────────────── */}
                {step === 1 && (
                    <div className="glass-panel p-8 md:p-10 rounded-[28px] relative overflow-hidden animate-fade-in">
                        <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/10 blur-3xl rounded-full pointer-events-none" />
                        <div className="flex flex-col items-center mb-8 text-center">
                            <div className="bg-primary/10 p-4 rounded-2xl text-primary mb-4">
                                <Rocket className="w-7 h-7" />
                            </div>
                            <h1 className="text-2xl md:text-3xl font-bold font-outfit mb-1">Create Your Account</h1>
                            <p className="text-muted-foreground text-sm">Start your 7-day free trial today</p>
                        </div>

                        <form onSubmit={handleStep1} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium flex items-center gap-2">
                                        <Building2 className="w-4 h-4 text-primary" /> Business Name
                                    </label>
                                    <Input
                                        placeholder="e.g. Acme Retailers"
                                        required
                                        className="rounded-xl bg-muted/20 border-white/10 h-11"
                                        value={formData.businessName}
                                        onChange={e => update('businessName', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium flex items-center gap-2">
                                        <Building2 className="w-4 h-4 text-primary" /> GST Number
                                        <span className="text-xs text-muted-foreground ml-auto">(Optional)</span>
                                    </label>
                                    <Input
                                        placeholder="15-digit GSTIN"
                                        className="rounded-xl bg-muted/20 border-white/10 h-11 uppercase"
                                        maxLength={15}
                                        value={formData.gstin}
                                        onChange={e => update('gstin', e.target.value.toUpperCase())}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium flex items-center gap-2">
                                        <User className="w-4 h-4 text-primary" /> Owner Name
                                    </label>
                                    <Input
                                        placeholder="Your Name"
                                        required
                                        className="rounded-xl bg-muted/20 border-white/10 h-11"
                                        value={formData.ownerName}
                                        onChange={e => update('ownerName', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium flex items-center gap-2">
                                        <Phone className="w-4 h-4 text-primary" /> Phone
                                    </label>
                                    <Input
                                        placeholder="9876543210"
                                        required
                                        maxLength={10}
                                        className="rounded-xl bg-muted/20 border-white/10 h-11"
                                        value={formData.phone}
                                        onChange={e => update('phone', e.target.value.replace(/\D/g, ''))}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-primary" /> Business Email
                                </label>
                                <Input
                                    type="email"
                                    placeholder="hello@yourbusiness.com"
                                    required
                                    className="rounded-xl bg-muted/20 border-white/10 h-11"
                                    value={formData.email}
                                    onChange={e => update('email', e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium flex items-center gap-2">
                                        <Lock className="w-4 h-4 text-primary" /> Password
                                    </label>
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        required
                                        className="rounded-xl bg-muted/20 border-white/10 h-11"
                                        value={formData.password}
                                        onChange={e => update('password', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium flex items-center gap-2">
                                        <Lock className="w-4 h-4 text-primary" /> Confirm Password
                                    </label>
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        required
                                        className="rounded-xl bg-muted/20 border-white/10 h-11"
                                        value={formData.confirmPassword}
                                        onChange={e => update('confirmPassword', e.target.value)}
                                    />
                                </div>
                            </div>

                            <Button type="submit" size="lg" className="w-full rounded-xl h-12 text-base mt-2 group">
                                Continue to Plan Selection
                                <ChevronRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </form>

                        <p className="mt-6 text-center text-sm text-muted-foreground">
                            Already have an account?{' '}
                            <Link to="/login" className="text-primary font-bold hover:underline">Sign In</Link>
                        </p>
                    </div>
                )}

                {/* ── STEP 2: Plan Selection ──────────────────────── */}
                {step === 2 && (
                    <div className="animate-fade-in">
                        <div className="text-center mb-6">
                            <h2 className="text-2xl md:text-3xl font-bold font-outfit mb-2">Choose Your Plan</h2>
                            <p className="text-muted-foreground text-sm">All plans include a 7-day free trial</p>

                            {/* Billing Toggle */}
                            <div className="flex items-center justify-center gap-3 mt-4">
                                <span className={`text-sm font-medium ${billingCycle === 'monthly' ? 'text-foreground' : 'text-muted-foreground'}`}>Monthly</span>
                                <button
                                    onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
                                    className="w-12 h-6 bg-primary/20 rounded-full relative p-1 transition-colors"
                                >
                                    <div className={`w-4 h-4 bg-primary rounded-full transition-transform duration-300 ${billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-0'}`} />
                                </button>
                                <span className={`text-sm font-medium ${billingCycle === 'yearly' ? 'text-foreground' : 'text-muted-foreground'}`}>
                                    Yearly <span className="text-[10px] text-emerald-500 font-bold ml-1 bg-emerald-500/10 px-1.5 py-0.5 rounded-full">SAVE 20%</span>
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {plans.map(plan => {
                                const Icon = PLAN_ICONS[plan.slug] || Zap;
                                const isSelected = selectedPlan?._id === plan._id;
                                return (
                                    <button
                                        key={plan._id}
                                        onClick={() => setSelectedPlan(plan)}
                                        className={`glass-panel p-6 rounded-2xl text-left transition-all duration-200 relative overflow-hidden ${
                                            isSelected
                                                ? 'border-primary ring-2 ring-primary/30 -translate-y-0.5'
                                                : 'border-border/50 hover:-translate-y-0.5 hover:border-primary/30'
                                        }`}
                                    >
                                        {plan.isPopular && (
                                            <span className="absolute top-3 right-3 text-[9px] font-bold bg-primary text-primary-foreground px-2 py-0.5 rounded-full uppercase tracking-wider">
                                                Popular
                                            </span>
                                        )}
                                        {isSelected && (
                                            <div className="absolute top-3 left-3">
                                                <CheckCircle2 className="w-5 h-5 text-primary" />
                                            </div>
                                        )}
                                        <div className={`bg-primary/10 w-10 h-10 rounded-xl flex items-center justify-center mb-3 text-primary ${isSelected ? 'ml-6' : ''}`}>
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <h3 className="text-lg font-bold mb-0.5">{plan.name}</h3>
                                        <p className="text-xs text-muted-foreground mb-3 line-clamp-1">{plan.description}</p>
                                        <div className="mb-3">
                                            <span className="text-2xl font-bold">₹{getPrice(plan)}</span>
                                            <span className="text-muted-foreground text-xs">/mo</span>
                                        </div>
                                        <ul className="space-y-1.5">
                                            <li className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                                {plan.limits?.maxUsers === 99999 ? 'Unlimited' : plan.limits?.maxUsers} Users
                                            </li>
                                            <li className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                                {plan.limits?.maxProducts} Products
                                            </li>
                                            {Object.entries(plan.features || {}).filter(([, v]) => v).slice(0, 3).map(([k]) => (
                                                <li key={k} className="flex items-center gap-2 text-xs text-muted-foreground">
                                                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                                    <span className="capitalize">{k.replace(/([A-Z])/g, ' $1').trim()}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex gap-3 mt-6">
                            <Button variant="outline" onClick={() => setStep(1)} className="rounded-xl flex-1 h-11">
                                <ArrowLeft className="w-4 h-4 mr-2" /> Back
                            </Button>
                            <Button onClick={handleStep2} className="rounded-xl flex-1 h-11 group" disabled={!selectedPlan}>
                                Continue to Payment
                                <ChevronRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* ── STEP 3: Payment Authorization ──────────────── */}
                {step === 3 && selectedPlan && (
                    <div className="glass-panel p-8 md:p-10 rounded-[28px] animate-fade-in">
                        <div className="flex items-center gap-3 mb-8">
                            <button onClick={() => setStep(2)} className="p-2 rounded-xl hover:bg-muted/30 transition-colors">
                                <ArrowLeft className="w-5 h-5" />
                            </button>
                            <div>
                                <h2 className="text-xl md:text-2xl font-bold font-outfit">Authorize Payment</h2>
                                <p className="text-muted-foreground text-sm">Complete to activate your 7-day free trial</p>
                            </div>
                        </div>

                        {/* Plan Summary */}
                        <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5 mb-6">
                            <div className="flex items-center justify-between mb-3">
                                <div>
                                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">Selected Plan</p>
                                    <p className="text-xl font-bold">{selectedPlan.name}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-muted-foreground">After trial</p>
                                    <p className="text-xl font-bold">₹{getPrice(selectedPlan)}<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
                                </div>
                            </div>
                            <div className="h-px bg-border/50 my-3" />
                            <div className="grid grid-cols-3 gap-3 text-center">
                                <div className="bg-background/40 rounded-xl p-3">
                                    <p className="text-xs text-muted-foreground mb-1">Today</p>
                                    <p className="text-lg font-bold text-foreground">₹1</p>
                                    <p className="text-[10px] text-emerald-500">Refunded</p>
                                </div>
                                <div className="bg-background/40 rounded-xl p-3">
                                    <p className="text-xs text-muted-foreground mb-1">Trial till</p>
                                    <p className="text-sm font-bold">{fmtDate(day7)}</p>
                                    <p className="text-[10px] text-primary">Cancel free</p>
                                </div>
                                <div className="bg-background/40 rounded-xl p-3">
                                    <p className="text-xs text-muted-foreground mb-1">First charge</p>
                                    <p className="text-sm font-bold">{fmtDate(day8)}</p>
                                    <p className="text-[10px] text-muted-foreground">₹{getPrice(selectedPlan)}/mo</p>
                                </div>
                            </div>
                        </div>

                        {/* Trust points */}
                        <div className="space-y-3 mb-8">
                            {[
                                { icon: RefreshCw, text: '₹1 is refunded within 2-3 business days', color: 'text-emerald-500' },
                                { icon: ShieldCheck, text: 'Cancel before Day 7 — absolutely no charge', color: 'text-primary' },
                                { icon: CreditCard, text: 'Payment secured by Razorpay (PCI-DSS compliant)', color: 'text-purple-400' },
                                { icon: AlertCircle, text: `From ${fmtDate(day8)}, ₹${getPrice(selectedPlan)}/mo auto-charged`, color: 'text-muted-foreground' },
                            ].map(({ icon: Icon, text, color }) => (
                                <div key={text} className="flex items-center gap-3 text-sm">
                                    <Icon className={`w-4 h-4 shrink-0 ${color}`} />
                                    <span className="text-muted-foreground">{text}</span>
                                </div>
                            ))}
                        </div>

                        {/* Test card hint */}
                        <div className="bg-amber-500/8 border border-amber-500/20 rounded-xl p-3 mb-6 text-xs text-amber-400">
                            <strong>Test Mode:</strong> Use card <code className="bg-amber-500/10 px-1.5 py-0.5 rounded">4111 1111 1111 1111</code>, any future expiry, any CVV
                        </div>

                        <Button
                            onClick={handleStep3}
                            size="lg"
                            className="w-full rounded-xl h-13 text-base font-bold py-4 group shadow-lg shadow-primary/20"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                    Processing...
                                </span>
                            ) : (
                                <span className="flex items-center gap-2">
                                    <CreditCard className="w-5 h-5" />
                                    Authorize ₹1 and Start Free Trial
                                </span>
                            )}
                        </Button>

                        <p className="text-center text-xs text-muted-foreground mt-4">
                            By continuing, you agree to our Terms of Service and authorize OMNI to charge your payment method
                        </p>
                    </div>
                )}

                {/* ── STEP 4: Success ─────────────────────────────── */}
                {step === 4 && (
                    <div className="glass-panel p-10 rounded-[28px] text-center animate-fade-in">
                        <div className="relative inline-flex mb-6">
                            <div className="w-24 h-24 rounded-full bg-emerald-500/10 flex items-center justify-center">
                                <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                            </div>
                            <div className="absolute inset-0 rounded-full bg-emerald-500/10 animate-ping opacity-30" />
                        </div>

                        <h2 className="text-2xl md:text-3xl font-bold mb-2 font-outfit">Trial Activated! 🎉</h2>
                        <p className="text-muted-foreground mb-6">
                            {trialData?.trialEndsAt
                                ? `Your free trial runs until ${new Date(trialData.trialEndsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}.`
                                : 'Your 7-day free trial is now active.'}
                        </p>

                        <div className="bg-emerald-500/8 border border-emerald-500/20 rounded-2xl p-5 mb-8 text-sm space-y-2 text-left">
                            <div className="flex items-center gap-2 text-emerald-400">
                                <Check className="w-4 h-4" /> ₹1 authorization charged
                            </div>
                            <div className="flex items-center gap-2 text-emerald-400">
                                <Check className="w-4 h-4" /> ₹1 refund initiated (2-3 business days)
                            </div>
                            <div className="flex items-center gap-2 text-emerald-400">
                                <Check className="w-4 h-4" /> Welcome email sent to {formData.email}
                            </div>
                            <div className="flex items-center gap-2 text-primary">
                                <Zap className="w-4 h-4" /> Full {selectedPlan?.name} plan access unlocked
                            </div>
                        </div>

                        <Button
                            size="lg"
                            className="w-full rounded-xl h-12 text-base group shadow-lg shadow-primary/20"
                            onClick={() => navigate('/app')}
                        >
                            Go to Dashboard
                            <ChevronRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
