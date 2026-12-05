import type { Metadata } from 'next';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
export const metadata: Metadata = { title: 'Dashboard', robots: { index: false, follow: false } };
export default function Page() {
  return (
    <RequireAuth>
      <DashboardPage />
    </RequireAuth>
  );
}
