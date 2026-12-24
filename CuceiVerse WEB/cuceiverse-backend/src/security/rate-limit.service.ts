import {
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { AttemptLimiter } from './attempt-limiter';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

@Injectable()
export class RateLimitService {
  /** Una persona que se equivoca con su propio NIP. */
  private readonly byCodeAndIp = new AttemptLimiter(10, FIFTEEN_MINUTES);
  /** Un codigo atacado desde varias redes. */
  private readonly byCode = new AttemptLimiter(30, FIFTEEN_MINUTES);
  /** Una red que prueba muchos codigos. Es alto porque CUCEI comparte IP. */
  private readonly byIp = new AttemptLimiter(100, FIFTEEN_MINUTES);
  private readonly assistant = new AttemptLimiter(20, 60 * 1000);

  /**
   * Ejecuta una validacion de NIP y solo cuenta las que fallan por credenciales
   * incorrectas. El intento se aparta antes de validar para que muchas
   * peticiones simultaneas no pasen todas a la vez.
   */
  async limitCredentials<T>(
    codigo: unknown,
    ip: string | undefined,
    validate: () => Promise<T>,
  ): Promise<T> {
    const code = String(codigo).trim().toLowerCase();
    const address = ip ?? 'desconocida';
    const checks: Array<[AttemptLimiter, string]> = [
      [this.byCodeAndIp, `${code}|${address}`],
      [this.byCode, code],
      [this.byIp, address],
    ];

    const wait = Math.max(
      ...checks.map(([limiter, key]) => limiter.retryAfter(key)),
    );
    if (wait > 0) {
      throw tooManyRequests(
        `Demasiados intentos fallidos. Vuelve a intentar en ${Math.ceil(wait / 60)} min.`,
      );
    }

    checks.forEach(([limiter, key]) => limiter.add(key));
    try {
      const result = await validate();
      checks.forEach(([limiter, key]) => limiter.remove(key));
      return result;
    } catch (error) {
      // Si SIIAU no responde no es culpa de quien intenta entrar.
      if (!(error instanceof UnauthorizedException)) {
        checks.forEach(([limiter, key]) => limiter.remove(key));
      }
      throw error;
    }
  }

  limitAssistant(userId: string): void {
    const wait = this.assistant.retryAfter(userId);
    if (wait > 0) {
      throw tooManyRequests(
        `Vas muy rápido. Espera ${wait} segundos y vuelve a preguntar.`,
      );
    }
    this.assistant.add(userId);
  }
}

function tooManyRequests(message: string): HttpException {
  return new HttpException(message, HttpStatus.TOO_MANY_REQUESTS);
}
