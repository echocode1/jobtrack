'use client';
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { AnimatedTitle } from '../motion/AnimatedTitle';
export interface SectionProps {
  id: string;
  title: string;
  intro?: string;
  split?: boolean;
  children: ReactNode;
}
export function Section({ id, title, intro, split = false, children }: SectionProps) {
  return (
    <Box component="section" id={id} sx={{ py: { xs: 4, md: 6 } }}>
      <Container
        sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: { xs: 'minmax(0,1fr)', md: split ? '2fr 3fr' : 'minmax(0,1fr)' },
          alignItems: 'start',
        }}
      >
        <Box sx={{ maxWidth: 620 }}>
          <AnimatedTitle text={title} />
          {intro && (
            <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 1.25 }}>
              {intro}
            </Typography>
          )}
        </Box>
        <Box sx={{ minWidth: 0 }}>{children}</Box>
      </Container>
    </Box>
  );
}
