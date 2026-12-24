import { inferCiclo, searchCatalog, uniqueByNrc } from './offer-catalog';

const record = (NRC: string, extra: Record<string, unknown> = {}) => ({
  NRC,
  Materia: 'BASES DE DATOS',
  Profesor: 'NUÑEZ, JOSE',
  Edificio: 'DEDX',
  Dias: 'L . I . . .',
  Hora: '0900-1055',
  Periodo: '19/01/26 - 29/05/26',
  ...extra,
});

describe('offer-catalog', () => {
  it('quita secciones repetidas', () => {
    const records = [record('1'), record('2'), record('1'), record('1')];
    expect(uniqueByNrc(records).map((item) => item.NRC)).toEqual(['1', '2']);
  });

  it.each([
    ['19/01/26 - 29/05/26', '202610'],
    ['17/08/26 - 11/12/26', '202620'],
  ])('deduce el ciclo de %s', (Periodo, ciclo) => {
    const records = [record('1', { Periodo }), record('2', { Periodo: '' })];
    expect(inferCiclo(records)).toBe(ciclo);
  });

  it('no inventa ciclo sin fechas', () => {
    expect(inferCiclo([record('1', { Periodo: '' })])).toBeNull();
  });

  it('busca sin acentos, combina filtros y respeta el limite', () => {
    const records = [
      record('1'),
      record('2', { Materia: 'CÁLCULO', Hora: '1100-1255' }),
      record('3', { Profesor: 'LOPEZ, ANA' }),
    ];
    const nrcs = (search: Parameters<typeof searchCatalog>[1]) =>
      searchCatalog(records, search).materias.map((item) => item.NRC);

    expect(nrcs({ q: 'calculo' })).toEqual(['2']);
    expect(nrcs({ q: 'nunez' })).toEqual(['1', '2']);
    expect(nrcs({ materia: 'bases', profesor: 'lopez' })).toEqual(['3']);
    expect(nrcs({ hora: '1100' })).toEqual(['2']);
    expect(searchCatalog(records, { limit: 1 })).toMatchObject({ total: 3 });
    expect(nrcs({ limit: 1 })).toHaveLength(1);
  });
});
