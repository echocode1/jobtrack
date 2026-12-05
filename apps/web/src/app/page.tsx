import type { Metadata } from 'next';
import ArrowDownwardRounded from '@mui/icons-material/ArrowDownwardRounded';
import GitHub from '@mui/icons-material/GitHub';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { Bento, CtaBand, Faq, Hero, Section, SiteFooter, SiteHeader, Workflow } from '@jobtrack/ui';
import { faqs, footerGroups, navLinks, steps } from '@/lib/content';
import { site } from '@/lib/site';
export const metadata: Metadata = { alternates: { canonical: '/' } };
const repo = 'https://github.com/echocode1/jobtrack';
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
      <SiteHeader
        name={site.name}
        links={navLinks}
        action={
          <Button href={repo} variant="contained" size="small" startIcon={<GitHub />}>
            Code
          </Button>
        }
      />
      <main>
        <Hero
          title="Run your job search like a pipeline"
          body="Keep every role, contact, note and follow-up in one clear workspace, from the first wishlist to the signed offer."
          actions={
            <>
              <Button
                href="#workflow"
                variant="contained"
                size="large"
                endIcon={<ArrowDownwardRounded />}
              >
                See how it works
              </Button>
              <Button href="#features" variant="outlined" color="secondary" size="large">
                Explore features
              </Button>
            </>
          }
        />
        <Section
          id="features"
          title="Everything about a role, where you need it"
          intro="A preview of what is being built. The companies, people and numbers are sample data."
        >
          <Bento />
        </Section>
        <Section
          id="workflow"
          title="Three steps, no spreadsheet"
          intro="Pick a step to see what it captures."
        >
          <Workflow steps={steps} />
        </Section>
        <Section
          id="faq"
          split
          title="Questions, answered"
          intro="What works today and what is still on the way."
        >
          <Faq items={faqs} />
        </Section>
        <CtaBand
          title="Watch JobTrack take shape"
          body="Accounts and live tracking are the next parts being built. Every section lands in the public repository."
          action={
            <Button
              href={repo}
              variant="contained"
              color="secondary"
              size="large"
              startIcon={<GitHub />}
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
