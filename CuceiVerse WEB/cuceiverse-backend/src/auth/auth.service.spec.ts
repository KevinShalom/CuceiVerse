import * as bcrypt from 'bcrypt';

import { AuthService } from './auth.service';

describe('AuthService', () => {
  it('sincroniza SIIAU tambien en el acceso rapido', async () => {
    const user = {
      id: 'u1',
      siiauCode: '123456789',
      displayName: null,
      avatarUrl: null,
      isAdmin: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const passwordHash = await bcrypt.hash('nip12345', 4);
    const siiau = {
      validateCredentials: jest.fn().mockResolvedValue({ ok: true }),
      prefetchSessionSnapshot: jest.fn(),
    };
    const service = new AuthService(
      {
        user: {
          findUnique: jest.fn().mockResolvedValue({ ...user, passwordHash }),
          upsert: jest.fn().mockResolvedValue(user),
        },
      } as never,
      { signAsync: jest.fn().mockResolvedValue('token') } as never,
      { get: jest.fn() } as never,
      siiau as never,
    );
    const login = async () => {
      await service.login({ codigo: '123456789', nip: 'nip12345' });
      await new Promise((resolve) => setTimeout(resolve, 5));
    };

    await login();
    await login();

    // El segundo acceso ya no valida contra SIIAU, pero si pide los datos.
    expect(siiau.validateCredentials).toHaveBeenCalledTimes(1);
    expect(siiau.prefetchSessionSnapshot).toHaveBeenCalledTimes(2);
  });
});
