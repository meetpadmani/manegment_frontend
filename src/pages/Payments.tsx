import { useEffect, useState } from 'react';
import { PageHeader, LoadingSkeleton, ErrorState } from '@/components/common';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import api from '@/services/api';
import type { Payment } from '@/types';
import { PaymentFormDialog } from '@/components/forms/PaymentFormDialog';

export function PaymentsPage() {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [formOpen, setFormOpen] = useState(false);

    const fetchPayments = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/payments');
            setPayments(data.data.payments);
        } catch {
            setError('Failed to load payments');
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchPayments(); }, []);

    if (loading) return <LoadingSkeleton rows={8} />;
    if (error) return <ErrorState message={error} onRetry={fetchPayments} />;

    return (
        <div className="animate-fade-in">
            <PageHeader title="Payments Received" description="History of all payments collected">
                <Button onClick={() => setFormOpen(true)}><Plus className="h-4 w-4 mr-2" /> Record Payment</Button>
            </PageHeader>

            <div className="bg-card border border-border rounded-lg shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date / Time</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Invoice Ref</TableHead>
                            <TableHead>Method</TableHead>
                            <TableHead>Ref Number</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {payments.map((p) => (
                            <TableRow key={p._id}>
                                <TableCell className="text-sm">{formatDateTime(p.date)}</TableCell>
                                <TableCell className="font-medium">{(p.customerId as any)?.name}</TableCell>
                                <TableCell>{(p.orderId as any)?.invoiceNumber || 'N/A'}</TableCell>
                                <TableCell>
                                    <Badge variant={p.method === 'UPI' || p.method === 'Razorpay' ? 'success' : 'default'}>
                                        {p.method}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-xs uppercase font-mono">{p.referenceNumber || '-'}</TableCell>
                                <TableCell className="text-right font-bold text-success">{formatCurrency(p.amount)}</TableCell>
                            </TableRow>
                        ))}
                        {payments.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                    No payments found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <PaymentFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                onSuccess={fetchPayments}
            />
        </div>
    );
}
