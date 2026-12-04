import type { StatusTone } from '../components/StatusChip';

/**
 * Sample data that proves the component library renders inside the app.
 * Delete this file (and its use in apps/web/src/app/page.tsx) when the real dashboard lands.
 */
export const demoStats = [
  { label: 'Applications', value: 24, hint: 'sample data' },
  { label: 'Interviews', value: 5, hint: 'sample data' },
  { label: 'Offers', value: 1, hint: 'sample data' },
] as const;

export const demoStages: ReadonlyArray<{ label: string; tone: StatusTone }> = [
  { label: 'Wishlist', tone: 'neutral' },
  { label: 'Applied', tone: 'info' },
  { label: 'Interview', tone: 'warning' },
  { label: 'Offer', tone: 'success' },
  { label: 'Rejected', tone: 'error' },
];
