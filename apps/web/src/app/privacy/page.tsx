import type { Metadata } from 'next';
import { LegalPage } from '@/features/legal/LegalPage';

export const metadata: Metadata = { title: 'Privacy', alternates: { canonical: '/privacy' } };

export default function Page() {
  return (
    <LegalPage
      title="Privacy"
      updated="6 December 2026"
      sections={[
        {
          title: 'What we keep',
          body: 'Your email, your name if you give one, a scrambled form of your password (never the password itself), and everything you add: applications, notes, contacts and dates.',
        },
        {
          title: 'Who can see it',
          body: 'Only you, when signed in. Nobody else using JobTrack can read or change your records.',
        },
        {
          title: 'Email',
          body: 'We send password reset emails, and a daily reminder when a follow-up is due. You can turn reminders off in Settings. Emails are delivered through Brevo.',
        },
        {
          title: 'Cover letters',
          body: 'When you ask for a cover letter, the role, company, location and the text you type are sent to an AI service to write it. Nothing else from your account is sent.',
        },
        {
          title: 'Your control',
          body: 'Export your applications as a CSV file from the Applications page. Delete your account in Settings and everything in it is permanently removed.',
        },
        {
          title: 'Cookies and storage',
          body: 'JobTrack stores your sign-in and your theme choice in your browser. It does not use advertising or tracking cookies.',
        },
        {
          title: 'Questions',
          body: 'Contact the developer through the portfolio link in the footer of the home page.',
        },
      ]}
    />
  );
}
