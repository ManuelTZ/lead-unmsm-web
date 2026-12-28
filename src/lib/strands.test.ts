import { describe, expect, it } from 'vitest';
import { buildStrands, getStrandColor, strandColors } from './strands';

describe('hilos de los pilares', () => {
  it('asigna un color estable a cada pilar según su orden', () => {
    expect(getStrandColor(1)).toBe(strandColors[0]);
    expect(getStrandColor(6)).toBe(strandColors[5]);
    expect(getStrandColor(7)).toBe(strandColors[0]);
    expect(getStrandColor(0)).toBe(strandColors[5]);
  });

  it('dibuja un hilo por pilar aunque cambie la cantidad', () => {
    for (const count of [0, 1, 4, 6, 8]) {
      const { wide, narrow } = buildStrands(count);
      expect(wide.paths).toHaveLength(count);
      expect(narrow.paths).toHaveLength(count);
    }
  });

  it('termina cada hilo dentro de la fila de su pilar', () => {
    const { wide } = buildStrands(6);
    const ends = wide.paths.map((path) => Number(/ (\d+(?:\.\d+)?) H \d+$/.exec(path)?.[1]));

    ends.forEach((end, row) => {
      expect(end).toBeGreaterThan(row * wide.rowHeight);
      expect(end).toBeLessThan((row + 1) * wide.rowHeight);
    });
  });
});
