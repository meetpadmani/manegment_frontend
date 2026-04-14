import { useEffect, useState } from 'react';
import { PageHeader, LoadingSkeleton, ErrorState } from '@/components/common';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, FileText, Printer, FileSymlink } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { formatCurrency, formatDate } from '@/lib/utils';
import api from '@/services/api';
import type { Order } from '@/types';
import toast from 'react-hot-toast';
import { OrderFormDialog } from '@/components/forms/OrderFormDialog';

export function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    // Modal State
    const [formOpen, setFormOpen] = useState(false);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/orders');
            setOrders(data.data.orders);
        } catch {
            setError('Failed to load orders');
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchOrders(); }, []);

    const downloadPdf = async (id: string, number: string, isThermal: boolean = false) => {
        const toastId = toast.loading('Generating PDF...');
        try {
            const res = await api.get(`/invoices/${id}/${isThermal ? 'thermal' : 'pdf'}`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${number}${isThermal ? '-thermal' : ''}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success('Downloaded!', { id: toastId });
        } catch (err: any) {
            // Read actual error message from blob response
            let msg = 'Failed to generate PDF';
            try {
                const blob = err?.response?.data;
                if (blob instanceof Blob) {
                    const text = await blob.text();
                    const json = JSON.parse(text);
                    msg = json?.message || msg;
                }
            } catch { /* ignore parse errors */ }
            toast.error(msg, { id: toastId });
        }
    };

    const filtered = orders.filter(
        (o) =>
            o.invoiceNumber?.toLowerCase().includes(search.toLowerCase()) ||
            o.orderNumber?.toLowerCase().includes(search.toLowerCase()) ||
            ((o.customerId as any)?.name || '').toLowerCase().includes(search.toLowerCase())
    );

    if (loading) return <LoadingSkeleton rows={10} />;
    if (error) return <ErrorState message={error} onRetry={fetchOrders} />;

    return (
        <div className="animate-fade-in">
            <PageHeader title="Orders & Invoices" description="Manage sales orders, invoices, and printing">
                <Button onClick={() => setFormOpen(true)}><Plus className="w-4 h-4 mr-2" /> New Order</Button>
            </PageHeader>

            <div className="bg-card border border-border rounded-lg shadow-sm">
                <div className="p-4 border-b border-border flex justify-between items-center bg-muted/20">
                    <div className="relative w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by invoice, order #, or name..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 bg-background"
                        />
                    </div>
                </div>

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Invoice / Order #</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Payment</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filtered.map((order) => (
                            <TableRow key={order._id}>
                                <TableCell className="text-sm">{formatDate(order.createdAt)}</TableCell>
                                <TableCell>
                                    <div className="font-semibold">{order.invoiceNumber || order.orderNumber}</div>
                                    <div className="text-xs text-muted-foreground mt-1">{order.type}</div>
                                </TableCell>
                                <TableCell>{(order.customerId as any)?.name}</TableCell>
                                <TableCell>
                                    <div className="font-medium">{formatCurrency(order.totalAmount)}</div>
                                    {order.balanceDue > 0 && <div className="text-xs text-destructive mt-1">Due: {formatCurrency(order.balanceDue)}</div>}
                                </TableCell>
                                <TableCell>
                                    <Badge variant={
                                        order.status === 'Confirmed' ? 'success' :
                                            order.status === 'Cancelled' ? 'destructive' :
                                                order.status === 'Shipped' || order.status === 'Delivered' ? 'default' : 'secondary'
                                    }>
                                        {order.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <Badge variant={
                                        order.paymentStatus === 'Paid' ? 'success' :
                                            order.paymentStatus === 'Partial' ? 'warning' : 'destructive'
                                    }>
                                        {order.paymentStatus}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-1">
                                        <Button variant="ghost" size="icon" title="View A4 PDF" onClick={() => downloadPdf(order._id, order.invoiceNumber || order.orderNumber)}>
                                            <FileText className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" title="Thermal Receipt" onClick={() => downloadPdf(order._id, order.invoiceNumber || order.orderNumber, true)}>
                                            <Printer className="h-4 w-4 text-muted-foreground" />
                                        </Button>
                                        <Button variant="ghost" size="icon" title="View Details">
                                            <FileSymlink className="h-4 w-4 text-muted-foreground" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                        {filtered.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                    No orders found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <OrderFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                onSuccess={fetchOrders}
            />
        </div>
    );
}
