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
import type { CoverLetter, CoverLetterInput } from '@jobtrack/types';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { CurrentUser, JwtAuthGuard, type RequestUser } from '../auth/jwt-auth.guard';
import { ApplicationsService } from './applications.service';

export class CoverLetterDto implements CoverLetterInput {
  @IsString() @MinLength(20) @MaxLength(3000) background!: string;
}

@Injectable()
export class CoverLetterService {
  private readonly logger = new Logger(CoverLetterService.name);
  constructor(
    private readonly applications: ApplicationsService,
    private readonly config: ConfigService,
  ) {}

  async write(userId: string, id: string, background: string): Promise<CoverLetter> {
    const aiKey = this.config.get<string>('AI_API_KEY');
    const geminiKey = this.config.get<string>('GEMINI_API_KEY');
    if (!aiKey && !geminiKey) {
      throw new ServiceUnavailableException(
        'AI cover letters are not switched on. Add AI_API_KEY to the API settings.',
      );
    }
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
    const text = aiKey
      ? await this.openAiCompatible(aiKey, prompt)
      : await this.gemini(geminiKey ?? '', prompt);
    if (!text) throw new BadGatewayException('The AI service returned no text. Try again.');
    return { text };
  }

  /** Works with Groq, OpenRouter, Mistral and other OpenAI chat compatible APIs. */
  private async openAiCompatible(key: string, prompt: string): Promise<string> {
    const base = (
      this.config.get<string>('AI_BASE_URL') ?? 'https://api.groq.com/openai/v1'
    ).replace(/\/+$/, '');
    const model = this.config.get<string>('AI_MODEL') ?? 'openai/gpt-oss-20b';
    const json = await this.post<{ choices?: { message?: { content?: string } }[] }>(
      `${base}/chat/completions`,
      { authorization: `Bearer ${key}` },
      { model, messages: [{ role: 'user', content: prompt }] },
      'Check AI_API_KEY, AI_BASE_URL and AI_MODEL.',
    );
    return json.choices?.[0]?.message?.content?.trim() ?? '';
  }

  private async gemini(key: string, prompt: string): Promise<string> {
    const model = this.config.get<string>('GEMINI_MODEL') ?? 'gemini-2.5-flash';
    const json = await this.post<{
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    }>(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      { 'x-goog-api-key': key },
      { contents: [{ parts: [{ text: prompt }] }] },
      'Check GEMINI_API_KEY and GEMINI_MODEL.',
    );
    return (
      json.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? '')
        .join('')
        .trim() ?? ''
    );
  }

  private async post<T>(
    url: string,
    headers: Record<string, string>,
    body: unknown,
    hint: string,
  ): Promise<T> {
    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...headers },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      throw new BadGatewayException('The AI service did not answer in time. Try again.');
    }
    if (!response.ok) {
      this.logger.warn(
        `AI provider answered ${response.status}: ${(await response.text()).slice(0, 300)}`,
      );
      throw new BadGatewayException(
        response.status === 429
          ? 'The free AI allowance is used up for now. Try again later.'
          : `The AI service refused the request (${response.status}). ${hint}`,
      );
    }
    return (await response.json()) as T;
  }
}

@ApiTags('applications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('applications')
export class CoverLetterController {
  constructor(private readonly letters: CoverLetterService) {}

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @HttpCode(200)
  @Post(':id/cover-letter')
  write(@CurrentUser() user: RequestUser, @Param('id') id: string, @Body() dto: CoverLetterDto) {
    return this.letters.write(user.id, id, dto.background);
  }
}
