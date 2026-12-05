'use client';
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { AnimatedTitle } from '../motion/AnimatedTitle';
export interface CtaBandProps {
  title: string;
  body: string;
  action: ReactNode;
}
export function CtaBand({ title, body, action }: CtaBandProps) {
  return (
    <Container sx={{ py: 3 }}>
      <Paper
        variant="accent"
        sx={{
          p: { xs: 2.5, md: 3.5 },
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ maxWidth: 600 }}>
          <AnimatedTitle text={title} />
          <Typography sx={{ mt: 0.5 }}>{body}</Typography>
        </Box>
        {action}
      </Paper>
    </Container>
  );
}
