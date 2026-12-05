/** Central place for TanStack Query keys. Add one entry per feature. */
export const queryKeys = {
  health: ['health'] as const,
  dbHealth: ['health', 'db'] as const,
  tracker: ['tracker'] as const,
  applications: ['tracker', 'applications'] as const,
  application: (id: string) => ['tracker', 'application', id] as const,
  contacts: ['tracker', 'contacts'] as const,
};
