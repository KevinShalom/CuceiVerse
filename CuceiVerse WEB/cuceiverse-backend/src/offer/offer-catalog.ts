export type OfferRecord = Record<string, unknown> & { NRC?: unknown };

export type OfferCatalog = {
  /** Ciclo en formato de SIIAU: 202610 es el calendario 2026-A. */
  ciclo: string | null;
  updatedAt: string | null;
  materias: OfferRecord[];
};

export type OfferSearch = {
  q?: string;
  profesor?: string;
  materia?: string;
  edificio?: string;
  dia?: string;
  hora?: string;
  limit?: number;
};

const text = (value: unknown): string =>
  typeof value === 'string' || typeof value === 'number' ? String(value) : '';

const normalize = (value: unknown): string =>
  text(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** SIIAU entrega varias veces la misma seccion; el NRC es unico por ciclo. */
export function uniqueByNrc(records: OfferRecord[]): OfferRecord[] {
  const byNrc = new Map<string, OfferRecord>();
  for (const record of records) {
    const nrc = text(record.NRC);
    if (nrc) byNrc.set(nrc, record);
  }
  return [...byNrc.values()];
}

/** Deduce el ciclo de la fecha de inicio de clases ("19/01/26 - 29/05/26"). */
export function inferCiclo(records: OfferRecord[]): string | null {
  const votes = new Map<string, number>();
  for (const record of records) {
    const match = /^\d{2}\/(\d{2})\/(\d{2})/.exec(text(record.Periodo));
    if (!match) continue;
    const ciclo = `20${match[2]}${Number(match[1]) <= 6 ? '10' : '20'}`;
    votes.set(ciclo, (votes.get(ciclo) ?? 0) + 1);
  }
  return [...votes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export function searchCatalog(
  records: OfferRecord[],
  search: OfferSearch,
): { total: number; materias: OfferRecord[] } {
  const has = (value: unknown, query?: string) =>
    !query || normalize(value).includes(normalize(query));

  const matches = records.filter(
    (record) =>
      (has(record.Materia, search.q) || has(record.Profesor, search.q)) &&
      has(record.Profesor, search.profesor) &&
      has(record.Materia, search.materia) &&
      has(record.Edificio, search.edificio) &&
      has(record.Dias, search.dia) &&
      has(record.Hora, search.hora),
  );
  return {
    total: matches.length,
    materias: matches.slice(0, search.limit ?? 15),
  };
}
