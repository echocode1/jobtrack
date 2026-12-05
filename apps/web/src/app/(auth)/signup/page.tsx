import type { Metadata } from 'next';
import { AuthPage } from '@/features/auth/AuthPage';
export const metadata: Metadata = {
  title: 'Create account',
  description: 'Create a free JobTrack account and organise your job search.',
  alternates: { canonical: '/signup' },
};
export default function Page() {
  return <AuthPage mode="signup" />;
}
