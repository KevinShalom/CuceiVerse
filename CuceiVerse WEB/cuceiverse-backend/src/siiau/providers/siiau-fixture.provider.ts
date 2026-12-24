import { Injectable } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';

import type { SiiauProvider } from '../siiau.provider';
import type {
  SiiauSnapshotDto,
  SiiauSnapshotRequestDto,
} from '../dto/siiau.dto';

@Injectable()
export class SiiauFixtureProvider implements SiiauProvider {
  validateCredentials(input: {
    codigo: string;
    nip: string;
  }): Promise<{ ok: boolean; displayName?: string | null }> {
    void input.nip;
    return Promise.resolve({ ok: true, displayName: input.codigo });
  }

  fetchSnapshot(input: SiiauSnapshotRequestDto): Promise<SiiauSnapshotDto> {
    void input;

    const fixturePath =
      process.env.SIIAU_FIXTURE_PATH ??
      path.resolve(
        process.cwd(),
        'test',
        'fixtures',
        'siiau',
        'resultado_horario.json',
      );

    if (!fs.existsSync(fixturePath)) {
      // Rechazar en vez de lanzar: lanzar aqui tumbaba todo el servidor.
      return Promise.reject(
        new Error(`No existe el archivo de prueba ${fixturePath}`),
      );
    }

    const raw = fs.readFileSync(fixturePath, 'utf-8');

    // JSON.parse -> unknown para evitar no-unsafe-assignment
    const parsed = JSON.parse(raw) as unknown;
    const snap = parsed as Partial<SiiauSnapshotDto>;

    if (!snap.timestamp) snap.timestamp = new Date().toISOString();

    return Promise.resolve(snap as SiiauSnapshotDto);
  }
}
