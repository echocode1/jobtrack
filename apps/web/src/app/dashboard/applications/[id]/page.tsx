import type { Metadata } from 'next';
import { ApplicationDetailPage } from '@/features/dashboard/ApplicationDetailPage';

export const metadata: Metadata = { title: 'Application' };

export default function Page() {
  return <ApplicationDetailPage />;
}
