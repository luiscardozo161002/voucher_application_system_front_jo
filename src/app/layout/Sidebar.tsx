import { motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { cn } from '@/shared/lib/cn';
import {
  LayoutDashboard, FileText, Users, Truck, UserCircle, ClipboardList, Trash2,
} from 'lucide-react';
import { useAuthStore } from '@/entities/auth.store';
import { i18n } from '@/shared/i18n';

const links = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/requests', label: 'Solicitudes', icon: FileText },
  { to: '/app/suppliers', label: 'Proveedores', icon: Truck },
  { to: '/app/workers', label: 'Trabajadores', icon: Users },
  { to: '/app/trash',   label: 'Papelera',   icon: Trash2, roles: ['ADMIN'] as const },
  { to: '/app/users',   label: 'Usuarios',   icon: UserCircle,   roles: ['ADMIN'] as const },
  { to: '/app/audit',   label: i18n.navigation.audit,  icon: ClipboardList, roles: ['ADMIN', 'AUDITOR'] as const },
];

interface SidebarProps {
  onNavigate?: () => void;
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const hasRole = useAuthStore(s => s.hasRole);

  return (
    <aside className="flex h-screen w-56 flex-col border-r border-gray-200 bg-white">
      <div className="flex h-14 items-center border-b border-gray-200 px-4">
        <img src="/logo.png" alt="Logo" className="mx-auto m-4 h-10 w-8" />
        <span className="text-sm font-semibold text-gray-900">Sistema de Solicitudes</span>
      </div>

      <nav className="flex-1 overflow-y-auto py-3">
        <ul className="space-y-0.5 px-2">
          {links.map(({ to, label, icon: Icon, roles }, i) => {
            if (roles && !hasRole(...roles)) return null;
            return (
              <motion.li
                key={to}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04, duration: 0.2 }}
              >
                <NavLink
                  to={to}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors',
                      isActive
                        ? 'bg-gray-100 font-medium text-gray-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </NavLink>
              </motion.li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
