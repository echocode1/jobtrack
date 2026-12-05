'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useApplications, usePatchApplication } from '@jobtrack/api-client';
import type { Application } from '@jobtrack/types';
import { ApplicationRow } from './ApplicationRow';
import { today } from './dates';
import { Empty, PageHeader, QueryState } from './parts';

function Groups({ list }: { list: Application[] }) {
  const patch = usePatchApplication();
  const dated = list
    .filter((a) => a.followUpAt)
    .sort((a, b) => String(a.followUpAt).localeCompare(String(b.followUpAt)));
  if (!dated.length) {
    return (
      <Empty
        title="No follow-ups scheduled"
        body="Set a follow-up date on an application and it appears here."
      />
    );
  }
  const now = today();
  const groups = [
    { title: 'Overdue', items: dated.filter((a) => String(a.followUpAt) < now) },
    { title: 'Today', items: dated.filter((a) => a.followUpAt === now) },
    { title: 'Upcoming', items: dated.filter((a) => String(a.followUpAt) > now) },
  ];

  return (
    <>
      {patch.error && <Alert severity="error">{patch.error.message}</Alert>}
      {groups
        .filter((g) => g.items.length)
        .map((group) => (
          <Stack key={group.title} spacing={1}>
            <Typography variant="h3" component="h2">
              {group.title}
            </Typography>
            {group.items.map((a) => (
              <ApplicationRow
                key={a.id}
                application={a}
                actions={
                  <Stack direction="row" spacing={1}>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => patch.mutate({ id: a.id, input: { followUpAt: null } })}
                    >
                      Done
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="secondary"
                      onClick={() => patch.mutate({ id: a.id, input: { followUpAt: today(3) } })}
                    >
                      In 3 days
                    </Button>
                  </Stack>
                }
              />
            ))}
          </Stack>
        ))}
    </>
  );
}

export function FollowUpsPage() {
  const query = useApplications();
  return (
    <>
      <PageHeader title="Follow-ups" body="Who to check back with, in date order." />
      <QueryState query={query}>{(list) => <Groups list={list} />}</QueryState>
    </>
  );
}
