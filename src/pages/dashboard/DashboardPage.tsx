import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { FileText, Send, XCircle, Clock } from 'lucide-react';
import { PageTransition } from '@/shared/ui/motion/PageTransition';
import { useAuthStore } from '@/entities/auth.store';
import { requestApi } from '@/entities/request.api';
import { Badge } from '@/shared/ui/badge/Badge';
import { Skeleton } from '@/shared/ui/skeleton/Skeleton';
import { formatDateTime } from '@/shared/lib/formatters';
import { REQUEST_STATUS_VARIANT, REQUEST_STATUS_LABEL } from '@/shared/constants/requestStatus';
import { i18n } from '@/shared/i18n';


export function DashboardPage() {
  const user     = useAuthStore(s => s.user);
  const hasRole  = useAuthStore(s => s.hasRole);
  const navigate = useNavigate();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['request-stats'],
    queryFn: requestApi.stats,
    staleTime: 30_000,
  });

  const isAdmin = hasRole('ADMIN', 'AUDITOR');

  const cards = [
    {
      label:  'Borradores',
      value:  stats?.borradores ?? 0,
      icon:   FileText,
      color:  'text-gray-500',
      bg:     'bg-gray-50',
      border: 'border-gray-200',
    },
    {
      label:  'Emitidas',
      value:  stats?.emitidas ?? 0,
      icon:   Send,
      color:  'text-green-600',
      bg:     'bg-green-50',
      border: 'border-green-200',
    },
    {
      label:  'Eliminadas',
      value:  stats?.canceladas ?? 0,
      icon:   XCircle,
      color:  'text-red-500',
      bg:     'bg-red-50',
      border: 'border-red-200',
    },
  ];

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Saludo */}
        <div>
          <h1 className="text-lg font-semibold text-gray-900">
            Bienvenido, {user?.displayName ?? user?.username}
          </h1>
          <p className="mt-0.5 text-sm text-gray-500">
            {isAdmin
              ? 'Vista general del sistema de solicitudes.'
              : 'Resumen de tus solicitudes de compra.'}
          </p>
        </div>

        {/* Tarjetas de conteo */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {cards.map(({ label, value, icon: Icon, color, bg, border }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.2 }}
              className={`rounded-lg border ${border} ${bg} p-4 flex items-center gap-4`}
            >
              <div className={`rounded-md p-2 ${bg}`}>
                <Icon className={`h-6 w-6 ${color}`} />
              </div>
              <div>
                {isLoading
                  ? <Skeleton className="h-7 w-12 mb-1" />
                  : <p className="text-2xl font-bold text-gray-900">{value}</p>}
                <p className="text-sm text-gray-500">{label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Solicitudes recientes */}
        <div className="rounded-lg border border-gray-200 bg-white">
          <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-3">
            <Clock className="h-4 w-4 text-gray-400" />
            <h2 className="text-sm font-medium text-gray-900">
              {isAdmin ? 'Solicitudes recientes' : 'Mis solicitudes recientes'}
            </h2>
          </div>

          {isLoading ? (
            <div className="divide-y divide-gray-100">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-3">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-5 w-20" />
                </div>
              ))}
            </div>
          ) : !stats?.recent.length ? (
            <p className="px-4 py-8 text-center text-sm text-gray-400">
              {i18n.dashboard.noRequestsYet}
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {stats.recent.map((r, i) => (
                <motion.li
                  key={r.id}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.05, duration: 0.15 }}
                  className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 cursor-pointer"
                  onClick={() => navigate(`/app/requests/${r.id}`)}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs font-medium text-gray-700 shrink-0">
                      {r.folioFormatted ?? 'BORRADOR'}
                    </span>
                    <span className="truncate text-sm text-gray-600">{r.destination}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-4">
                    <span className="text-xs text-gray-400 hidden sm:block">
                      {formatDateTime(r.cancelledAt ?? r.issuedAt ?? r.createdAt)}
                    </span>
                    <Badge variant={REQUEST_STATUS_VARIANT[r.status]}>
                      {REQUEST_STATUS_LABEL[r.status]}
                    </Badge>
                  </div>
                </motion.li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
