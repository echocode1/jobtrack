import type {
  ApiResponse,
  Application,
  ApplicationDetail,
  ApplicationInput,
  AuthUser,
  ChangePasswordInput,
  CoverLetter,
  CoverLetterInput,
  Contact,
  ContactInput,
  Note,
  ProfileInput,
} from '@jobtrack/types';
import { getHttp } from '../http';

/** Long timeout: a sleeping free server can take about a minute to wake. */
async function call<T>(
  method: 'get' | 'post' | 'patch' | 'delete',
  url: string,
  body?: unknown,
): Promise<T> {
  const { data } = await getHttp().request<ApiResponse<T>>({
    method,
    url,
    data: body,
    timeout: 75_000,
  });
  return data.data;
}

export const trackerService = {
  applications: () => call<Application[]>('get', '/applications'),
  application: (id: string) => call<ApplicationDetail>('get', `/applications/${id}`),
  createApplication: (input: ApplicationInput) => call<Application>('post', '/applications', input),
  updateApplication: (id: string, input: Partial<ApplicationInput>) =>
    call<Application>('patch', `/applications/${id}`, input),
  deleteApplication: (id: string) => call('delete', `/applications/${id}`),
  addNote: (id: string, body: string) => call<Note>('post', `/applications/${id}/notes`, { body }),
  deleteNote: (noteId: string) => call('delete', `/applications/notes/${noteId}`),
  contacts: () => call<Contact[]>('get', '/contacts'),
  saveContact: (input: ContactInput, id?: string) =>
    call<Contact>(id ? 'patch' : 'post', id ? `/contacts/${id}` : '/contacts', input),
  deleteContact: (id: string) => call('delete', `/contacts/${id}`),
  updateProfile: (input: ProfileInput) => call<AuthUser>('patch', '/account', input),
  changePassword: (input: ChangePasswordInput) => call('post', '/account/password', input),
  deleteAccount: (password: string) => call('delete', '/account', { password }),
  reminders: () => call<{ enabled: boolean }>('get', '/account/reminders'),
  setReminders: (enabled: boolean) =>
    call<{ enabled: boolean }>('patch', '/account/reminders', { enabled }),
  coverLetter: (id: string, input: CoverLetterInput) =>
    call<CoverLetter>('post', `/applications/${id}/cover-letter`, input),
};
