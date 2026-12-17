import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/http-exception.filter';
import { assertSecretsConfigured } from './common/security';
import { config } from 'dotenv';
import { resolve } from 'path';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Request, Response, NextFunction } from 'express';
import { invitationGate } from './common/invitation';
import { checkMailConfig, webOrigin } from './modules/iam/auth/registration-mail';

config({ path: resolve(__dirname, '../../../.env') });

async function bootstrap() {
  assertSecretsConfigured();
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.setGlobalPrefix('api/v1');
  app.useGlobalFilters(new AllExceptionsFilter());
  if (process.env.NODE_ENV === 'production') {
    checkMailConfig();
    app.use(
      invitationGate(
        process.env.INVITATION_TOKEN_SHA256 || '',
        process.env.JWT_ACCESS_SECRET!,
        webOrigin(),
      ),
    );
    const site = resolve(__dirname, '../../web/build');
    app.useStaticAssets(site, { index: false, redirect: false });
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method === 'GET' && !req.path.startsWith('/api/') && req.accepts('html'))
        return res.sendFile(resolve(site, 'index.html'), { cacheControl: false });
      next();
    });
  } else {
    const origins = process.env.CORS_ORIGIN?.split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    app.enableCors({ origin: origins?.length ? origins : true, credentials: true });

    const swagger = new DocumentBuilder()
      .setTitle('Kandorya Character Sheets API')
      .setVersion('0.1.0')
      .addBearerAuth()
      .build();
    SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swagger));
  }
  const port = Number(process.env.PORT || process.env.API_PORT || 3001);
  if (process.env.API_HOST) await app.listen(port, process.env.API_HOST);
  else await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${port}`);
}

bootstrap();
