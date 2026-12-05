'use client';

import AddRounded from '@mui/icons-material/AddRounded';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useApplications, usePatchApplication } from '@jobtrack/api-client';
import type { Application, Stage } from '@jobtrack/types';
import { motion } from 'framer-motion';
import NextLink from 'next/link';
import { useState, type DragEvent } from 'react';
import { ROUTES } from '@/lib/routes';
import { ApplicationDialog } from './dialogs';
import { PageHeader, QueryState } from './parts';
import { STAGES } from './stages';

function Board({ list }: { list: Application[] }) {
  const patch = usePatchApplication();
  const [over, setOver] = useState<Stage | null>(null);

  function move(id: string, stage: Stage) {
    if (list.find((a) => a.id === id)?.stage !== stage) patch.mutate({ id, input: { stage } });
  }

  function drop(event: DragEvent, stage: Stage) {
    event.preventDefault();
    setOver(null);
    move(event.dataTransfer.getData('text/plain'), stage);
  }

  return (
    <>
      {patch.error && <Alert severity="error">The move was not saved. {patch.error.message}</Alert>}
      <Box
        sx={{
          display: 'grid',
          gap: 1.5,
          gridAutoFlow: 'column',
          gridAutoColumns: { xs: '82%', sm: 'minmax(188px, 1fr)' },
          overflowX: 'auto',
          pb: 1,
        }}
      >
        {STAGES.map((stage) => {
          const cards = list.filter((a) => a.stage === stage.value);
          return (
            <Paper
              key={stage.value}
              variant="sunken"
              aria-label={stage.label}
              onDragOver={(e: DragEvent) => {
                e.preventDefault();
                setOver(stage.value);
              }}
              onDragLeave={() => setOver(null)}
              onDrop={(e: DragEvent) => drop(e, stage.value)}
              sx={{
                p: 1,
                minHeight: 320,
                border: 2,
                borderStyle: 'dashed',
                borderColor: over === stage.value ? 'primary.main' : 'transparent',
              }}
            >
              <Stack spacing={1}>
                <Stack direction="row" sx={{ justifyContent: 'space-between', px: 0.5 }}>
                  <Typography variant="subtitle2" component="h2">
                    {stage.label}
                  </Typography>
                  <Typography variant="caption">{cards.length}</Typography>
                </Stack>
                {cards.map((a) => (
                  <motion.div key={a.id} layout whileHover={{ y: -2 }}>
                    <Card
                      draggable
                      onDragStart={(e: DragEvent) => e.dataTransfer.setData('text/plain', a.id)}
                      sx={{ p: 1.5, borderRadius: '12px', cursor: 'grab' }}
                    >
                      <Link
                        component={NextLink}
                        href={ROUTES.application(a.id)}
                        variant="subtitle2"
                        draggable={false}
                        sx={{ display: 'block', overflowWrap: 'anywhere' }}
                      >
                        {a.role}
                      </Link>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        component="p"
                        sx={{ mb: 1 }}
                      >
                        {a.company}
                      </Typography>
                      {/* Works with touch and keyboard, where dragging does not. */}
                      <TextField
                        size="small"
                        select
                        label="Move to"
                        value={a.stage}
                        onChange={(e) => move(a.id, e.target.value as Stage)}
                      >
                        {STAGES.map((s) => (
                          <MenuItem key={s.value} value={s.value}>
                            {s.label}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Card>
                  </motion.div>
                ))}
              </Stack>
            </Paper>
          );
        })}
      </Box>
    </>
  );
}

export function PipelinePage() {
  const query = useApplications();
  const [adding, setAdding] = useState(false);
  return (
    <>
      <PageHeader
        title="Pipeline"
        body="Drag a card to another stage, or use its Move to menu."
        action={
          <Button variant="contained" startIcon={<AddRounded />} onClick={() => setAdding(true)}>
            Add application
          </Button>
        }
      />
      <QueryState query={query}>{(list) => <Board list={list} />}</QueryState>
      {adding && <ApplicationDialog onClose={() => setAdding(false)} />}
    </>
  );
}
