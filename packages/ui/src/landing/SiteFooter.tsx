'use client';
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { Logo } from './Logo';
import type { NavLink } from './SiteHeader';
export interface FooterGroup {
  title: string;
  links: readonly NavLink[];
}
export function SiteFooter({
  name,
  summary,
  groups,
  note,
}: {
  name: string;
  summary: string;
  groups: readonly FooterGroup[];
  note: ReactNode;
}) {
  return (
    <Paper component="footer" variant="ink" square sx={{ mt: 3, py: 5, borderRadius: 0 }}>
      <Container
        sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: {
            xs: 'repeat(2,minmax(0,1fr))',
            md: '2fr repeat(3, minmax(0,1fr))',
          },
        }}
      >
        <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' }, maxWidth: 360 }}>
          <Logo name={name} />
          <Typography variant="body2" sx={{ opacity: 0.72, mt: 1 }}>
            {summary}
          </Typography>
        </Box>
        {groups.map((group) => (
          <Box key={group.title} component="nav" aria-label={group.title}>
            <Typography variant="subtitle2" component="p" gutterBottom>
              {group.title}
            </Typography>
            {group.links.map((link) => (
              <Typography key={link.href} variant="body2" sx={{ py: 0.25 }}>
                <Link href={link.href} sx={{ opacity: 0.72 }}>
                  {link.label}
                </Link>
              </Typography>
            ))}
          </Box>
        ))}
        <Typography variant="caption" sx={{ opacity: 0.72, gridColumn: '1 / -1' }}>
          {note}
        </Typography>
      </Container>
    </Paper>
  );
}
