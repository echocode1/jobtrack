export const site = {
  name: 'JobTrack',
  title: 'JobTrack: Job Application Tracker',
  description:
    'Organise your job search in one place. Track applications from wishlist to offer, with contacts, notes, deadlines and follow-ups beside every role.',
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://jobtrack-web-self.vercel.app').replace(
    /\/$/,
    '',
  ),
  keywords: [
    'job application tracker',
    'job search organiser',
    'application pipeline',
    'interview tracker',
    'follow-up reminders',
  ],
};
