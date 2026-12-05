import type { Metadata } from 'next';
import { ApplicationsPage } from '@/features/dashboard/ApplicationsPage';

export const metadata: Metadata = { title: 'Applications' };

export default function Page() {
  return <ApplicationsPage />;
}
