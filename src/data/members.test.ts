import { describe, expect, it } from 'vitest';
import { parseMemberFiles, parseMembers } from './members';

const validMember = {
  slug: 'ana-perez',
  name: 'Ana Pérez',
  positionType: 'director',
  pillarSlug: 'lead-academia',
  roleLabel: 'Directora de LEAD Academia',
  term: '2026',
  active: true,
  order: 1,
  bio: 'Promueve espacios de aprendizaje para estudiantes.',
  imageSrc: '/uploads/ana-perez.webp',
  linkedinUrl: 'https://www.linkedin.com/in/ana-perez',
};

describe('parseMembers', () => {
  it('conserva integrantes completos del equipo', () => {
    expect(parseMembers([validMember])).toEqual([validMember]);
  });

  it('permite cargos ejecutivos sin asignarlos a un pilar', () => {
    const executive = {
      ...validMember,
      positionType: 'president',
      pillarSlug: undefined,
      roleLabel: 'Presidenta',
    };

    expect(parseMembers([executive])).toEqual([executive]);
  });

  it('ignora integrantes con cargos o campos obligatorios inválidos', () => {
    expect(
      parseMembers([
        { ...validMember, positionType: 'advisor' },
        { ...validMember, term: '' },
        { ...validMember, active: 'yes' },
        { ...validMember, order: 0 },
      ]),
    ).toEqual([]);
  });

  it('exige pilar solo para directores e integrantes', () => {
    expect(
      parseMembers([
        { ...validMember, pillarSlug: undefined },
        { ...validMember, positionType: 'member', pillarSlug: undefined },
        { ...validMember, positionType: 'president' },
      ]),
    ).toEqual([]);
  });

  it('deriva el slug del nombre del archivo editorial', () => {
    const { slug: _slug, ...memberWithoutSlug } = validMember;

    expect(
      parseMemberFiles({
        '../../content/members/ana-perez.json': memberWithoutSlug,
      }),
    ).toEqual([validMember]);
  });

  it('conserva a la persona cuando se vacían sus campos opcionales', () => {
    const executive = {
      slug: 'beto',
      name: 'Beto',
      positionType: 'vice-president',
      term: '2026',
      active: true,
      order: 1,
    };

    expect(
      parseMembers([
        { ...executive, pillarSlug: '', roleLabel: '', bio: '', imageSrc: '', linkedinUrl: '' },
      ]),
    ).toEqual([executive]);
  });

  it('retira un enlace que no sea de LinkedIn sin ocultar a la persona', () => {
    const { linkedinUrl: _url, ...withoutLink } = validMember;

    for (const linkedinUrl of ['javascript:alert(1)', 'https://linkedin.com.example.com/in/a']) {
      expect(parseMembers([{ ...validMember, linkedinUrl }])).toEqual([withoutLink]);
    }
  });
});
