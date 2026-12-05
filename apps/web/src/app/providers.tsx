'use client';
import type { ReactNode } from 'react';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { MotionConfig } from 'framer-motion';
import { QueryProvider, configureHttp } from '@jobtrack/api-client';
import { AppThemeProvider } from '@jobtrack/ui';
configureHttp({ baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api' });
export function Providers({ children }: { children: ReactNode }) {
  return (
    <AppRouterCacheProvider options={{ enableCssLayer: true }}>
      <AppThemeProvider>
        <MotionConfig reducedMotion="user">
          <QueryProvider>{children}</QueryProvider>
        </MotionConfig>
      </AppThemeProvider>
    </AppRouterCacheProvider>
  );
}
