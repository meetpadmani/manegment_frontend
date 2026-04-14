import { useEffect, useState } from 'react';
import { PageHeader, LoadingSkeleton, ErrorState } from '@/components/common';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/utils';
import api from '@/services/api';
import type { Customer } from '@/types';
import toast from 'react-hot-toast';
import { CustomerFormDialog } from '@/components/forms/CustomerFormDialog';

export function CustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    // Form Modal State
    const [formOpen, setFormOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/customers');
            setCustomers(data.data.customers);
        } catch {
            setError('Failed to load customers');
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchCustomers(); }, []);

    const handleAdd = () => {
        setEditingCustomer(null);
        setFormOpen(true);
    };

    const handleEdit = (customer: Customer) => {
        setEditingCustomer(customer);
        setFormOpen(true);
    };

    const filtered = customers.filter(
        (c) =>
            c.name.toLowerCase().includes(search.toLowerCase()) ||
            (c.businessName && c.businessName.toLowerCase().includes(search.toLowerCase())) ||
            c.phone.includes(search)
    );

    const getBadDebt = async (id: string, name: string) => {
        try {
            await api.get(`/customers/${id}/statement`);
            toast.success(`Statement generated for ${name}`);
        } catch {
            toast.error('Failed to generate statement');
        }
    };

    if (loading) return <LoadingSkeleton rows={10} />;
    if (error) return <ErrorState message={error} onRetry={fetchCustomers} />;

    return (
        <div className="animate-fade-in">
            <PageHeader title="Customers" description="Manage your clients and their ledgers">
                <Button onClick={handleAdd}><Plus className="w-4 h-4 mr-2" /> Add Customer</Button>
            </PageHeader>

            <div className="bg-card border border-border rounded-lg shadow-sm">
                <div className="p-4 border-b border-border flex justify-between items-center bg-muted/20">
                    <div className="relative w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by name, business, or phone..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 bg-background"
                        />
                    </div>
                </div>

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name/Business</TableHead>
                            <TableHead>Contact</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>GSTIN</TableHead>
                            <TableHead>Balance</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filtered.map((customer) => (
                            <TableRow key={customer._id}>
                                <TableCell>
                                    <div className="font-medium text-foreground">{customer.name}</div>
                                    {customer.businessName && <div className="text-xs text-muted-foreground mt-1">{customer.businessName}</div>}
                                </TableCell>
                                <TableCell>
                                    <div className="text-sm">{customer.phone}</div>
                                    <div className="text-xs text-muted-foreground mt-1">{customer.email}</div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant={customer.type === 'B2B' ? 'default' : 'secondary'}>{customer.type}</Badge>
                                </TableCell>
                                <TableCell className="text-xs uppercase font-mono">{customer.gstin || 'N/A'}</TableCell>
                                <TableCell>
                                    <span className={customer.outstandingBalance > 0 ? 'text-destructive font-semibold' : 'text-success font-semibold'}>
                                        {formatCurrency(customer.outstandingBalance)}
                                    </span>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <Button variant="ghost" size="sm" onClick={() => getBadDebt(customer._id, customer.name)}>Statement</Button>
                                        <Button variant="ghost" size="sm" onClick={() => handleEdit(customer)}>Edit</Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                        {filtered.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                    No customers found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <CustomerFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                customer={editingCustomer}
                onSuccess={fetchCustomers}
            />
        </div>
    );
}
