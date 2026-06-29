import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import { AppointmentForm } from './AppointmentForm';
import { api } from '@/services/api';
import type { Appointment, PaginatedResponse } from '@crm/shared';
import { AppointmentStatus } from '@crm/shared';
import { formatCurrency, formatDate } from '@/utils/cn';

const statusColors: Record<AppointmentStatus, 'default' | 'success' | 'secondary' | 'destructive'> = {
  [AppointmentStatus.NEW]: 'default',
  [AppointmentStatus.CONFIRMED]: 'success',
  [AppointmentStatus.COMPLETED]: 'secondary',
  [AppointmentStatus.CANCELLED]: 'destructive',
};

interface PopulatedAppointment extends Appointment {
  clientId?: { fullName: string };
  employeeId?: { name: string };
  serviceId?: { name: string; color: string };
}

export function AppointmentsPage() {
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['appointments'],
    queryFn: () => api.get<PaginatedResponse<PopulatedAppointment>>('/appointments'),
  });

  const appointments = data?.data.data ?? [];

  return (
    <div>
      <PageHeader
        title="Appointments"
        description="Manage all bookings and schedules"
        icon={Calendar}
        action={
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4" />New Appointment</Button></DialogTrigger>
            <DialogContent><DialogHeader><DialogTitle>New Appointment</DialogTitle></DialogHeader><AppointmentForm onSuccess={() => setDialogOpen(false)} /></DialogContent>
          </Dialog>
        }
      />

      {isLoading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="glass-card h-20 animate-pulse" />)}</div>
      ) : appointments.length === 0 ? (
        <EmptyState icon={Calendar} title="No appointments" description="Create your first booking" action={{ label: 'New Appointment', onClick: () => setDialogOpen(true) }} />
      ) : (
        <div className="space-y-2">
          {appointments.map((apt, i) => (
            <motion.div key={apt._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${(apt.serviceId as { color?: string })?.color || '#6366f1'}20` }}>
                      <Calendar className="h-5 w-5" style={{ color: (apt.serviceId as { color?: string })?.color || '#6366f1' }} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium truncate">{(apt.clientId as { fullName?: string })?.fullName || 'Client'} — {(apt.serviceId as { name?: string })?.name || 'Service'}</p>
                      <p className="text-sm text-muted-foreground">{formatDate(apt.date)} at {apt.time} · {(apt.employeeId as { name?: string })?.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-medium hidden sm:block">{formatCurrency(apt.price)}</span>
                    <Badge variant={statusColors[apt.status]}>{apt.status}</Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
