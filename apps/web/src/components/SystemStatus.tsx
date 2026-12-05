'use client';
import Stack from '@mui/material/Stack';
import { useDbHealth, useHealth } from '@jobtrack/api-client';
import { StatusChip, type StatusTone } from '@jobtrack/ui';
function describe(name: string, pending: boolean, failed: boolean) {
  const tone: StatusTone = pending ? 'neutral' : failed ? 'error' : 'success';
  const state = pending ? 'checking' : failed ? 'unreachable' : 'connected';
  return { tone, label: `${name} ${state}` };
}
export function SystemStatus() {
  const api = useHealth(),
    db = useDbHealth();
  return (
    <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }} aria-live="polite">
      <StatusChip {...describe('API', api.isPending, api.isError)} />
      <StatusChip {...describe('Database', db.isPending, db.isError)} />
    </Stack>
  );
}
