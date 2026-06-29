import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Building2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { PageHeader } from '@/components/PageHeader';
import { api } from '@/services/api';
import { toast } from '@/store/toast.store';
import type { Branch } from '@crm/shared';

export function BranchesPage() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', address: '', phone: '' });
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['branches'],
    queryFn: () => api.get<{ data: Branch[] }>('/branches'),
  });

  const create = useMutation({
    mutationFn: () => api.post('/branches', form),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['branches'] }); setOpen(false); toast({ title: 'Branch created', variant: 'success' }); },
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/branches/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['branches'] }),
  });

  const branches = data?.data.data ?? [];

  return (
    <div>
      <PageHeader title="Branches" description="Manage office locations" icon={Building2}
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4" />Add Branch</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New Branch</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div className="space-y-2"><Label>Address</Label><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
                <div className="space-y-2"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              </div>
              <DialogFooter><Button onClick={() => create.mutate()}>Create</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">{[...Array(2)].map((_, i) => <div key={i} className="glass-card h-28 animate-pulse" />)}</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {branches.map((b, i) => (
            <motion.div key={b._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card>
                <CardContent className="p-5 flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center"><Building2 className="h-5 w-5 text-primary" /></div>
                    <div>
                      <p className="font-semibold">{b.name}</p>
                      <p className="text-sm text-muted-foreground mt-1">{b.address}</p>
                      <p className="text-sm text-muted-foreground">{b.phone}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="text-destructive h-8 w-8" onClick={() => remove.mutate(b._id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
