'use client';

import Typography from '@mui/material/Typography';
import { useDbHealth } from '@jobtrack/api-client';
import { DemoBox } from '@jobtrack/ui';

/** Proves the API can reach Postgres through Prisma. */
export function DatabaseCard() {
  const { data, isPending, error } = useDbHealth();

  return (
    <DemoBox title="Testing database (Prisma)">
      {isPending && <Typography color="text.secondary">Checking the database...</Typography>}
      {error && (
        <Typography color="error">
          The API is up but cannot reach the database. Check DATABASE_URL and run pnpm db:deploy.
        </Typography>
      )}
      {data && <Typography>Database connected ({data.latencyMs} ms)</Typography>}
    </DemoBox>
  );
}
