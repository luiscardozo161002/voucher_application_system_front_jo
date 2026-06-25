import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '@/app/layout/AppLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { LoginPage } from '@/pages/login/LoginPage';
import { DashboardPage } from '@/pages/dashboard/DashboardPage';
import { RequestsPage } from '@/pages/requests/RequestsPage';
import { RequestDetailPage } from '@/pages/requests/RequestDetailPage';
import { SuppliersPage } from '@/pages/suppliers/SuppliersPage';
import { WorkersPage } from '@/pages/workers/WorkersPage';
import { UsersPage } from '@/pages/users/UsersPage';
import { AuditPage } from '@/pages/audit/AuditPage';

export function AppRouter() {
  return (
    <BrowserRouter>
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
          <Route path="dashboard"  element={<DashboardPage />} />
          <Route path="requests"   element={<RequestsPage />} />
          <Route path="requests/:id" element={<RequestDetailPage />} />
          <Route path="suppliers"  element={<SuppliersPage />} />
          <Route path="workers"    element={<WorkersPage />} />
          <Route path="users"      element={<ProtectedRoute roles={['ADMIN']}><UsersPage /></ProtectedRoute>} />
          <Route path="audit"      element={<ProtectedRoute roles={['ADMIN', 'AUDITOR']}><AuditPage /></ProtectedRoute>} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
