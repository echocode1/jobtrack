'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useDeleteContact } from '@jobtrack/api-client';
import type { Contact } from '@jobtrack/types';
import { useState } from 'react';
import { ContactDialog } from './dialogs';
import { ConfirmDialog } from './parts';

export function ContactCard({ contact: c, context }: { contact: Contact; context?: string }) {
  const remove = useDeleteContact();
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null);
  return (
    <Card>
      <CardContent sx={{ display: 'grid', gap: 0.5 }}>
        <Typography variant="subtitle2" sx={{ overflowWrap: 'anywhere' }}>
          {c.name}
        </Typography>
        {(c.title || context) && (
          <Typography variant="caption" color="text.secondary">
            {[c.title, context].filter(Boolean).join(', ')}
          </Typography>
        )}
        <Box sx={{ overflowWrap: 'anywhere', typography: 'body2' }}>
          {c.email && (
            <Link href={`mailto:${c.email}`} sx={{ display: 'block' }}>
              {c.email}
            </Link>
          )}
          {c.phone && (
            <Link href={`tel:${c.phone}`} sx={{ display: 'block' }}>
              {c.phone}
            </Link>
          )}
        </Box>
        <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
          <Button
            size="small"
            variant="outlined"
            color="secondary"
            onClick={() => setDialog('edit')}
          >
            Edit
          </Button>
          <Button size="small" color="error" onClick={() => setDialog('delete')}>
            Delete
          </Button>
        </Stack>
      </CardContent>
      {dialog === 'edit' && <ContactDialog contact={c} onClose={() => setDialog(null)} />}
      <ConfirmDialog
        open={dialog === 'delete'}
        title="Delete this contact?"
        body={`${c.name} will be removed.`}
        confirmLabel="Delete"
        busy={remove.isPending}
        error={remove.error}
        onClose={() => setDialog(null)}
        onConfirm={() => remove.mutate(c.id, { onSuccess: () => setDialog(null) })}
      />
    </Card>
  );
}
