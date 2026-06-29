import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '@/services/api';
import type { Notification } from '@crm/shared';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui/button';

export function NotificationBell() {
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get<{ success: boolean; data: Notification[]; meta: { unreadCount: number } }>('/notifications', { params: { limit: 5 } }),
    refetchInterval: 30000,
  });

  const markAll = useMutation({
    mutationFn: () => api.patch('/notifications/read-all'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const notifications = data?.data.data ?? [];
  const unread = data?.data.meta?.unreadCount ?? 0;

  return (
    <div className="relative group">
      <Link to="/notifications">
        <Button variant="ghost" size="icon" className="relative h-9 w-9 rounded-xl">
          <Bell className="h-4 w-4" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-primary text-[10px] font-bold text-primary-foreground flex items-center justify-center">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Button>
      </Link>
      <div className="absolute right-0 top-full mt-2 w-80 glass-card shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
        <div className="p-4 border-b border-border/50 flex items-center justify-between">
          <span className="font-medium text-sm">Notifications</span>
          {unread > 0 && (
            <button onClick={() => markAll.mutate()} className="text-xs text-primary hover:underline">
              Mark all read
            </button>
          )}
        </div>
        <div className="max-h-64 overflow-y-auto">
          {notifications.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground text-center">No notifications</p>
          ) : (
            notifications.map((n) => (
              <div key={n._id} className={cn('px-4 py-3 border-b border-border/30 last:border-0', !n.isRead && 'bg-primary/5')}>
                <p className="text-sm font-medium">{n.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
              </div>
            ))
          )}
        </div>
        <Link to="/notifications" className="block p-3 text-center text-xs text-primary hover:bg-accent/50">
          View all
        </Link>
      </div>
    </div>
  );
}
