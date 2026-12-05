import type { Metadata } from 'next';
import { PipelinePage } from '@/features/dashboard/PipelinePage';

export const metadata: Metadata = { title: 'Pipeline' };

export default function Page() {
  return <PipelinePage />;
}
