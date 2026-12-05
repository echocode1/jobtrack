import type { ApplicationInput, Stage } from '@jobtrack/types';
import {
  IsIn,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

export const STAGE_VALUES: Stage[] = ['WISHLIST', 'APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED'];
const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const present = (_: unknown, value: unknown) => value !== undefined;

class OptionalFields {
  @IsOptional() @IsString() @MaxLength(120) location?: string | null;

  /** http and https only, so a saved link can never run script. */
  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(500)
  jobUrl?: string | null;

  @IsOptional() @IsString() @MaxLength(80) salary?: string | null;

  @IsOptional() @Matches(DATE, { message: 'appliedAt must be a date' }) appliedAt?: string | null;

  @IsOptional()
  @Matches(DATE, { message: 'followUpAt must be a date' })
  followUpAt?: string | null;
}

export class CreateApplicationDto extends OptionalFields implements ApplicationInput {
  @IsString() @MinLength(1) @MaxLength(120) company!: string;
  @IsString() @MinLength(1) @MaxLength(120) role!: string;
  @ValidateIf(present) @IsIn(STAGE_VALUES) stage?: Stage;
}

export class UpdateApplicationDto extends OptionalFields implements Partial<ApplicationInput> {
  @ValidateIf(present) @IsString() @MinLength(1) @MaxLength(120) company?: string;
  @ValidateIf(present) @IsString() @MinLength(1) @MaxLength(120) role?: string;
  @ValidateIf(present) @IsIn(STAGE_VALUES) stage?: Stage;
}

export class NoteDto {
  @IsString() @MinLength(1) @MaxLength(2000) body!: string;
}
