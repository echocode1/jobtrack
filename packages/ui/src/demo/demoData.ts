/** Fictional sample data for the product previews. */
export const sampleStats = [
  { label: 'Applications', value: 24 },
  { label: 'Interviews', value: 5 },
  { label: 'Offers', value: 1 },
] as const;
export const sampleWeek = [40, 62, 35, 88, 70, 24, 52] as const;
export const sampleBoard = [
  {
    stage: 'Wishlist',
    jobs: [
      { company: 'Meridian', role: 'Web developer', note: 'Closes Friday' },
      { company: 'Oakline', role: 'Platform engineer', note: 'Research' },
    ],
  },
  {
    stage: 'Applied',
    jobs: [
      { company: 'Kora Labs', role: 'Frontend engineer', note: 'Follow up Tue' },
      { company: 'Tallis', role: 'React developer', note: 'Sent 3 days ago' },
    ],
  },
  {
    stage: 'Interview',
    jobs: [{ company: 'Northwind', role: 'API developer', note: 'Thu, 10:00' }],
  },
  {
    stage: 'Offer',
    jobs: [{ company: 'Brightpath', role: 'Full-stack developer', note: 'Reply by Monday' }],
  },
] as const;
