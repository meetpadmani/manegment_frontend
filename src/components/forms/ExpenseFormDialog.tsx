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

const expenseSchema = z.object({
    amount: z.coerce.number().min(0.01, 'Amount must be greater than 0'),
    category: z.enum(['rent', 'utilities', 'salary', 'logistics', 'other']),
    date: z.string().min(1, 'Date is required'),
    gstAmount: z.coerce.number().min(0, 'GST Cannot be negative').optional(),
    notes: z.string().optional(),
});

type ExpenseFormValues = z.infer<typeof expenseSchema>;

interface ExpenseFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    expense?: any;
    onSuccess: () => void;
}

export function ExpenseFormDialog({ open, onOpenChange, expense, onSuccess }: ExpenseFormDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<ExpenseFormValues>({
        resolver: zodResolver(expenseSchema) as any,
        defaultValues: {
            amount: 0,
            category: 'other',
            date: new Date().toISOString().split('T')[0],
            gstAmount: 0,
            notes: '',
        }
    });

    useEffect(() => {
        if (open) {
            reset(expense ? {
                ...expense,
                amount: expense.amount / 100,
                gstAmount: expense.gstAmount ? expense.gstAmount / 100 : 0,
                date: (expense.date ? new Date(expense.date) : new Date()).toISOString().split('T')[0],
            } : {
                amount: 0,
                category: 'other',
                date: new Date().toISOString().split('T')[0],
                gstAmount: 0,
                notes: '',
            });
        }
    }, [open, expense, reset]);

    const onSubmit = async (data: ExpenseFormValues) => {
        setIsSubmitting(true);
        try {
            // Convert to paise
            const payload = {
                ...data,
                amount: Math.round(data.amount * 100),
                gstAmount: Math.round((data.gstAmount || 0) * 100),
            };

            if (expense?._id) {
                await api.put(`/expenses/${expense._id}`, payload);
                toast.success('Expense updated');
            } else {
                await api.post('/expenses', payload);
                toast.success('Expense recorded');
            }
            onSuccess();
            onOpenChange(false);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to save expense');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{expense ? 'Edit Expense' : 'Record Expense'}</DialogTitle>
                    <DialogDescription>
                        Log a business expense below.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Amount (₹) <span className="text-destructive">*</span></label>
                            <Input type="number" step="0.01" placeholder="1000.00" {...register('amount')} />
                            {errors.amount && <p className="text-xs text-destructive">{errors.amount.message}</p>}
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium">GST Amount (₹)</label>
                            <Input type="number" step="0.01" placeholder="0.00" {...register('gstAmount')} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Category <span className="text-destructive">*</span></label>
                            <Select onValueChange={(val) => setValue('category', val as any)} defaultValue={expense?.category || 'other'}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="rent">Rent</SelectItem>
                                    <SelectItem value="utilities">Utilities</SelectItem>
                                    <SelectItem value="salary">Salary</SelectItem>
                                    <SelectItem value="logistics">Logistics</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Date <span className="text-destructive">*</span></label>
                            <Input type="date" {...register('date')} />
                            {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium">Notes / Description</label>
                        <Input placeholder="Office supplies for March..." {...register('notes')} />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save Expense'}</Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
