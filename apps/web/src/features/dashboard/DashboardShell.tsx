'use client';

import ContactsOutlined from '@mui/icons-material/ContactsOutlined';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined';
import LogoutRounded from '@mui/icons-material/LogoutRounded';
import MenuRounded from '@mui/icons-material/MenuRounded';
import SettingsOutlined from '@mui/icons-material/SettingsOutlined';
import ViewKanbanOutlined from '@mui/icons-material/ViewKanbanOutlined';
import WorkOutlineRounded from '@mui/icons-material/WorkOutlineRounded';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Logo, ThemeSwitch } from '@jobtrack/ui';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { NotificationBell } from './NotificationBell';
import { useAuth } from '@/features/auth/AuthProvider';
import { ROUTES } from '@/lib/routes';
import { site } from '@/lib/site';

const links = [
  { label: 'Overview', href: ROUTES.dashboard, Icon: DashboardOutlined },
  { label: 'Applications', href: ROUTES.applications, Icon: WorkOutlineRounded },
  { label: 'Pipeline', href: ROUTES.pipeline, Icon: ViewKanbanOutlined },
  { label: 'Contacts', href: ROUTES.contacts, Icon: ContactsOutlined },
  { label: 'Follow-ups', href: ROUTES.followUps, Icon: EventAvailableOutlined },
  { label: 'Settings', href: ROUTES.settings, Icon: SettingsOutlined },
];

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  function signOut() {
    // Leave first, so the page guard does not redirect to the login screen.
    router.push(ROUTES.home);
    window.setTimeout(logout, 300);
  }

  const sidebar = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 1.5, gap: 2 }}>
      <Box sx={{ px: 1, pt: 0.5 }}>
        <Link href={ROUTES.dashboard} style={{ color: 'inherit', textDecoration: 'none' }}>
          <Logo name={site.name} />
        </Link>
      </Box>
      <List component="nav" aria-label="Dashboard" disablePadding>
        {links.map(({ label, href, Icon }) => {
          const active = href === ROUTES.dashboard ? path === href : path.startsWith(href);
          return (
            <ListItemButton
              key={href}
              component={Link}
              href={href}
              selected={active}
              aria-current={active ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              <ListItemIcon>
                <Icon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={label} />
            </ListItemButton>
          );
        })}
      </List>
      <Box sx={{ mt: 'auto' }}>
        <Paper variant="sunken" sx={{ p: 1.5, mb: 1 }}>
          <Typography variant="subtitle2" noWrap>
            {user?.name || 'Your account'}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap component="p">
            {user?.email}
          </Typography>
        </Paper>
        <ListItemButton onClick={signOut}>
          <ListItemIcon>
            <LogoutRounded fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Log out" />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '240px minmax(0, 1fr)' },
        minHeight: '100dvh',
      }}
    >
      <Paper
        square
        component="aside"
        sx={{
          display: { xs: 'none', md: 'block' },
          position: 'sticky',
          top: 0,
          height: '100dvh',
          overflowY: 'auto',
          borderRight: 1,
          borderColor: 'divider',
        }}
      >
        {sidebar}
      </Paper>
      <Drawer open={open} onClose={() => setOpen(false)}>
        {sidebar}
      </Drawer>
      <Box sx={{ minWidth: 0 }}>
        <Stack
          direction="row"
          spacing={1}
          sx={{
            alignItems: 'center',
            px: { xs: 2, md: 3 },
            py: 1,
            borderBottom: 1,
            borderColor: 'divider',
            position: 'sticky',
            top: 0,
            zIndex: 10,
            bgcolor: 'background.default',
          }}
        >
          <IconButton
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            sx={{ display: { md: 'none' } }}
          >
            <MenuRounded />
          </IconButton>
          <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
            {links.find((l) => l.href !== ROUTES.dashboard && path.startsWith(l.href))?.label ??
              'Overview'}
          </Typography>
          <NotificationBell />
          <ThemeSwitch />
        </Stack>
        <Box
          component="main"
          sx={{
            p: { xs: 2, md: 3 },
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr)',
            gap: 2.5,
            maxWidth: 1280,
            alignContent: 'start',
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
