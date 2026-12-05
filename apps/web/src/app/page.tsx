import type { Metadata } from 'next';
import BarChartRounded from '@mui/icons-material/BarChartRounded';
import EventAvailableRounded from '@mui/icons-material/EventAvailableRounded';
import PeopleAltRounded from '@mui/icons-material/PeopleAltRounded';
import StickyNote2Rounded from '@mui/icons-material/StickyNote2Rounded';
import ViewKanbanRounded from '@mui/icons-material/ViewKanbanRounded';
import WorkOutlineRounded from '@mui/icons-material/WorkOutlineRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  AnimatedTitle,
  AutoSlider,
  CtaBand,
  Faq,
  FeatureCard,
  PipelineBoard,
  Reveal,
  Section,
  SiteFooter,
  SiteHeader,
  StatCard,
  StatusChip,
  Steps,
  demoStages,
  demoStats,
} from '@jobtrack/ui';
import { faqs, footerGroups, navLinks, steps } from '@/lib/content';
import { site } from '@/lib/site';
export const metadata: Metadata = { alternates: { canonical: '/' } };
const features = [
  {
    icon: <ViewKanbanRounded />,
    title: 'Pipeline board',
    body: 'Move each role from wishlist to offer and see where it stands.',
  },
  {
    icon: <WorkOutlineRounded />,
    title: 'Application records',
    body: 'Keep the company, role, link, salary range and dates together.',
  },
  {
    icon: <PeopleAltRounded />,
    title: 'Contacts',
    body: 'Save the recruiter or hiring manager next to the application.',
  },
  {
    icon: <StickyNote2Rounded />,
    title: 'Notes',
    body: 'Write down what was said while the conversation is still fresh.',
  },
  {
    icon: <EventAvailableRounded />,
    title: 'Follow-ups',
    body: 'Set a date to check back so quiet applications are not forgotten.',
  },
  {
    icon: <BarChartRounded />,
    title: 'Dashboard',
    body: 'Count applications, interviews and offers at a glance.',
  },
];
const faqData = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
};
export default function HomePage() {
  return (
    <Box id="top">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData).replace(/</g, '\\u003c') }}
      />
      <SiteHeader name={site.name} links={navLinks} />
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
              <Button href="#how" variant="contained" size="large">
                See how it works
              </Button>
              <Button href="#features" variant="outlined" color="secondary" size="large">
                Explore features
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
          id="how"
          title="How it works"
          intro="Three habits that keep a job search under control."
        >
          <Steps steps={steps} />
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
        <Section id="faq" title="Questions and answers">
          <Faq items={faqs} />
        </Section>
        <CtaBand
          title="Follow the build"
          body="JobTrack is a work in progress. The code is public if you want to see each section arrive."
          action={
            <Button
              href="https://github.com/echocode1/jobtrack"
              variant="contained"
              color="secondary"
              size="large"
            >
              View the code
            </Button>
          }
        />
      </main>
      <SiteFooter
        name={site.name}
        summary="A job application tracker that keeps your whole search in one place."
        groups={footerGroups}
        note="Built by Dev John"
      />
    </Box>
  );
}
