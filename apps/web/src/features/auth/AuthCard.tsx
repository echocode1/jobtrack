'use client';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { ButtonLink } from '@/components/ButtonLink';
import { ROUTES } from '@/lib/routes';
import { AppHeader } from './AppHeader';

export function AuthCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <AppHeader
        action={
          <ButtonLink href={ROUTES.login} variant="outlined" color="secondary" size="small">
            Log in
          </ButtonLink>
        }
      />
      <Container
        component="main"
        maxWidth="xs"
        sx={{ flex: 1, display: 'grid', alignContent: 'center', py: 4 }}
      >
        <Paper variant="raised" sx={{ p: { xs: 2.5, sm: 4 }, display: 'grid', gap: 2 }}>
          <Box>
            <Typography variant="h4" component="h1">
              {title}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {description}
            </Typography>
          </Box>
          {children}
        </Paper>
      </Container>
    </Box>
  );
}
