import type { Metadata } from 'next';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import {
  AnimatedTitle,
  AutoSlider,
  FeatureCard,
  PipelineBoard,
  Reveal,
  Section,
  StatCard,
  StatusChip,
  demoStages,
  demoStats,
} from '@jobtrack/ui';
import { SystemStatus } from '@/components/SystemStatus';
const features = [
  {
    title: 'Pipeline board',
    body: 'Move each role from wishlist to offer and see where it stands.',
  },
  {
    title: 'Application records',
    body: 'Keep the company, role, link, salary range and dates together.',
  },
  { title: 'Contacts', body: 'Save the recruiter or hiring manager next to the application.' },
  { title: 'Notes', body: 'Write down what was said while the conversation is still fresh.' },
  {
    title: 'Follow-ups',
    body: 'Set a date to check back so quiet applications are not forgotten.',
  },
  { title: 'Dashboard', body: 'Count applications, interviews and offers at a glance.' },
];
export const metadata: Metadata = { alternates: { canonical: '/' } };
export default function HomePage() {
  return (
    <>
      <AppBar>
        <Container>
          <Toolbar variant="dense" disableGutters sx={{ gap: 1 }}>
            <Typography variant="h6" component="span" sx={{ flexGrow: 1 }}>
              JobTrack
            </Typography>
            <Button href="#features" color="secondary" size="small">
              Features
            </Button>
            <Button href="#stages" color="secondary" size="small">
              Stages
            </Button>
          </Toolbar>
        </Container>
      </AppBar>
      <main>
        <Container
          sx={{
            display: 'grid',
            gap: 4,
            alignItems: 'center',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 5fr) minmax(0, 6fr)' },
            pt: { xs: 4, md: 7 },
            pb: { xs: 2, md: 4 },
          }}
        >
          <Box>
            <AnimatedTitle as="h1" variant="h1" text="Every application, from wishlist to offer" />
            <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 1.5, maxWidth: 460 }}>
              One organised place for your job search, so no deadline or follow-up slips past.
            </Typography>
            <Stack direction="row" useFlexGap spacing={1} sx={{ mt: 2.5, flexWrap: 'wrap' }}>
              <Button href="#features" variant="contained" size="large">
                See the features
              </Button>
              <Button href="#stages" variant="outlined" color="secondary" size="large">
                View the stages
              </Button>
            </Stack>
          </Box>
          <PipelineBoard />
        </Container>
        <Section
          id="features"
          title="What you can keep track of"
          intro="The features being built, section by section."
        >
          <AutoSlider label="JobTrack features">
            {features.map((feature) => (
              <FeatureCard key={feature.title} {...feature} />
            ))}
          </AutoSlider>
        </Section>
        <Section
          id="stages"
          title="Know where each role stands"
          intro="A preview with sample numbers."
        >
          <Box
            sx={{
              display: 'grid',
              gap: 1.5,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
            }}
          >
            {demoStats.map((stat, index) => (
              <Reveal key={stat.label} index={index}>
                <StatCard {...stat} />
              </Reveal>
            ))}
          </Box>
          <Stack direction="row" useFlexGap spacing={1} sx={{ mt: 1.5, flexWrap: 'wrap' }}>
            {demoStages.map((stage) => (
              <StatusChip key={stage.label} {...stage} />
            ))}
          </Stack>
        </Section>
      </main>
      <Box component="footer" sx={{ borderTop: 1, borderColor: 'divider', py: 2 }}>
        <Container
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1.5,
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography variant="body2" color="text.secondary">
            JobTrack, built by Dev John
          </Typography>
          <SystemStatus />
        </Container>
      </Box>
    </>
  );
}
