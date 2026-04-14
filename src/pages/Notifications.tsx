import { useState, useEffect } from 'react';
import { PageHeader, LoadingSkeleton, ErrorState } from '@/components/common';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, Check, CheckCircle2 } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import api from '@/services/api';
import type { Notification } from '@/types';
import toast from 'react-hot-toast';

export function NotificationsPage() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/notifications');
            setNotifications(data.data.notifications);
        } catch {
            setError('Failed to load notifications');
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchNotifications(); }, []);

    const markAllAsRead = async () => {
        try {
            await api.patch('/notifications/read-all');
            setNotifications(notifications.map(n => ({ ...n, isRead: true })));
            toast.success('All marked as read');
        } catch {
            toast.error('Failed to mark all as read');
        }
    };

    const markAsRead = async (id: string) => {
        try {
            await api.patch(`/notifications/${id}/read`);
            setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
        } catch {
            toast.error('Failed to mark as read');
        }
    };

    if (loading) return <LoadingSkeleton rows={6} />;
    if (error) return <ErrorState message={error} onRetry={fetchNotifications} />;

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <div className="animate-fade-in max-w-3xl mx-auto">
            <PageHeader title="Notifications" description="Alerts, low stock warnings, and system updates">
                {unreadCount > 0 && (
                    <Button variant="outline" onClick={markAllAsRead}>
                        <CheckCircle2 className="w-4 h-4 mr-2" /> Mark all read
                    </Button>
                )}
            </PageHeader>

            <div className="space-y-4">
                {notifications.map((notif) => (
                    <Card key={notif._id} className={notif.isRead ? 'opacity-70 bg-muted/30' : ''}>
                        <div className="p-4 flex gap-4">
                            <div className={`mt-0.5 h-10 w-10 shrink-0 rounded-full flex items-center justify-center ${notif.isRead ? 'bg-muted' : 'bg-primary/10'}`}>
                                <Bell className={`h-5 w-5 ${notif.isRead ? 'text-muted-foreground' : 'text-primary'}`} />
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <h4 className="text-sm font-semibold text-foreground">{notif.title}</h4>
                                    <span className="text-xs text-muted-foreground">{formatDateTime(notif.createdAt)}</span>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">{notif.message}</p>
                            </div>
                            {!notif.isRead && (
                                <Button variant="ghost" size="icon" onClick={() => markAsRead(notif._id)} title="Mark as read">
                                    <Check className="h-4 w-4 text-muted-foreground max-w-sm" />
                                </Button>
                            )}
                        </div>
                    </Card>
                ))}
                {notifications.length === 0 && (
                    <div className="text-center py-12 bg-card rounded-lg border border-border">
                        <Bell className="mx-auto h-12 w-12 text-muted-foreground opacity-50 mb-4" />
                        <p className="text-muted-foreground">You're all caught up!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
