import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DialogFooter } from '@/components/ui/dialog';
import { api } from '@/services/api';
import { toast } from '@/store/toast.store';
import { AppointmentStatus } from '@crm/shared';
import type { Client, Service, Employee } from '@crm/shared';

const schema = z.object({
  clientId: z.string().min(1),
  employeeId: z.string().min(1),
  serviceId: z.string().min(1),
  date: z.string().min(1),
  time: z.string().min(1),
  status: z.nativeEnum(AppointmentStatus).optional(),
});

type FormData = z.infer<typeof schema>;

interface AppointmentFormProps {
  onSuccess: () => void;
  defaultDate?: string;
}

export function AppointmentForm({ onSuccess, defaultDate }: AppointmentFormProps) {
  const queryClient = useQueryClient();

  const { data: clientsRes } = useQuery({ queryKey: ['clients-all'], queryFn: () => api.get('/clients', { params: { limit: 100 } }) });
  const { data: servicesRes } = useQuery({ queryKey: ['services'], queryFn: () => api.get<{ data: Service[] }>('/services') });
  const { data: employeesRes } = useQuery({ queryKey: ['employees'], queryFn: () => api.get<{ data: Employee[] }>('/employees') });

  const clients: Client[] = clientsRes?.data.data ?? [];
  const services = servicesRes?.data.data ?? [];
  const employees = employeesRes?.data.data ?? [];

  const { register, handleSubmit, setValue, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { date: defaultDate || new Date().toISOString().split('T')[0], time: '10:00', status: AppointmentStatus.NEW },
  });

  const selectedService = services.find((s) => s._id === watch('serviceId'));

  const mutation = useMutation({
    mutationFn: (data: FormData) => api.post('/appointments', { ...data, price: selectedService?.price || 0 }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      queryClient.invalidateQueries({ queryKey: ['calendar-appointments'] });
      toast({ title: 'Appointment created', variant: 'success' });
      onSuccess();
    },
    onError: () => toast({ title: 'Error creating appointment', variant: 'error' }),
  });

  return (
    <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label>Client</Label>
          <Select value={watch('clientId')} onValueChange={(v) => setValue('clientId', v)}>
            <SelectTrigger><SelectValue placeholder="Select client" /></SelectTrigger>
            <SelectContent>
              {clients.map((c) => <SelectItem key={c._id} value={c._id}>{c.fullName}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Service</Label>
          <Select value={watch('serviceId')} onValueChange={(v) => setValue('serviceId', v)}>
            <SelectTrigger><SelectValue placeholder="Select service" /></SelectTrigger>
            <SelectContent>
              {services.map((s) => <SelectItem key={s._id} value={s._id}>{s.name} — {s.price} ₽</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Specialist</Label>
          <Select value={watch('employeeId')} onValueChange={(v) => setValue('employeeId', v)}>
            <SelectTrigger><SelectValue placeholder="Select specialist" /></SelectTrigger>
            <SelectContent>
              {employees.map((e) => <SelectItem key={e._id} value={e._id}>{e.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Date</Label>
          <Input type="date" {...register('date')} />
        </div>
        <div className="space-y-2">
          <Label>Time</Label>
          <Input type="time" {...register('time')} />
        </div>
        <div className="space-y-2">
          <Label>Status</Label>
          <Select value={watch('status')} onValueChange={(v) => setValue('status', v as AppointmentStatus)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.values(AppointmentStatus).map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <DialogFooter>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Creating...' : 'Create Appointment'}
        </Button>
      </DialogFooter>
    </form>
  );
}
