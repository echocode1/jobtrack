import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Contact, ContactInput } from '@jobtrack/types';
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { toContact } from '../applications/mappers';
import { CurrentUser, JwtAuthGuard, type RequestUser } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';

export class ContactDto implements ContactInput {
  @IsString() @MinLength(1) @MaxLength(120) name!: string;
  @IsOptional() @IsString() @MaxLength(120) title?: string | null;
  @IsOptional() @IsEmail() @MaxLength(254) email?: string | null;
  @IsOptional() @IsString() @MaxLength(40) phone?: string | null;
  @IsOptional() @IsString() @MaxLength(40) applicationId?: string | null;
}

@Injectable()
export class ContactsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string): Promise<Contact[]> {
    const rows = await this.prisma.contact.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });
    return rows.map(toContact);
  }

  async create(userId: string, dto: ContactDto): Promise<Contact> {
    const data = await this.data(userId, dto);
    return toContact(await this.prisma.contact.create({ data: { ...data, userId } }));
  }

  /** Replaces the contact: the form always sends every field. */
  async update(userId: string, id: string, dto: ContactDto): Promise<Contact> {
    if (!(await this.prisma.contact.count({ where: { id, userId } }))) {
      throw new NotFoundException('Contact not found');
    }
    const data = await this.data(userId, dto);
    return toContact(await this.prisma.contact.update({ where: { id }, data }));
  }

  async remove(userId: string, id: string): Promise<{ deleted: true }> {
    const { count } = await this.prisma.contact.deleteMany({ where: { id, userId } });
    if (!count) throw new NotFoundException('Contact not found');
    return { deleted: true };
  }

  private async data(userId: string, dto: ContactDto) {
    const applicationId = dto.applicationId || null;
    if (
      applicationId &&
      !(await this.prisma.application.count({ where: { id: applicationId, userId } }))
    ) {
      throw new BadRequestException('That application does not exist');
    }
    return {
      name: dto.name.trim(),
      title: dto.title?.trim() || null,
      email: dto.email?.trim() || null,
      phone: dto.phone?.trim() || null,
      applicationId,
    };
  }
}

@ApiTags('contacts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('contacts')
export class ContactsController {
  constructor(private readonly contacts: ContactsService) {}

  @Get()
  list(@CurrentUser() user: RequestUser) {
    return this.contacts.list(user.id);
  }

  @Post()
  create(@CurrentUser() user: RequestUser, @Body() dto: ContactDto) {
    return this.contacts.create(user.id, dto);
  }

  @Patch(':id')
  update(@CurrentUser() user: RequestUser, @Param('id') id: string, @Body() dto: ContactDto) {
    return this.contacts.update(user.id, id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: RequestUser, @Param('id') id: string) {
    return this.contacts.remove(user.id, id);
  }
}

@Module({ controllers: [ContactsController], providers: [ContactsService] })
export class ContactsModule {}
