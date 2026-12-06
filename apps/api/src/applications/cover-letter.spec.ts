import {
  BadGatewayException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { ApplicationsService } from './applications.service';
import { CoverLetterService } from './cover-letter';

const config = (values: Record<string, string>) =>
  ({ get: (key: string) => values[key] }) as unknown as ConfigService;
const apps = (get: jest.Mock) => ({ get }) as unknown as ApplicationsService;
const found = jest.fn().mockResolvedValue({ role: 'Dev', company: 'Acme', location: null });
const BACKGROUND = 'Five years building React apps for fintech teams.';

describe('CoverLetterService', () => {
  afterEach(() => jest.restoreAllMocks());
  it('requires a provider key', async () => {
    await expect(
      new CoverLetterService(apps(found), config({})).write('u', 'a', BACKGROUND),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
  it('checks ownership before contacting the provider', async () => {
    const get = jest.fn().mockRejectedValue(new NotFoundException());
    await expect(
      new CoverLetterService(apps(get), config({ AI_API_KEY: 'k' })).write('u', 'a', BACKGROUND),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
  it('uses Groq by default for OpenAI-compatible keys', async () => {
    const mock = jest
      .spyOn(global, 'fetch')
      .mockResolvedValue(
        new Response(JSON.stringify({ choices: [{ message: { content: ' Hello team ' } }] })),
      );
    const out = await new CoverLetterService(
      apps(found),
      config({ AI_API_KEY: 'k', AI_MODEL: 'm1' }),
    ).write('u', 'a', BACKGROUND);
    expect(out.text).toBe('Hello team');
    expect(String(mock.mock.calls[0]?.[0])).toBe('https://api.groq.com/openai/v1/chat/completions');
    expect(String(mock.mock.calls[0]?.[1]?.body)).toContain('"model":"m1"');
  });
  it('uses Gemini when no compatible provider key is set', async () => {
    const mock = jest
      .spyOn(global, 'fetch')
      .mockResolvedValue(
        new Response(
          JSON.stringify({ candidates: [{ content: { parts: [{ text: ' Draft ' }] } }] }),
        ),
      );
    const out = await new CoverLetterService(
      apps(found),
      config({ GEMINI_API_KEY: 'k', GEMINI_MODEL: 'm' }),
    ).write('u', 'a', BACKGROUND);
    expect(out.text).toBe('Draft');
    expect(String(mock.mock.calls[0]?.[0])).toContain('models/m:generateContent');
  });
  it('explains provider quota errors', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(new Response('quota', { status: 429 }));
    await expect(
      new CoverLetterService(apps(found), config({ AI_API_KEY: 'k' })).write('u', 'a', BACKGROUND),
    ).rejects.toThrow(BadGatewayException);
  });
});
