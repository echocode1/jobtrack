import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  Application,
  ApplicationInput,
  ContactInput,
  CoverLetterInput,
} from '@jobtrack/types';
import { queryKeys } from '../query-keys';
import { trackerService as api } from '../services/tracker.service';

export function useApplications() {
  return useQuery({ queryKey: queryKeys.applications, queryFn: api.applications });
}

export function useApplication(id: string) {
  return useQuery({ queryKey: queryKeys.application(id), queryFn: () => api.application(id) });
}

export function useContacts() {
  return useQuery({ queryKey: queryKeys.contacts, queryFn: api.contacts });
}

/** Any change refreshes every tracker view, so counts and lists never disagree. */
function useTrackerMutation<V, R>(mutationFn: (value: V) => Promise<R>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.tracker }),
  });
}

export const useSaveApplication = () =>
  useTrackerMutation(({ id, input }: { id?: string; input: ApplicationInput }) =>
    id ? api.updateApplication(id, input) : api.createApplication(input),
  );

/** Quick edits (stage, follow-up date) that update the list at once and roll back on failure. */
export function usePatchApplication() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ApplicationInput> }) =>
      api.updateApplication(id, input),
    onMutate: async ({ id, input }) => {
      await client.cancelQueries({ queryKey: queryKeys.applications });
      const previous = client.getQueryData<Application[]>(queryKeys.applications);
      client.setQueryData<Application[]>(queryKeys.applications, (list) =>
        list?.map((item) => (item.id === id ? ({ ...item, ...input } as Application) : item)),
      );
      return { previous };
    },
    onError: (_error, _value, context) =>
      client.setQueryData(queryKeys.applications, context?.previous),
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.tracker }),
  });
}

export const useDeleteApplication = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: api.deleteApplication,
    onSuccess: (_result, id) => {
      // Drop it from the cached list now, so it never flashes back while the list reloads.
      client.setQueryData<Application[]>(queryKeys.applications, (list) =>
        list?.filter((item) => item.id !== id),
      );
      // The deleted record's own query is left alone: refetching it would only return "not found".
      return client.invalidateQueries({
        queryKey: queryKeys.tracker,
        predicate: (query) => !query.queryKey.includes(id),
      });
    },
  });
};

export const useAddNote = (id: string) =>
  useTrackerMutation((body: string) => api.addNote(id, body));
export const useDeleteNote = () => useTrackerMutation(api.deleteNote);
export const useSaveContact = () =>
  useTrackerMutation(({ id, input }: { id?: string; input: ContactInput }) =>
    api.saveContact(input, id),
  );
export const useDeleteContact = () => useTrackerMutation(api.deleteContact);
export const useUpdateProfile = () => useMutation({ mutationFn: api.updateProfile });
export const useChangePassword = () => useMutation({ mutationFn: api.changePassword });
export const useDeleteAccount = () => useMutation({ mutationFn: api.deleteAccount });
export const useReminders = () =>
  useQuery({ queryKey: ['account', 'reminders'], queryFn: api.reminders });
export const useSetReminders = () => useMutation({ mutationFn: api.setReminders });
export const useCoverLetter = (id: string) =>
  useMutation({
    mutationFn: (input: CoverLetterInput) => api.coverLetter(id, input),
  });
