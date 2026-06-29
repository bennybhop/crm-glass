import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Scissors, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { PageHeader } from '@/components/PageHeader';
import { api } from '@/services/api';
import { toast } from '@/store/toast.store';
import { formatCurrency } from '@/utils/cn';
import type { Service } from '@crm/shared';

export function ServicesPage() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', duration: 60, price: 0, color: '#6366f1' });
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['services'],
    queryFn: () => api.get<{ data: Service[] }>('/services'),
  });

  const create = useMutation({
    mutationFn: () => api.post('/services', form),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['services'] }); setOpen(false); toast({ title: 'Service created', variant: 'success' }); },
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/services/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['services'] }); toast({ title: 'Deleted', variant: 'success' }); },
  });

  const services = data?.data.data ?? [];

  return (
    <div>
      <PageHeader title="Services" description="Manage services and pricing" icon={Scissors}
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4" />Add Service</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New Service</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Duration (min)</Label><Input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: +e.target.value })} /></div>
                  <div className="space-y-2"><Label>Price (₽)</Label><Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: +e.target.value })} /></div>
                </div>
                <div className="space-y-2"><Label>Color</Label><Input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="h-10 w-full" /></div>
              </div>
              <DialogFooter><Button onClick={() => create.mutate()}>Create</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{[...Array(4)].map((_, i) => <div key={i} className="glass-card h-28 animate-pulse" />)}</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <motion.div key={s._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Card>
                <CardContent className="p-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl" style={{ backgroundColor: `${s.color}25` }}>
                      <div className="h-full w-full rounded-xl flex items-center justify-center"><Scissors className="h-4 w-4" style={{ color: s.color }} /></div>
                    </div>
                    <div>
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-sm text-muted-foreground">{s.duration} min · {formatCurrency(s.price)}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="text-destructive h-8 w-8" onClick={() => remove.mutate(s._id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
