import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '../src/app.module';
import { SIIAU_PROVIDER } from '../src/siiau/siiau.provider';

const RIGHT_NIP = 'correcto1';

describe('Limite de intentos (e2e)', () => {
  let app: NestExpressApplication;
  const base = String(Date.now()).slice(-7);

  beforeAll(async () => {
    const wrong = () =>
      Promise.reject(new Error('Credenciales incorrectas (login no avanzó).'));
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(SIIAU_PROVIDER)
      .useValue({
        validateCredentials: ({ nip }: { nip: string }) =>
          nip === RIGHT_NIP
            ? Promise.resolve({ ok: true, displayName: 'Prueba' })
            : wrong(),
        fetchSnapshot: wrong,
      })
      .compile();

    app = moduleRef.createNestApplication<NestExpressApplication>();
    app.set('trust proxy', 'loopback');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
  });

  afterAll(() => app.close());

  const login = (codigo: string, nip: string, ip: string) =>
    request(app.getHttpServer())
      .post('/auth/login')
      .set('X-Forwarded-For', ip)
      .send({ codigo, nip });

  it('bloquea el codigo tras 10 NIP incorrectos y no a otros alumnos', async () => {
    for (let i = 0; i < 10; i += 1) {
      await login(`${base}1`, `malo-${i}xx`, '203.0.113.1').expect(401);
    }
    const blocked = await login(`${base}1`, RIGHT_NIP, '203.0.113.1');
    expect(blocked.status).toBe(429);
    expect((blocked.body as { message: string }).message).toMatch(
      /Demasiados intentos/,
    );
    await login(`${base}2`, RIGHT_NIP, '203.0.113.1').expect(200);
  });

  it('no deja adivinar un NIP ajeno por /siiau/snapshot', async () => {
    const session = await login(`${base}3`, RIGHT_NIP, '203.0.113.3');
    const { accessToken } = session.body as { accessToken: string };
    const probe = () =>
      request(app.getHttpServer())
        .post('/siiau/snapshot')
        .set('X-Forwarded-For', '203.0.113.3')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ codigo: `${base}4`, nip: 'adivinar' });

    for (let i = 0; i < 10; i += 1) await probe().expect(401);
    await probe().expect(429);
  });

  it('limita el asistente a 20 mensajes por minuto', async () => {
    const session = await login(`${base}5`, RIGHT_NIP, '203.0.113.5');
    const { accessToken } = session.body as { accessToken: string };
    const ask = () =>
      request(app.getHttpServer())
        .post('/assistant/chat')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ message: 'hola' });

    for (let i = 0; i < 20; i += 1) await ask().expect(201);
    await ask().expect(429);
  });
});
