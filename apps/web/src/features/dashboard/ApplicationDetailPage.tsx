'use client';

import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {
  useAddNote,
  useApplication,
  useDeleteApplication,
  useDeleteNote,
  usePatchApplication,
} from '@jobtrack/api-client';
import type { ApplicationDetail, Stage } from '@jobtrack/types';
import { useParams, useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ButtonLink } from '@/components/ButtonLink';
import { ROUTES } from '@/lib/routes';
import { formatDate } from './dates';
import { ApplicationDialog, ContactDialog } from './dialogs';
import { ContactCard } from './ContactCard';
import { CoverLetterCard } from './CoverLetterCard';
import { ConfirmDialog, PageHeader, QueryState } from './parts';
import { STAGES } from './stages';

function Detail({ item }: { item: ApplicationDetail }) {
  const router = useRouter();
  const patch = usePatchApplication();
  const remove = useDeleteApplication();
  const addNote = useAddNote(item.id);
  const deleteNote = useDeleteNote();
  const [note, setNote] = useState('');
  const [dialog, setDialog] = useState<'edit' | 'delete' | 'contact' | null>(null);
  const facts = [
    ['Location', item.location ?? 'Not set'],
    ['Salary range', item.salary ?? 'Not set'],
    ['Date applied', formatDate(item.appliedAt)],
    ['Follow up on', formatDate(item.followUpAt)],
  ];

  function saveNote(event: FormEvent) {
    event.preventDefault();
    if (note.trim()) addNote.mutate(note, { onSuccess: () => setNote('') });
  }

  return (
    <>
      <PageHeader
        title={item.role}
        body={item.company}
        action={
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" color="secondary" onClick={() => setDialog('edit')}>
              Edit
            </Button>
            <Button color="error" onClick={() => setDialog('delete')}>
              Delete
            </Button>
          </Stack>
        }
      />
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 2fr) minmax(0, 3fr)' },
          alignItems: 'start',
        }}
      >
        <Stack spacing={2}>
          <Card>
            <CardContent sx={{ display: 'grid', gap: 1.5 }}>
              <TextField
                size="small"
                select
                label="Stage"
                value={item.stage}
                disabled={patch.isPending}
                onChange={(e) =>
                  patch.mutate({ id: item.id, input: { stage: e.target.value as Stage } })
                }
              >
                {STAGES.map((s) => (
                  <MenuItem key={s.value} value={s.value}>
                    {s.label}
                  </MenuItem>
                ))}
              </TextField>
              {facts.map(([label, value]) => (
                <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    {label}
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    sx={{ textAlign: 'right', overflowWrap: 'anywhere' }}
                  >
                    {value}
                  </Typography>
                </Box>
              ))}
              {item.jobUrl && (
                <Link
                  href={item.jobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="subtitle2"
                  color="primary.dark"
                >
                  Open job post
                </Link>
              )}
            </CardContent>
          </Card>
          <Typography variant="h3" component="h2">
            Contacts
          </Typography>
          {item.contacts.map((c) => (
            <ContactCard key={c.id} contact={c} />
          ))}
          <Button variant="outlined" color="secondary" onClick={() => setDialog('contact')}>
            Add contact
          </Button>
        </Stack>
        <Card>
          <CardContent sx={{ display: 'grid', gap: 1.5 }}>
            <Typography variant="h3" component="h2">
              Notes
            </Typography>
            <Stack component="form" onSubmit={saveNote} spacing={1} sx={{ alignItems: 'flex-end' }}>
              <TextField
                label="What happened?"
                multiline
                minRows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                slotProps={{ htmlInput: { maxLength: 2000 } }}
              />
              <Button
                type="submit"
                variant="contained"
                disabled={!note.trim() || addNote.isPending}
              >
                Add note
              </Button>
            </Stack>
            {item.notes.map((n) => (
              <Paper key={n.id} variant="sunken" sx={{ p: 1.5 }}>
                <Typography
                  variant="body2"
                  sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
                >
                  {n.body}
                </Typography>
                <Stack
                  direction="row"
                  sx={{ justifyContent: 'space-between', alignItems: 'center', mt: 1 }}
                >
                  <Typography variant="caption" color="text.secondary">
                    {new Date(n.createdAt).toLocaleString()}
                  </Typography>
                  <Button size="small" color="secondary" onClick={() => deleteNote.mutate(n.id)}>
                    Remove
                  </Button>
                </Stack>
              </Paper>
            ))}
            {(addNote.error ?? deleteNote.error ?? patch.error) && (
              <Typography color="error" variant="body2" role="alert">
                {(addNote.error ?? deleteNote.error ?? patch.error)?.message}
              </Typography>
            )}
          </CardContent>
        </Card>
      </Box>
      <Box sx={{ mt: 2 }}>
        <CoverLetterCard applicationId={item.id} />
      </Box>
      {dialog === 'edit' && (
        <ApplicationDialog application={item} onClose={() => setDialog(null)} />
      )}
      {dialog === 'contact' && (
        <ContactDialog applicationId={item.id} onClose={() => setDialog(null)} />
      )}
      <ConfirmDialog
        open={dialog === 'delete'}
        title="Delete this application?"
        body="Its notes are deleted too. Linked contacts are kept."
        confirmLabel="Delete"
        busy={remove.isPending}
        error={remove.error}
        onClose={() => setDialog(null)}
        onConfirm={() =>
          remove.mutate(item.id, { onSuccess: () => router.replace(ROUTES.applications) })
        }
      />
    </>
  );
}

export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const query = useApplication(id);
  return (
    <>
      <Box>
        <ButtonLink
          href={ROUTES.applications}
          color="secondary"
          size="small"
          startIcon={<ArrowBackRounded />}
        >
          All applications
        </ButtonLink>
      </Box>
      <QueryState query={query}>{(item) => <Detail item={item} />}</QueryState>
    </>
  );
}
