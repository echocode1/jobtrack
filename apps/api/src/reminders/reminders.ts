import {
  Controller,
  Headers,
  HttpCode,
  Injectable,
  Logger,
  Module,
  NotFoundException,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';
import { timingSafeEqual } from 'node:crypto';
import { MailModule } from '../mail/mail.module';
import { MailService } from '../mail/mail.service';
import { PrismaService } from '../prisma/prisma.service';

export interface DueItem {
  company: string;
  role: string;
  followUpAt: string;
}
const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export function buildReminder(name: string | null, items: DueItem[], link: string) {
  const subject = `${items.length} job follow-up${items.length === 1 ? '' : 's'} due today`;
  const greeting = name ? `Hi ${name.split(' ')[0]},` : 'Hi,';
  const lines = items.map((i) => `${i.role} at ${i.company} (due ${i.followUpAt})`);
  return {
    subject,
    text: `${greeting}\n\nThese follow-ups are due:\n\n${lines.map((l) => `- ${l}`).join('\n')}\n\nOpen them: ${link}\n\nTurn these emails off in Settings.`,
    html: `<p>${escape(greeting)}</p><p>These follow-ups are due:</p><ul>${lines.map((l) => `<li>${escape(l)}</li>`).join('')}</ul><p><a href="${escape(link)}">Open your follow-ups</a></p><p>Turn these emails off in Settings.</p>`,
  };
}
@Injectable()
export class RemindersService {
  private readonly logger = new Logger(RemindersService.name);
  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly config: ConfigService,
  ) {}
  async run(now = new Date()): Promise<{ checked: number; sent: number; failed: number }> {
    const today = new Date(now.toISOString().slice(0, 10));
    const users = await this.prisma.user.findMany({
      where: {
        remindersEnabled: true,
        OR: [{ lastReminderOn: null }, { lastReminderOn: { lt: today } }],
        applications: { some: { followUpAt: { lte: today }, stage: { not: 'REJECTED' } } },
      },
      select: {
        id: true,
        email: true,
        name: true,
        applications: {
          where: { followUpAt: { lte: today }, stage: { not: 'REJECTED' } },
          orderBy: { followUpAt: 'asc' },
          take: 20,
        },
      },
      take: 200,
    });
    const base = (this.config.get<string>('APP_URL') ?? 'http://localhost:3000').replace(
      /\/+$/,
      '',
    );
    let sent = 0,
      failed = 0;
    for (const user of users) {
      try {
        const items = user.applications.map((a) => ({
          company: a.company,
          role: a.role,
          followUpAt: (a.followUpAt as Date).toISOString().slice(0, 10),
        }));
        await this.mail.send({
          to: user.email,
          ...buildReminder(user.name, items, `${base}/dashboard/follow-ups`),
        });
        await this.prisma.user.update({ where: { id: user.id }, data: { lastReminderOn: today } });
        sent++;
      } catch (e) {
        failed++;
        this.logger.warn(`Reminder failed: ${e instanceof Error ? e.message : e}`);
      }
    }
    return { checked: users.length, sent, failed };
  }
}
@ApiTags('reminders')
@Controller('reminders')
export class RemindersController {
  constructor(
    private readonly reminders: RemindersService,
    private readonly config: ConfigService,
  ) {}
  @HttpCode(200)
  @Post('run')
  run(@Headers('x-cron-secret') secret?: string) {
    const expected = this.config.get<string>('CRON_SECRET');
    if (!expected)
      throw new NotFoundException('Reminders are not enabled (CRON_SECRET is not set)');
    const a = Buffer.from(secret ?? ''),
      b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b))
      throw new UnauthorizedException('Invalid cron secret');
    return this.reminders.run();
  }
}
@Module({
  imports: [MailModule],
  controllers: [RemindersController],
  providers: [RemindersService],
})
export class RemindersModule {}
