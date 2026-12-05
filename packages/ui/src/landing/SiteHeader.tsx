'use client';
import { useState, type ReactNode } from 'react';
import MenuRounded from '@mui/icons-material/MenuRounded';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Toolbar from '@mui/material/Toolbar';
import { Logo } from './Logo';
import { ThemeSwitch } from './ThemeSwitch';
export interface NavLink {
  label: string;
  href: string;
}
export function SiteHeader({
  name,
  links,
  action,
  menuLinks = [],
}: {
  name: string;
  links: readonly NavLink[];
  action?: ReactNode;
  menuLinks?: readonly NavLink[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <AppBar>
      <Container>
        <Paper variant="raised" sx={{ px: 1.5, borderRadius: '14px' }}>
          <Toolbar variant="dense" disableGutters sx={{ gap: 0.5 }}>
            <Box sx={{ flexGrow: 1 }}>
              <Link href="#top" underline="none">
                <Logo name={name} />
              </Link>
            </Box>
            <Box component="nav" aria-label="Main" sx={{ display: { xs: 'none', md: 'flex' } }}>
              {links.map((link) => (
                <Button key={link.href} href={link.href} color="secondary" size="small">
                  {link.label}
                </Button>
              ))}
            </Box>
            <ThemeSwitch />
            <IconButton
              aria-label="Open menu"
              onClick={() => setOpen(true)}
              sx={{ display: { md: 'none' } }}
            >
              <MenuRounded fontSize="small" />
            </IconButton>
            {action && <Box sx={{ ml: 0.5 }}>{action}</Box>}
          </Toolbar>
        </Paper>
      </Container>
      <Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
        <List component="nav" aria-label="Mobile">
          {[...links, ...menuLinks].map((link) => (
            <ListItemButton
              key={link.href}
              component="a"
              href={link.href}
              onClick={() => setOpen(false)}
            >
              <ListItemText primary={link.label} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>
    </AppBar>
  );
}
