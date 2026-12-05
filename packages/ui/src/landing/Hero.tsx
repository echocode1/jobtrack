'use client';
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { AnimatedTitle } from '../motion/AnimatedTitle';
import { brand } from '../theme/tokens';
import { ProductWindow } from './ProductWindow';
export interface HeroProps {
  title: string;
  body: string;
  actions: ReactNode;
}
export function Hero({ title, body, actions }: HeroProps) {
  return (
    <Box
      sx={{
        position: 'relative',
        isolation: 'isolate',
        pt: { xs: 5, md: 8 },
        pb: { xs: 4, md: 6 },
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: '-80px 0 0',
          zIndex: -1,
          background: `radial-gradient(60% 55% at 50% 38%, ${brand.orange}40, transparent 70%)`,
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            color: 'text.secondary',
            opacity: 0.22,
            backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)',
            backgroundSize: '22px 22px',
            maskImage: 'linear-gradient(#000, transparent 75%)',
          },
        }}
      />
      <Container sx={{ textAlign: 'center' }}>
        <Box sx={{ maxWidth: 860, mx: 'auto' }}>
          <AnimatedTitle as="h1" variant="h1" text={title} />
        </Box>
        <Typography
          variant="subtitle1"
          color="text.secondary"
          sx={{ mt: 2, maxWidth: 560, mx: 'auto' }}
        >
          {body}
        </Typography>
        <Stack
          direction="row"
          useFlexGap
          spacing={1.5}
          sx={{ mt: 3, mb: { xs: 4, md: 5 }, justifyContent: 'center', flexWrap: 'wrap' }}
        >
          {actions}
        </Stack>
        <ProductWindow />
      </Container>
    </Box>
  );
}
