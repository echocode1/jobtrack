/** Central place for TanStack Query keys. Add one entry per feature. */
export const queryKeys = {
  health: ['health'] as const,
  dbHealth: ['health', 'db'] as const,
};
