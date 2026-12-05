'use client';

import AddRounded from '@mui/icons-material/AddRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { useApplications, useContacts } from '@jobtrack/api-client';
import { useState } from 'react';
import { ContactCard } from './ContactCard';
import { ContactDialog } from './dialogs';
import { Empty, PageHeader, QueryState } from './parts';

export function ContactsPage() {
  const query = useContacts();
  const { data: applications = [] } = useApplications();
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(false);
  const companyOf = (id: string | null) => applications.find((a) => a.id === id)?.company;

  return (
    <>
      <PageHeader
        title="Contacts"
        body="Recruiters, hiring managers and referrals."
        action={
          <Button variant="contained" startIcon={<AddRounded />} onClick={() => setAdding(true)}>
            Add contact
          </Button>
        }
      />
      <TextField
        size="small"
        label="Search name, email or company"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <QueryState query={query}>
        {(list) => {
          const term = search.trim().toLowerCase();
          const shown = list.filter((c) =>
            `${c.name} ${c.email ?? ''} ${companyOf(c.applicationId) ?? ''}`
              .toLowerCase()
              .includes(term),
          );
          if (!list.length)
            return (
              <Empty title="No contacts yet" body="Save the people you talk to about each role." />
            );
          if (!shown.length) return <Empty title="No matches" body="Try a different search." />;
          return (
            <Box
              sx={{
                display: 'grid',
                gap: 1.5,
                gridTemplateColumns: {
                  xs: 'minmax(0, 1fr)',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  lg: 'repeat(3, minmax(0, 1fr))',
                },
              }}
            >
              {shown.map((c) => (
                <ContactCard key={c.id} contact={c} context={companyOf(c.applicationId)} />
              ))}
            </Box>
          );
        }}
      </QueryState>
      {adding && <ContactDialog onClose={() => setAdding(false)} />}
    </>
  );
}
