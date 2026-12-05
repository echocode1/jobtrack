import 'reflect-metadata';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/http-exception.filter';
import { ResponseInterceptor } from './common/response.interceptor';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);

  // Render sits behind a proxy. Trust one hop so rate limits see each visitor's real IP.
  app.set('trust proxy', 1);
  app.enableShutdownHooks();

  app.setGlobalPrefix('api');
  const origins = (config.get<string>('CORS_ORIGIN') ?? 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  const logger = new Logger('Startup');
  // A blocked origin only shows up as "network error" in the browser, so name it here.
  app.use((req: Request, _res: Response, next: NextFunction) => {
    const { origin, host } = req.headers;
    if (origin && !origins.includes(origin) && !origin.endsWith(`//${host}`)) {
      new Logger('CORS').warn(`Blocked origin ${origin}. Add it to CORS_ORIGIN.`);
    }
    next();
  });
  app.enableCors({ origin: origins, credentials: true });
  logger.log(`Allowed website origins: ${origins.join(', ')}`);
  if (!config.get<string>('SMTP_HOST')) {
    logger.warn('SMTP_HOST is not set: password reset emails will not be sent.');
  }
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalFilters(new HttpExceptionFilter());

  const swagger = new DocumentBuilder()
    .setTitle('JobTrack API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swagger));

  const port = config.get<number>('PORT') ?? 4000;
  await app.listen(port);
  console.log(`API running on http://localhost:${port}/api  (docs: /docs)`);
}

void bootstrap();
