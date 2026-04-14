import { useState, useEffect } from 'react';
import { PageHeader, LoadingSkeleton, ErrorState } from '@/components/common';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import api from '@/services/api';
import { Users, Building2, CreditCard, Activity, ArrowUpRight, ShieldAlert } from 'lucide-react';
import { format } from 'date-fns';

export function SuperAdminDashboard() {
    const [stats, setStats] = useState<any>(null);
    const [recentTenants, setRecentTenants] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/super-admin/dashboard/stats');
                setStats(data.data.stats);
                setRecentTenants(data.data.recentTenants);
            } catch (err) {
                setError('Failed to load platform statistics');
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <LoadingSkeleton rows={10} />;
    if (error) return <ErrorState message={error} />;

    return (
        <div className="space-y-8 animate-fade-in max-w-7xl">
            <PageHeader
                title="Platform Overview"
                description="Monitor global health and tenant activity"
            >
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                    <ShieldAlert className="w-3.5 h-3.5 mr-1" /> Super Admin Access
                </Badge>
            </PageHeader>

            {/* Global KPIS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Total Tenants', value: stats.totalTenants, icon: Building2, color: 'text-blue-500' },
                    { label: 'Active Subscriptions', value: stats.activeTenants, icon: Activity, color: 'text-green-500' },
                    { label: 'Total Platform Users', value: stats.totalUsers, icon: Users, color: 'text-purple-500' },
                    { label: 'Estimated MRR', value: `₹${stats.totalMRR.toLocaleString()}`, icon: CreditCard, color: 'text-orange-500' },
                ].map((kpi, i) => (
                    <Card key={i} className="glass-panel border-none">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">{kpi.label}</p>
                                    <h3 className="text-3xl font-bold mt-1 font-outfit">{kpi.value}</h3>
                                </div>
                                <div className={`p-3 rounded-2xl bg-muted/20 ${kpi.color}`}>
                                    <kpi.icon className="w-6 h-6" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Registrations */}
                <Card className="lg:col-span-2 glass-panel border-none">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Recent Business Registrations</CardTitle>
                            <CardDescription>Latest tenants to join the platform</CardDescription>
                        </div>
                        <Button variant="ghost" size="sm" className="gap-1">
                            View All <ArrowUpRight className="w-4 h-4" />
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow className="border-white/5 hover:bg-transparent">
                                    <TableHead>Business Name</TableHead>
                                    <TableHead>Plan</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Joined On</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentTenants.map((tenant) => (
                                    <TableRow key={tenant._id} className="border-white/5">
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="font-bold">{tenant.businessName}</span>
                                                <span className="text-xs text-muted-foreground">{tenant.email}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className="bg-muted/50 rounded-lg">
                                                {tenant.planId?.name || 'TRIAL'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={tenant.isActive ? 'bg-green-500/10 text-green-500 hover:bg-green-500/20' : 'bg-red-500/10 text-red-500'}>
                                                {tenant.isActive ? 'Active' : 'Inactive'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground text-sm">
                                            {format(new Date(tenant.createdAt), 'MMM dd, yyyy')}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* System Alerts / To-Do */}
                <Card className="glass-panel border-none bg-gradient-to-br from-primary/5 to-transparent">
                    <CardHeader>
                        <CardTitle>System Tasks</CardTitle>
                        <CardDescription>Platform maintenance items</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {[
                            { title: 'Pending Verifications', count: 0, status: 'Completed' },
                            { title: 'Subscription Failures', count: 0, status: 'Safe' },
                            { title: 'New Help Tickets', count: 4, status: 'Review' },
                        ].map((item, i) => (
                            <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-muted/20 border border-white/5">
                                <div>
                                    <p className="font-bold">{item.title}</p>
                                    <p className="text-sm text-muted-foreground">{item.status}</p>
                                </div>
                                <Badge variant="outline" className="text-lg font-bold py-1 px-3 border-none bg-primary/20">{item.count}</Badge>
                            </div>
                        ))}
                        <Button className="w-full rounded-xl mt-4 bg-primary hover:bg-primary/90">
                            Run Platform Health Check
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
