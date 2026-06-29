import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DialogFooter } from '@/components/ui/dialog';
import { api } from '@/services/api';
import { toast } from '@/store/toast.store';
import { ClientStatus } from '@crm/shared';
import type { Client } from '@crm/shared';

const schema = z.object({
  fullName: z.string().min(2, 'Required'),
  phone: z.string().min(5, 'Required'),
  email: z.string().email().optional().or(z.literal('')),
  telegram: z.string().optional(),
  whatsapp: z.string().optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
  status: z.nativeEnum(ClientStatus).optional(),
  tags: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface ClientFormProps {
  client?: Client;
  onSuccess: () => void;
}

export function ClientForm({ client, onSuccess }: ClientFormProps) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: client ? {
      fullName: client.fullName,
      phone: client.phone,
      email: client.email || '',
      telegram: client.telegram || '',
      whatsapp: client.whatsapp || '',
      source: client.source || '',
      notes: client.notes || '',
      status: client.status,
      tags: client.tags.join(', '),
    } : { status: ClientStatus.NEW },
  });

  const mutation = useMutation({
    mutationFn: (data: FormData) => {
      const payload = {
        ...data,
        email: data.email || undefined,
        tags: data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      };
      return client
        ? api.patch(`/clients/${client._id}`, payload)
        : api.post('/clients', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['client', client?._id] });
      toast({ title: client ? 'Client updated' : 'Client created', variant: 'success' });
      onSuccess();
    },
    onError: () => toast({ title: 'Error saving client', variant: 'error' }),
  });

  return (
    <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label>Full Name</Label>
          <Input {...register('fullName')} placeholder="John Doe" />
          {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
        </div>
        <div className="space-y-2">
          <Label>Phone</Label>
          <Input {...register('phone')} placeholder="+7 (999) 123-45-67" />
        </div>
        <div className="space-y-2">
          <Label>Email</Label>
          <Input {...register('email')} type="email" placeholder="email@example.com" />
        </div>
        <div className="space-y-2">
          <Label>Telegram</Label>
          <Input {...register('telegram')} placeholder="@username" />
        </div>
        <div className="space-y-2">
          <Label>WhatsApp</Label>
          <Input {...register('whatsapp')} />
        </div>
        <div className="space-y-2">
          <Label>Source</Label>
          <Input {...register('source')} placeholder="Website, Referral..." />
        </div>
        <div className="space-y-2">
          <Label>Status</Label>
          <Select value={watch('status')} onValueChange={(v) => setValue('status', v as ClientStatus)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.values(ClientStatus).map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Tags (comma separated)</Label>
          <Input {...register('tags')} placeholder="vip, regular" />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Notes</Label>
          <Textarea {...register('notes')} placeholder="Additional notes..." />
        </div>
      </div>
      <DialogFooter>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Saving...' : client ? 'Update' : 'Create'}
        </Button>
      </DialogFooter>
    </form>
  );
}
