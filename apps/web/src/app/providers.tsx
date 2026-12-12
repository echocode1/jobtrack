'use client';
import type { ReactNode } from 'react';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { MotionConfig } from 'framer-motion';
import { QueryProvider } from '@jobtrack/api-client';
import { AppThemeProvider } from '@jobtrack/ui';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { ServerToast } from '@/components/ServerToast';
export function Providers({ children }: { children: ReactNode }) {
  return (
    <AppRouterCacheProvider options={{ enableCssLayer: true }}>
      <AppThemeProvider>
        <MotionConfig reducedMotion="user">
          <QueryProvider>
            <AuthProvider>
              {children}
              <ServerToast />
            </AuthProvider>
          </QueryProvider>
        </MotionConfig>
      </AppThemeProvider>
    </AppRouterCacheProvider>
  );
}
