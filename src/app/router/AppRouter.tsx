import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '@/app/layout/AppLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { Skeleton } from '@/shared/ui/skeleton/Skeleton';

// Lazy loading: cada pagina se carga solo cuando el usuario la visita.
// El bundle inicial solo incluye el codigo de login.
const LoginPage       = lazy(() => import('@/pages/login/LoginPage').then(m => ({ default: m.LoginPage })));
const DashboardPage   = lazy(() => import('@/pages/dashboard/DashboardPage').then(m => ({ default: m.DashboardPage })));
const RequestsPage    = lazy(() => import('@/pages/requests/RequestsPage').then(m => ({ default: m.RequestsPage })));
const RequestDetailPage = lazy(() => import('@/pages/requests/RequestDetailPage').then(m => ({ default: m.RequestDetailPage })));
const SuppliersPage   = lazy(() => import('@/pages/suppliers/SuppliersPage').then(m => ({ default: m.SuppliersPage })));
const WorkersPage     = lazy(() => import('@/pages/workers/WorkersPage').then(m => ({ default: m.WorkersPage })));
const UsersPage       = lazy(() => import('@/pages/users/UsersPage').then(m => ({ default: m.UsersPage })));
const AuditPage       = lazy(() => import('@/pages/audit/AuditPage').then(m => ({ default: m.AuditPage })));
const TrashPage       = lazy(() => import('@/pages/trash/TrashPage').then(m => ({ default: m.TrashPage })));

function PageLoader() {
  return (
    <div className="space-y-3 p-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard"    element={<DashboardPage />} />
            <Route path="requests"     element={<RequestsPage />} />
            <Route path="requests/:id" element={<RequestDetailPage />} />
            <Route path="suppliers"    element={<SuppliersPage />} />
            <Route path="workers"      element={<WorkersPage />} />
            <Route path="trash"        element={<ProtectedRoute roles={['ADMIN']}><TrashPage /></ProtectedRoute>} />
            <Route path="users"        element={<ProtectedRoute roles={['ADMIN']}><UsersPage /></ProtectedRoute>} />
            <Route path="audit"        element={<ProtectedRoute roles={['ADMIN', 'AUDITOR']}><AuditPage /></ProtectedRoute>} />
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
