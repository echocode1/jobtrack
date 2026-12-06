import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  HttpCode,
  Injectable,
  Module,
  Get,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { AuthUser, ChangePasswordInput, ProfileInput } from '@jobtrack/types';
import * as bcrypt from 'bcryptjs';
import { IsBoolean, IsString, MaxLength, MinLength } from 'class-validator';
import { CurrentUser, JwtAuthGuard, type RequestUser } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';

export class ProfileDto implements ProfileInput {
  @IsString() @MaxLength(80) name!: string;
}
export class ChangePasswordDto implements ChangePasswordInput {
  @IsString() @MaxLength(72) currentPassword!: string;
  @IsString() @MinLength(8) @MaxLength(72) newPassword!: string;
}
export class DeleteAccountDto {
  @IsString() @MaxLength(72) password!: string;
}
export class ReminderDto {
  @IsBoolean() enabled!: boolean;
}

@Injectable()
export class AccountService {
  constructor(private readonly prisma: PrismaService) {}

  async updateProfile(userId: string, dto: ProfileDto): Promise<AuthUser> {
    const { id, email, name } = await this.prisma.user.update({
      where: { id: userId },
      data: { name: dto.name.trim() || null },
    });
    return { id, email, name };
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<{ changed: true }> {
    await this.verify(userId, dto.currentPassword);
    const passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.user.update({ where: { id: userId }, data: { passwordHash } });
    return { changed: true };
  }

  async remove(userId: string, password: string): Promise<{ deleted: true }> {
    await this.verify(userId, password);
    await this.prisma.user.delete({ where: { id: userId } });
    return { deleted: true };
  }

  async reminders(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { remindersEnabled: true },
    });
    return { enabled: user?.remindersEnabled ?? false };
  }
  async setReminders(userId: string, enabled: boolean) {
    await this.prisma.user.update({ where: { id: userId }, data: { remindersEnabled: enabled } });
    return { enabled };
  }

  /** A wrong password is a 400, not a 401, so the browser is not signed out for a typo. */
  private async verify(userId: string, password: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new BadRequestException('Your current password is not correct');
    }
  }
}

const STRICT = { default: { limit: 10, ttl: 60_000 } };

@ApiTags('account')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('account')
export class AccountController {
  constructor(private readonly account: AccountService) {}

  @Patch()
  update(@CurrentUser() user: RequestUser, @Body() dto: ProfileDto) {
    return this.account.updateProfile(user.id, dto);
  }
  @Get('reminders')
  reminders(@CurrentUser() user: RequestUser) {
    return this.account.reminders(user.id);
  }
  @Patch('reminders')
  setReminders(@CurrentUser() user: RequestUser, @Body() dto: ReminderDto) {
    return this.account.setReminders(user.id, dto.enabled);
  }

  @Throttle(STRICT)
  @HttpCode(200)
  @Post('password')
  password(@CurrentUser() user: RequestUser, @Body() dto: ChangePasswordDto) {
    return this.account.changePassword(user.id, dto);
  }

  @Throttle(STRICT)
  @Delete()
  remove(@CurrentUser() user: RequestUser, @Body() dto: DeleteAccountDto) {
    return this.account.remove(user.id, dto.password);
  }
}

@Module({ controllers: [AccountController], providers: [AccountService] })
export class AccountModule {}
