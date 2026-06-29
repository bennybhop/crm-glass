import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import { ProtectedRoute } from './ProtectedRoute';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { LoginPage } from '@/features/auth/LoginPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { ClientsPage } from '@/features/clients/ClientsPage';
import { ClientDetailPage } from '@/features/clients/ClientDetailPage';
import { AppointmentsPage } from '@/features/appointments/AppointmentsPage';
import { CalendarPage } from '@/features/calendar/CalendarPage';
import { FinancePage } from '@/features/finance/FinancePage';
import { AnalyticsPage } from '@/features/analytics/AnalyticsPage';
import { UsersPage } from '@/features/users/UsersPage';
import { RolesPage } from '@/features/roles/RolesPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { CampaignsPage } from '@/features/campaigns/CampaignsPage';
import { NotificationsPage } from '@/features/notifications/NotificationsPage';
import { AutomationPage } from '@/features/automation/AutomationPage';
import { ServicesPage } from '@/features/services/ServicesPage';
import { EmployeesPage } from '@/features/employees/EmployeesPage';
import { BranchesPage } from '@/features/branches/BranchesPage';
import { PublicRegisterPage, PublicBookPage } from '@/features/public/PublicPages';
import { Toaster } from '@/components/Toaster';
import { useThemeStore } from '@/store/theme.store';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

function ThemeInitializer({ children }: { children: React.ReactNode }) {
  const theme = useThemeStore((s) => s.theme);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);
  return <>{children}</>;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeInitializer>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/register" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<PublicRegisterPage />} />
            <Route path="/book" element={<PublicBookPage />} />
            <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/clients" element={<ClientsPage />} />
              <Route path="/clients/:id" element={<ClientDetailPage />} />
              <Route path="/appointments" element={<AppointmentsPage />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/finance" element={<FinancePage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/campaigns" element={<CampaignsPage />} />
              <Route path="/automation" element={<AutomationPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/employees" element={<EmployeesPage />} />
              <Route path="/branches" element={<BranchesPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/roles" element={<RolesPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          <Toaster />
        </BrowserRouter>
      </ThemeInitializer>
    </QueryClientProvider>
  );
}
