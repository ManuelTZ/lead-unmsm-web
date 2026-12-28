import { normalizeGoogleFormsUrl } from '@/lib/publicUrl';
import contactFile from '@content/general/contact.json';

/** El panel puede omitir los campos opcionales. */
interface ContactFile {
  title?: string;
  introduction?: string;
  formUrl?: string;
}

const content: ContactFile = contactFile;

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const formUrl = normalizeGoogleFormsUrl(content.formUrl);

export const contactContent = {
  title: isNonEmptyString(content.title) ? content.title.trim() : 'Contáctanos',
  introduction: isNonEmptyString(content.introduction) ? content.introduction.trim() : '',
  formUrl,
};
