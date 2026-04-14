import { useState, useEffect } from 'react';
import { PageHeader, LoadingSkeleton, ErrorState } from '@/components/common';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Plus, Edit } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import api from '@/services/api';
import type { Expense } from '@/types';
import { ExpenseFormDialog } from '@/components/forms/ExpenseFormDialog';

export function ExpensesPage() {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [formOpen, setFormOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState<Expense | undefined>();

    const fetchExpenses = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/expenses');
            setExpenses(data.data.expenses);
        } catch {
            setError('Failed to load expenses');
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchExpenses(); }, []);

    if (loading) return <LoadingSkeleton rows={10} />;
    if (error) return <ErrorState message={error} onRetry={fetchExpenses} />;

    return (
        <div className="animate-fade-in">
            <PageHeader title="Expenses" description="Track and manage business expenses">
                <Button onClick={() => { setSelectedExpense(undefined); setFormOpen(true); }}><Plus className="w-4 h-4 mr-2" /> Add Expense</Button>
            </PageHeader>

            <div className="bg-card border border-border rounded-lg shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Notes</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                            <TableHead className="w-[100px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {expenses.map((expense) => (
                            <TableRow key={expense._id}>
                                <TableCell>{formatDate(expense.date)}</TableCell>
                                <TableCell className="capitalize font-medium">{expense.category}</TableCell>
                                <TableCell className="text-muted-foreground">{expense.notes || '-'}</TableCell>
                                <TableCell className="text-right font-semibold text-destructive">
                                    {formatCurrency(expense.amount)}
                                </TableCell>
                                <TableCell>
                                    <div className="flex gap-2">
                                        <Button variant="ghost" size="icon" onClick={() => { setSelectedExpense(expense); setFormOpen(true); }}>
                                            <Edit className="h-4 w-4 text-muted-foreground" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                        {expenses.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                    No expenses recorded.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <ExpenseFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                expense={selectedExpense}
                onSuccess={fetchExpenses}
            />
        </div>
    );
}
