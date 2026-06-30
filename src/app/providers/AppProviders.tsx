import type { ReactNode } from 'react';
import { Toaster } from 'sonner';
import { QueryProvider } from './QueryProvider';
import { SessionGuard } from './SessionGuard';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <SessionGuard>
        {children}
      </SessionGuard>
      <Toaster position="top-center" richColors closeButton />
    </QueryProvider>
  );
}
