import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Check, Zap, Sparkles, Building2, Crown, RefreshCw, ShieldCheck, Clock } from 'lucide-react';

const ICONS: Record<string, any> = {
    starter: Zap,
    growth: Sparkles,
    business: Building2,
    enterprise: Crown,
};

const ICON_COLORS: Record<string, string> = {
    starter: 'text-blue-400',
    growth: 'text-primary',
    business: 'text-purple-400',
    enterprise: 'text-amber-400',
};

export function PricingPage() {
    const [plans, setPlans] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

    useEffect(() => {
        axios.get(`${import.meta.env.VITE_API_URL}/plans`)
            .then(res => setPlans(res.data.data.plans || []))
            .catch(err => console.error('Failed to fetch plans', err))
            .finally(() => setLoading(false));
    }, []);

    const getPrice = (plan: any) =>
        billingCycle === 'monthly' ? plan.priceMonthly / 100 : Math.floor(plan.priceYearly / 1200);

    const getYearlyDiscount = (plan: any) => {
        if (!plan.priceYearly || !plan.priceMonthly) return null;
        const monthly12 = plan.priceMonthly * 12;
        const yearly = plan.priceYearly;
        return Math.round(((monthly12 - yearly) / monthly12) * 100);
    };

    if (loading) {
        return (
            <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-muted-foreground animate-pulse">Loading plans...</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-16 md:py-24">
            {/* Header */}
            <div className="text-center mb-14">
                <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary text-xs font-bold px-4 py-2 rounded-full mb-6 uppercase tracking-widest">
                    <Clock className="w-3.5 h-3.5" />
                    7-Day Free Trial on All Plans
                </div>
                <h1 className="text-4xl md:text-5xl font-bold font-outfit mb-4 leading-tight">
                    Simple, Transparent Pricing
                </h1>
                <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
                    Choose the perfect plan. Start free — no credit card stress.
                </p>

                {/* Billing Toggle */}
                <div className="flex items-center justify-center gap-4">
                    <span className={`font-medium text-sm ${billingCycle === 'monthly' ? 'text-foreground' : 'text-muted-foreground'}`}>
                        Monthly
                    </span>
                    <button
                        onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
                        className={`w-14 h-7 rounded-full relative p-1 transition-all duration-300 ${billingCycle === 'yearly' ? 'bg-primary' : 'bg-muted/60 border border-border'}`}
                    >
                        <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ${billingCycle === 'yearly' ? 'translate-x-7' : 'translate-x-0'}`} />
                    </button>
                    <span className={`font-medium text-sm ${billingCycle === 'yearly' ? 'text-foreground' : 'text-muted-foreground'}`}>
                        Yearly{' '}
                        <span className="text-[10px] bg-emerald-500/15 text-emerald-500 border border-emerald-500/20 font-bold px-2 py-0.5 rounded-full ml-1">
                            SAVE UP TO 20%
                        </span>
                    </span>
                </div>
            </div>

            {/* Plan Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                {plans.map((plan) => {
                    const Icon = ICONS[plan.slug] || Zap;
                    const iconColor = ICON_COLORS[plan.slug] || 'text-primary';
                    const discount = getYearlyDiscount(plan);

                    return (
                        <div
                            key={plan._id}
                            className={`glass-panel rounded-[28px] p-7 flex flex-col relative overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl ${
                                plan.isPopular ? 'border-primary ring-2 ring-primary/20 scale-[1.03] z-10' : 'border-border/50'
                            }`}
                        >
                            {plan.isPopular && (
                                <div className="absolute top-5 right-[-32px] bg-primary text-primary-foreground text-[9px] font-bold px-10 py-1 rotate-45 tracking-widest">
                                    POPULAR
                                </div>
                            )}

                            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-5 bg-primary/10`}>
                                <Icon className={`w-5 h-5 ${iconColor}`} />
                            </div>

                            <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
                            <p className="text-xs text-muted-foreground mb-5 line-clamp-2 min-h-[2.5rem]">{plan.description}</p>

                            <div className="mb-6">
                                <div className="flex items-end gap-1">
                                    <span className="text-3xl font-bold">₹{getPrice(plan).toLocaleString('en-IN')}</span>
                                    <span className="text-muted-foreground text-sm mb-1">/mo</span>
                                </div>
                                {billingCycle === 'yearly' ? (
                                    <p className="text-xs text-emerald-500 font-medium mt-1">
                                        Billed ₹{(plan.priceYearly / 100).toLocaleString('en-IN')} annually
                                        {discount && ` · Save ${discount}%`}
                                    </p>
                                ) : (
                                    <p className="text-xs text-muted-foreground mt-1">
                                        or ₹{Math.floor(plan.priceYearly / 1200).toLocaleString('en-IN')}/mo billed yearly
                                    </p>
                                )}
                            </div>

                            <ul className="space-y-3 mb-8 flex-grow">
                                <li className="flex items-center gap-2.5 text-sm">
                                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                                    <span>{plan.limits?.maxUsers === 99999 ? 'Unlimited' : plan.limits?.maxUsers} User{plan.limits?.maxUsers !== 1 ? 's' : ''}</span>
                                </li>
                                <li className="flex items-center gap-2.5 text-sm">
                                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                                    <span>{plan.limits?.maxProducts === 999999 ? 'Unlimited' : plan.limits?.maxProducts} Products</span>
                                </li>
                                {Object.entries(plan.features || {})
                                    .filter(([, v]) => v)
                                    .slice(0, 5)
                                    .map(([k]) => (
                                        <li key={k} className="flex items-center gap-2.5 text-sm">
                                            <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                                            <span className="capitalize">{k.replace(/([A-Z])/g, ' $1').trim()}</span>
                                        </li>
                                    ))}
                            </ul>

                            <div className="space-y-3">
                                <Button
                                    asChild
                                    variant={plan.isPopular ? 'default' : 'outline'}
                                    className="rounded-full w-full py-5 font-semibold"
                                >
                                    <Link to={`/register?plan=${plan.slug}`}>
                                        Start 7-Day Free Trial
                                    </Link>
                                </Button>

                                {/* ₹1 auth notice */}
                                <p className="text-center text-[10px] text-muted-foreground/70">
                                    ₹1 refundable charge to save payment method
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Trust Section */}
            <div className="max-w-3xl mx-auto">
                <div className="glass-panel rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
                    {[
                        {
                            icon: RefreshCw,
                            color: 'text-emerald-500',
                            title: '₹1 Fully Refunded',
                            desc: 'The ₹1 authorization charge is refunded within 2-3 business days',
                        },
                        {
                            icon: ShieldCheck,
                            color: 'text-primary',
                            title: 'Cancel Anytime',
                            desc: 'Cancel before Day 7 — absolutely no questions asked, no charge',
                        },
                        {
                            icon: Clock,
                            color: 'text-purple-400',
                            title: 'Reminder on Day 7',
                            desc: 'We\'ll send an email + WhatsApp reminder before auto-charging',
                        },
                    ].map(({ icon: Icon, color, title, desc }) => (
                        <div key={title} className="flex flex-col items-center gap-2">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-primary/5 ${color}`}>
                                <Icon className="w-5 h-5" />
                            </div>
                            <p className="font-semibold text-sm">{title}</p>
                            <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
