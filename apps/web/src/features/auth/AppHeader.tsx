'use client';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Toolbar from '@mui/material/Toolbar';
import { Logo, ThemeSwitch } from '@jobtrack/ui';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ROUTES } from '@/lib/routes';
import { site } from '@/lib/site';
export function AppHeader({ action }: { action: ReactNode }) {
  return (
    <AppBar>
      <Container>
        <Paper variant="raised" sx={{ px: 1.5, borderRadius: '14px' }}>
          <Toolbar variant="dense" disableGutters sx={{ gap: 1 }}>
            <Box sx={{ flexGrow: 1 }}>
              <Link
                href={ROUTES.home}
                aria-label={`${site.name} home`}
                style={{ display: 'inline-flex', color: 'inherit', textDecoration: 'none' }}
              >
                <Logo name={site.name} />
              </Link>
            </Box>
            <ThemeSwitch />
            {action}
          </Toolbar>
        </Paper>
      </Container>
    </AppBar>
  );
}
