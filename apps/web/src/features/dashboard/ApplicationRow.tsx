'use client';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import type { Application } from '@jobtrack/types';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ROUTES } from '@/lib/routes';
import { formatDate, today } from './dates';
import { StageChip } from './parts';

export function ApplicationRow({
  application: a,
  actions,
}: {
  application: Application;
  actions?: ReactNode;
}) {
  const overdue = a.followUpAt !== null && a.followUpAt < today();
  return (
    <Paper
      variant="sunken"
      sx={{ p: 1.5, display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}
    >
      <Box
        component={Link}
        href={ROUTES.application(a.id)}
        sx={{
          display: 'flex',
          gap: 1.5,
          alignItems: 'center',
          flex: '1 1 200px',
          minWidth: 0,
          color: 'inherit',
          textDecoration: 'none',
        }}
      >
        <Avatar
          variant="rounded"
          aria-hidden
          sx={{ bgcolor: 'primary.light', color: 'text.primary', fontWeight: 800 }}
        >
          {a.company.charAt(0).toUpperCase()}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2" noWrap>
            {a.role}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap component="p">
            {a.company}
            {a.location ? `, ${a.location}` : ''}
          </Typography>
          {a.followUpAt && (
            <Typography
              variant="caption"
              component="p"
              color={overdue ? 'error' : 'text.secondary'}
            >
              {overdue ? 'Overdue: ' : 'Follow up '}
              {formatDate(a.followUpAt)}
            </Typography>
          )}
        </Box>
      </Box>
      <StageChip stage={a.stage} />
      {actions}
    </Paper>
  );
}
