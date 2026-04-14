import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import api from '@/services/api';
import type { Order } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';

const returnSchema = z.object({
    orderId: z.string().min(1, 'Order is required'),
    reason: z.string().min(1, 'Reason is required'),
    refundMethod: z.enum(['Cash', 'UPI', 'BankTransfer', 'CreditNote']),
    items: z.array(z.object({
        selected: z.boolean(),
        productId: z.string(),
        name: z.string(),
        maxQty: z.number(),
        quantity: z.coerce.number().min(0, 'Invalid quantity').optional(),
        unitPrice: z.number(),
    })).optional(),
});

type ReturnFormValues = z.infer<typeof returnSchema>;

interface ReturnFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
}

export function ReturnFormDialog({ open, onOpenChange, onSuccess }: ReturnFormDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [orders, setOrders] = useState<Order[]>([]);
    const [selectedOrderDetails, setSelectedOrderDetails] = useState<Order | null>(null);

    const { register, handleSubmit, reset, setValue, watch, control, formState: { errors } } = useForm<ReturnFormValues>({
        resolver: zodResolver(returnSchema) as any,
        defaultValues: {
            orderId: '',
            reason: '',
            refundMethod: 'CreditNote',
            items: [],
        }
    });

    const { fields, replace } = useFieldArray({ control, name: 'items' });
    const watchOrderId = watch('orderId');
    const watchItems = watch('items') || [];

    useEffect(() => {
        if (open) {
            reset({
                orderId: '',
                reason: '',
                refundMethod: 'CreditNote',
                items: [],
            });
            setSelectedOrderDetails(null);
            fetchOrders();
        }
    }, [open, reset]);

    useEffect(() => {
        if (watchOrderId) {
            const order = orders.find(o => o._id === watchOrderId);
            if (order) {
                setSelectedOrderDetails(order);
                // Prepopulate items array
                replace(order.items.map(item => ({
                    selected: false,
                    productId: item.productId,
                    name: item.name,
                    maxQty: item.quantity,
                    quantity: 0,
                    unitPrice: item.unitPrice,
                })));
            }
        }
    }, [watchOrderId, orders, replace]);

    const fetchOrders = async () => {
        try {
            // Fetch recent orders
            const { data } = await api.get('/orders?limit=100');
            setOrders(data.data.orders);
        } catch (err) {
            toast.error('Failed to load orders for returns');
        }
    };

    const onSubmit = async (data: ReturnFormValues) => {
        const returnItems = (data.items || [])
            .filter(i => i.selected && i.quantity && i.quantity > 0)
            .map(i => ({
                productId: i.productId,
                quantity: i.quantity,
            }));

        if (returnItems.length === 0) {
            toast.error('Please select at least one item and specify a return quantity.');
            return;
        }

        // Additional validation
        for (const item of (data.items || [])) {
            if (item.selected && item.quantity && item.quantity > item.maxQty) {
                toast.error(`Cannot return more than ${item.maxQty} for ${item.name}`);
                return;
            }
        }

        setIsSubmitting(true);
        try {
            const payload = {
                orderId: data.orderId,
                reason: data.reason,
                refundMethod: data.refundMethod,
                items: returnItems,
            };

            await api.post('/returns', payload);
            toast.success('Return processed successfully');
            onSuccess();
            onOpenChange(false);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to process return');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Calculate dynamic estimated return amount
    const estimatedRefund = watchItems.reduce((sum, item) => {
        if (item.selected && item.quantity && item.quantity > 0) {
            return sum + (item.unitPrice * item.quantity);
        }
        return sum;
    }, 0);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Process Return / Credit Note</DialogTitle>
                    <DialogDescription>
                        Select an order and the items being returned. Stock will be restored and credit updated.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Original Order / Invoice <span className="text-destructive">*</span></label>
                        <Select onValueChange={(val) => setValue('orderId', val)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Search or select invoice" />
                            </SelectTrigger>
                            <SelectContent>
                                {orders.map((o) => (
                                    <SelectItem key={o._id} value={o._id}>
                                        {o.invoiceNumber || o.orderNumber} - {(o.customerId as any)?.name} ({formatDate(o.createdAt)})
                                    </SelectItem>
                                ))}
                                {orders.length === 0 && <SelectItem value="none" disabled>No orders found</SelectItem>}
                            </SelectContent>
                        </Select>
                        {errors.orderId && <p className="text-xs text-destructive">{errors.orderId.message}</p>}
                    </div>

                    {selectedOrderDetails && fields.length > 0 && (
                        <div className="border rounded-md mt-4">
                            <Table>
                                <TableHeader className="bg-muted/50">
                                    <TableRow>
                                        <TableHead className="w-[50px]">Return</TableHead>
                                        <TableHead>Product</TableHead>
                                        <TableHead className="w-[100px]">Return Qty</TableHead>
                                        <TableHead className="text-right">Max Qty</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {fields.map((field, index) => (
                                        <TableRow key={field.id} className={watchItems[index]?.selected ? "bg-muted/20" : ""}>
                                            <TableCell>
                                                <input
                                                    type="checkbox"
                                                    className="w-4 h-4 rounded border-gray-300"
                                                    checked={watchItems[index]?.selected || false}
                                                    onChange={(e) => setValue(`items.${index}.selected`, e.target.checked)}
                                                />
                                            </TableCell>
                                            <TableCell className="font-medium text-sm text-balance">
                                                {field.name}
                                                <div className="text-xs text-muted-foreground">{formatCurrency(field.unitPrice)} each</div>
                                            </TableCell>
                                            <TableCell>
                                                <Input
                                                    type="number"
                                                    min="0"
                                                    max={field.maxQty}
                                                    className="h-8 w-20"
                                                    disabled={!watchItems[index]?.selected}
                                                    {...register(`items.${index}.quantity`)}
                                                />
                                            </TableCell>
                                            <TableCell className="text-right text-muted-foreground text-sm">
                                                / {field.maxQty}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            <div className="p-3 bg-muted flex items-center justify-between text-sm border-t">
                                <span className="font-medium">Estimated Refund:</span>
                                <span className="font-bold text-success text-base">{formatCurrency(estimatedRefund)}</span>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 mt-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Refund Method <span className="text-destructive">*</span></label>
                            <Select onValueChange={(val) => setValue('refundMethod', val as any)} defaultValue="CreditNote">
                                <SelectTrigger>
                                    <SelectValue placeholder="Method" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="CreditNote">Credit Note (Ledger)</SelectItem>
                                    <SelectItem value="UPI">UPI Refund</SelectItem>
                                    <SelectItem value="BankTransfer">Bank Transfer</SelectItem>
                                    <SelectItem value="Cash">Cash Refund</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Reason for Return <span className="text-destructive">*</span></label>
                            <Input placeholder="Damaged, wrong item..." {...register('reason')} />
                            {errors.reason && <p className="text-xs text-destructive">{errors.reason.message}</p>}
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting || watchItems.filter(i => i.selected).length === 0}>
                            {isSubmitting ? 'Processing...' : 'Process Return'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
