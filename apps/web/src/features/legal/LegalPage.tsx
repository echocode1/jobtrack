import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { ButtonLink } from '@/components/ButtonLink';
import { ROUTES } from '@/lib/routes';

export interface LegalSection {
  title: string;
  body: string;
}

export function LegalPage({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: { xs: 4, md: 6 } }}>
      <ButtonLink href={ROUTES.home} color="secondary" size="small">
        Back to JobTrack
      </ButtonLink>
      <Typography variant="h2" component="h1" sx={{ mt: 2 }}>
        {title}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Last updated {updated}
      </Typography>
      <Box sx={{ display: 'grid', gap: 2.5, mt: 3 }}>
        {sections.map((s) => (
          <Box component="section" key={s.title}>
            <Typography variant="h3" component="h2" gutterBottom>
              {s.title}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {s.body}
            </Typography>
          </Box>
        ))}
      </Box>
    </Container>
  );
}
