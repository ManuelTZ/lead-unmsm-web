import {
  normalizeFormspreeUrl,
  normalizeGoogleFormsUrl,
  normalizePublicUrl,
} from '@/lib/publicUrl';
import siteContent from '@content/general/site.json';

/** El panel elimina del archivo los campos opcionales que se dejan vacíos. */
interface SiteContent {
  name: string;
  description: string;
  leadPeruUrl: string;
  application?: { open?: boolean; formUrl?: string; deadline?: string };
  socials?: { instagram?: string; linkedin?: string; tiktok?: string };
}

const content: SiteContent = siteContent;
const { application = {}, socials = {} } = content;

const editablePublicUrl = (
  contentValue: string | undefined,
  environmentValue: string | undefined,
) => normalizePublicUrl(contentValue) || normalizePublicUrl(environmentValue);

const applicationOpen = application.open === true;

export const siteConfig = {
  name: content.name,
  description: content.description,
  siteUrl: normalizePublicUrl(import.meta.env.PUBLIC_SITE_URL),
  socialImage: {
    path: '/brand/social-share.png',
    width: 1731,
    height: 909,
    alt: 'Composición editorial abstracta en carbón y rosa sobre liderazgo, STEM y conexión.',
  },
  contactFormUrl: normalizeFormspreeUrl(import.meta.env.PUBLIC_CONTACT_FORM_URL),
  prototype: import.meta.env.PUBLIC_PROTOTYPE !== 'false',
  applicationOpen,
  applicationFormUrl: applicationOpen
    ? normalizeGoogleFormsUrl(application.formUrl) ||
      normalizeGoogleFormsUrl(import.meta.env.PUBLIC_APPLICATION_FORM_URL)
    : '',
  leadPeruUrl: normalizePublicUrl(content.leadPeruUrl),
  applicationDeadline: applicationOpen
    ? application.deadline || import.meta.env.PUBLIC_APPLICATION_DEADLINE || ''
    : '',
  socials: {
    instagram: editablePublicUrl(socials.instagram, import.meta.env.PUBLIC_INSTAGRAM_URL),
    linkedin: editablePublicUrl(socials.linkedin, import.meta.env.PUBLIC_LINKEDIN_URL),
    tiktok: editablePublicUrl(socials.tiktok, import.meta.env.PUBLIC_TIKTOK_URL),
  },
};
