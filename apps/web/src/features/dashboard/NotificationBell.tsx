'use client';

import NotificationsNoneRounded from '@mui/icons-material/NotificationsNoneRounded';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useApplications } from '@jobtrack/api-client';
import type { Application } from '@jobtrack/types';
import NextLink from 'next/link';
import { useEffect, useState } from 'react';
import { ROUTES } from '@/lib/routes';
import { formatDate, today } from './dates';

const ALERTS_KEY = 'jobtrack.browserAlerts';
const LAST_ALERT_KEY = 'jobtrack.lastAlert';

export const browserAlertsSupported = () =>
  typeof window !== 'undefined' && 'Notification' in window;

export function browserAlertsOn(): boolean {
  try {
    return (
      browserAlertsSupported() &&
      Notification.permission === 'granted' &&
      localStorage.getItem(ALERTS_KEY) === 'on'
    );
  } catch {
    return false;
  }
}

export function setBrowserAlerts(on: boolean) {
  try {
    localStorage.setItem(ALERTS_KEY, on ? 'on' : 'off');
  } catch {
    /* storage unavailable: the choice just won't be remembered */
  }
}

/** Follow-ups that are due today or overdue, oldest first. Rejected roles are skipped. */
export function dueFollowUps(list: Application[] | undefined): Application[] {
  const now = today();
  return (list ?? [])
    .filter((a) => a.followUpAt && a.followUpAt <= now && a.stage !== 'REJECTED')
    .sort((a, b) => String(a.followUpAt).localeCompare(String(b.followUpAt)));
}

/** Shows a system notification once a day, while the dashboard is open and the person has allowed it. */
function useBrowserAlert(count: number) {
  useEffect(() => {
    if (!count || !browserAlertsOn()) return;
    try {
      if (localStorage.getItem(LAST_ALERT_KEY) === today()) return;
      localStorage.setItem(LAST_ALERT_KEY, today());
      new Notification(`${count} follow-up${count === 1 ? '' : 's'} due`, {
        body: 'Open JobTrack to see who to check back with.',
        icon: '/icon.svg',
      });
    } catch {
      /* some browsers only allow notifications from a service worker */
    }
  }, [count]);
}

export function NotificationBell() {
  const { data } = useApplications();
  const due = dueFollowUps(data);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  useBrowserAlert(due.length);

  return (
    <>
      <IconButton
        aria-label={
          due.length ? `Notifications, ${due.length} follow-ups due` : 'Notifications, none due'
        }
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        <Badge color="primary" badgeContent={due.length} max={9}>
          <NotificationsNoneRounded />
        </Badge>
      </IconButton>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { width: 'min(340px, calc(100vw - 32px))', p: 2, mt: 1 } } }}
      >
        <Typography variant="subtitle2" component="h2" sx={{ mb: 1 }}>
          Follow-ups due
        </Typography>
        {due.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            You are all caught up.
          </Typography>
        ) : (
          <Stack spacing={1}>
            {due.slice(0, 6).map((a) => (
              <Box key={a.id}>
                <Link
                  component={NextLink}
                  href={ROUTES.application(a.id)}
                  variant="subtitle2"
                  onClick={() => setAnchor(null)}
                  sx={{ overflowWrap: 'anywhere' }}
                >
                  {a.role}, {a.company}
                </Link>
                <Typography variant="caption" color="text.secondary" component="p">
                  Due {formatDate(a.followUpAt)}
                </Typography>
              </Box>
            ))}
            {due.length > 6 && (
              <Typography variant="caption" color="text.secondary">
                and {due.length - 6} more
              </Typography>
            )}
          </Stack>
        )}
        <Link
          component={NextLink}
          href={ROUTES.followUps}
          variant="body2"
          onClick={() => setAnchor(null)}
          sx={{ display: 'block', mt: 1.5, fontWeight: 700 }}
        >
          Open follow-ups
        </Link>
      </Popover>
    </>
  );
}
