'use client';
import Box from '@mui/material/Box';
import { brand } from '../theme/tokens';
export function Logo({ name }: { name: string }) {
  return (
    <Box
      component="span"
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, typography: 'h6' }}
    >
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill={brand.orange} />
        <g fill={brand.graphite}>
          <rect x="7" y="8" width="5" height="16" rx="1.5" />
          <rect x="14" y="8" width="5" height="11" rx="1.5" />
          <rect x="21" y="8" width="5" height="6" rx="1.5" />
        </g>
      </svg>
      {name}
    </Box>
  );
}
