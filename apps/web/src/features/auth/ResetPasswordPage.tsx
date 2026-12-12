'use client';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useResetPassword } from '@jobtrack/api-client';
import { useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ButtonLink } from '@/components/ButtonLink';
import { ROUTES } from '@/lib/routes';
import { AuthCard } from './AuthCard';
import { useAuth } from './AuthProvider';
import { SlowServerHint } from './SlowServerHint';

export function ResetPasswordPage() {
  const token = useSearchParams().get('token') ?? '';
  const reset = useResetPassword();
  const { logout } = useAuth();
  const [password, setPassword] = useState(''),
    [confirm, setConfirm] = useState(''),
    [mismatch, setMismatch] = useState(false);
  if (!token)
    return (
      <AuthCard
        title="This link is not valid"
        description="The reset link is missing or incomplete."
      >
        <ButtonLink href={ROUTES.forgotPassword} variant="contained" size="large">
          Request a new link
        </ButtonLink>
      </AuthCard>
    );
  if (reset.isSuccess)
    return (
      <AuthCard title="Password updated" description="You can now log in with your new password.">
        <ButtonLink href={ROUTES.login} variant="contained" size="large">
          Log in
        </ButtonLink>
      </AuthCard>
    );
  function submit(event: FormEvent) {
    event.preventDefault();
    const differs = password !== confirm;
    setMismatch(differs);
    if (!differs) reset.mutate({ token, password }, { onSuccess: logout });
  }
  const field = { htmlInput: { minLength: 8, maxLength: 72 } };
  return (
    <AuthCard title="Choose a new password" description="Pick something you have not used before.">
      <Stack component="form" method="post" onSubmit={submit} spacing={2}>
        <TextField
          type="password"
          label="New password"
          autoComplete="new-password"
          helperText="At least 8 characters"
          slotProps={field}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <TextField
          type="password"
          label="Confirm new password"
          autoComplete="new-password"
          slotProps={field}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={mismatch}
          helperText={mismatch ? 'The passwords do not match' : undefined}
          required
        />
        <SlowServerHint active={reset.isPending} />
        <Button type="submit" variant="contained" size="large" disabled={reset.isPending}>
          {reset.isPending ? 'Saving...' : 'Reset password'}
        </Button>
      </Stack>
    </AuthCard>
  );
}
