import type { Stage } from '@jobtrack/types';

export const STAGES: readonly { value: Stage; label: string }[] = [
  { value: 'WISHLIST', label: 'Wishlist' },
  { value: 'APPLIED', label: 'Applied' },
  { value: 'INTERVIEW', label: 'Interview' },
  { value: 'OFFER', label: 'Offer' },
  { value: 'REJECTED', label: 'Rejected' },
];

export const stageColor = {
  WISHLIST: 'default',
  APPLIED: 'info',
  INTERVIEW: 'warning',
  OFFER: 'success',
  REJECTED: 'error',
} as const;

export const stageLabel = (stage: Stage) => STAGES.find((s) => s.value === stage)?.label ?? stage;
