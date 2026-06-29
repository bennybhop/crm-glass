import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, DollarSign, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';
import { api } from '@/services/api';
import { toast } from '@/store/toast.store';
import { formatCurrency, formatDate } from '@/utils/cn';

export function FinancePage() {
  const [payOpen, setPayOpen] = useState(false);
  const [expOpen, setExpOpen] = useState(false);
  const [payForm, setPayForm] = useState({ amount: 0, method: 'Card' });
  const [expForm, setExpForm] = useState({ title: '', amount: 0, category: 'Other' });
  const queryClient = useQueryClient();

  const { data: summaryResponse } = useQuery({
    queryKey: ['finance-summary'],
    queryFn: () => api.get<{ data: { revenue: number; expenses: number; profit: number } }>('/finance/summary'),
  });

  const { data: paymentsResponse } = useQuery({
    queryKey: ['payments'],
    queryFn: () => api.get('/finance/payments'),
  });

  const { data: expensesResponse } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => api.get('/finance/expenses'),
  });

  const createPayment = useMutation({
    mutationFn: () => api.post('/finance/payments', payForm),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['finance-summary'] });
      setPayOpen(false);
      toast({ title: 'Payment recorded', variant: 'success' });
    },
  });

  const createExpense = useMutation({
    mutationFn: () => api.post('/finance/expenses', expForm),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      queryClient.invalidateQueries({ queryKey: ['finance-summary'] });
      setExpOpen(false);
      toast({ title: 'Expense recorded', variant: 'success' });
    },
  });

  const summary = summaryResponse?.data.data;
  const payments = paymentsResponse?.data.data ?? [];
  const expenses = expensesResponse?.data.data ?? [];

  return (
    <div>
      <PageHeader title="Finance" description="Track revenue, expenses and payments" icon={DollarSign} />

      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <StatCard title="Revenue" value={summary?.revenue ?? 0} icon={DollarSign} format="currency" delay={0} />
        <StatCard title="Expenses" value={summary?.expenses ?? 0} icon={TrendingDown} format="currency" delay={0.1} />
        <StatCard title="Profit" value={summary?.profit ?? 0} icon={TrendingUp} format="currency" delay={0.2} />
      </div>

      <Tabs defaultValue="payments">
        <div className="flex items-center justify-between mb-4">
          <TabsList>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
          </TabsList>
          <div className="flex gap-2">
            <Dialog open={payOpen} onOpenChange={setPayOpen}>
              <DialogTrigger asChild><Button size="sm" variant="outline"><Plus className="h-4 w-4" />Payment</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Record Payment</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2"><Label>Amount (₽)</Label><Input type="number" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: +e.target.value })} /></div>
                  <div className="space-y-2"><Label>Method</Label>
                    <Select value={payForm.method} onValueChange={(v) => setPayForm({ ...payForm, method: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{['Card', 'Cash', 'Transfer', 'Online'].map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter><Button onClick={() => createPayment.mutate()}>Save</Button></DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog open={expOpen} onOpenChange={setExpOpen}>
              <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4" />Expense</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Record Expense</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2"><Label>Title</Label><Input value={expForm.title} onChange={(e) => setExpForm({ ...expForm, title: e.target.value })} /></div>
                  <div className="space-y-2"><Label>Amount (₽)</Label><Input type="number" value={expForm.amount} onChange={(e) => setExpForm({ ...expForm, amount: +e.target.value })} /></div>
                  <div className="space-y-2"><Label>Category</Label>
                    <Select value={expForm.category} onValueChange={(v) => setExpForm({ ...expForm, category: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{['Rent', 'Materials', 'Salary', 'Marketing', 'Other'].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter><Button onClick={() => createExpense.mutate()}>Save</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <TabsContent value="payments">
          <Card>
            <CardContent className="p-0">
              {payments.length === 0 ? (
                <p className="text-center py-12 text-muted-foreground text-sm">No payments yet</p>
              ) : (
                <div className="divide-y divide-border/50">
                  {payments.map((p: { _id: string; amount: number; method: string; date: string }, i: number) => (
                    <motion.div key={p._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                      className="flex items-center justify-between px-5 py-4">
                      <div>
                        <p className="font-medium">{formatCurrency(p.amount)}</p>
                        <p className="text-sm text-muted-foreground">{p.method}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{formatDate(p.date)}</span>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses">
          <Card>
            <CardContent className="p-0">
              {expenses.length === 0 ? (
                <p className="text-center py-12 text-muted-foreground text-sm">No expenses yet</p>
              ) : (
                <div className="divide-y divide-border/50">
                  {expenses.map((e: { _id: string; title: string; amount: number; category: string; date: string }, i: number) => (
                    <motion.div key={e._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                      className="flex items-center justify-between px-5 py-4">
                      <div>
                        <p className="font-medium">{e.title}</p>
                        <p className="text-sm text-muted-foreground">{e.category}</p>
                      </div>
                      <span className="font-medium text-destructive">-{formatCurrency(e.amount)}</span>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
