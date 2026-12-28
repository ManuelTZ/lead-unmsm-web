import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

type Node = Record<string, any>;

const read = (path: string) => readFileSync(path, 'utf8');
const config: Node = parse(read('public/admin/config.yml'));
const groups: Node[] = config.collection_groups;
const collections: Node[] = groups.flatMap((group) => group.collections ?? []);
const singletons: Node[] = groups.flatMap((group) => group.singletons ?? []);
const entry = (name: string): Node =>
  [...collections, ...singletons].find((item) => item.name === name) ?? {};
const fieldsOf = (item: Node): Node[] =>
  item.fields ?? item.field_groups?.flatMap((group: Node) => group.fields) ?? [];
const field = (path: string): Node => {
  const [name, ...keys] = path.split('.');
  return keys.reduce<Node>(
    (parent, key) => fieldsOf(parent).find((item) => item.name === key) ?? {},
    entry(name),
  );
};
const names = (item: Node) => fieldsOf(item).map(({ name }) => name);
const optionValues = (path: string) =>
  field(path).options.map((option: Node | string) =>
    typeof option === 'string' ? option : option.value,
  );

describe('acceso al panel', () => {
  it('conecta con GitHub usando el permiso mínimo', () => {
    expect(config.backend).toEqual({
      name: 'github',
      repo: 'ManuelTZ/lead-unmsm-web',
      branch: 'main',
      site_domain: 'lead-unmsm.netlify.app',
      auth_scope: 'public_repo',
      auth_methods: ['oauth'],
    });
  });

  it('carga una versión exacta y verificada, sin claves ni accesos anteriores', () => {
    const admin = read('public/admin/index.html');

    expect(admin).toMatch(/@sveltia\/cms@\d+\.\d+\.\d+\/dist\/sveltia-cms\.js/);
    expect(admin).toMatch(/integrity="sha384-[\w+/]{64}"/);
    for (const path of ['index.html', 'config.yml', 'panel.js']) {
      expect(read(`public/admin/${path}`)).not.toMatch(
        /decap|netlify-identity|git-gateway|client_?(id|secret)/i,
      );
    }
  });

  it('separa borradores de contenido listo para publicar', () => {
    expect(config.publish_mode).toEqual({
      type: 'editorial_workflow',
      stages: ['draft', 'pending_publish'],
    });
  });
});

describe('organización del panel', () => {
  it('sigue el orden y los nombres de la web', () => {
    expect(
      groups.map((group) => [
        group.label,
        [...(group.collections ?? []), ...(group.singletons ?? [])].map(({ name }) => name),
      ]),
    ).toEqual([
      ['Inicio', ['home']],
      ['Eventos y noticias', ['events', 'news']],
      ['Nosotros', ['pillars', 'members']],
      ['Alianzas', ['partners', 'contact']],
      ['Todo el sitio', ['popups', 'site']],
    ]);
    expect([...collections, ...singletons].every(({ icon, label }) => icon && label)).toBe(true);
  });

  it('usa la marca de LEAD y la tipografía de la web', () => {
    expect(config.app_title).toBe('Panel LEAD UNMSM');
    expect(config.logo.src).toBe('/brand/lead-mark.png');
    expect(config.theme.colors.accent.dark).toBe('#ee3f78');
    expect(config.theme.fonts.body).toBe('Archivo Variable');

    const hash = (path: string) => createHash('sha256').update(readFileSync(path)).digest('hex');
    expect(hash('public/admin/archivo.woff2')).toBe(
      hash('node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2'),
    );
  });

  it('ofrece ayuda y vista previa de Portada, Eventos y Noticias', () => {
    const panel = read('public/admin/panel.js');

    expect(panel).toContain('/admin/ayuda.html');
    for (const name of ['home', 'events', 'news']) {
      expect(panel).toContain(`registerPreviewTemplate('${name}'`);
    }
    for (const file of ['ayuda.html', 'vista-previa.css', 'fuente.css']) {
      expect(existsSync(`public/admin/${file}`)).toBe(true);
    }
  });

  it('permite editar todo el contenido general, sin archivos huérfanos', () => {
    const files = readdirSync('content/general').map((file) => `content/general/${file}`);
    const editable = [...collections, ...singletons].map(({ file }) => file);
    expect(files.filter((file) => !editable.includes(file))).toEqual([]);
  });
});

describe('contenido editable', () => {
  it.each(['site', 'home', 'contact', 'popups', 'partners'])('edita el archivo %s', (name) => {
    expect(entry(name).file).toBe(`content/general/${name}.json`);
    expect(existsSync(entry(name).file)).toBe(true);
  });

  it.each([
    ['pillars', '{{slug}}'],
    ['members', '{{slug}}'],
    ['events', '{{fields.date}}-{{slug}}'],
    ['news', '{{fields.publishedAt}}-{{slug}}'],
  ])('guarda %s como archivos JSON con nombre automático', (name, slug) => {
    expect(entry(name)).toMatchObject({
      folder: `content/${name}`,
      extension: 'json',
      format: 'json',
      slug,
    });
  });

  it('crea direcciones sin tildes', () => {
    expect(config.slug).toEqual({ encoding: 'ascii', clean_accents: true });
  });

  it('reduce las imágenes antes de subirlas a la carpeta pública', () => {
    expect(config).toMatchObject({ media_folder: 'public/uploads', public_folder: '/uploads' });
    const { max_file_size: maxFileSize, transformations } = config.media_libraries.all;
    expect(maxFileSize).toBeLessThanOrEqual(10 * 1024 * 1024);
    expect(transformations.raster_image).toMatchObject({ format: 'webp', width: 1600 });
  });

  it('solo permite archivos propios, que son los que la web muestra', () => {
    expect(config.media_libraries).toMatchObject({ stock_assets: false, image_creation: false });
    expect(config.editor.assistant).toBe(false);

    const collect = (item: Node): Node[] =>
      fieldsOf(item).flatMap((child) => [child, ...collect(child)]);
    const media = [...collections, ...singletons]
      .flatMap(collect)
      .filter(({ widget }) => widget === 'image' || widget === 'file');
    expect(media).toHaveLength(6);
    expect(media.every((item) => item.choose_url === false)).toBe(true);
  });

  it('conserva todos los datos que usa la web', () => {
    expect(names(entry('site'))).toEqual([
      'name',
      'description',
      'application',
      'leadPeruUrl',
      'socials',
    ]);
    expect(names(entry('home'))).toEqual([
      'title',
      'introduction',
      'primaryAction',
      'secondaryAction',
      'heroAppearance',
      'sections',
    ]);
    expect(names(field('home.heroAppearance'))).toEqual([
      'backgroundType',
      'backgroundImage',
      'backgroundVideo',
      'animationEnabled',
    ]);
    expect(names(entry('contact'))).toEqual(['title', 'introduction', 'formUrl', 'subjects']);
    const formUrl = new RegExp(field('contact.formUrl').pattern[0]);
    expect(formUrl.test('')).toBe(true);
    expect(formUrl.test('https://forms.gle/abc123')).toBe(true);
    expect(formUrl.test('https://docs.google.com/forms/d/e/1FAIp-x_Y/viewform?usp=header')).toBe(
      true,
    );
    // El enlace para editar no funciona para el público.
    expect(formUrl.test('https://docs.google.com/forms/d/1FAIp-x_Y/edit')).toBe(false);
    expect(names(field('popups.items'))).toEqual([
      'id',
      'enabled',
      'path',
      'title',
      'message',
      'imageSrc',
      'imageAlt',
      'actionLabel',
      'actionUrl',
      'delaySeconds',
    ]);
    expect(names(field('partners.items'))).toEqual(['name', 'url']);
    expect(names(entry('pillars'))).toEqual(['name', 'summary', 'icon', 'order', 'active']);
    expect(names(entry('members')).sort()).toEqual(
      [
        'name',
        'positionType',
        'pillarSlug',
        'roleLabel',
        'term',
        'active',
        'order',
        'bio',
        'imageSrc',
        'linkedinUrl',
      ].sort(),
    );
    expect(names(entry('events')).sort()).toEqual(
      [
        'title',
        'date',
        'startTime',
        'endTime',
        'mode',
        'location',
        'excerpt',
        'pillarSlugs',
        'imageSrc',
        'imageAlt',
        'registrationUrl',
        'status',
      ].sort(),
    );
    expect(names(entry('news')).sort()).toEqual(
      [
        'title',
        'excerpt',
        'publishedAt',
        'author',
        'category',
        'imageSrc',
        'imageAlt',
        'body',
      ].sort(),
    );
  });

  it('ofrece solo valores que la web reconoce', () => {
    expect(optionValues('home.sections.sectionType')).toEqual([
      'events',
      'news',
      'team',
      'alliances',
    ]);
    expect(optionValues('popups.items.path')).toEqual([
      '*',
      '/',
      '/eventos',
      '/noticias',
      '/nosotros',
      '/alianzas',
    ]);
    expect(optionValues('pillars.icon')).toEqual([
      'briefcase',
      'network',
      'academy',
      'women',
      'community',
      'megaphone',
    ]);
    expect(optionValues('members.positionType')).toEqual([
      'president',
      'vice-president',
      'chief-of-staff',
      'director',
      'member',
    ]);
    expect(optionValues('events.mode')).toEqual(['Presencial', 'Virtual', 'Híbrido']);
    expect(optionValues('events.status')).toEqual(['upcoming', 'past']);
  });

  it('exige lo necesario para publicar eventos y noticias', () => {
    for (const path of [
      'events.title',
      'events.date',
      'events.mode',
      'events.location',
      'events.excerpt',
      'news.title',
      'news.excerpt',
      'news.publishedAt',
      'news.author',
      'news.category',
      'news.body',
    ]) {
      expect(field(path).required, path).not.toBe(false);
    }
    expect(field('events.date').type).toBe('date');
    expect(field('news.publishedAt').type).toBe('date');
    // La fecha forma parte de la dirección: sin ella, un borrador recibe una al azar.
    expect(field('news.publishedAt').default).toBe('{{now}}');
    expect(field('events.date').hint).toMatch(/antes de guardar/);
  });

  it('relaciona integrantes y eventos con los pilares', () => {
    expect(field('members.pillarSlug')).toMatchObject({
      collection: 'pillars',
      value_field: '{{slug}}',
    });
    expect(field('events.pillarSlugs')).toMatchObject({
      collection: 'pillars',
      value_field: '{{slug}}',
      multiple: true,
      required: false,
    });
    // Eliminar un pilar dejaría eventos e integrantes sin destino: se desactiva.
    expect(entry('pillars').delete).toBe(false);
  });

  it('muestra cada campo solo cuando corresponde', () => {
    expect(field('members.pillarSlug').condition).toEqual({
      field: 'positionType',
      in: ['director', 'member'],
    });
    for (const path of ['events.imageAlt', 'news.imageAlt', 'popups.items.imageAlt']) {
      expect(field(path), path).toMatchObject({
        required: true,
        condition: { field: 'imageSrc', empty: false },
      });
    }
    expect(field('home.heroAppearance.backgroundVideo').condition).toEqual({
      field: 'backgroundType',
      eq: 'video',
    });
    expect(field('site.application.formUrl').condition).toEqual({ field: 'open', eq: true });
    expect(field('popups.items.actionUrl').condition).toEqual({
      field: 'actionLabel',
      empty: false,
    });
  });

  it('avisa de horas e identificadores mal escritos', () => {
    for (const path of ['events.startTime', 'events.endTime']) {
      const pattern = new RegExp(field(path).pattern[0]);
      expect(pattern.test('18:00')).toBe(true);
      expect(pattern.test('6 pm')).toBe(false);
    }
    const id = new RegExp(field('popups.items.id').pattern[0]);
    expect(id.test('convocatoria-2026')).toBe(true);
    expect(id.test('Convocatoria 2026')).toBe(false);
  });
});

describe('publicación', () => {
  it('deja que el panel escriba su JSON sin bloquear el control de formato', () => {
    expect(read('.prettierignore')).toContain('content/**/*.json');
  });

  it('configura un build verificable y publicable en Netlify', () => {
    const netlify = read('netlify.toml');

    expect(netlify).toContain('command = "npm run verify"');
    expect(netlify).toContain('publish = "dist"');
    expect(netlify).toContain('PUBLIC_SITE_URL = "https://lead-unmsm.netlify.app"');
    expect(netlify).toContain('PUBLIC_PROTOTYPE = "true"');
  });
});
