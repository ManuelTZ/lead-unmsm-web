import { describe, expect, it } from 'vitest';
import { formatDateParts } from './date';

describe('formatDateParts', () => {
  it('separa el día del mes y el año sin desplazar la fecha', () => {
    expect(formatDateParts('2099-01-05')).toEqual({ day: '5', month: 'ene 2099' });
  });

  it('conserva el texto original si la fecha no es válida', () => {
    expect(formatDateParts('por definir')).toEqual({ day: '', month: 'por definir' });
  });
});
