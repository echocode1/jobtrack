'use client';

import Typography from '@mui/material/Typography';
import { useHealth } from '@jobtrack/api-client';
import { DemoBox } from '@jobtrack/ui';

/** Demonstrates the full chain: shared UI -> TanStack Query hook -> Axios -> NestJS. */
export function HealthCard() {
  const { data, isPending, error } = useHealth();

  return (
    <DemoBox title="Testing API client">
      {isPending && <Typography color="text.secondary">Contacting the API...</Typography>}
      {error && (
        <Typography color="error">
          Could not reach the API. Start it with pnpm dev and check NEXT_PUBLIC_API_URL.
        </Typography>
      )}
      {data && <Typography>{data.message}</Typography>}
    </DemoBox>
  );
}
