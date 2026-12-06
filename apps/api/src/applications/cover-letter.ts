import {
  BadGatewayException,
  Body,
  Controller,
  HttpCode,
  Injectable,
  Logger,
  Param,
  Post,
  ServiceUnavailableException,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { CurrentUser, JwtAuthGuard, type RequestUser } from '../auth/jwt-auth.guard';
import { ApplicationsService } from './applications.service';
export class CoverLetterDto {
  @IsString() @MinLength(20) @MaxLength(3000) background!: string;
}
@Injectable()
export class CoverLetterService {
  private readonly logger = new Logger(CoverLetterService.name);
  constructor(
    private readonly applications: ApplicationsService,
    private readonly config: ConfigService,
  ) {}
  async write(userId: string, id: string, background: string): Promise<{ text: string }> {
    const key = this.config.get<string>('GEMINI_API_KEY');
    if (!key)
      throw new ServiceUnavailableException(
        'AI cover letters are not switched on. Add GEMINI_API_KEY to the API settings.',
      );
    const app = await this.applications.get(userId, id);
    const prompt = [
      'Write a cover letter of 180 to 250 words in plain text, with no placeholders and no headings.',
      'Use only the facts in the background. Do not invent employers, numbers or qualifications.',
      `Role: ${app.role}`,
      `Company: ${app.company}`,
      app.location ? `Location: ${app.location}` : '',
      `Background from the applicant:\n${background}`,
    ]
      .filter(Boolean)
      .join('\n');
    const model = this.config.get<string>('GEMINI_MODEL') ?? 'gemini-2.5-flash';
    let response: Response;
    try {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          signal: AbortSignal.timeout(30000),
        },
      );
    } catch {
      throw new BadGatewayException('The AI service did not answer in time. Try again.');
    }
    if (!response.ok) {
      this.logger.warn(
        `Gemini answered ${response.status}: ${(await response.text()).slice(0, 300)}`,
      );
      throw new BadGatewayException(
        response.status === 429
          ? 'The free AI allowance is used up for now. Try again later.'
          : `The AI service refused the request (${response.status}). Check GEMINI_API_KEY and GEMINI_MODEL.`,
      );
    }
    const json = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = json.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? '')
      .join('')
      .trim();
    if (!text) throw new BadGatewayException('The AI service returned no text. Try again.');
    return { text };
  }
}
@ApiTags('applications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('applications')
export class CoverLetterController {
  constructor(private readonly letters: CoverLetterService) {}
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @HttpCode(200)
  @Post(':id/cover-letter')
  write(@CurrentUser() user: RequestUser, @Param('id') id: string, @Body() dto: CoverLetterDto) {
    return this.letters.write(user.id, id, dto.background);
  }
}
