/** Tonos de la cinta, del más claro al más profundo. */
export const strandColors = [
  '#ffe3eb',
  '#ffbfd2',
  '#ff94b5',
  '#fb6a97',
  '#ee3f78',
  '#c9285f',
] as const;

export const getStrandColor = (order: number): string => {
  const count = strandColors.length;
  return strandColors[(((order - 1) % count) + count) % count] ?? strandColors[0];
};

const wideRow = 74;
const wideStroke = 14;
const wideDrop = 64;
const narrowRow = 62;
const narrowStroke = 7;
const narrowEntry = 84;
const lineInset = 10;
const bleed = 4000;

/**
 * Geometría de la portada. En pantallas anchas la cinta entra por la izquierda y se abre
 * hacia la fila de cada pilar; en móviles baja por el borde y cada hilo se separa en su fila.
 * La X ancha usa milésimas del contenedor; la angosta y todas las Y usan píxeles.
 */
export function buildStrands(count: number) {
  const rows = Array.from({ length: count }, (_, row) => row);
  const height = count * wideRow + wideDrop;

  return {
    wide: {
      rowHeight: wideRow,
      stroke: wideStroke,
      height,
      drop: wideDrop,
      paths: rows.map((row) => {
        const start = height - wideStroke * (count - row - 0.5);
        const end = (row + 1) * wideRow - lineInset;
        return `M -${bleed} ${start} H 420 C 570 ${start} 540 ${end} 690 ${end} H ${bleed}`;
      }),
    },
    narrow: {
      rowHeight: narrowRow,
      stroke: narrowStroke,
      height: count * narrowRow,
      paths: rows.map((row) => {
        const x = narrowStroke * (count - row - 0.5);
        const end = (row + 1) * narrowRow - lineInset;
        const curve = 30;
        // Giro concéntrico: el hilo exterior entra más arriba y dobla más abierto.
        const top = narrowStroke * (row + 0.5) - narrowEntry;
        const turn = 10 + narrowStroke * (count - row - 1);
        return `M -${bleed} ${top} H ${x - turn} Q ${x} ${top} ${x} ${top + turn} V ${end - curve} Q ${x} ${end} ${x + curve} ${end} H ${bleed}`;
      }),
    },
  };
}
