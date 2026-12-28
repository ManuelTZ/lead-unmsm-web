import { normalizeGoogleFormsUrl } from '@/lib/publicUrl';
import contactFile from '@content/general/contact.json';

/** El panel puede omitir los campos opcionales. */
interface ContactFile {
  title?: string;
  introduction?: string;
  formUrl?: string;
  subjects?: unknown[];
}

const content: ContactFile = contactFile;

const defaultSubjects = ['Alianzas y patrocinio', 'Eventos y actividades', 'Otro'];
const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const subjects = Array.isArray(content.subjects)
  ? content.subjects.filter(isNonEmptyString).map((subject) => subject.trim())
  : [];

export const contactContent = {
  title: isNonEmptyString(content.title) ? content.title.trim() : 'Contáctanos',
  introduction: isNonEmptyString(content.introduction) ? content.introduction.trim() : '',
  /** Formulario de Google. Vacío: se usa el formulario propio, que solo funciona en Netlify. */
  formUrl: normalizeGoogleFormsUrl(content.formUrl),
  subjects: subjects.length > 0 ? subjects : defaultSubjects,
};
