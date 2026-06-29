import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { BarChart3, Download, Users, Percent, DollarSign, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatCard } from '@/components/StatCard';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { api } from '@/services/api';
import { toast } from '@/store/toast.store';

export function AnalyticsPage() {
  const { data } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => api.get<{ data: Record<string, number> }>('/analytics'),
  });

  const analytics = data?.data.data;

  const handleExport = () => {
    const csv = `Metric,Value\nTotal Clients,${analytics?.totalClients ?? 0}\nActive Clients,${analytics?.activeClients ?? 0}\nConversion Rate,${(analytics?.conversionRate ?? 0).toFixed(1)}%\nAverage Check,${analytics?.averageCheck ?? 0}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'analytics-report.csv';
    a.click();
    toast({ title: 'Report exported', variant: 'success' });
  };

  return (
    <div>
      <PageHeader title="Analytics" description="Business insights and performance metrics" icon={BarChart3}
        action={<Button variant="outline" size="sm" onClick={handleExport}><Download className="h-4 w-4" />Export CSV</Button>}
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard title="Total Clients" value={analytics?.totalClients ?? 0} icon={Users} delay={0} />
        <StatCard title="Conversion Rate" value={`${(analytics?.conversionRate ?? 0).toFixed(1)}%`} icon={Percent} delay={0.1} />
        <StatCard title="Average Check" value={analytics?.averageCheck ?? 0} icon={DollarSign} format="currency" delay={0.2} />
        <StatCard title="Active Clients" value={analytics?.activeClients ?? 0} icon={RefreshCw} delay={0.3} />
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Reports</CardTitle></CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2">
            {['Profit Report', 'Conversion Report', 'Employee Performance', 'Client Retention'].map((report, i) => (
              <motion.div
                key={report}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between p-4 rounded-xl border border-border/50 hover:bg-muted/30 cursor-pointer transition-colors"
                onClick={handleExport}
              >
                <span className="text-sm font-medium">{report}</span>
                <Download className="h-4 w-4 text-muted-foreground" />
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
