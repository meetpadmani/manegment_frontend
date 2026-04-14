import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import api from '@/services/api';
import type { Order } from '@/types';
import { formatCurrency } from '@/lib/utils';

const paymentSchema = z.object({
    orderId: z.string().min(1, 'Order is required'),
    amount: z.coerce.number().min(0.01, 'Amount must be greater than 0'),
    method: z.enum(['Cash', 'UPI', 'BankTransfer']),
    referenceNumber: z.string().optional(),
    date: z.string().min(1, 'Date is required'),
    notes: z.string().optional(),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

interface PaymentFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
}

export function PaymentFormDialog({ open, onOpenChange, onSuccess }: PaymentFormDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [orders, setOrders] = useState<Order[]>([]);

    const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<PaymentFormValues>({
        resolver: zodResolver(paymentSchema) as any,
        defaultValues: {
            orderId: '',
            amount: 0,
            method: 'UPI',
            referenceNumber: '',
            date: new Date().toISOString().split('T')[0],
            notes: '',
        }
    });

    const watchOrderId = watch('orderId');

    useEffect(() => {
        if (open) {
            reset({
                orderId: '',
                amount: 0,
                method: 'UPI',
                referenceNumber: '',
                date: new Date().toISOString().split('T')[0],
                notes: '',
            });
            fetchOrders();
        }
    }, [open, reset]);

    useEffect(() => {
        if (watchOrderId) {
            const selectedOrder = orders.find(o => o._id === watchOrderId);
            if (selectedOrder) {
                setValue('amount', selectedOrder.balanceDue / 100);
            }
        }
    }, [watchOrderId, orders, setValue]);

    const fetchOrders = async () => {
        try {
            // Fetch partially paid or unpaid orders
            const { data } = await api.get('/orders?limit=100');
            // Filter orders with balance
            const unpaid = data.data.orders.filter((o: Order) => o.balanceDue > 0);
            setOrders(unpaid);
        } catch (err) {
            toast.error('Failed to load outstanding orders');
        }
    };

    const onSubmit = async (data: PaymentFormValues) => {
        setIsSubmitting(true);
        try {
            const payload = {
                ...data,
                amount: Math.round(data.amount * 100), // Convert to paise
            };

            await api.post('/payments', payload);
            toast.success('Payment recorded successfully');
            onSuccess();
            onOpenChange(false);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to record payment');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Record Payment</DialogTitle>
                    <DialogDescription>
                        Log a manual payment received from a customer against an outstanding invoice.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Invoice / Order <span className="text-destructive">*</span></label>
                        <Select onValueChange={(val) => setValue('orderId', val)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select unpaid invoice" />
                            </SelectTrigger>
                            <SelectContent>
                                {orders.map((o) => (
                                    <SelectItem key={o._id} value={o._id}>
                                        {o.invoiceNumber || o.orderNumber} (Due: {formatCurrency(o.balanceDue)})
                                    </SelectItem>
                                ))}
                                {orders.length === 0 && <SelectItem value="none" disabled>No unpaid invoices</SelectItem>}
                            </SelectContent>
                        </Select>
                        {errors.orderId && <p className="text-xs text-destructive">{errors.orderId.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Amount Received (₹) <span className="text-destructive">*</span></label>
                            <Input type="number" step="0.01" placeholder="1000.00" {...register('amount')} />
                            {errors.amount && <p className="text-xs text-destructive">{errors.amount.message}</p>}
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Payment Method <span className="text-destructive">*</span></label>
                            <Select onValueChange={(val) => setValue('method', val as any)} defaultValue="UPI">
                                <SelectTrigger>
                                    <SelectValue placeholder="Method" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="UPI">UPI</SelectItem>
                                    <SelectItem value="BankTransfer">Bank Transfer</SelectItem>
                                    <SelectItem value="Cash">Cash</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Payment Date <span className="text-destructive">*</span></label>
                            <Input type="date" {...register('date')} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Reference Number</label>
                            <Input placeholder="UTR or Txn ID" {...register('referenceNumber')} />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium">Notes</label>
                        <Input placeholder="Optional notes" {...register('notes')} />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Recording...' : 'Record Payment'}</Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
