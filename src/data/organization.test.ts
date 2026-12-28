import { describe, expect, it } from 'vitest';
import type { LeadEvent, Member, Pillar } from '@/models/content';
import { getEventPillars, getMembersForPillar } from './organization';

const pillars: Pillar[] = [
  {
    slug: 'lead-academia',
    name: 'LEAD Academia',
    summary: 'Aprendizaje para la comunidad universitaria.',
    icon: 'academy',
    order: 1,
    active: true,
  },
  {
    slug: 'marketing',
    name: 'Marketing',
    summary: 'Comunicación de las iniciativas del chapter.',
    icon: 'megaphone',
    order: 2,
    active: true,
  },
];

const baseMember: Member = {
  slug: 'ana-perez',
  name: 'Ana Pérez',
  positionType: 'director',
  pillarSlug: 'lead-academia',
  term: '2026',
  active: true,
  order: 1,
};

const baseEvent: LeadEvent = {
  slug: 'taller-lead',
  title: 'Taller LEAD',
  date: '2026-09-15',
  mode: 'Presencial',
  location: 'UNMSM',
  excerpt: 'Una experiencia de aprendizaje.',
  status: 'upcoming',
  pillarSlugs: ['lead-academia', 'inexistente', 'marketing'],
};

describe('relaciones de la organización', () => {
  it('relaciona eventos solo con pilares existentes', () => {
    expect(getEventPillars(baseEvent, pillars)).toEqual(pillars);
  });

  it('ignora integrantes con una referencia huérfana al listar un pilar', () => {
    const orphan = { ...baseMember, slug: 'persona-sin-pilar', pillarSlug: 'inexistente' };

    expect(getMembersForPillar('lead-academia', [baseMember, orphan], pillars)).toEqual([
      baseMember,
    ]);
    expect(getMembersForPillar('inexistente', [orphan], pillars)).toEqual([]);
  });
});
