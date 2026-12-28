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

const formUrl = normalizeGoogleFormsUrl(content.formUrl);

export const contactContent = {
  title: isNonEmptyString(content.title) ? content.title.trim() : 'Contáctanos',
  introduction: isNonEmptyString(content.introduction) ? content.introduction.trim() : '',
  formUrl,
  /** El formulario propio solo funciona en Netlify; WORKERS_CI indica un build de Cloudflare. */
  usesOwnForm: !formUrl && !process.env.WORKERS_CI,
  subjects: subjects.length > 0 ? subjects : defaultSubjects,
};
