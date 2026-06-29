import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DndContext, DragEndEvent, useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/PageHeader';
import { api } from '@/services/api';
import { toast } from '@/store/toast.store';
import { AppointmentStatus } from '@crm/shared';
import { cn } from '@/utils/cn';

const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const hours = Array.from({ length: 10 }, (_, i) => 9 + i);

const statusStyles: Record<string, string> = {
  NEW: 'bg-blue-500',
  CONFIRMED: 'bg-emerald-500',
  COMPLETED: 'bg-zinc-400',
  CANCELLED: 'bg-red-500',
};

interface Apt {
  _id: string;
  date: string;
  time: string;
  status: string;
  clientId?: { fullName: string };
  serviceId?: { name: string };
}

function DraggableApt({ apt }: { apt: Apt }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: apt._id });
  const style = transform ? { transform: CSS.Translate.toString(transform) } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={cn(
        'rounded-lg px-2 py-1 text-[11px] text-white cursor-grab active:cursor-grabbing truncate',
        statusStyles[apt.status] || 'bg-primary',
        isDragging && 'opacity-50 shadow-lg z-50',
      )}
    >
      {(apt.clientId as { fullName?: string })?.fullName || 'Booking'}
    </div>
  );
}

function DropCell({ id, apt, children }: { id: string; apt?: Apt; children?: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className={cn('bg-background p-1 min-h-[44px] border border-border/20 transition-colors', isOver && 'bg-primary/10 ring-1 ring-primary/30')}>
      {apt ? <DraggableApt apt={apt} /> : children}
    </div>
  );
}

export function CalendarPage() {
  const [weekOffset, setWeekOffset] = useState(0);
  const queryClient = useQueryClient();

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1 + weekOffset * 7);

  const { data } = useQuery({
    queryKey: ['calendar-appointments', weekOffset],
    queryFn: () => api.get<{ data: Apt[] }>('/appointments', { params: { limit: 100 } }),
  });

  const appointments = data?.data.data ?? [];

  const updateMutation = useMutation({
    mutationFn: ({ id, date, time }: { id: string; date: string; time: string }) =>
      api.patch(`/appointments/${id}`, { date, time }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-appointments'] });
      toast({ title: 'Appointment moved', variant: 'success' });
    },
  });

  const getCellApt = (dayIdx: number, hour: number) => {
    const cellDate = new Date(weekStart);
    cellDate.setDate(cellDate.getDate() + dayIdx);
    const dateStr = cellDate.toISOString().split('T')[0];
    return appointments.find((a) => {
      const aptDate = new Date(a.date).toISOString().split('T')[0];
      const aptHour = parseInt(a.time.split(':')[0], 10);
      return aptDate === dateStr && aptHour === hour;
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const [dayIdx, hour] = (over.id as string).split('-').map(Number);
    const cellDate = new Date(weekStart);
    cellDate.setDate(cellDate.getDate() + dayIdx);
    updateMutation.mutate({
      id: active.id as string,
      date: cellDate.toISOString(),
      time: `${hour.toString().padStart(2, '0')}:00`,
    });
  };

  return (
    <div>
      <PageHeader
        title="Calendar"
        description="Drag appointments to reschedule"
        icon={CalendarDays}
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => setWeekOffset((w) => w - 1)}><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="outline" size="sm" onClick={() => setWeekOffset(0)}>Today</Button>
            <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => setWeekOffset((w) => w + 1)}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        }
      />

      <div className="flex gap-4 flex-wrap mb-6">
        {Object.entries({ New: 'bg-blue-500', Confirmed: 'bg-emerald-500', Completed: 'bg-zinc-400', Cancelled: 'bg-red-500' }).map(([label, color]) => (
          <div key={label} className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className={cn('h-2.5 w-2.5 rounded-full', color)} />{label}
          </div>
        ))}
      </div>

      <Card>
        <CardContent className="p-4 overflow-x-auto">
          <DndContext onDragEnd={handleDragEnd}>
            <div className="min-w-[800px] grid grid-cols-8 gap-px bg-border/50 rounded-xl overflow-hidden">
              <div className="bg-muted/50 p-2" />
              {dayNames.map((d, i) => {
                const dDate = new Date(weekStart);
                dDate.setDate(dDate.getDate() + i);
                return (
                  <div key={d} className="bg-muted/50 p-2 text-center">
                    <p className="text-xs font-medium">{d}</p>
                    <p className="text-[10px] text-muted-foreground">{dDate.getDate()}</p>
                  </div>
                );
              })}
              {hours.flatMap((hour) => [
                <div key={`h-${hour}`} className="bg-muted/50 p-2 text-[11px] text-muted-foreground flex items-center">{hour}:00</div>,
                ...dayNames.map((_, dayIdx) => {
                  const apt = getCellApt(dayIdx, hour);
                  return (
                    <DropCell key={`${dayIdx}-${hour}`} id={`${dayIdx}-${hour}`} apt={apt} />
                  );
                }),
              ])}
            </div>
          </DndContext>
        </CardContent>
      </Card>
    </div>
  );
}
