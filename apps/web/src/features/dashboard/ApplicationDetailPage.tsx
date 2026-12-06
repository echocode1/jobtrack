'use client';

import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useApplication, useDeleteApplication, usePatchApplication } from '@jobtrack/api-client';
import type { ApplicationDetail, Stage } from '@jobtrack/types';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { ButtonLink } from '@/components/ButtonLink';
import { ROUTES } from '@/lib/routes';
import { formatDate } from './dates';
import { ApplicationDialog, ContactDialog } from './dialogs';
import { ContactCard } from './ContactCard';
import { NotesPanel } from './NotesPanel';
import { CoverLetterCard } from './CoverLetterCard';
import { ConfirmDialog, PageHeader, QueryState } from './parts';
import { STAGES } from './stages';

function Detail({ item }: { item: ApplicationDetail }) {
  const router = useRouter();
  const patch = usePatchApplication();
  const remove = useDeleteApplication();
  const [dialog, setDialog] = useState<'edit' | 'delete' | 'contact' | null>(null);
  const facts = [
    ['Location', item.location ?? 'Not set'],
    ['Salary range', item.salary ?? 'Not set'],
    ['Date applied', formatDate(item.appliedAt)],
    ['Follow up on', formatDate(item.followUpAt)],
  ];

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
      {patch.error && <Alert severity="error">{patch.error.message}</Alert>}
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
        <NotesPanel applicationId={item.id} notes={item.notes} />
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
