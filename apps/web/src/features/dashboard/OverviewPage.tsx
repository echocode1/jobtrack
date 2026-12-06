'use client';

import AddRounded from '@mui/icons-material/AddRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useApplications } from '@jobtrack/api-client';
import type { Application } from '@jobtrack/types';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState } from 'react';
import { ButtonLink } from '@/components/ButtonLink';
import { useAuth } from '@/features/auth/AuthProvider';
import { ROUTES } from '@/lib/routes';
import { today } from './dates';
import { ApplicationDialog } from './dialogs';
import { ApplicationRow } from './ApplicationRow';
import { Empty, PageHeader, QueryState } from './parts';
import { STAGES } from './stages';

/** Applications sent in each of the last eight weeks, oldest first. Wishlist roles are not counted until they are applied for. */
function weekly(list: Application[]) {
  const week = 7 * 24 * 60 * 60 * 1000;
  const now = Date.now();
  const counts = Array<number>(8).fill(0);
  for (const item of list) {
    const sent = item.appliedAt
      ? new Date(`${item.appliedAt.slice(0, 10)}T00:00:00`).getTime()
      : item.stage === 'WISHLIST'
        ? null
        : new Date(item.createdAt).getTime();
    if (sent === null) continue;
    const ago = Math.floor((now - sent) / week);
    if (ago >= 0 && ago < 8) counts[7 - ago] = (counts[7 - ago] ?? 0) + 1;
  }
  return counts;
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardContent sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5 }}>
        <Typography variant="h3" component="h2">
          {title}
        </Typography>
        {children}
      </CardContent>
    </Card>
  );
}

function Overview({ list }: { list: Application[] }) {
  const count = (stage: string) => list.filter((a) => a.stage === stage).length;
  const due = list
    .filter((a) => a.followUpAt && a.followUpAt <= today(7))
    .sort((a, b) => String(a.followUpAt).localeCompare(String(b.followUpAt)));
  const weeks = weekly(list);
  const peak = Math.max(1, ...weeks);
  const stats = [
    { label: 'Applications', value: list.length },
    { label: 'Interviews', value: count('INTERVIEW') },
    { label: 'Offers', value: count('OFFER') },
    {
      label: 'Follow-ups due',
      value: list.filter((a) => a.followUpAt && a.followUpAt <= today()).length,
    },
  ];

  return (
    <>
      <Box
        sx={{
          display: 'grid',
          gap: 1.5,
          gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
        }}
      >
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ y: 12 }}
            animate={{ y: 0 }}
            transition={{ delay: index * 0.06 }}
          >
            <Paper variant={index === 0 ? 'ink' : 'raised'} sx={{ p: 2 }}>
              <Typography variant="body2" sx={{ opacity: 0.75 }}>
                {stat.label}
              </Typography>
              <Typography variant="h2" component="p">
                {stat.value}
              </Typography>
            </Paper>
          </motion.div>
        ))}
      </Box>
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' },
          alignItems: 'start',
        }}
      >
        <Panel title="Pipeline">
          {STAGES.map((stage) => (
            <Box
              key={stage.value}
              sx={{
                display: 'grid',
                gridTemplateColumns: '80px 1fr 32px',
                gap: 1.5,
                alignItems: 'center',
              }}
            >
              <Typography variant="body2">{stage.label}</Typography>
              <LinearProgress
                variant="determinate"
                value={list.length ? (count(stage.value) / list.length) * 100 : 0}
                aria-label={`${stage.label}: ${count(stage.value)}`}
              />
              <Typography variant="subtitle2" sx={{ textAlign: 'right' }}>
                {count(stage.value)}
              </Typography>
            </Box>
          ))}
        </Panel>
        <Panel title="Applications sent per week">
          <Stack
            direction="row"
            spacing={1}
            sx={{ height: 160, alignItems: 'flex-end' }}
            role="img"
            aria-label={`Applications sent per week, oldest first: ${weeks.join(', ')}`}
          >
            {weeks.map((value, index) => (
              <Box
                key={index}
                sx={{
                  flex: 1,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  textAlign: 'center',
                }}
              >
                <Typography variant="caption">{value}</Typography>
                <Box
                  sx={{
                    height: `${(value / peak) * 80}%`,
                    minHeight: 4,
                    borderRadius: 1,
                    bgcolor: value ? 'primary.main' : 'divider',
                  }}
                />
              </Box>
            ))}
          </Stack>
        </Panel>
        <Panel title="Follow-ups this week">
          {due.length ? (
            due.slice(0, 5).map((a) => <ApplicationRow key={a.id} application={a} />)
          ) : (
            <Typography variant="body2" color="text.secondary">
              Nothing due in the next 7 days.
            </Typography>
          )}
          <ButtonLink href={ROUTES.followUps} color="secondary" size="small">
            All follow-ups
          </ButtonLink>
        </Panel>
        <Panel title="Recently updated">
          {list.slice(0, 5).map((a) => (
            <ApplicationRow key={a.id} application={a} />
          ))}
          <Button component={Link} href={ROUTES.applications} color="secondary" size="small">
            All applications
          </Button>
        </Panel>
      </Box>
    </>
  );
}

export function OverviewPage() {
  const { user } = useAuth();
  const query = useApplications();
  const [adding, setAdding] = useState(false);
  const name = user?.name?.split(' ')[0];
  const add = (
    <Button variant="contained" startIcon={<AddRounded />} onClick={() => setAdding(true)}>
      Add application
    </Button>
  );

  return (
    <>
      <PageHeader
        title={name ? `Welcome, ${name}` : 'Welcome'}
        body="Where your job search stands today."
        action={add}
      />
      <QueryState query={query}>
        {(list) =>
          list.length ? (
            <Overview list={list} />
          ) : (
            <Empty
              title="Your pipeline is empty"
              body="Add the first role you are interested in. Counts, charts and follow-ups appear here."
            />
          )
        }
      </QueryState>
      {adding && <ApplicationDialog onClose={() => setAdding(false)} />}
    </>
  );
}
