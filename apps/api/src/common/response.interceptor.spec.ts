import type { CallHandler, ExecutionContext } from '@nestjs/common';
import { lastValueFrom, of } from 'rxjs';
import { ResponseInterceptor } from './response.interceptor';

describe('ResponseInterceptor', () => {
  it('wraps successful data in { success: true, data }', async () => {
    const handler: CallHandler = { handle: () => of({ hello: 'world' }) };
    const result = await lastValueFrom(
      new ResponseInterceptor().intercept({} as ExecutionContext, handler),
    );
    expect(result).toEqual({ success: true, data: { hello: 'world' } });
  });
});
