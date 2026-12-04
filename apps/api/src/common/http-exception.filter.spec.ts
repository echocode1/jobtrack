import { BadRequestException, NotFoundException, type ArgumentsHost } from '@nestjs/common';
import { HttpExceptionFilter } from './http-exception.filter';

function run(exception: unknown) {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const host = {
    switchToHttp: () => ({ getResponse: () => ({ status }) }),
  } as unknown as ArgumentsHost;
  new HttpExceptionFilter().catch(exception, host);
  return { status, payload: json.mock.calls[0]?.[0] as Record<string, unknown> };
}

describe('HttpExceptionFilter', () => {
  it('maps an HttpException to the shared error shape', () => {
    const { status, payload } = run(new NotFoundException('Nothing here'));
    expect(status).toHaveBeenCalledWith(404);
    expect(payload).toMatchObject({ success: false, statusCode: 404, message: 'Nothing here' });
  });

  it('puts validation messages in details', () => {
    const { payload } = run(new BadRequestException(['email must be an email']));
    expect(payload).toMatchObject({ statusCode: 400, message: 'Validation failed' });
    expect(payload.details).toEqual(['email must be an email']);
  });

  it('hides unknown errors behind a 500', () => {
    const { status, payload } = run(new Error('secret internals'));
    expect(status).toHaveBeenCalledWith(500);
    expect(payload.message).toBe('Internal server error');
  });
});
