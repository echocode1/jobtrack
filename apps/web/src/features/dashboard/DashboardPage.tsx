'use client';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { AnimatedTitle } from '@jobtrack/ui';
import { useRouter } from 'next/navigation';
import { AppHeader } from '@/features/auth/AppHeader';
import { useAuth } from '@/features/auth/AuthProvider';
import { ROUTES } from '@/lib/routes';
const stages = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];
export function DashboardPage() {
  const { user, logout } = useAuth(),
    router = useRouter(),
    first = user?.name?.split(' ')[0];
  return (
    <>
      <AppHeader
        action={
          <Button
            variant="outlined"
            color="secondary"
            size="small"
            onClick={() => {
              logout();
              router.replace(ROUTES.home);
            }}
          >
            Log out
          </Button>
        }
      />
      <Container component="main" sx={{ py: 4, display: 'grid', gap: 3 }}>
        <Box>
          <AnimatedTitle as="h1" text={first ? `Welcome, ${first}` : 'Welcome'} />
          <Typography color="text.secondary" sx={{ mt: 0.5, overflowWrap: 'anywhere' }}>
            Signed in as {user?.email}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'grid',
            gap: 1.5,
            gridTemplateColumns: { xs: 'repeat(2,minmax(0,1fr))', md: 'repeat(5,minmax(0,1fr))' },
          }}
        >
          {stages.map((s) => (
            <Paper key={s} variant="raised" sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">
                {s}
              </Typography>
              <Typography variant="h4" component="p">
                0
              </Typography>
            </Paper>
          ))}
        </Box>
        <Paper variant="ink" sx={{ p: { xs: 3, md: 5 }, textAlign: 'center' }}>
          <Typography variant="h3" component="h2">
            Your pipeline is empty
          </Typography>
          <Typography sx={{ mt: 1, opacity: 0.8 }}>
            Adding and tracking applications arrives in the next update.
          </Typography>
        </Paper>
      </Container>
    </>
  );
}
