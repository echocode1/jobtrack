import type { Application, Contact, Note, Stage } from '@jobtrack/types';
import type { UpdateApplicationDto } from './applications.dto';

type Dated = { appliedAt: Date | null; followUpAt: Date | null; createdAt: Date; updatedAt: Date };
type ApplicationRow = Omit<Application, keyof Dated> & Dated;

const day = (date: Date | null) => date?.toISOString().slice(0, 10) ?? null;
const asDate = (value: string | null) => (value ? new Date(`${value}T00:00:00.000Z`) : null);

export function toApplication(row: ApplicationRow): Application {
  return {
    id: row.id,
    company: row.company,
    role: row.role,
    stage: row.stage as Stage,
    location: row.location,
    jobUrl: row.jobUrl,
    salary: row.salary,
    appliedAt: day(row.appliedAt),
    followUpAt: day(row.followUpAt),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function toNote(row: { id: string; body: string; createdAt: Date }): Note {
  return { id: row.id, body: row.body, createdAt: row.createdAt.toISOString() };
}

export function toContact({ id, name, title, email, phone, applicationId }: Contact): Contact {
  return { id, name, title, email, phone, applicationId };
}

/** Maps request fields to database values. Absent fields stay untouched; empty ones clear. */
export function toData(dto: UpdateApplicationDto) {
  const text = (value: string | null | undefined) =>
    value === undefined ? undefined : value?.trim() || null;
  return {
    company: dto.company?.trim(),
    role: dto.role?.trim(),
    stage: dto.stage,
    location: text(dto.location),
    jobUrl: text(dto.jobUrl),
    salary: text(dto.salary),
    appliedAt: dto.appliedAt === undefined ? undefined : asDate(dto.appliedAt),
    followUpAt: dto.followUpAt === undefined ? undefined : asDate(dto.followUpAt),
  };
}
