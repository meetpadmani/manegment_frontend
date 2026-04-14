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
import type { Customer } from '@/types';

const addressSchema = z.object({
    line1: z.string().min(1, 'Address is required'),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    stateCode: z.string().min(1, 'State Code is required'),
    pincode: z.string().min(6, 'Pincode must be at least 6 digits'),
});

const customerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    businessName: z.string().optional(),
    phone: z.string().min(10, 'Phone must be at least 10 digits'),
    email: z.string().email().optional().or(z.literal('')),
    type: z.enum(['B2B', 'B2C']),
    gstin: z.string().optional(),
    billingAddress: addressSchema,
});

type CustomerFormValues = z.infer<typeof customerSchema>;

interface CustomerFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    customer?: Customer | null;
    onSuccess: () => void;
}

export function CustomerFormDialog({ open, onOpenChange, customer, onSuccess }: CustomerFormDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [verifyingGst, setVerifyingGst] = useState(false);

    const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<CustomerFormValues>({
        resolver: zodResolver(customerSchema) as any,
        defaultValues: {
            name: '',
            businessName: '',
            phone: '',
            email: '',
            type: 'B2C',
            gstin: '',
            billingAddress: {
                line1: '', city: '', state: '', stateCode: '', pincode: ''
            }
        }
    });

    const watchType = watch('type');
    const watchGstin = watch('gstin');

    useEffect(() => {
        if (open) {
            if (customer) {
                reset({
                    name: customer.name,
                    businessName: customer.businessName || '',
                    phone: customer.phone,
                    email: customer.email || '',
                    type: customer.type,
                    gstin: customer.gstin || '',
                    billingAddress: customer.billingAddress || {
                        line1: '', city: '', state: '', stateCode: '', pincode: ''
                    }
                });
            } else {
                reset({
                    name: '', businessName: '', phone: '', email: '', type: 'B2C', gstin: '',
                    billingAddress: { line1: '', city: '', state: '', stateCode: '', pincode: '' }
                });
            }
        }
    }, [open, customer, reset]);

    const handleAutoFillGst = async () => {
        if (!watchGstin || watchGstin.length < 15) {
            toast.error('Please enter a valid 15-digit GSTIN');
            return;
        }
        setVerifyingGst(true);
        try {
            // Usually this would call your backend which proxies to GSTIN checker API
            // For now, we simulate a successful match
            await new Promise(resolve => setTimeout(resolve, 1000));
            toast.success('GST details fetched (simulated)');

            // Auto fill based on GSTIN (state code is first 2 digits)
            setValue('billingAddress.stateCode', watchGstin.substring(0, 2));
            if (!watch('businessName')) setValue('businessName', 'Verified Business Name Ltd.');

        } catch (err) {
            toast.error('Failed to verify GSTIN');
        } finally {
            setVerifyingGst(false);
        }
    };

    const onSubmit = async (data: CustomerFormValues) => {
        setIsSubmitting(true);
        try {
            if (customer) {
                await api.put(`/customers/${customer._id}`, data);
                toast.success('Customer updated successfully');
            } else {
                await api.post('/customers', data);
                toast.success('Customer created successfully');
            }
            onSuccess();
            onOpenChange(false);
        } catch (error) {
            toast.error(customer ? 'Failed to update customer' : 'Failed to create customer');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{customer ? 'Edit Customer' : 'Add New Customer'}</DialogTitle>
                    <DialogDescription>
                        Enter customer or business details.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4">
                    {/* Basic Info */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold border-b pb-2">Basic Details</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Customer Type <span className="text-destructive">*</span></label>
                                <Select onValueChange={(val) => setValue('type', val as 'B2B' | 'B2C')} defaultValue={customer?.type || "B2C"}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="B2C">B2C (Consumer)</SelectItem>
                                        <SelectItem value="B2B">B2B (Business)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            {watchType === 'B2B' && (
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">GSTIN</label>
                                    <div className="flex gap-2">
                                        <Input placeholder="Enter 15-digit GSTIN" {...register('gstin')} className="uppercase" maxLength={15} />
                                        <Button type="button" variant="secondary" onClick={handleAutoFillGst} disabled={verifyingGst}>
                                            {verifyingGst ? 'Verifying...' : 'Verify'}
                                        </Button>
                                    </div>
                                    {errors.gstin && <p className="text-xs text-destructive">{errors.gstin.message}</p>}
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Contact Person Name <span className="text-destructive">*</span></label>
                                <Input placeholder="John Doe" {...register('name')} />
                                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Business Name (Optional)</label>
                                <Input placeholder="Doe Enterprises" {...register('businessName')} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Phone Number <span className="text-destructive">*</span></label>
                                <Input placeholder="9876543210" {...register('phone')} />
                                {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Email Address (Optional)</label>
                                <Input type="email" placeholder="john@example.com" {...register('email')} />
                                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Billing Address */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold border-b pb-2">Billing Address</h3>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Street Address / Line 1 <span className="text-destructive">*</span></label>
                            <Input placeholder="123 Main St, Appt 4B" {...register('billingAddress.line1')} />
                            {errors.billingAddress?.line1 && <p className="text-xs text-destructive">{errors.billingAddress.line1.message}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">City <span className="text-destructive">*</span></label>
                                <Input placeholder="Mumbai" {...register('billingAddress.city')} />
                                {errors.billingAddress?.city && <p className="text-xs text-destructive">{errors.billingAddress.city.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">State <span className="text-destructive">*</span></label>
                                <Input placeholder="Maharashtra" {...register('billingAddress.state')} />
                                {errors.billingAddress?.state && <p className="text-xs text-destructive">{errors.billingAddress.state.message}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">State Code (GST) <span className="text-destructive">*</span></label>
                                <Input placeholder="27" {...register('billingAddress.stateCode')} maxLength={2} />
                                {errors.billingAddress?.stateCode && <p className="text-xs text-destructive">{errors.billingAddress.stateCode.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Pincode <span className="text-destructive">*</span></label>
                                <Input placeholder="400001" {...register('billingAddress.pincode')} maxLength={6} />
                                {errors.billingAddress?.pincode && <p className="text-xs text-destructive">{errors.billingAddress.pincode.message}</p>}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save Customer'}</Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
