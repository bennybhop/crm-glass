import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle, Calendar, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { api } from '@/services/api';
import { useQuery } from '@tanstack/react-query';
import type { Service, Employee } from '@crm/shared';

const registerSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(5),
  email: z.string().email().optional().or(z.literal('')),
});

const bookSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(5),
  email: z.string().email().optional().or(z.literal('')),
  serviceId: z.string().min(1),
  employeeId: z.string().min(1),
  date: z.string().min(1),
  time: z.string().min(1),
});

export function PublicRegisterPage() {
  const [done, setDone] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(registerSchema) });

  const mutation = useMutation({
    mutationFn: (data: z.infer<typeof registerSchema>) =>
      api.post('/public/register', { ...data, source: 'Website' }),
    onSuccess: () => setDone(true),
  });

  if (done) {
    return (
      <PublicLayout>
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-12">
          <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Registration complete!</h2>
          <p className="text-muted-foreground mb-6">You are now in our client database.</p>
          <Link to="/book"><Button>Book an appointment <ArrowRight className="h-4 w-4" /></Button></Link>
        </motion.div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <UserPlus className="h-10 w-10 text-primary mx-auto mb-3" />
          <h1 className="text-2xl font-bold">Register</h1>
          <p className="text-muted-foreground mt-1">Create your client profile</p>
        </div>
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
              <div className="space-y-2"><Label>Full Name</Label><Input {...register('fullName')} /></div>
              <div className="space-y-2"><Label>Phone</Label><Input {...register('phone')} /></div>
              <div className="space-y-2"><Label>Email</Label><Input {...register('email')} type="email" /></div>
              {errors.fullName && <p className="text-xs text-destructive">Please fill required fields</p>}
              <Button type="submit" className="w-full" disabled={mutation.isPending}>{mutation.isPending ? 'Registering...' : 'Register'}</Button>
            </form>
          </CardContent>
        </Card>
        <p className="text-center text-sm text-muted-foreground mt-4">
          Already registered? <Link to="/book" className="text-primary hover:underline">Book now</Link>
        </p>
      </div>
    </PublicLayout>
  );
}

export function PublicBookPage() {
  const [done, setDone] = useState(false);
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(bookSchema),
    defaultValues: { date: new Date().toISOString().split('T')[0], time: '10:00' },
  });

  const { data: servicesRes } = useQuery({ queryKey: ['pub-services'], queryFn: () => api.get<{ data: Service[] }>('/public/services') });
  const { data: employeesRes } = useQuery({
    queryKey: ['pub-employees', watch('serviceId')],
    queryFn: () => api.get<{ data: Employee[] }>('/public/employees', { params: { serviceId: watch('serviceId') || undefined } }),
    enabled: !!watch('serviceId'),
  });

  const services = servicesRes?.data.data ?? [];
  const employees = employeesRes?.data.data ?? [];

  const mutation = useMutation({
    mutationFn: (data: z.infer<typeof bookSchema>) => api.post('/public/book', data),
    onSuccess: () => setDone(true),
  });

  if (done) {
    return (
      <PublicLayout>
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-12">
          <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Booking confirmed!</h2>
          <p className="text-muted-foreground">We will contact you shortly.</p>
        </motion.div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <Calendar className="h-10 w-10 text-primary mx-auto mb-3" />
          <h1 className="text-2xl font-bold">Book Online</h1>
          <p className="text-muted-foreground mt-1">Choose service, specialist and time</p>
        </div>
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
              <div className="space-y-2"><Label>Full Name</Label><Input {...register('fullName')} /></div>
              <div className="space-y-2"><Label>Phone</Label><Input {...register('phone')} /></div>
              <div className="space-y-2"><Label>Service</Label>
                <Select value={watch('serviceId')} onValueChange={(v) => setValue('serviceId', v)}>
                  <SelectTrigger><SelectValue placeholder="Select service" /></SelectTrigger>
                  <SelectContent>{services.map((s) => <SelectItem key={s._id} value={s._id}>{s.name} — {s.price} ₽</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Specialist</Label>
                <Select value={watch('employeeId')} onValueChange={(v) => setValue('employeeId', v)}>
                  <SelectTrigger><SelectValue placeholder="Select specialist" /></SelectTrigger>
                  <SelectContent>{employees.map((e) => <SelectItem key={e._id} value={e._id}>{e.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Date</Label><Input type="date" {...register('date')} /></div>
                <div className="space-y-2"><Label>Time</Label><Input type="time" {...register('time')} /></div>
              </div>
              {Object.keys(errors).length > 0 && <p className="text-xs text-destructive">Please fill all fields</p>}
              <Button type="submit" className="w-full" disabled={mutation.isPending}>{mutation.isPending ? 'Booking...' : 'Confirm Booking'}</Button>
            </form>
          </CardContent>
        </Card>
        <p className="text-center text-sm text-muted-foreground mt-4">
          New client? <Link to="/register" className="text-primary hover:underline">Register first</Link>
        </p>
      </div>
    </PublicLayout>
  );
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50/80 via-background to-purple-50/50 dark:from-violet-950/20 dark:via-background dark:to-purple-950/10">
      <header className="flex items-center justify-between p-6 max-w-4xl mx-auto">
        <Link to="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">C</span>
          </div>
          <span className="font-semibold">CRM Pro</span>
        </Link>
        <Link to="/login"><Button variant="outline" size="sm">Staff Login</Button></Link>
      </header>
      <main className="px-6 pb-12">{children}</main>
    </div>
  );
}
