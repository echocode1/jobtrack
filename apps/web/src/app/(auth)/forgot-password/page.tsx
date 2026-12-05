import type { Metadata } from 'next';
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage';
export const metadata: Metadata = {
  title: 'Forgot password',
  description: 'Get a link to reset your JobTrack password.',
  robots: { index: false, follow: true },
};
export default function Page() {
  return <ForgotPasswordPage />;
}
