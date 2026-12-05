'use client';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import type { FormEvent } from 'react';

export interface Field {
  name: string;
  label: string;
  type?: 'text' | 'date' | 'email' | 'url' | 'tel';
  required?: boolean;
  max?: number;
  wide?: boolean;
  options?: readonly { value: string; label: string }[];
}

/** A dialog form described by data. Empty values are sent as null, which clears them. */
export function FormDialog({
  title,
  fields,
  initial,
  busy,
  error,
  onSubmit,
  onClose,
}: {
  title: string;
  fields: readonly Field[];
  initial: Record<string, string | null | undefined>;
  busy: boolean;
  error: Error | null;
  onSubmit: (values: Record<string, string | null>) => void;
  onClose: () => void;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSubmit(
      Object.fromEntries(
        fields.map((f) => [f.name, String(form.get(f.name) ?? '').trim() || null]),
      ),
    );
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={submit}>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              pt: 1,
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
            }}
          >
            {fields.map((f) => (
              <TextField
                key={f.name}
                name={f.name}
                label={f.label}
                type={f.type ?? 'text'}
                required={f.required}
                select={Boolean(f.options)}
                defaultValue={initial[f.name] ?? ''}
                sx={f.wide ? { gridColumn: '1 / -1' } : undefined}
                slotProps={{
                  htmlInput: { maxLength: f.max },
                  inputLabel: f.type === 'date' || f.options ? { shrink: true } : undefined,
                  select: { displayEmpty: true },
                }}
              >
                {f.options?.map((o) => (
                  <MenuItem key={o.value} value={o.value}>
                    {o.label}
                  </MenuItem>
                ))}
              </TextField>
            ))}
          </Box>
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error.message}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button color="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={busy}>
            {busy ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
