import type { Metadata } from 'next';
import { ContactsPage } from '@/features/dashboard/ContactsPage';

export const metadata: Metadata = { title: 'Contacts' };

export default function Page() {
  return <ContactsPage />;
}
