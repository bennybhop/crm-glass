import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Megaphone, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import { api } from '@/services/api';
import { toast } from '@/store/toast.store';
import type { Campaign, PaginatedResponse } from '@crm/shared';
import { CampaignStatus } from '@crm/shared';

export function CampaignsPage() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', audience: 'All clients', message: '', status: CampaignStatus.DRAFT });
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['campaigns'],
    queryFn: () => api.get<PaginatedResponse<Campaign>>('/campaigns'),
  });

  const create = useMutation({
    mutationFn: () => api.post('/campaigns', form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      setOpen(false);
      setForm({ name: '', audience: 'All clients', message: '', status: CampaignStatus.DRAFT });
      toast({ title: 'Campaign created', variant: 'success' });
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/campaigns/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      toast({ title: 'Campaign deleted', variant: 'success' });
    },
  });

  const campaigns = data?.data.data ?? [];

  const statusVariant = (s: CampaignStatus) => {
    const map: Record<CampaignStatus, 'default' | 'success' | 'warning' | 'secondary' | 'destructive'> = {
      [CampaignStatus.DRAFT]: 'secondary',
      [CampaignStatus.SCHEDULED]: 'warning',
      [CampaignStatus.SENDING]: 'default',
      [CampaignStatus.COMPLETED]: 'success',
      [CampaignStatus.CANCELLED]: 'destructive',
    };
    return map[s];
  };

  return (
    <div>
      <PageHeader
        title="Campaigns"
        description="Email, SMS and messaging campaigns"
        icon={Megaphone}
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4" />New Campaign</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create Campaign</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div className="space-y-2"><Label>Audience</Label>
                  <Select value={form.audience} onValueChange={(v) => setForm({ ...form, audience: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['All clients', 'New clients', 'VIP', 'Inactive'].map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Message</Label><Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={4} /></div>
              </div>
              <DialogFooter><Button onClick={() => create.mutate()} disabled={create.isPending}>Create</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">{[...Array(4)].map((_, i) => <div key={i} className="glass-card h-36 animate-pulse" />)}</div>
      ) : campaigns.length === 0 ? (
        <EmptyState icon={Megaphone} title="No campaigns" description="Create your first marketing campaign" action={{ label: 'New Campaign', onClick: () => setOpen(true) }} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {campaigns.map((c, i) => (
            <motion.div key={c._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold">{c.name}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">Audience: {c.audience}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={statusVariant(c.status)}>{c.status}</Badge>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => remove.mutate(c._id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{c.message}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
