import { useState, useEffect } from 'react';
import { PageHeader, LoadingSkeleton, ErrorState } from '@/components/common';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, RotateCcw, FileText } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import api from '@/services/api';
import type { ReturnDoc } from '@/types';
import { ReturnFormDialog } from '@/components/forms/ReturnFormDialog';

export function ReturnsPage() {
    const [returns, setReturns] = useState<ReturnDoc[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [formOpen, setFormOpen] = useState(false);

    const fetchReturns = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/returns');
            setReturns(data.data.returns);
        } catch {
            setError('Failed to load returns');
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchReturns(); }, []);

    if (loading) return <LoadingSkeleton rows={10} />;
    if (error) return <ErrorState message={error} onRetry={fetchReturns} />;

    return (
        <div className="animate-fade-in">
            <PageHeader title="Returns & Credit Notes" description="Manage customer returns and RMAs">
                <Button onClick={() => setFormOpen(true)}><Plus className="w-4 h-4 mr-2" /> Process Return</Button>
            </PageHeader>

            <div className="bg-card border border-border rounded-lg shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Return / Credit Note</TableHead>
                            <TableHead>Order Ref</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Refund Amount</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {returns.map((ret) => (
                            <TableRow key={ret._id}>
                                <TableCell>{formatDate(ret.date)}</TableCell>
                                <TableCell>
                                    <div className="font-semibold text-xs font-mono">{ret.returnNumber}</div>
                                    <div className="text-xs text-muted-foreground mt-1">CN: {ret.creditNoteNumber}</div>
                                </TableCell>
                                <TableCell className="text-xs font-mono">{(ret.orderId as any)?.orderNumber || '-'}</TableCell>
                                <TableCell>{(ret.customerId as any)?.name}</TableCell>
                                <TableCell className="font-medium text-destructive">{formatCurrency(ret.refundAmount)}</TableCell>
                                <TableCell>
                                    <Badge variant={ret.status === 'Completed' ? 'success' : 'secondary'}>{ret.status}</Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                        {returns.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                    No returns processed.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <ReturnFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                onSuccess={fetchReturns}
            />
        </div>
    );
}
