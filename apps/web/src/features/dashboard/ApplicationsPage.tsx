'use client';

import AddRounded from '@mui/icons-material/AddRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useApplications } from '@jobtrack/api-client';
import { useState } from 'react';
import { downloadCsv } from './exportCsv';
import { ApplicationRow } from './ApplicationRow';
import { ApplicationDialog } from './dialogs';
import { Empty, PageHeader, QueryState } from './parts';
import { STAGES } from './stages';

export function ApplicationsPage() {
  const query = useApplications();
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState('ALL');
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageHeader
        title="Applications"
        body="Every role you are tracking. Open one to add notes and contacts."
        action={
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              color="secondary"
              disabled={!query.data?.length}
              onClick={() => query.data && downloadCsv(query.data)}
            >
              Export CSV
            </Button>
            <Button variant="contained" startIcon={<AddRounded />} onClick={() => setAdding(true)}>
              Add application
            </Button>
          </Stack>
        }
      />
      <Box
        sx={{
          display: 'grid',
          gap: 1.5,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) 200px' },
        }}
      >
        <TextField
          size="small"
          label="Search company, role or location"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <TextField
          size="small"
          select
          label="Stage"
          value={stage}
          onChange={(e) => setStage(e.target.value)}
        >
          <MenuItem value="ALL">All stages</MenuItem>
          {STAGES.map((s) => (
            <MenuItem key={s.value} value={s.value}>
              {s.label}
            </MenuItem>
          ))}
        </TextField>
      </Box>
      <QueryState query={query}>
        {(list) => {
          const term = search.trim().toLowerCase();
          const shown = list.filter(
            (a) =>
              (stage === 'ALL' || a.stage === stage) &&
              `${a.company} ${a.role} ${a.location ?? ''}`.toLowerCase().includes(term),
          );
          if (!list.length)
            return <Empty title="No applications yet" body="Add a role to start tracking it." />;
          if (!shown.length)
            return <Empty title="No matches" body="Try a different search or stage." />;
          return (
            <Stack spacing={1}>
              {shown.map((a) => (
                <ApplicationRow key={a.id} application={a} />
              ))}
            </Stack>
          );
        }}
      </QueryState>
      {adding && <ApplicationDialog onClose={() => setAdding(false)} />}
    </>
  );
}
