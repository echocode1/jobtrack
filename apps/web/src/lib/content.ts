export const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#workflow' },
  { label: 'FAQ', href: '#faq' },
] as const;

export const steps = [
  {
    tab: '1. Add',
    title: 'Save a role the moment you find it',
    body: 'Capture the company, title and link so a good opening does not disappear into your browser tabs.',
    fields: [
      { label: 'Company', value: 'Meridian' },
      { label: 'Role', value: 'Web developer' },
      { label: 'Stage', value: 'Wishlist' },
    ],
  },
  {
    tab: '2. Move',
    title: 'Move it forward as things change',
    body: 'Shift each role from wishlist to applied, interview and offer, or mark it rejected and carry on.',
    fields: [
      { label: 'Stage', value: 'Interview' },
      { label: 'When', value: 'Thursday, 10:00' },
      { label: 'Contact', value: 'Amara O.' },
    ],
  },
  {
    tab: '3. Follow up',
    title: 'Check back at the right time',
    body: 'Set a date to follow up and keep your notes beside it, ready for the next conversation.',
    fields: [
      { label: 'Follow up', value: 'Tuesday' },
      { label: 'Note', value: 'Ask about next round' },
      { label: 'Status', value: 'Waiting for reply' },
    ],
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
