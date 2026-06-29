import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/PageHeader';
import { api } from '@/services/api';

interface Role {
  id: string;
  name: string;
  description: string;
}

export function RolesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: () => api.get<{ success: boolean; data: Role[] }>('/roles'),
  });

  const roles = data?.data.data ?? [];

  return (
    <div>
      <PageHeader title="Roles" description="User roles and access levels" icon={Shield} />

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">{[...Array(4)].map((_, i) => <div key={i} className="glass-card h-32 animate-pulse" />)}</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {roles.map((role, i) => (
            <motion.div key={role.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Shield className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{role.name.replace(/_/g, ' ')}</h3>
                        <Badge variant="outline">{role.id}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{role.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
