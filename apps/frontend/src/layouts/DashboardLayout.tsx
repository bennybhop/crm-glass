import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { NotificationBell } from '@/components/NotificationBell';
import { useSidebarStore } from '@/store/sidebar.store';

export function DashboardLayout() {
  const width = useSidebarStore((s) => s.width);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/[0.03]">
      <Sidebar />
      <div className="min-h-screen transition-all duration-300" style={{ marginLeft: width }}>
        <header className="sticky top-0 z-30 flex h-14 items-center justify-end gap-2 px-6 lg:px-8 border-b border-border/40 bg-background/60 backdrop-blur-xl">
          <NotificationBell />
        </header>
        <main className="p-6 lg:p-8 max-w-[1600px]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
