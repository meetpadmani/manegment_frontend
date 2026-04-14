import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import api from '@/services/api';

const supplierSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    contactPerson: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().email('Invalid email address').optional().or(z.literal('')),
    gstin: z.string().optional(),
    address: z.string().optional(),
});

type SupplierFormValues = z.infer<typeof supplierSchema>;

interface SupplierFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    supplier?: any;
    onSuccess: () => void;
}

export function SupplierFormDialog({ open, onOpenChange, supplier, onSuccess }: SupplierFormDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { register, handleSubmit, reset, formState: { errors } } = useForm<SupplierFormValues>({
        resolver: zodResolver(supplierSchema) as any,
        defaultValues: {
            name: '',
            contactPerson: '',
            phone: '',
            email: '',
            gstin: '',
            address: '',
        }
    });

    useEffect(() => {
        if (open) {
            reset(supplier || {
                name: '',
                contactPerson: '',
                phone: '',
                email: '',
                gstin: '',
                address: '',
            });
        }
    }, [open, supplier, reset]);

    const onSubmit = async (data: SupplierFormValues) => {
        setIsSubmitting(true);
        try {
            if (supplier?._id) {
                await api.put(`/suppliers/${supplier._id}`, data);
                toast.success('Supplier updated');
            } else {
                await api.post('/suppliers', data);
                toast.success('Supplier created');
            }
            onSuccess();
            onOpenChange(false);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to save supplier');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{supplier ? 'Edit Supplier' : 'Add Supplier'}</DialogTitle>
                    <DialogDescription>
                        Enter the supplier&apos;s details below.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Business Name <span className="text-destructive">*</span></label>
                        <Input placeholder="Acme Corp" {...register('name')} />
                        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Contact Person</label>
                            <Input placeholder="John Doe" {...register('contactPerson')} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Phone Number</label>
                            <Input placeholder="9876543210" {...register('phone')} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Email</label>
                            <Input placeholder="supplier@example.com" {...register('email')} />
                            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium">GSTIN</label>
                            <Input placeholder="22AAAAA0000A1Z5" className="uppercase" {...register('gstin')} />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium">Address</label>
                        <Input placeholder="Street, City, State" {...register('address')} />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save Supplier'}</Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
