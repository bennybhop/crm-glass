import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Zap, Mail, MessageSquare, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/PageHeader';
import { api } from '@/services/api';
import type { AutomationRule } from '@crm/shared';
import { cn } from '@/utils/cn';

const channelIcons: Record<string, typeof Mail> = { email: Mail, sms: Smartphone, telegram: MessageSquare };

const triggerLabels: Record<string, string> = {
  after_registration: 'After registration',
  day_before_appointment: 'Day before appointment',
  after_visit: 'After visit',
  month_after_visit: 'Month after visit',
  on_birthday: 'On birthday',
};

export function AutomationPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['automation'],
    queryFn: () => api.get<{ data: AutomationRule[] }>('/automation'),
  });

  const toggle = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.patch(`/automation/${id}`, { isActive }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['automation'] }),
  });

  const rules = data?.data.data ?? [];

  return (
    <div>
      <PageHeader title="Automation" description="Automatic messaging scenarios" icon={Zap} />

      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="glass-card h-24 animate-pulse" />)}</div>
      ) : (
        <div className="space-y-3">
          {rules.map((rule, i) => {
            const Icon = channelIcons[rule.channel] || Mail;
            return (
              <motion.div key={rule._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className={cn(!rule.isActive && 'opacity-60')}>
                  <CardContent className="p-5 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{rule.name}</h3>
                          <Badge variant={rule.isActive ? 'success' : 'secondary'}>{rule.isActive ? 'Active' : 'Paused'}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{triggerLabels[rule.trigger] || rule.trigger} · {rule.channel}</p>
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-1">{rule.message}</p>
                      </div>
                    </div>
                    <Button
                      variant={rule.isActive ? 'outline' : 'default'}
                      size="sm"
                      onClick={() => toggle.mutate({ id: rule._id, isActive: !rule.isActive })}
                    >
                      {rule.isActive ? 'Pause' : 'Activate'}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
