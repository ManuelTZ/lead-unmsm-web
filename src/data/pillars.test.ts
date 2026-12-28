import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parsePillarFiles, parsePillars, pillars } from './pillars';

const validPillar = {
  slug: 'lead-academia',
  name: 'LEAD Academia',
  summary: 'Impulsa experiencias de aprendizaje para la comunidad universitaria.',
  icon: 'academy',
  order: 3,
  active: true,
};

describe('parsePillars', () => {
  it('conserva pilares completos con iconos reconocidos', () => {
    expect(parsePillars([validPillar])).toEqual([validPillar]);
  });

  it('ignora pilares incompletos o con iconos desconocidos', () => {
    expect(
      parsePillars([
        { ...validPillar, summary: '' },
        { ...validPillar, icon: 'rocket' },
        { ...validPillar, order: 0 },
      ]),
    ).toEqual([]);
  });

  it('deriva el slug del nombre del archivo editorial', () => {
    const { slug: _slug, ...pillarWithoutSlug } = validPillar;

    expect(
      parsePillarFiles({
        '../../content/pillars/lead-academia.json': pillarWithoutSlug,
      }),
    ).toEqual([validPillar]);
  });
});

describe('pilares institucionales', () => {
  it('publica todos los archivos configurados con slugs y órdenes únicos', () => {
    const configuredFiles = readdirSync('content/pillars').filter((file) => file.endsWith('.json'));

    expect(pillars).toHaveLength(configuredFiles.length);
    expect(pillars.some(({ active }) => active)).toBe(true);
    expect(new Set(pillars.map(({ slug }) => slug)).size).toBe(pillars.length);
    expect(new Set(pillars.map(({ order }) => order)).size).toBe(pillars.length);
  });
});
