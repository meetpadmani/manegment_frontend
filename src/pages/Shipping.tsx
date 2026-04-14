import { useState, useEffect } from 'react';
import { PageHeader, LoadingSkeleton, ErrorState } from '@/components/common';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Settings, RefreshCw } from 'lucide-react';
import api from '@/services/api';

export function ShippingPage() {
    // In a real app this would fetch shipments. We'll simulate fetching for now.
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => setLoading(false), 800);
        return () => clearTimeout(timer);
    }, []);

    if (loading) return <LoadingSkeleton rows={10} />;
    if (error) return <ErrorState message={error} onRetry={() => setError('')} />;

    return (
        <div className="animate-fade-in">
            <PageHeader title="Shipping & Logistics" description="Manage Shiprocket integrations and track packages">
                <Button variant="outline"><Settings className="w-4 h-4 mr-2" /> Configure Shiprocket</Button>
            </PageHeader>

            <div className="bg-card border border-border rounded-lg shadow-sm">
                <div className="p-4 border-b border-border bg-muted/20 flex justify-between items-center">
                    <h3 className="font-semibold">Recent Shipments</h3>
                    <Button variant="ghost" size="sm"><RefreshCw className="w-4 h-4 mr-2" /> Refresh Data</Button>
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Order #</TableHead>
                            <TableHead>AWB Number</TableHead>
                            <TableHead>Courier</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <TableRow>
                            <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                No active shipments. Shiprocket integration works on confirmed orders.
                            </TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
