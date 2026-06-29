import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PageHeader } from '@/components/PageHeader';
import { api } from '@/services/api';
import { toast } from '@/store/toast.store';
import type { SettingsData } from '@crm/shared';

export function SettingsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<SettingsData>({ companyName: '', companyEmail: '', companyPhone: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api.get<{ data: SettingsData }>('/settings'),
  });

  useEffect(() => {
    if (data?.data.data) setForm(data.data.data);
  }, [data]);

  const save = useMutation({
    mutationFn: () => api.patch('/settings', form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast({ title: 'Settings saved', variant: 'success' });
    },
  });

  if (isLoading) return <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="glass-card h-48 animate-pulse" />)}</div>;

  return (
    <div>
      <PageHeader title="Settings" description="Configure your CRM system" icon={Settings} />

      <div className="space-y-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Company</CardTitle>
            <CardDescription>Basic company information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Company Name</Label><Input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></div>
            <div className="space-y-2"><Label>Email</Label><Input value={form.companyEmail || ''} onChange={(e) => setForm({ ...form, companyEmail: e.target.value })} /></div>
            <div className="space-y-2"><Label>Phone</Label><Input value={form.companyPhone || ''} onChange={(e) => setForm({ ...form, companyPhone: e.target.value })} /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Integrations</CardTitle>
            <CardDescription>SMTP, Telegram, SMS settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>SMTP Host</Label><Input placeholder="smtp.example.com" defaultValue={form.smtp?.host} onChange={(e) => setForm({ ...form, smtp: { ...form.smtp, host: e.target.value } })} /></div>
            <div className="space-y-2"><Label>Telegram Bot Token</Label><Input type="password" placeholder="••••••••" defaultValue={form.integrations?.telegram} onChange={(e) => setForm({ ...form, integrations: { ...form.integrations, telegram: e.target.value } })} /></div>
          </CardContent>
        </Card>

        <Button onClick={() => save.mutate()} disabled={save.isPending}>
          <Save className="h-4 w-4" />{save.isPending ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </div>
  );
}
