import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Application, ApplicationDetail, Note } from '@jobtrack/types';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateApplicationDto, UpdateApplicationDto } from './applications.dto';
import { toApplication, toContact, toData, toNote } from './mappers';

const LIMIT = 500;
const MISSING = 'Application not found';

/** Every query is scoped by userId, so one account can never read or change another's records. */
/** Keep in step with the limit shown in the web app. */
export const MAX_NOTES = 50;

@Injectable()
export class ApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string): Promise<Application[]> {
    const rows = await this.prisma.application.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    });
    return rows.map(toApplication);
  }

  async get(userId: string, id: string): Promise<ApplicationDetail> {
    const row = await this.prisma.application.findFirst({
      where: { id, userId },
      include: {
        notes: { orderBy: { createdAt: 'desc' } },
        contacts: { orderBy: { name: 'asc' } },
      },
    });
    if (!row) throw new NotFoundException(MISSING);
    return {
      ...toApplication(row),
      notes: row.notes.map(toNote),
      contacts: row.contacts.map(toContact),
    };
  }

  async create(userId: string, dto: CreateApplicationDto): Promise<Application> {
    if ((await this.prisma.application.count({ where: { userId } })) >= LIMIT) {
      throw new BadRequestException(`You can keep up to ${LIMIT} applications`);
    }
    const row = await this.prisma.application.create({
      data: { ...toData(dto), company: dto.company.trim(), role: dto.role.trim(), userId },
    });
    return toApplication(row);
  }

  async update(userId: string, id: string, dto: UpdateApplicationDto): Promise<Application> {
    await this.own(userId, id);
    return toApplication(
      await this.prisma.application.update({ where: { id }, data: toData(dto) }),
    );
  }

  async remove(userId: string, id: string): Promise<{ deleted: true }> {
    const { count } = await this.prisma.application.deleteMany({ where: { id, userId } });
    if (!count) throw new NotFoundException(MISSING);
    return { deleted: true };
  }

  async addNote(userId: string, applicationId: string, body: string): Promise<Note> {
    await this.own(userId, applicationId);
    if ((await this.prisma.note.count({ where: { applicationId } })) >= MAX_NOTES) {
      throw new BadRequestException(
        `This application already has ${MAX_NOTES} notes. Delete one to add another.`,
      );
    }
    return toNote(await this.prisma.note.create({ data: { applicationId, body: body.trim() } }));
  }

  async removeNote(userId: string, id: string): Promise<{ deleted: true }> {
    const { count } = await this.prisma.note.deleteMany({
      where: { id, application: { userId } },
    });
    if (!count) throw new NotFoundException('Note not found');
    return { deleted: true };
  }

  private async own(userId: string, id: string): Promise<void> {
    if (!(await this.prisma.application.count({ where: { id, userId } }))) {
      throw new NotFoundException(MISSING);
    }
  }
}
