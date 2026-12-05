export const ROUTES = {
  home: '/',
  login: '/login',
  signUp: '/signup',
  forgotPassword: '/forgot-password',
  dashboard: '/dashboard',
  applications: '/dashboard/applications',
  application: (id: string) => `/dashboard/applications/${id}`,
  pipeline: '/dashboard/pipeline',
  contacts: '/dashboard/contacts',
  followUps: '/dashboard/follow-ups',
  settings: '/dashboard/settings',
} as const;
