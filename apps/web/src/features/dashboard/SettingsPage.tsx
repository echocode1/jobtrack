'use client';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {
  useChangePassword,
  useDeleteAccount,
  useUpdateProfile,
  useReminders,
  useSetReminders,
} from '@jobtrack/api-client';
import { useColorScheme } from '@mui/material/styles';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { ROUTES } from '@/lib/routes';
import { browserAlertsOn, browserAlertsSupported, setBrowserAlerts } from './NotificationBell';
import { PageHeader } from './parts';

function SettingsCard({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardContent
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '2fr 3fr' },
        }}
      >
        <Box>
          <Typography variant="h3" component="h2">
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {body}
          </Typography>
        </Box>
        <Box>{children}</Box>
      </CardContent>
    </Card>
  );
}

function Profile() {
  const { user, updateUser } = useAuth();
  const save = useUpdateProfile();
  const [name, setName] = useState(user?.name ?? '');
  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate({ name }, { onSuccess: updateUser });
  }
  return (
    <Stack component="form" onSubmit={submit} spacing={1.5} sx={{ alignItems: 'flex-start' }}>
      <TextField
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        slotProps={{ htmlInput: { maxLength: 80 } }}
      />
      <TextField label="Email" value={user?.email ?? ''} disabled />
      {save.error && <Alert severity="error">{save.error.message}</Alert>}
      {save.isSuccess && <Alert severity="success">Profile saved</Alert>}
      <Button type="submit" variant="contained" disabled={save.isPending}>
        Save profile
      </Button>
    </Stack>
  );
}

function BrowserAlerts() {
  const [on, setOn] = useState(false);
  const [denied, setDenied] = useState(false);
  useEffect(() => {
    setOn(browserAlertsOn());
    setDenied(browserAlertsSupported() && Notification.permission === 'denied');
  }, []);

  async function change(next: boolean) {
    if (!next) {
      setBrowserAlerts(false);
      setOn(false);
      return;
    }
    const permission = await Notification.requestPermission();
    setDenied(permission === 'denied');
    setBrowserAlerts(permission === 'granted');
    setOn(permission === 'granted');
  }

  if (!browserAlertsSupported()) {
    return (
      <Typography variant="body2" color="text.secondary">
        This browser does not support notifications.
      </Typography>
    );
  }
  return (
    <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
      <FormControlLabel
        label="Show an alert on this device"
        control={<Switch checked={on} onChange={(e) => void change(e.target.checked)} />}
      />
      <Typography variant="caption" color="text.secondary">
        Shown once a day when you open the dashboard and a follow-up is due.
      </Typography>
      {denied && (
        <Alert severity="warning">
          Notifications are blocked for this site. Allow them in your browser's site settings, then
          try again.
        </Alert>
      )}
    </Stack>
  );
}

function Password() {
  const change = useChangePassword();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    change.mutate(
      { currentPassword: String(data.get('current')), newPassword: String(data.get('next')) },
      { onSuccess: () => form.reset() },
    );
  }
  return (
    <Stack
      component="form"
      method="post"
      onSubmit={submit}
      spacing={1.5}
      sx={{ alignItems: 'flex-start' }}
    >
      <TextField
        name="current"
        type="password"
        label="Current password"
        autoComplete="current-password"
        required
      />
      <TextField
        name="next"
        type="password"
        label="New password"
        autoComplete="new-password"
        helperText="At least 8 characters"
        required
        slotProps={{ htmlInput: { minLength: 8, maxLength: 72 } }}
      />
      {change.error && <Alert severity="error">{change.error.message}</Alert>}
      {change.isSuccess && <Alert severity="success">Password changed</Alert>}
      <Button type="submit" variant="contained" disabled={change.isPending}>
        Change password
      </Button>
    </Stack>
  );
}

function Reminders() {
  const query = useReminders();
  const save = useSetReminders();
  return (
    <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
      <FormControlLabel
        label="Email me when follow-ups are due"
        control={
          <Switch
            checked={save.isPending ? Boolean(save.variables) : (query.data?.enabled ?? false)}
            disabled={query.isPending}
            onChange={(e) => save.mutate(e.target.checked)}
          />
        }
      />
      {(query.error ?? save.error) && (
        <Alert severity="error">{(query.error ?? save.error)?.message}</Alert>
      )}
    </Stack>
  );
}

function DeleteAccount() {
  const remove = useDeleteAccount();
  const { logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  function submit(event: FormEvent) {
    event.preventDefault();
    remove.mutate(password, {
      onSuccess: () => {
        router.push(ROUTES.home);
        window.setTimeout(logout, 300);
      },
    });
  }
  return (
    <>
      <Button variant="outlined" color="error" onClick={() => setOpen(true)}>
        Delete account
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <Box component="form" method="post" onSubmit={submit}>
          <DialogTitle>Delete your account?</DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Your applications, notes and contacts are permanently removed. This cannot be undone.
            </Typography>
            <TextField
              type="password"
              label="Your password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {remove.error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {remove.error.message}
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <Button color="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" color="error" disabled={remove.isPending}>
              Delete forever
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </>
  );
}

function Appearance() {
  const { mode, setMode } = useColorScheme();
  return (
    <Stack
      direction="row"
      useFlexGap
      spacing={1}
      role="group"
      aria-label="Theme"
      sx={{ flexWrap: 'wrap' }}
    >
      {(['light', 'dark', 'system'] as const).map((value) => (
        <Button
          key={value}
          variant={mode === value ? 'contained' : 'outlined'}
          color={mode === value ? 'primary' : 'secondary'}
          aria-pressed={mode === value}
          onClick={() => setMode(value)}
          sx={{ textTransform: 'capitalize' }}
        >
          {value}
        </Button>
      ))}
    </Stack>
  );
}

export function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" body="Your profile, security and appearance." />
      <SettingsCard title="Profile" body="The name shown in your dashboard.">
        <Profile />
      </SettingsCard>
      <SettingsCard title="Password" body="Use at least 8 characters.">
        <Password />
      </SettingsCard>
      <SettingsCard
        title="Reminders"
        body="One email a day, only when a follow-up is due or overdue. It reaches you even when the app is closed."
      >
        <Reminders />
      </SettingsCard>
      <SettingsCard
        title="Alerts"
        body="A notification on this device, besides the bell in the top bar."
      >
        <BrowserAlerts />
      </SettingsCard>
      <SettingsCard title="Appearance" body="Light, dark or your device setting.">
        <Appearance />
      </SettingsCard>
      <SettingsCard title="Delete account" body="Remove your account and everything in it.">
        <DeleteAccount />
      </SettingsCard>
    </>
  );
}
