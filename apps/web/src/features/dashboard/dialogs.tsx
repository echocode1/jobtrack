'use client';

import { useApplications, useSaveApplication, useSaveContact } from '@jobtrack/api-client';
import type { Application, ApplicationInput, Contact, ContactInput } from '@jobtrack/types';
import { FormDialog, type Field } from './FormDialog';
import { STAGES } from './stages';

const applicationFields: Field[] = [
  { name: 'company', label: 'Company', required: true, max: 120 },
  { name: 'role', label: 'Role', required: true, max: 120 },
  { name: 'stage', label: 'Stage', options: STAGES },
  { name: 'location', label: 'Location', max: 120 },
  { name: 'salary', label: 'Salary range', max: 80 },
  { name: 'appliedAt', label: 'Date applied', type: 'date' },
  { name: 'followUpAt', label: 'Follow up on', type: 'date' },
  { name: 'jobUrl', label: 'Job link (https://...)', type: 'url', max: 500, wide: true },
];

export function ApplicationDialog({
  application,
  onClose,
}: {
  application?: Application;
  onClose: () => void;
}) {
  const save = useSaveApplication();
  return (
    <FormDialog
      title={application ? 'Edit application' : 'Add application'}
      fields={applicationFields}
      initial={application ? { ...application } : { stage: 'WISHLIST' }}
      busy={save.isPending}
      error={save.error}
      onClose={onClose}
      onSubmit={(values) =>
        save.mutate(
          { id: application?.id, input: values as unknown as ApplicationInput },
          { onSuccess: onClose },
        )
      }
    />
  );
}

export function ContactDialog({
  contact,
  applicationId,
  onClose,
}: {
  contact?: Contact;
  applicationId?: string;
  onClose: () => void;
}) {
  const save = useSaveContact();
  const { data: applications = [] } = useApplications();
  const fields: Field[] = [
    { name: 'name', label: 'Name', required: true, max: 120 },
    { name: 'title', label: 'Job title', max: 120 },
    { name: 'email', label: 'Email', type: 'email', max: 254 },
    { name: 'phone', label: 'Phone', type: 'tel', max: 40 },
    {
      name: 'applicationId',
      label: 'Linked application',
      wide: true,
      options: [
        { value: '', label: 'None' },
        ...applications.map((a) => ({ value: a.id, label: `${a.company}: ${a.role}` })),
      ],
    },
  ];
  // Wait for the options, so the saved link can be shown as selected.
  return (
    <FormDialog
      key={applications.length}
      title={contact ? 'Edit contact' : 'Add contact'}
      fields={fields}
      initial={contact ? { ...contact } : { applicationId }}
      busy={save.isPending}
      error={save.error}
      onClose={onClose}
      onSubmit={(values) =>
        save.mutate(
          { id: contact?.id, input: values as unknown as ContactInput },
          { onSuccess: onClose },
        )
      }
    />
  );
}
