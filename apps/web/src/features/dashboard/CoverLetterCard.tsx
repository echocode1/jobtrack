'use client';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useCoverLetter } from '@jobtrack/api-client';
import { useState, type FormEvent } from 'react';
export function CoverLetterCard({ applicationId }: { applicationId: string }) {
  const write = useCoverLetter(applicationId);
  const [background, setBackground] = useState('');
  const [copied, setCopied] = useState(false);
  function submit(e: FormEvent) {
    e.preventDefault();
    setCopied(false);
    write.mutate({ background });
  }
  return (
    <Card>
      <CardContent sx={{ display: 'grid', gap: 1.5 }}>
        <Typography variant="h3" component="h2">
          Cover letter
        </Typography>
        <Stack component="form" onSubmit={submit} spacing={1} sx={{ alignItems: 'flex-end' }}>
          <TextField
            label="Your experience in a few lines"
            helperText="The letter uses only what you write here."
            multiline
            minRows={3}
            value={background}
            onChange={(e) => setBackground(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 3000 } }}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={background.trim().length < 20 || write.isPending}
          >
            {write.isPending ? 'Writing...' : 'Write cover letter'}
          </Button>
        </Stack>
        {write.error && <Alert severity="error">{write.error.message}</Alert>}
        {write.data && (
          <>
            <TextField
              label="Draft"
              multiline
              value={write.data.text}
              slotProps={{ htmlInput: { readOnly: true } }}
            />
            <Button
              color="secondary"
              variant="outlined"
              onClick={() =>
                navigator.clipboard.writeText(write.data.text).then(() => setCopied(true))
              }
              sx={{ justifySelf: 'start' }}
            >
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
