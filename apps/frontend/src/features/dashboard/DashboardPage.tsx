import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Users, Calendar, XCircle, TrendingUp, DollarSign, UserCheck } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { StatCard } from '@/components/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/PageHeader';
import { api } from '@/services/api';
import type { DashboardStats, ActivityItem, ChartDataPoint, SourceDataPoint } from '@crm/shared';
import { formatDate } from '@/utils/cn';
import { LayoutDashboard } from 'lucide-react';

export function DashboardPage() {
  const { data: statsResponse } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.get<{ success: boolean; data: DashboardStats }>('/analytics/dashboard'),
  });

  const { data: chartsResponse } = useQuery({
    queryKey: ['dashboard-charts'],
    queryFn: () => api.get<{ data: { chartData: ChartDataPoint[]; sourceData: SourceDataPoint[] } }>('/analytics/charts'),
  });

  const { data: activityResponse } = useQuery({
    queryKey: ['activity'],
    queryFn: () => api.get<{ data: ActivityItem[] }>('/activity'),
  });

  const stats = statsResponse?.data.data;
  const chartData = chartsResponse?.data.data?.chartData ?? [];
  const sourceData = chartsResponse?.data.data?.sourceData ?? [];
  const activities = activityResponse?.data.data ?? [];

  return (
    <div>
      <PageHeader title="Dashboard" description="Overview of your business performance" icon={LayoutDashboard} />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-8">
        <StatCard title="New Clients" value={stats?.newClients ?? 0} icon={Users} delay={0} />
        <StatCard title="Appointments" value={stats?.appointments ?? 0} icon={Calendar} delay={0.05} />
        <StatCard title="Cancellations" value={stats?.cancellations ?? 0} icon={XCircle} delay={0.1} />
        <StatCard title="Profit" value={stats?.profit ?? 0} icon={TrendingUp} format="currency" delay={0.15} />
        <StatCard title="Revenue" value={stats?.revenue ?? 0} icon={DollarSign} format="currency" delay={0.2} />
        <StatCard title="Active Users" value={stats?.activeUsers ?? 0} icon={UserCheck} delay={0.25} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        <Card>
          <CardHeader><CardTitle className="text-base">Appointments & Revenue</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }} />
                <Area type="monotone" dataKey="revenue" stroke="hsl(262, 83%, 58%)" strokeWidth={2} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Client Sources</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={sourceData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }} />
                <Bar dataKey="value" fill="hsl(262, 83%, 58%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Recent Activity</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-1">
            {activities.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">No recent activity</p>
            ) : (
              activities.map((item, i) => (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center justify-between py-3 px-2 rounded-xl hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    <div>
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">{formatDate(item.createdAt)}</span>
                </motion.div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
