'use client';
import Alert from '@mui/material/Alert';
import { useEffect, useState } from 'react';
export function SlowServerHint({ active }: { active: boolean }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!active) {
      setSlow(false);
      return;
    }
    const t = window.setTimeout(() => setSlow(true), 4000);
    return () => window.clearTimeout(t);
  }, [active]);
  return slow ? (
    <Alert severity="info">Waking up the server. The first request can take about a minute.</Alert>
  ) : null;
}
