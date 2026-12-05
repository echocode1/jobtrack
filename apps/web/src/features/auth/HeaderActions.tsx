'use client';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { ButtonLink } from '@/components/ButtonLink';
import { ROUTES } from '@/lib/routes';
import { useAuth } from './AuthProvider';
export function HeaderActions() {
  const { status } = useAuth();
  return status === 'authenticated' ? (
    <ButtonLink href={ROUTES.dashboard} variant="contained" size="small">
      Dashboard
    </ButtonLink>
  ) : (
    <Stack direction="row" spacing={0.5}>
      <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
        <ButtonLink href={ROUTES.login} color="secondary" size="small">
          Log in
        </ButtonLink>
      </Box>
      <ButtonLink href={ROUTES.signUp} variant="contained" size="small">
        Get started
      </ButtonLink>
    </Stack>
  );
}
