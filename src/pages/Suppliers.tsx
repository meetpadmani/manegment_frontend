import { useState, useEffect } from 'react';
import { PageHeader, LoadingSkeleton, ErrorState } from '@/components/common';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2 } from 'lucide-react';
import api from '@/services/api';
import type { Supplier } from '@/types';
import { SupplierFormDialog } from '@/components/forms/SupplierFormDialog';

export function SuppliersPage() {
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [formOpen, setFormOpen] = useState(false);
    const [selectedSupplier, setSelectedSupplier] = useState<Supplier | undefined>();

    const fetchSuppliers = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/suppliers');
            setSuppliers(data.data.suppliers);
        } catch {
            setError('Failed to load suppliers');
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchSuppliers(); }, []);

    if (loading) return <LoadingSkeleton rows={10} />;
    if (error) return <ErrorState message={error} onRetry={fetchSuppliers} />;

    return (
        <div className="animate-fade-in">
            <PageHeader title="Suppliers" description="Manage your vendors and purchase orders">
                <Button onClick={() => { setSelectedSupplier(undefined); setFormOpen(true); }}>
                    <Plus className="w-4 h-4 mr-2" /> Add Supplier
                </Button>
            </PageHeader>

            <div className="bg-card border border-border rounded-lg shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Contact Person</TableHead>
                            <TableHead>Phone / Email</TableHead>
                            <TableHead>GSTIN</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {suppliers.map((supplier) => (
                            <TableRow key={supplier._id}>
                                <TableCell className="font-medium text-foreground">{supplier.name}</TableCell>
                                <TableCell>{supplier.contactPerson || '-'}</TableCell>
                                <TableCell>
                                    <div className="text-sm">{supplier.phone}</div>
                                    <div className="text-xs text-muted-foreground mt-1">{supplier.email}</div>
                                </TableCell>
                                <TableCell className="text-xs uppercase font-mono">{supplier.gstin || 'N/A'}</TableCell>
                                <TableCell>
                                    <div className="flex gap-2">
                                        <Button variant="ghost" size="icon" onClick={() => { setSelectedSupplier(supplier); setFormOpen(true); }}>
                                            <Edit className="h-4 w-4 text-muted-foreground" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                        {suppliers.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                    No suppliers found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <SupplierFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                supplier={selectedSupplier}
                onSuccess={fetchSuppliers}
            />
        </div>
    );
}
