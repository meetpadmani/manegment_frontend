import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import api from '@/services/api';
import type { Product } from '@/types';

const productSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    sku: z.string().min(1, 'SKU is required'),
    hsnCode: z.string().min(1, 'HSN Code is required'),
    category: z.string().min(1, 'Category is required'),
    costPrice: z.coerce.number().min(0, 'Cost price must be positive'),
    sellingPrice: z.coerce.number().min(0, 'Selling price must be positive'),
    gstPercent: z.coerce.number().min(0),
    unit: z.string().min(1, 'Unit is required'),
    currentStock: z.coerce.number().min(0, 'Stock cannot be negative'),
    reorderPoint: z.coerce.number().min(0, 'Reorder point cannot be negative'),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    product?: Product | null;
    onSuccess: () => void;
}

export function ProductFormDialog({ open, onOpenChange, product, onSuccess }: ProductFormDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema) as any,
        defaultValues: {
            name: '',
            sku: '',
            hsnCode: '',
            category: 'Electronics',
            costPrice: 0,
            sellingPrice: 0,
            gstPercent: 18,
            unit: 'pcs',
            currentStock: 0,
            reorderPoint: 5,
        }
    });

    useEffect(() => {
        if (open) {
            if (product) {
                reset({
                    name: product.name,
                    sku: product.sku,
                    hsnCode: product.hsnCode || '',
                    category: product.category,
                    // Convert paise to rupees for form
                    costPrice: product.costPrice / 100,
                    sellingPrice: product.sellingPrice / 100,
                    gstPercent: product.gstPercent,
                    unit: product.unit,
                    currentStock: product.currentStock,
                    reorderPoint: product.reorderPoint,
                });
            } else {
                reset({
                    name: '',
                    sku: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
                    hsnCode: '',
                    category: 'Electronics',
                    costPrice: 0,
                    sellingPrice: 0,
                    gstPercent: 18,
                    unit: 'pcs',
                    currentStock: 0,
                    reorderPoint: 5,
                });
            }
        }
    }, [open, product, reset]);

    const onSubmit = async (data: ProductFormValues) => {
        setIsSubmitting(true);
        try {
            // Convert rupees to paise for API
            const payload = {
                ...data,
                costPrice: Math.round(data.costPrice * 100),
                sellingPrice: Math.round(data.sellingPrice * 100),
            };

            if (product) {
                await api.put(`/products/${product._id}`, payload);
                toast.success('Product updated successfully');
            } else {
                await api.post('/products', payload);
                toast.success('Product created successfully');
            }
            onSuccess();
            onOpenChange(false);
        } catch (error) {
            toast.error(product ? 'Failed to update product' : 'Failed to create product');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-xl">
                <DialogHeader>
                    <DialogTitle>{product ? 'Edit Product' : 'Add New Product'}</DialogTitle>
                    <DialogDescription>
                        Fill in the product details below. All monetary values should be entered in Rupees (₹).
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Name <span className="text-destructive">*</span></label>
                            <Input placeholder="e.g. Wireless Mouse" {...register('name')} />
                            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">SKU <span className="text-destructive">*</span></label>
                            <Input placeholder="e.g. SKU-1234" {...register('sku')} />
                            {errors.sku && <p className="text-xs text-destructive">{errors.sku.message}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Category</label>
                            <Select onValueChange={(val) => setValue('category', val)} defaultValue={product?.category || "Electronics"}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Electronics">Electronics</SelectItem>
                                    <SelectItem value="Clothing">Clothing</SelectItem>
                                    <SelectItem value="Food">Food</SelectItem>
                                    <SelectItem value="Furniture">Furniture</SelectItem>
                                    <SelectItem value="Other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">HSN Code</label>
                            <Input placeholder="e.g. 8471" {...register('hsnCode')} />
                            {errors.hsnCode && <p className="text-xs text-destructive">{errors.hsnCode.message}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Cost Price (₹) <span className="text-destructive">*</span></label>
                            <Input type="number" step="0.01" {...register('costPrice')} />
                            {errors.costPrice && <p className="text-xs text-destructive">{errors.costPrice.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Selling Price (₹) <span className="text-destructive">*</span></label>
                            <Input type="number" step="0.01" {...register('sellingPrice')} />
                            {errors.sellingPrice && <p className="text-xs text-destructive">{errors.sellingPrice.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">GST %</label>
                            <Select onValueChange={(val) => setValue('gstPercent', Number(val))} defaultValue={product?.gstPercent?.toString() || "18"}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select GST" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="0">0%</SelectItem>
                                    <SelectItem value="5">5%</SelectItem>
                                    <SelectItem value="12">12%</SelectItem>
                                    <SelectItem value="18">18%</SelectItem>
                                    <SelectItem value="28">28%</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Current Stock</label>
                            <Input type="number" {...register('currentStock')} disabled={!!product} />
                            {errors.currentStock && <p className="text-xs text-destructive">{errors.currentStock.message}</p>}
                            {product && <p className="text-[10px] text-muted-foreground">Adjust via stock entries</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Reorder Point</label>
                            <Input type="number" {...register('reorderPoint')} />
                            {errors.reorderPoint && <p className="text-xs text-destructive">{errors.reorderPoint.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Unit</label>
                            <Select onValueChange={(val) => setValue('unit', val)} defaultValue={product?.unit || "pcs"}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Unit" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pcs">Pieces (pcs)</SelectItem>
                                    <SelectItem value="kg">Kilograms (kg)</SelectItem>
                                    <SelectItem value="box">Boxes (box)</SelectItem>
                                    <SelectItem value="ltr">Liters (ltr)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save Product'}</Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
