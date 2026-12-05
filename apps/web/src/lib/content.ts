export const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how' },
  { label: 'Stages', href: '#stages' },
  { label: 'FAQ', href: '#faq' },
] as const;
export const steps = [
  {
    title: 'Add a role',
    body: 'Save the company, job title and link as soon as a role catches your eye.',
  },
  {
    title: 'Move it forward',
    body: 'Shift it from wishlist to applied, interview and offer as things change.',
  },
  {
    title: 'Follow up on time',
    body: 'Set a date to check back, with your notes and contacts beside it.',
  },
] as const;
export const faqs = [
  {
    question: 'Can I create an account yet?',
    answer: 'Not yet. JobTrack is being built section by section, and sign up is the next part.',
  },
  {
    question: 'Are the numbers on this page real?',
    answer:
      'No. The pipeline and the counts are sample data that show how the tracker is meant to look.',
  },
  {
    question: 'Which stages can an application be in?',
    answer: 'Wishlist, applied, interview, offer and rejected.',
  },
  {
    question: 'Does it have a dark theme?',
    answer: 'Yes. Use the theme button in the header to pick light, dark or your device setting.',
  },
  {
    question: 'What is it built with?',
    answer: 'Next.js and Material UI on the web, NestJS for the API, and Prisma with PostgreSQL.',
  },
] as const;
export const footerGroups = [
  { title: 'Page', links: navLinks },
  {
    title: 'Project',
    links: [
      { label: 'Source on GitHub', href: 'https://github.com/echocode1/jobtrack' },
      { label: "Dev John's portfolio", href: 'https://johnportfolio-major.vercel.app/' },
    ],
  },
] as const;
