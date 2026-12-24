import { UnauthorizedException } from '@nestjs/common';

import { RateLimitService } from './rate-limit.service';

const wrongNip = () => Promise.reject(new UnauthorizedException());
const rightNip = () => Promise.resolve('ok');

describe('RateLimitService', () => {
  let service: RateLimitService;
  const status = (codigo: string, ip: string, validate = wrongNip) =>
    service.limitCredentials(codigo, ip, validate).then(
      () => 200,
      (error: { getStatus?: () => number }) => error.getStatus?.() ?? 500,
    );
  const repeat = async (times: number, run: (i: number) => Promise<number>) => {
    const results: number[] = [];
    for (let i = 0; i < times; i += 1) results.push(await run(i));
    return results;
  };

  beforeEach(() => {
    jest.useFakeTimers();
    service = new RateLimitService();
  });
  afterEach(() => jest.useRealTimers());

  it('bloquea tras 10 NIP incorrectos, aunque el siguiente sea correcto', async () => {
    expect(await repeat(10, () => status('123', 'a'))).toEqual(
      Array(10).fill(401),
    );
    expect(await status('123', 'a', rightNip as never)).toBe(429);
  });

  it('se libera a los 15 minutos', async () => {
    await repeat(10, () => status('123', 'a'));
    jest.advanceTimersByTime(15 * 60 * 1000 + 1);
    expect(await status('123', 'a', rightNip as never)).toBe(200);
  });

  it('no afecta a otro alumno de la misma red', async () => {
    await repeat(10, () => status('123', 'a'));
    expect(await status('456', 'a', rightNip as never)).toBe(200);
  });

  it('frena un codigo atacado desde muchas redes', async () => {
    await repeat(30, (i) => status('123', `red-${i}`));
    expect(await status('123', 'otra-red')).toBe(429);
  });

  it('frena una red que prueba muchos codigos', async () => {
    await repeat(100, (i) => status(`codigo-${i}`, 'a'));
    expect(await status('nuevo', 'a')).toBe(429);
  });

  it('no cuenta entradas correctas ni fallas de SIIAU', async () => {
    await repeat(200, (i) => status(`${i}`, 'a', rightNip as never));
    await repeat(50, () =>
      status('123', 'a', () => Promise.reject(new Error('SIIAU caido'))),
    );
    expect(await status('123', 'a', rightNip as never)).toBe(200);
  });

  it('las peticiones simultaneas no se saltan el limite', async () => {
    const results = await Promise.all(
      Array.from({ length: 40 }, () => status('123', 'a')),
    );
    expect(results.filter((code) => code === 401)).toHaveLength(10);
  });

  it('limita el asistente a 20 mensajes por minuto por alumno', () => {
    for (let i = 0; i < 20; i += 1) service.limitAssistant('u1');
    expect(() => service.limitAssistant('u1')).toThrow(/Vas muy rápido/);
    expect(() => service.limitAssistant('u2')).not.toThrow();
    jest.advanceTimersByTime(60_001);
    expect(() => service.limitAssistant('u1')).not.toThrow();
  });
});
