import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ButtonLink } from '@/components/ButtonLink';
import { ROUTES } from '@/lib/routes';

export default function NotFound() {
  return (
    <Box
      component="main"
      sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 3, textAlign: 'center' }}
    >
      <Box>
        <Typography variant="h2" component="h1">
          Page not found
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
          The address may be mistyped, or the page has moved.
        </Typography>
        <ButtonLink href={ROUTES.home} variant="contained">
          Go to the home page
        </ButtonLink>
      </Box>
    </Box>
  );
}
