import { useState, useEffect } from 'react';
import { PageHeader, LoadingSkeleton, ErrorState } from '@/components/common';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { UserPlus, Edit } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import api from '@/services/api';
import type { User } from '@/types';
import toast from 'react-hot-toast';
import { UserFormDialog } from '@/components/forms/UserFormDialog';

export function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [formOpen, setFormOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/users');
            setUsers(data.data.users);
        } catch {
            setError('Failed to load users. Are you an Admin?');
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchUsers(); }, []);

    const toggleStatus = async (id: string, currentStatus: boolean) => {
        try {
            await api.put(`/users/${id}`, { isActive: !currentStatus });
            setUsers(users.map(u => u._id === id ? { ...u, isActive: !currentStatus } : u));
            toast.success('User updated');
        } catch {
            toast.error('Failed to update user');
        }
    };

    if (loading) return <LoadingSkeleton rows={10} />;
    if (error) return <ErrorState message={error} onRetry={fetchUsers} />;

    return (
        <div className="animate-fade-in">
            <PageHeader title="User Management" description="Manage staff access and roles">
                <Button onClick={() => { setSelectedUser(null); setFormOpen(true); }}><UserPlus className="w-4 h-4 mr-2" /> Add User</Button>
            </PageHeader>

            <div className="bg-card border border-border rounded-lg shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User Details</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Joined Date</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.map((user) => (
                            <TableRow key={user._id}>
                                <TableCell>
                                    <div className="font-semibold">{user.name}</div>
                                    <div className="text-xs text-muted-foreground mt-1">{user.email} • {user.phone}</div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant={user.role === 'tenant_admin' ? 'default' : user.role === 'tenant_manager' ? 'secondary' : 'outline'}>
                                        {user.role.replace('tenant_', '').replace(/^./, str => str.toUpperCase())}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">{formatDate(user.createdAt)}</TableCell>
                                <TableCell>
                                    <Badge variant={user.isActive ? 'success' : 'destructive'}>
                                        {user.isActive ? 'Active' : 'Inactive'}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" onClick={() => { setSelectedUser(user); setFormOpen(true); }}>Edit</Button>
                                        <Button variant={user.isActive ? 'outline' : 'default'} size="sm" onClick={() => toggleStatus(user._id, user.isActive)}>
                                            {user.isActive ? 'Disable' : 'Enable'}
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <UserFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                user={selectedUser}
                onSuccess={fetchUsers}
            />
        </div>
    );
}
