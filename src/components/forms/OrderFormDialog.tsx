import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Plus, Trash2 } from 'lucide-react';
import api from '@/services/api';
import type { Customer, Product } from '@/types';
import { formatCurrency } from '@/lib/utils';

const orderItemSchema = z.object({
    productId: z.string().min(1, 'Product is required'),
    quantity: z.coerce.number().min(1, 'Quantity must be at least 1'),
    discount: z.coerce.number().min(0, 'Discount cannot be negative').optional(),
});

const orderSchema = z.object({
    customerId: z.string().min(1, 'Customer is required'),
    type: z.enum(['Draft', 'Proforma', 'Invoice']),
    notes: z.string().optional(),
    discount: z.coerce.number().min(0).optional(),
    items: z.array(orderItemSchema).min(1, 'At least one item is required'),
});

type OrderFormValues = z.infer<typeof orderSchema>;

interface OrderFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
}

export function OrderFormDialog({ open, onOpenChange, onSuccess }: OrderFormDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [products, setProducts] = useState<Product[]>([]);

    const { register, control, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<OrderFormValues>({
        resolver: zodResolver(orderSchema) as any,
        defaultValues: {
            customerId: '',
            type: 'Draft',
            notes: '',
            discount: 0,
            items: [{ productId: '', quantity: 1, discount: 0 }]
        }
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "items"
    });

    const watchItems = watch('items');
    const watchDiscount = watch('discount') || 0;

    useEffect(() => {
        if (open) {
            reset({
                customerId: '',
                type: 'Draft',
                notes: '',
                discount: 0,
                items: [{ productId: '', quantity: 1, discount: 0 }]
            });
            fetchData();
        }
    }, [open, reset]);

    const fetchData = async () => {
        try {
            const [custRes, prodRes] = await Promise.all([
                api.get('/customers?limit=100'),
                api.get('/products?limit=100')
            ]);
            setCustomers(custRes.data.data.customers);
            setProducts(prodRes.data.data.products);
        } catch (err) {
            toast.error('Failed to load customers or products');
        }
    };

    const calculateTotals = () => {
        let subtotal = 0;
        let totalItemsDiscount = 0;
        const globalDiscount = Number(watchDiscount) || 0;

        watchItems.forEach(item => {
            if (!item.productId) return;
            const product = products.find(p => p._id === item.productId);
            if (!product) return;

            const qty = Number(item.quantity) || 0;
            const linePrice = (product.sellingPrice / 100) * qty;
            const lineDiscount = Number(item.discount) || 0;

            subtotal += linePrice;
            totalItemsDiscount += lineDiscount;
        });

        return {
            subtotal,
            totalItemsDiscount,
            grandTotal: subtotal - totalItemsDiscount - globalDiscount
        };
    };

    const totals = calculateTotals();

    const onSubmit = async (data: OrderFormValues) => {
        setIsSubmitting(true);
        try {
            // Transform amounts to paise for backend
            const payload = {
                ...data,
                discount: Math.round((data.discount || 0) * 100),
                items: data.items.map(i => ({
                    ...i,
                    discount: Math.round((i.discount || 0) * 100) // Line item discount in paise
                }))
            };

            await api.post('/orders', payload);
            toast.success('Order created successfully');
            onSuccess();
            onOpenChange(false);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to create order');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Create New Order / Invoice</DialogTitle>
                    <DialogDescription>
                        Generate a new sales order or direct invoice. Select customer and add items below.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4">
                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Customer <span className="text-destructive">*</span></label>
                            <Select onValueChange={(val) => setValue('customerId', val)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Customer" />
                                </SelectTrigger>
                                <SelectContent>
                                    {customers.map((c) => (
                                        <SelectItem key={c._id} value={c._id}>
                                            {c.name} {c.businessName ? `(${c.businessName})` : ''}
                                        </SelectItem>
                                    ))}
                                    {customers.length === 0 && <SelectItem value="none" disabled>No customers found</SelectItem>}
                                </SelectContent>
                            </Select>
                            {errors.customerId && <p className="text-xs text-destructive">{errors.customerId.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Order Type <span className="text-destructive">*</span></label>
                            <Select onValueChange={(val) => setValue('type', val as any)} defaultValue="Draft">
                                <SelectTrigger>
                                    <SelectValue placeholder="Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Draft">Draft Order</SelectItem>
                                    <SelectItem value="Invoice">Direct Invoice</SelectItem>
                                    <SelectItem value="Proforma">Proforma Invoice</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.type && <p className="text-xs text-destructive">{errors.type.message}</p>}
                        </div>
                    </div>

                    {/* Line Items */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-end border-b pb-2">
                            <h3 className="text-sm font-semibold">Line Items</h3>
                            <Button type="button" variant="outline" size="sm" onClick={() => append({ productId: '', quantity: 1, discount: 0 })}>
                                <Plus className="h-4 w-4 mr-2" /> Add Item
                            </Button>
                        </div>

                        {errors.items?.root && <p className="text-xs text-destructive">{errors.items.root.message}</p>}

                        <div className="space-y-3">
                            <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-muted-foreground px-1">
                                <div className="col-span-4">Product</div>
                                <div className="col-span-2">Price</div>
                                <div className="col-span-2">Qty</div>
                                <div className="col-span-2">Discount (₹)</div>
                                <div className="col-span-2 text-right">Total</div>
                            </div>

                            {fields.map((field, index) => {
                                const watchProductId = watchItems[index]?.productId;
                                const selectedProduct = products.find(p => p._id === watchProductId);
                                const price = selectedProduct ? selectedProduct.sellingPrice / 100 : 0;
                                const qty = Number(watchItems[index]?.quantity) || 0;
                                const discount = Number(watchItems[index]?.discount) || 0;
                                const lineTotal = (price * qty) - discount;

                                return (
                                    <div key={field.id} className="grid grid-cols-12 gap-2 items-start py-2 border-b border-muted">
                                        <div className="col-span-4">
                                            <Select onValueChange={(val) => setValue(`items.${index}.productId`, val)}>
                                                <SelectTrigger className="h-9 text-xs">
                                                    <SelectValue placeholder="Select Product" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {products.map((p) => (
                                                        <SelectItem key={p._id} value={p._id}>
                                                            {p.name} (Stock: {p.currentStock})
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.items?.[index]?.productId && <p className="text-[10px] text-destructive mt-1">{errors.items[index]?.productId?.message}</p>}
                                        </div>
                                        <div className="col-span-2 font-medium text-xs mt-2.5">
                                            {selectedProduct ? formatCurrency(selectedProduct.sellingPrice) : '-'}
                                        </div>
                                        <div className="col-span-2">
                                            <Input
                                                type="number"
                                                className="h-9 text-xs"
                                                {...register(`items.${index}.quantity`)}
                                            />
                                            {errors.items?.[index]?.quantity && <p className="text-[10px] text-destructive mt-1">{errors.items[index]?.quantity?.message}</p>}
                                        </div>
                                        <div className="col-span-2">
                                            <Input
                                                type="number"
                                                step="0.01"
                                                className="h-9 text-xs"
                                                {...register(`items.${index}.discount`)}
                                            />
                                        </div>
                                        <div className="col-span-2 flex items-center justify-between mt-1">
                                            <span className="font-semibold text-sm">₹{lineTotal.toFixed(2)}</span>
                                            {fields.length > 1 && (
                                                <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/10" onClick={() => remove(index)}>
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Totals & Notes */}
                    <div className="grid grid-cols-2 gap-8 pt-4">
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Notes / Terms</label>
                                <textarea
                                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 min-h-[100px] resize-y"
                                    placeholder="Enter any notes..."
                                    {...register('notes')}
                                />
                            </div>
                        </div>

                        <div className="bg-muted/30 p-4 rounded-lg space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Subtotal:</span>
                                <span className="font-medium">₹{totals.subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Item Discounts:</span>
                                <span className="font-medium text-destructive">- ₹{totals.totalItemsDiscount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm border-b pb-3">
                                <span className="text-muted-foreground">Global Order Discount (₹):</span>
                                <div className="w-24">
                                    <Input
                                        type="number"
                                        step="0.01"
                                        className="h-8 text-right"
                                        {...register('discount')}
                                    />
                                </div>
                            </div>
                            <div className="flex justify-between items-center pt-1">
                                <span className="font-semibold">Grand Total:</span>
                                <span className="font-bold text-lg">₹{Math.max(0, totals.grandTotal).toFixed(2)}</span>
                            </div>
                            <p className="text-[10px] text-muted-foreground text-right mt-1">* Taxes calculated automatically on save</p>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t border-border">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Creating...' : 'Create Order'}</Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
