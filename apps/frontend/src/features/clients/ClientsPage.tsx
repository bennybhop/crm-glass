import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Search, Phone, Mail, Upload, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import { ClientForm } from './ClientForm';
import { api } from '@/services/api';
import { toast } from '@/store/toast.store';
import type { Client, PaginatedResponse } from '@crm/shared';
import { ClientStatus } from '@crm/shared';
import { Users } from 'lucide-react';

const statusVariants: Record<ClientStatus, 'default' | 'success' | 'warning' | 'secondary' | 'destructive'> = {
  [ClientStatus.NEW]: 'default',
  [ClientStatus.ACTIVE]: 'success',
  [ClientStatus.INACTIVE]: 'secondary',
  [ClientStatus.VIP]: 'warning',
  [ClientStatus.DEBTOR]: 'destructive',
};

const filters = ['All', ...Object.values(ClientStatus)];

export function ClientsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dialogOpen, setDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['clients', search, statusFilter],
    queryFn: () =>
      api.get<PaginatedResponse<Client>>('/clients', {
        params: { search: search || undefined, status: statusFilter !== 'All' ? statusFilter : undefined },
      }),
  });

  const clients = data?.data.data ?? [];

  const handleExport = async () => {
    const res = await api.get<{ data: Client[] }>('/clients/export/all');
    const csv = ['fullName,phone,email,status,source'].concat(
      res.data.data.map((c) => `"${c.fullName}","${c.phone}","${c.email || ''}","${c.status}","${c.source || ''}"`),
    ).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'clients.csv';
    a.click();
    toast({ title: 'Export complete', variant: 'success' });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const text = ev.target?.result as string;
      const lines = text.split('\n').slice(1).filter(Boolean);
      const clients = lines.map((line) => {
        const [fullName, phone, email, , source] = line.split(',').map((s) => s.replace(/"/g, '').trim());
        return { fullName, phone, email: email || undefined, source: source || 'Import' };
      });
      await api.post('/clients/import', { clients });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      toast({ title: `Imported ${clients.length} clients`, variant: 'success' });
    };
    reader.readAsText(file);
  };

  return (
    <div>
      <PageHeader
        title="Clients"
        description="Manage your client database"
        icon={Users}
        action={
          <>
            <label className="cursor-pointer">
              <input type="file" accept=".csv" className="hidden" onChange={handleImport} />
              <span className="inline-flex items-center justify-center gap-2 h-9 rounded-xl px-3 text-sm font-medium border border-input bg-background hover:bg-accent transition-colors">
                <Upload className="h-4 w-4" />Import
              </span>
            </label>
            <Button variant="outline" size="sm" onClick={handleExport}><Download className="h-4 w-4" />Export</Button>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm"><Plus className="h-4 w-4" />Add Client</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>New Client</DialogTitle></DialogHeader>
                <ClientForm onSuccess={() => setDialogOpen(false)} />
              </DialogContent>
            </Dialog>
          </>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name, phone, email..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {filters.map((f) => (
            <Button key={f} variant={statusFilter === f ? 'default' : 'outline'} size="sm" onClick={() => setStatusFilter(f)}>{f}</Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{[...Array(6)].map((_, i) => <div key={i} className="glass-card h-44 animate-pulse" />)}</div>
      ) : clients.length === 0 ? (
        <EmptyState icon={Users} title="No clients yet" description="Add your first client or import from CSV" action={{ label: 'Add Client', onClick: () => setDialogOpen(true) }} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {clients.map((client, i) => (
            <motion.div key={client._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Link to={`/clients/${client._id}`}>
                <Card className="group hover:shadow-xl hover:border-primary/20 transition-all duration-300 cursor-pointer h-full">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-violet-500/90 to-purple-600 flex items-center justify-center text-white font-semibold text-sm group-hover:scale-105 transition-transform">
                        {client.fullName.charAt(0)}
                      </div>
                      <Badge variant={statusVariants[client.status]}>{client.status}</Badge>
                    </div>
                    <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">{client.fullName}</h3>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" />{client.phone}</div>
                      {client.email && <div className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" />{client.email}</div>}
                    </div>
                    {client.tags.length > 0 && (
                      <div className="flex gap-1 mt-3 flex-wrap">
                        {client.tags.slice(0, 3).map((tag) => <Badge key={tag} variant="outline" className="text-[10px]">{tag}</Badge>)}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
