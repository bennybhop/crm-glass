import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Phone, Mail, MessageCircle, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ClientForm } from './ClientForm';
import { api } from '@/services/api';
import type { Client } from '@crm/shared';
import { formatCurrency } from '@/utils/cn';

export function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [editOpen, setEditOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['client', id],
    queryFn: () => api.get<{ success: boolean; data: Client }>(`/clients/${id}`),
    enabled: !!id,
  });

  const client = data?.data.data;

  if (isLoading) return <div className="glass-card h-96 animate-pulse" />;

  if (!client) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Client not found</p>
        <Link to="/clients"><Button variant="link">Back to clients</Button></Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-8">
        <Link to="/clients"><Button variant="ghost" size="icon" className="rounded-xl"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{client.fullName}</h1>
            <Badge>{client.status}</Badge>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}><Pencil className="h-4 w-4" />Edit</Button>
      </div>

      <Tabs defaultValue="info">
        <TabsList className="mb-6">
          <TabsTrigger value="info">Info</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="finance">Finance</TabsTrigger>
        </TabsList>

        <TabsContent value="info">
          <div className="grid gap-6 lg:grid-cols-3">
            <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2">
              <Card>
                <CardHeader><CardTitle className="text-base">Contact</CardTitle></CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-3"><Phone className="h-4 w-4 text-muted-foreground" /><span>{client.phone}</span></div>
                  {client.email && <div className="flex items-center gap-3"><Mail className="h-4 w-4 text-muted-foreground" /><span>{client.email}</span></div>}
                  {client.telegram && <div className="flex items-center gap-3"><MessageCircle className="h-4 w-4 text-muted-foreground" /><span>{client.telegram}</span></div>}
                  {client.source && <div><span className="text-muted-foreground text-sm">Source: </span>{client.source}</div>}
                </CardContent>
              </Card>
              {client.notes && (
                <Card className="mt-4">
                  <CardHeader><CardTitle className="text-base">Notes</CardTitle></CardHeader>
                  <CardContent><p className="text-muted-foreground">{client.notes}</p></CardContent>
                </Card>
              )}
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <Card>
                <CardHeader><CardTitle className="text-base">Balance</CardTitle></CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{formatCurrency(client.balance)}</p>
                  <p className="text-sm text-muted-foreground mt-1">Bonus: {formatCurrency(client.bonus)}</p>
                </CardContent>
              </Card>
              {client.tags.length > 0 && (
                <Card>
                  <CardHeader><CardTitle className="text-base">Tags</CardTitle></CardHeader>
                  <CardContent className="flex flex-wrap gap-2">
                    {client.tags.map((tag) => <Badge key={tag} variant="outline">{tag}</Badge>)}
                  </CardContent>
                </Card>
              )}
            </motion.div>
          </div>
        </TabsContent>

        <TabsContent value="history">
          <Card><CardContent className="py-12 text-center text-muted-foreground text-sm">Appointment and action history will appear here</CardContent></Card>
        </TabsContent>

        <TabsContent value="finance">
          <Card><CardContent className="py-12 text-center text-muted-foreground text-sm">Payment history for this client</CardContent></Card>
        </TabsContent>
      </Tabs>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Client</DialogTitle></DialogHeader>
          <ClientForm client={client} onSuccess={() => setEditOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
