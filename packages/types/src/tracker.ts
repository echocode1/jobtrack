export type Stage = 'WISHLIST' | 'APPLIED' | 'INTERVIEW' | 'OFFER' | 'REJECTED';

export interface Application {
  id: string;
  company: string;
  role: string;
  stage: Stage;
  location: string | null;
  jobUrl: string | null;
  salary: string | null;
  /** Calendar date, YYYY-MM-DD. */
  appliedAt: string | null;
  followUpAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  body: string;
  createdAt: string;
}

export interface Contact {
  id: string;
  name: string;
  title: string | null;
  email: string | null;
  phone: string | null;
  applicationId: string | null;
}

export interface ApplicationDetail extends Application {
  notes: Note[];
  contacts: Contact[];
}

export interface ApplicationInput {
  company: string;
  role: string;
  stage?: Stage;
  location?: string | null;
  jobUrl?: string | null;
  salary?: string | null;
  appliedAt?: string | null;
  followUpAt?: string | null;
}

export interface ContactInput {
  name: string;
  title?: string | null;
  email?: string | null;
  phone?: string | null;
  applicationId?: string | null;
}

export interface ProfileInput {
  name: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}
export interface CoverLetterInput {
  background: string;
}
export interface CoverLetter {
  text: string;
}
