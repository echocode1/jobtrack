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
  children: ReactNode;
}
export function Section({ id, title, intro, children }: SectionProps) {
  return (
    <Box component="section" id={id} sx={{ py: { xs: 3, md: 3.5 } }}>
      <Container>
        <AnimatedTitle text={title} />
        {intro && (
          <Typography color="text.secondary" sx={{ mt: 0.5, maxWidth: 560 }}>
            {intro}
          </Typography>
        )}
        <Box sx={{ mt: 2.5, minWidth: 0 }}>{children}</Box>
      </Container>
    </Box>
  );
}
