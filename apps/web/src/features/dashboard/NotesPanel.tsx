'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useAddNote, useDeleteNote } from '@jobtrack/api-client';
import type { Note } from '@jobtrack/types';
import { useState, type FormEvent } from 'react';

/** Keep in step with the limits in the API. */
export const MAX_NOTES = 50;
export const MAX_NOTE_LENGTH = 2000;
const PREVIEW_LENGTH = 240;

function NoteItem({ note, onRemove }: { note: Note; onRemove: () => void }) {
  const [open, setOpen] = useState(false);
  const long = note.body.length > PREVIEW_LENGTH || note.body.split('\n').length > 4;
  return (
    <Paper variant="sunken" sx={{ p: 1.5 }}>
      <Typography
        variant="body2"
        sx={{
          whiteSpace: 'pre-wrap',
          overflowWrap: 'anywhere',
          ...(long &&
            !open && {
              display: '-webkit-box',
              WebkitLineClamp: 4,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }),
        }}
      >
        {note.body}
      </Typography>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
        <Typography variant="caption" color="text.secondary">
          {new Date(note.createdAt).toLocaleString()}
        </Typography>
        <Stack direction="row" spacing={0.5}>
          {long && (
            <Button
              size="small"
              color="secondary"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? 'Show less' : 'Show more'}
            </Button>
          )}
          <Button size="small" color="secondary" onClick={onRemove}>
            Remove
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}

export function NotesPanel({ applicationId, notes }: { applicationId: string; notes: Note[] }) {
  const addNote = useAddNote(applicationId);
  const deleteNote = useDeleteNote();
  const [text, setText] = useState('');
  const full = notes.length >= MAX_NOTES;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (text.trim() && !full) addNote.mutate(text, { onSuccess: () => setText('') });
  }

  const error = addNote.error ?? deleteNote.error;
  return (
    <Card>
      <CardContent sx={{ display: 'grid', gap: 1.5 }}>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Typography variant="h3" component="h2">
            Notes
          </Typography>
          <Typography variant="caption" color={full ? 'error' : 'text.secondary'}>
            {notes.length} of {MAX_NOTES}
          </Typography>
        </Stack>
        <Stack component="form" onSubmit={submit} spacing={1} sx={{ alignItems: 'flex-end' }}>
          <TextField
            label="What happened?"
            multiline
            minRows={3}
            maxRows={8}
            value={text}
            disabled={full}
            onChange={(e) => setText(e.target.value)}
            helperText={
              full
                ? 'Note limit reached. Remove one to add another.'
                : `${text.length} of ${MAX_NOTE_LENGTH}`
            }
            slotProps={{ htmlInput: { maxLength: MAX_NOTE_LENGTH } }}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={!text.trim() || full || addNote.isPending}
          >
            Add note
          </Button>
        </Stack>
        {/* The list scrolls inside its own box, so a long history never stretches the page. */}
        <Box
          tabIndex={notes.length > 3 ? 0 : undefined}
          aria-label="Notes list"
          sx={{
            display: 'grid',
            gap: 1,
            maxHeight: 360,
            overflowY: 'auto',
            pr: notes.length > 3 ? 0.5 : 0,
          }}
        >
          {notes.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              No notes yet.
            </Typography>
          )}
          {notes.map((n) => (
            <NoteItem key={n.id} note={n} onRemove={() => deleteNote.mutate(n.id)} />
          ))}
        </Box>
        {error && (
          <Typography color="error" variant="body2" role="alert">
            {error.message}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
