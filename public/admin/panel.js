/* global CMS, h */
const months = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const formatDate = (value) => {
  const [, year, month, day] = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? '') ?? [];
  return year ? `${Number(day)} de ${months[Number(month) - 1]} de ${year}` : 'Fecha';
};

const withHint = (value, hint) => value || h('span', { className: 'vacio' }, hint);
const read = (entry, ...path) => entry.getIn(['data', ...path]);
const toList = (value) => value?.toJS?.() ?? value ?? [];

const Cover = ({ entry, getAsset }) => {
  const image = read(entry, 'imageSrc');
  return image
    ? h('img', { src: String(getAsset(image)), alt: read(entry, 'imageAlt') || '' })
    : null;
};

const NewsPreview = ({ entry, getAsset }) => {
  const paragraphs = toList(read(entry, 'body')).filter(Boolean);

  return h(
    'article',
    {},
    h('h1', {}, withHint(read(entry, 'title'), 'Título de la noticia')),
    h('p', { className: 'dek' }, withHint(read(entry, 'excerpt'), 'El resumen aparece aquí.')),
    h(
      'p',
      { className: 'meta' },
      h('span', {}, read(entry, 'category') || 'Categoría'),
      h('span', {}, formatDate(read(entry, 'publishedAt'))),
      h('span', {}, read(entry, 'author') || 'Autor'),
    ),
    h(Cover, { entry, getAsset }),
    h(
      'div',
      { className: 'body' },
      paragraphs.length > 0
        ? paragraphs.map((paragraph, index) => h('p', { key: index }, paragraph))
        : h('p', { className: 'vacio' }, 'Los párrafos aparecen aquí.'),
    ),
  );
};

const EventPreview = ({ entry, getAsset }) => {
  const hours = [read(entry, 'startTime'), read(entry, 'endTime')].filter(Boolean).join(' a ');

  return h(
    'article',
    {},
    h('h1', {}, withHint(read(entry, 'title'), 'Nombre del evento')),
    h(
      'p',
      { className: 'meta' },
      h('span', {}, formatDate(read(entry, 'date'))),
      hours ? h('span', {}, hours) : null,
      h('span', {}, read(entry, 'mode') || 'Modalidad'),
      h('span', {}, read(entry, 'location') || 'Lugar'),
    ),
    h('p', { className: 'dek' }, withHint(read(entry, 'excerpt'), 'El resumen aparece aquí.')),
    h(Cover, { entry, getAsset }),
  );
};

const HomePreview = ({ entry }) =>
  h(
    'section',
    {},
    h('h1', {}, withHint(read(entry, 'title'), 'Título de portada')),
    h('p', { className: 'dek' }, withHint(read(entry, 'introduction'), 'Introducción')),
    h(
      'p',
      { className: 'acciones' },
      h('span', {}, read(entry, 'primaryAction', 'label') || 'Botón principal'),
      h('span', {}, read(entry, 'secondaryAction', 'label') || 'Botón secundario'),
    ),
  );

CMS.registerPreviewStyle('/admin/vista-previa.css');
CMS.registerPreviewTemplate('home', HomePreview);
CMS.registerPreviewTemplate('events', EventPreview);
CMS.registerPreviewTemplate('news', NewsPreview);
CMS.registerCustomPage({ id: 'ayuda', label: 'Ayuda', icon: 'help', url: '/admin/ayuda.html' });

// En Netlify el acceso lo resuelve Netlify; en Cloudflare, la propia web (worker/index.ts).
const inNetlify = window.location.hostname.endsWith('.netlify.app');
CMS.init(
  inNetlify
    ? {}
    : {
        config: {
          site_url: window.location.origin,
          backend: { base_url: window.location.origin, auth_endpoint: 'auth' },
        },
      },
);
