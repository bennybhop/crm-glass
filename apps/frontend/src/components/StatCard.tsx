import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { cn, formatCurrency } from '@/utils/cn';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: number;
  format?: 'number' | 'currency';
  delay?: number;
}

export function StatCard({ title, value, icon: Icon, trend, format = 'number', delay = 0 }: StatCardProps) {
  const displayValue = format === 'currency' ? formatCurrency(Number(value)) : value;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <div className="glass-card p-6 hover:shadow-xl transition-shadow duration-300">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold tracking-tight">{displayValue}</p>
            {trend !== undefined && (
              <p className={cn('text-xs font-medium', trend >= 0 ? 'text-emerald-500' : 'text-red-500')}>
                {trend >= 0 ? '+' : ''}{trend}% vs last month
              </p>
            )}
          </div>
          <div className="rounded-xl bg-primary/10 p-3">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
