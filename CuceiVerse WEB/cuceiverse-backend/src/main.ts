import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import compression from 'compression';
import { json, urlencoded } from 'express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Detras de un proxy la IP real viene en X-Forwarded-For. Solo se le cree a
  // proxies de red privada; si no, cualquiera podria inventar su IP.
  app.set(
    'trust proxy',
    process.env.TRUST_PROXY ?? 'loopback, linklocal, uniquelocal',
  );

  // La oferta academica pesa mas de 1 MB sin comprimir.
  app.use(compression());

  // Evitar 413 (Request Entity Too Large) al guardar layouts grandes.
  // Ajustable por env para producción.
  const bodyLimit = process.env.BODY_LIMIT ?? '200mb';
  app.use(json({ limit: bodyLimit }));
  app.use(urlencoded({ extended: true, limit: bodyLimit }));

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableCors({ origin: true });

  await app.listen(process.env.PORT ? Number(process.env.PORT) : 3000);
}
bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
