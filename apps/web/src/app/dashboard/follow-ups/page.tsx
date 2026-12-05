import type { Metadata } from 'next';
import { FollowUpsPage } from '@/features/dashboard/FollowUpsPage';

export const metadata: Metadata = { title: 'Follow-ups' };

export default function Page() {
  return <FollowUpsPage />;
}
