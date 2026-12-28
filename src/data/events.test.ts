import { describe, expect, it } from 'vitest';
import { parseEventFiles, parseEvents } from './events';

const validEvent = {
  slug: 'encuentro-lead',
  title: 'Encuentro LEAD',
  date: '2026-09-15',
  mode: 'Presencial',
  location: 'UNMSM',
  excerpt: 'Una actividad oficial.',
  registrationUrl: 'https://forms.google.com/example',
  imageSrc: '/uploads/encuentro-lead.webp',
  imageAlt: 'Estudiantes conversando durante el Encuentro LEAD',
  status: 'upcoming',
};

describe('parseEvents', () => {
  it('conserva los eventos completos publicados desde el CMS', () => {
    expect(parseEvents([validEvent])).toEqual([validEvent]);
  });

  it('ignora entradas incompletas para que no rompan el despliegue', () => {
    const { date: _date, ...eventWithoutDate } = validEvent;

    expect(parseEvents([eventWithoutDate])).toEqual([]);
  });

  it('ignora una imagen sin texto alternativo', () => {
    const { imageAlt: _imageAlt, ...eventWithoutImageAlt } = validEvent;

    expect(parseEvents([eventWithoutImageAlt])).toEqual([]);
  });

  it('deriva un slug único del nombre de cada archivo editorial', () => {
    const { slug: _slug, ...eventWithoutSlug } = validEvent;

    expect(
      parseEventFiles({
        '../../content/events/2026-09-15-encuentro-lead.json': eventWithoutSlug,
      }),
    ).toEqual([
      {
        ...eventWithoutSlug,
        slug: '2026-09-15-encuentro-lead',
      },
    ]);
  });

  it('conserva relaciones únicas con pilares', () => {
    const eventWithPillars = {
      ...validEvent,
      pillarSlugs: ['lead-academia', 'marketing'],
    };

    expect(parseEvents([eventWithPillars])).toEqual([eventWithPillars]);
  });

  it('ignora eventos con relaciones vacías o duplicadas', () => {
    expect(
      parseEvents([
        { ...validEvent, pillarSlugs: ['lead-academia', ''] },
        { ...validEvent, pillarSlugs: ['marketing', 'marketing'] },
      ]),
    ).toEqual([]);
  });

  it('conserva el evento cuando se vacían sus campos opcionales', () => {
    const { imageSrc: _src, imageAlt: _alt, registrationUrl: _url, ...minimal } = validEvent;

    expect(parseEvents([{ ...minimal, imageSrc: '', imageAlt: '', registrationUrl: '' }])).toEqual([
      minimal,
    ]);
  });

  it('conserva un horario válido y retira solo el que es imposible', () => {
    const timed = { ...validEvent, startTime: '18:00', endTime: '20:00' };

    expect(parseEvents([timed])).toEqual([timed]);
    expect(parseEvents([{ ...validEvent, startTime: '25:90' }])).toEqual([validEvent]);
    expect(parseEvents([{ ...timed, endTime: '17:00' }])).toEqual([
      { ...validEvent, startTime: '18:00' },
    ]);
  });
});
