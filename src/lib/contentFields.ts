import { isLocalMediaPath } from '@/lib/media';

export type RawEntry = Record<string, unknown>;

export const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

export const isIsoDate = (value: unknown): value is string =>
  isNonEmptyString(value) &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(`${value}T12:00:00Z`));

export const isValidOrder = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 1;

export const isOptional = (value: unknown, isValid: (value: unknown) => boolean): boolean =>
  value === undefined || isValid(value);

export const hasValidOptionalImage = ({ imageSrc, imageAlt }: RawEntry): boolean =>
  imageSrc === undefined && imageAlt === undefined
    ? true
    : isLocalMediaPath(imageSrc) && isNonEmptyString(imageAlt);

/** El panel guarda un campo vaciado como '' o null; para el sitio equivale a no tenerlo. */
export const omitEmptyFields = (entry: RawEntry): RawEntry =>
  Object.fromEntries(
    Object.entries(entry).filter(
      ([, value]) =>
        value !== undefined &&
        value !== null &&
        !(typeof value === 'string' && value.trim().length === 0),
    ),
  );

export const toEntries = (items: unknown): RawEntry[] =>
  Array.isArray(items)
    ? items
        .filter((item): item is RawEntry => Boolean(item) && typeof item === 'object')
        .map(omitEmptyFields)
    : [];

/** Omite entradas inválidas sin romper el build y deja constancia en su registro. */
export const keepValidEntries = <Entry extends object>(
  kind: string,
  entries: Entry[],
  findInvalidFields: (entry: Entry) => string[],
): Entry[] =>
  entries.filter((entry) => {
    const invalidFields = findInvalidFields(entry);
    if (invalidFields.length === 0) return true;

    const { slug, name } = entry as { slug?: unknown; name?: unknown };
    console.warn(
      `[contenido] Se omitió ${kind} "${String(slug ?? name ?? 'sin identificar')}". ` +
        `Revisa: ${invalidFields.join(', ')}.`,
    );
    return false;
  });

export const listFailedChecks = (checks: Record<string, boolean>): string[] =>
  Object.entries(checks)
    .filter(([, isValid]) => !isValid)
    .map(([field]) => field);

const slugFromPath = (path: string): string =>
  (path.split(/[\\/]/).at(-1) ?? '').replace(/\.json$/i, '');

export const addSlugsFromPaths = (files: Record<string, unknown>): unknown[] =>
  Object.entries(files).map(([path, entry]) =>
    entry && typeof entry === 'object' ? { ...entry, slug: slugFromPath(path) } : entry,
  );
