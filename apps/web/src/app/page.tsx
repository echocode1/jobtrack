import type { Metadata } from 'next';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import { Bento, CtaBand, Faq, Hero, Section, SiteFooter, SiteHeader, Workflow } from '@jobtrack/ui';
import { faqs, footerGroups, navLinks, steps } from '@/lib/content';
import { site } from '@/lib/site';
import { ROUTES } from '@/lib/routes';
import { ButtonLink } from '@/components/ButtonLink';
import { HeaderActions } from '@/features/auth/HeaderActions';
export const metadata: Metadata = { alternates: { canonical: '/' } };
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
        menuLinks={[{ label: 'Log in', href: ROUTES.login }]}
        action={<HeaderActions />}
      />
      <main>
        <Hero
          title="Run your job search like a pipeline"
          body="Track every role, draft cover letters, get follow-up reminders, and export your applications, all in one clear workspace."
          actions={
            <>
              <ButtonLink
                href={ROUTES.signUp}
                variant="contained"
                size="large"
                endIcon={<ArrowForwardRounded />}
              >
                Get started
              </ButtonLink>
              <Button href="#workflow" variant="outlined" color="secondary" size="large">
                See how it works
              </Button>
            </>
          }
        />
        <Section
          id="features"
          title="Everything about a role, where you need it"
          intro="A preview of your workspace. The companies, people and numbers are sample data."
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
        <Section id="faq" split title="Questions, answered" intro="What to know before you start.">
          <Faq items={faqs} />
        </Section>
        <CtaBand
          title="Start organising your job search"
          body="Create your account and give every application a place."
          action={
            <ButtonLink
              href={ROUTES.signUp}
              variant="contained"
              color="secondary"
              size="large"
              endIcon={<ArrowForwardRounded />}
            >
              Get started
            </ButtonLink>
          }
        />
      </main>
      <SiteFooter
        name={site.name}
        summary="Track applications, draft cover letters, stay on top of follow-ups, and export your job search."
        groups={footerGroups}
        note={
          <>
            Built by{' '}
            <Link href="https://johnportfolio-major.vercel.app/" target="_blank" rel="noopener">
              Dev John
            </Link>
          </>
        }
      />
    </Box>
  );
}
