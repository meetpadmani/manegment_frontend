import { useEffect, useState } from 'react';
import { PageHeader, StatCard, LoadingSkeleton, ErrorState } from '@/components/common';
import { IndianRupee, ShoppingCart, AlertTriangle, Package, Wallet } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import api from '@/services/api';
import type { DashboardKpis } from '@/types';
import {
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export function DashboardPage() {
    const [kpis, setKpis] = useState<DashboardKpis | null>(null);
    const [dailyTrend, setDailyTrend] = useState<any[]>([]);
    const [topProducts, setTopProducts] = useState<any[]>([]);
    const [topCustomers, setTopCustomers] = useState<any[]>([]);
    const [paymentBreakdown, setPaymentBreakdown] = useState<any[]>([]);
    const [orderStatus, setOrderStatus] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchData = async () => {
        setLoading(true);
        setError('');
        try {
            const [kpiRes, trendRes, prodRes, custRes, payRes, statusRes] = await Promise.all([
                api.get('/analytics/dashboard'),
                api.get('/analytics/revenue/daily'),
                api.get('/analytics/top-products'),
                api.get('/analytics/top-customers'),
                api.get('/analytics/payment-breakdown'),
                api.get('/analytics/order-status'),
            ]);
            setKpis(kpiRes.data.data);
            setDailyTrend(trendRes.data.data?.trend?.map((d: any) => ({ date: d._id.slice(5), revenue: d.revenue / 100 })) || []);
            setTopProducts(prodRes.data.data?.products?.map((p: any) => ({ name: p.name, revenue: p.totalRevenue / 100 })) || []);
            setTopCustomers(custRes.data.data?.customers?.map((c: any) => ({ name: c.name || c.businessName, spend: c.totalSpend / 100 })) || []);
            setPaymentBreakdown(payRes.data.data?.breakdown?.map((b: any) => ({ name: b._id, value: b.total / 100 })) || []);
            setOrderStatus(statusRes.data.data?.breakdown?.map((s: any) => ({ name: s._id, value: s.count })) || []);
        } catch (e: any) {
            setError(e.message || 'Failed to load dashboard');
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);

    if (loading) return <div className="pt-12 lg:pt-0"><LoadingSkeleton rows={8} /></div>;
    if (error) return <ErrorState message={error} onRetry={fetchData} />;

    return (
        <div className="pt-12 lg:pt-0 animate-fade-in">
            <PageHeader title="Dashboard" description="Overview of your business" />

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                <StatCard title="Today's Revenue" value={formatCurrency(kpis?.todayRevenue || 0)} icon={IndianRupee} />
                <StatCard title="Monthly Orders" value={String(kpis?.monthOrders || 0)} icon={ShoppingCart} />
                <StatCard title="Pending Payments" value={formatCurrency(kpis?.pendingPayments || 0)} icon={AlertTriangle} />
                <StatCard title="Low Stock Items" value={String(kpis?.lowStockCount || 0)} icon={Package} />
                <StatCard title="Monthly Expenses" value={formatCurrency(kpis?.monthExpenses || 0)} icon={Wallet} />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Daily Revenue Trend */}
                <Card>
                    <CardHeader><CardTitle className="text-base">Daily Revenue (Last 30 Days)</CardTitle></CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={250}>
                            <LineChart data={dailyTrend}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                                <XAxis dataKey="date" stroke="var(--color-muted-foreground)" fontSize={11} />
                                <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                                <Tooltip contentStyle={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: '8px', fontSize: '12px' }} />
                                <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Top Products */}
                <Card>
                    <CardHeader><CardTitle className="text-base">Top 10 Selling Products</CardTitle></CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={topProducts} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                                <XAxis type="number" stroke="var(--color-muted-foreground)" fontSize={11} />
                                <YAxis dataKey="name" type="category" width={100} stroke="var(--color-muted-foreground)" fontSize={10} />
                                <Tooltip contentStyle={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: '8px', fontSize: '12px' }} />
                                <Bar dataKey="revenue" fill="#6366f1" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Payment Breakdown */}
                <Card>
                    <CardHeader><CardTitle className="text-base">Payment Methods</CardTitle></CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie data={paymentBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={(e) => e.name}>
                                    {paymentBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                </Pie>
                                <Tooltip contentStyle={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: '8px', fontSize: '12px' }} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Order Status */}
                <Card>
                    <CardHeader><CardTitle className="text-base">Order Status Distribution</CardTitle></CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie data={orderStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} label={(e) => `${e.name}: ${e.value}`}>
                                    {orderStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                </Pie>
                                <Tooltip contentStyle={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: '8px', fontSize: '12px' }} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Top Customers */}
                <Card className="lg:col-span-2">
                    <CardHeader><CardTitle className="text-base">Top 10 Customers by Spend</CardTitle></CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={topCustomers}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                                <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={11} />
                                <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                                <Tooltip contentStyle={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: '8px', fontSize: '12px' }} />
                                <Bar dataKey="spend" fill="#22c55e" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
