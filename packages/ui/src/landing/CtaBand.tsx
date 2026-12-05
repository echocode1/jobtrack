'use client';
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { AnimatedTitle } from '../motion/AnimatedTitle';
export interface CtaBandProps {
  title: string;
  body: string;
  action: ReactNode;
}
export function CtaBand({ title, body, action }: CtaBandProps) {
  return (
    <Container sx={{ py: 4 }}>
      <Paper
        variant="accent"
        sx={{ px: { xs: 2.5, md: 6 }, py: { xs: 4, md: 6 }, textAlign: 'center' }}
      >
        <Box sx={{ maxWidth: 640, mx: 'auto' }}>
          <AnimatedTitle text={title} />
          <Typography variant="subtitle1" sx={{ mt: 1.5 }}>
            {body}
          </Typography>
        </Box>
        <Stack
          direction="row"
          useFlexGap
          spacing={1.5}
          sx={{ mt: 3, justifyContent: 'center', flexWrap: 'wrap' }}
        >
          {action}
        </Stack>
      </Paper>
    </Container>
  );
}
