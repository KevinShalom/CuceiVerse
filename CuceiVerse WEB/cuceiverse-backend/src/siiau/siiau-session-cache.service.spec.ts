import type { PrismaService } from '../prisma/prisma.service';
import type { SiiauSnapshotDto } from './dto/siiau.dto';
import { SiiauSessionCacheService } from './siiau-session-cache.service';

const snapshot = { pidm: '1', courses: [] } as unknown as SiiauSnapshotDto;

function createService(status: string, saved: unknown = null) {
  const row = {
    siiauSnapshot: saved,
    siiauSnapshotStatus: status,
    siiauSnapshotError: null,
    siiauSnapshotRequestedAt: new Date(),
    siiauSnapshotUpdatedAt: new Date(),
  };
  const prisma = {
    user: {
      findUnique: jest.fn().mockResolvedValue(row),
      update: jest.fn().mockResolvedValue({}),
    },
  };
  return new SiiauSessionCacheService(prisma as unknown as PrismaService);
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 10));

describe('SiiauSessionCacheService tras un reinicio del servidor', () => {
  it('no deja una carga interrumpida en "loading" para siempre', async () => {
    const service = createService('loading');
    expect((await service.get('u1')).status).toBe('idle');
  });

  it.each(['loading', 'error'])(
    'volver a entrar recupera una sincronizacion en "%s"',
    async (status) => {
      const service = createService(status);
      await service.get('u1');
      const fetcher = jest.fn().mockResolvedValue(snapshot);
      service.startPrefetch('u1', fetcher);
      await flush();
      expect(fetcher).toHaveBeenCalledTimes(1);
      expect(await service.get('u1')).toMatchObject({
        status: 'ready',
        snapshot,
      });
    },
  );

  it('no vuelve a consultar SIIAU si los datos son recientes', async () => {
    const service = createService('ready', snapshot);
    const fetcher = jest.fn().mockResolvedValue(snapshot);
    service.startPrefetch('u1', fetcher);
    await flush();
    expect(fetcher).not.toHaveBeenCalled();
  });
});
