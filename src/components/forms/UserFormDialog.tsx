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
import type { User } from '@/types';

const userSchema = z.object({
    name: z.string().min(2, 'Name is required'),
    email: z.string().email('Invalid email'),
    phone: z.string().min(10, 'Phone is required'),
    password: z.string().min(6, 'Password min 6 letters').optional(),
    role: z.enum(['tenant_admin', 'tenant_manager', 'tenant_staff']),
    isActive: z.boolean().optional(),
});

type UserFormValues = z.infer<typeof userSchema>;

interface UserFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    user?: User | null;
    onSuccess: () => void;
}

export function UserFormDialog({ open, onOpenChange, user, onSuccess }: UserFormDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<UserFormValues>({
        resolver: zodResolver(userSchema) as any,
        defaultValues: {
            name: '',
            email: '',
            phone: '',
            password: '',
            role: 'tenant_staff',
            isActive: true,
        }
    });

    useEffect(() => {
        if (open) {
            reset(user ? {
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                isActive: user.isActive,
                password: '', // Leave blank when editing to not change
            } : {
                name: '',
                email: '',
                phone: '',
                password: '',
                role: 'tenant_staff',
                isActive: true,
            });
        }
    }, [open, user, reset]);

    const onSubmit = async (data: UserFormValues) => {
        setIsSubmitting(true);
        try {
            if (user?._id) {
                // Update
                const payload: any = {
                    name: data.name,
                    phone: data.phone,
                    role: data.role,
                    isActive: data.isActive
                };
                // If password provided, API might not support it via standard update or we rely on password resets.
                await api.put(`/users/${user._id}`, payload);
                toast.success('User updated');
            } else {
                // Create
                if (!data.password) {
                    toast.error('Password is required for new users');
                    setIsSubmitting(false);
                    return;
                }
                const createRes = await api.post('/users', {
                    name: data.name,
                    email: data.email,
                    phone: data.phone,
                    password: data.password
                });

                const newUserId = createRes.data.data.user._id;

                if (data.role !== 'tenant_staff') {
                    await api.put(`/users/${newUserId}`, { role: data.role });
                }
                toast.success('User created');
            }
            onSuccess();
            onOpenChange(false);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to save user');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{user ? 'Edit User' : 'Add New User'}</DialogTitle>
                    <DialogDescription>
                        {user ? 'Update staff member details.' : 'Provide details and temporary password for the new staff member.'}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Full Name <span className="text-destructive">*</span></label>
                        <Input placeholder="Jane Doe" {...register('name')} />
                        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Email <span className="text-destructive">*</span></label>
                            <Input placeholder="jane@example.com" disabled={!!user} {...register('email')} />
                            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Phone</label>
                            <Input placeholder="9876543210" {...register('phone')} />
                            {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
                        </div>
                    </div>

                    {!user && (
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Initial Password <span className="text-destructive">*</span></label>
                            <Input type="password" placeholder="Min 6 characters" {...register('password')} />
                            {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
                        </div>
                    )}

                    <div className="space-y-1">
                        <label className="text-sm font-medium">System Role <span className="text-destructive">*</span></label>
                        <Select onValueChange={(val) => setValue('role', val as any)} defaultValue={user?.role || 'tenant_staff'}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="tenant_staff">Staff (Limited Access)</SelectItem>
                                <SelectItem value="tenant_manager">Manager (Operational Access)</SelectItem>
                                <SelectItem value="tenant_admin">Admin (Full Access)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save User'}</Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
