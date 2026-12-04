'use client';

import Chip from '@mui/material/Chip';

export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'error';

export interface StatusChipProps {
  label: string;
  tone?: StatusTone;
}

const colorByTone = {
  neutral: 'default',
  info: 'info',
  success: 'success',
  warning: 'warning',
  error: 'error',
} as const;

/** Small coloured pill. Used for application stages and statuses. */
export function StatusChip({ label, tone = 'neutral' }: StatusChipProps) {
  return <Chip size="small" label={label} color={colorByTone[tone]} variant="outlined" />;
}
