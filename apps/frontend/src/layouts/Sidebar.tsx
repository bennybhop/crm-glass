import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Users, Calendar, CalendarDays, DollarSign, BarChart3,
  UserCog, Shield, Settings, LogOut, Moon, Sun, ChevronLeft, ChevronRight,
  Megaphone, Bell, Zap, Building2, Briefcase, Scissors,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAuthStore } from '@/store/auth.store';
import { useThemeStore } from '@/store/theme.store';
import { useSidebarStore } from '@/store/sidebar.store';
import { Button } from '@/components/ui/button';

const mainNav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/clients', icon: Users, label: 'Clients' },
  { to: '/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/calendar', icon: CalendarDays, label: 'Calendar' },
];

const businessNav = [
  { to: '/finance', icon: DollarSign, label: 'Finance' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/campaigns', icon: Megaphone, label: 'Campaigns' },
  { to: '/automation', icon: Zap, label: 'Automation' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
];

const adminNav = [
  { to: '/services', icon: Scissors, label: 'Services' },
  { to: '/employees', icon: Briefcase, label: 'Employees' },
  { to: '/branches', icon: Building2, label: 'Branches' },
  { to: '/users', icon: UserCog, label: 'Users' },
  { to: '/roles', icon: Shield, label: 'Roles' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

function NavSection({ items, collapsed, label }: { items: typeof mainNav; collapsed: boolean; label?: string }) {
  return (
    <div className="space-y-0.5">
      {!collapsed && label && (
        <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">{label}</p>
      )}
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200',
              isActive
                ? 'bg-primary/10 text-primary shadow-sm'
                : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
            )
          }
        >
          <item.icon className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span>{item.label}</span>}
        </NavLink>
      ))}
    </div>
  );
}

export function Sidebar() {
  const { collapsed, width, toggle } = useSidebarStore();
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();

  return (
    <motion.aside
      animate={{ width }}
      className="fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-border/40 bg-background/70 backdrop-blur-2xl"
    >
      <div className="flex h-14 items-center justify-between px-4 border-b border-border/40">
        {!collapsed && (
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <span className="text-white font-bold text-sm">C</span>
            </div>
            <span className="font-semibold tracking-tight">CRM Pro</span>
          </div>
        )}
        <Button variant="ghost" size="icon" onClick={toggle} className="h-8 w-8 rounded-lg">
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      <nav className="flex-1 space-y-4 p-3 overflow-y-auto scrollbar-thin">
        <NavSection items={mainNav} collapsed={collapsed} label="Main" />
        <NavSection items={businessNav} collapsed={collapsed} label="Business" />
        <NavSection items={adminNav} collapsed={collapsed} label="Admin" />
      </nav>

      <div className="border-t border-border/40 p-3 space-y-2">
        {!collapsed && user && (
          <div className="px-3 py-2 rounded-xl bg-muted/30">
            <p className="text-sm font-medium truncate">{user.firstName} {user.lastName}</p>
            <p className="text-[11px] text-muted-foreground truncate">{user.role.replace('_', ' ')}</p>
          </div>
        )}
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" onClick={toggleTheme} className="h-9 w-9 rounded-xl">
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={logout} className="h-9 w-9 rounded-xl text-muted-foreground hover:text-destructive">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </motion.aside>
  );
}
