import type { ReactNode } from 'react';
import { LazyMotion, domAnimation } from 'framer-motion';
import { Toaster } from 'sonner';
import { QueryProvider } from './QueryProvider';
import { SessionGuard } from './SessionGuard';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <LazyMotion features={domAnimation} strict>
        <SessionGuard>
          {children}
        </SessionGuard>
        <Toaster position="top-center" richColors closeButton />
      </LazyMotion>
    </QueryProvider>
  );
}
