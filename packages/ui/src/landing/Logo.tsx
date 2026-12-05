'use client';
import Box from '@mui/material/Box';
import { brand } from '../theme/tokens';
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill={brand.graphite} />
      <rect x="18" y="16" width="7" height="32" rx="3.5" fill={brand.cream} />
      <rect x="18" y="16" width="28" height="7" rx="3.5" fill={brand.cream} />
      <rect x="18" y="28.5" width="20" height="7" rx="3.5" fill={brand.orange} />
      <rect x="18" y="41" width="28" height="7" rx="3.5" fill={brand.cream} />
    </svg>
  );
}
export function Logo({ name }: { name: string }) {
  return (
    <Box
      component="span"
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, typography: 'h6' }}
    >
      <LogoMark />
      {name}
    </Box>
  );
}
