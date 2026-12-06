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
    question: 'What can I do today?',
    answer:
      'Track applications through every stage, keep notes and contacts, schedule follow-ups and manage your account.',
  },
  {
    question: 'Which stages can an application be in?',
    answer: 'Wishlist, applied, interview, offer and rejected.',
  },
  {
    question: 'Are the numbers on this page real?',
    answer: 'No. The companies, people and numbers in the previews are sample data.',
  },
  {
    question: 'Can I use it on my phone?',
    answer: 'Yes. The pages adjust to small screens, and you can choose a light or dark theme.',
  },
  {
    question: 'How is my password stored?',
    answer: 'Only as a one-way hash. The password itself is never saved.',
  },
] as const;
export const footerGroups = [
  { title: 'Product', links: navLinks },
  {
    title: 'Account',
    links: [
      { label: 'Sign up', href: '/signup' },
      { label: 'Log in', href: '/login' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
    ],
  },
] as const;
