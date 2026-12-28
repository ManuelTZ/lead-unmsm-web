import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8');
const readCollection = (config: string, name: string) =>
  config
    .split(/\r?\n(?=  - name: )/)
    .find((block) => new RegExp(`^  - name: ${name}\\r?$`, 'm').test(block)) ?? '';

describe('configuración del CMS', () => {
  it('conecta el panel con GitHub usando el permiso mínimo', () => {
    const admin = read('public/admin/index.html');
    const config = read('public/admin/config.yml');

    expect(admin).toContain('decap-cms');
    expect(config).toMatch(/^backend:\r?\n {2}name: github\r?\n/);
    expect(config).toContain('  repo: ManuelTZ/lead-unmsm-web');
    expect(config).toContain('  branch: main');
    expect(config).toContain('  site_domain: lead-unmsm.netlify.app');
    expect(config).toContain('  auth_scope: public_repo');
    expect(config).toContain('publish_mode: editorial_workflow');
  });

  it('retira el acceso anterior y no guarda claves de la OAuth App', () => {
    const files = ['public/admin/index.html', 'public/admin/config.yml', 'src/pages/index.astro'];

    for (const content of files.map(read)) {
      expect(content).not.toMatch(/netlify-identity|git-gateway|invite_token/);
      expect(content).not.toMatch(/client_?(id|secret)/i);
    }
  });

  it.each(['site', 'home', 'contact', 'popups', 'partners'])(
    'expone la colección administrable %s',
    (collection) => {
      const config = read('public/admin/config.yml');
      expect(config).toContain(`name: ${collection}`);
      expect(config).toContain(`file: src/content/${collection}.json`);
    },
  );

  it('alinea el formulario de Inicio y Alianzas con una sección Contacto en el CMS', () => {
    const config = read('public/admin/config.yml');

    expect(config).toContain('label: ✉️ Contáctanos — Inicio y Alianzas');
    expect(config).not.toContain('name: contactFormUrl');
    expect(config).toContain('name: introduction');
    expect(config).not.toContain('label: Correo visible');
    expect(config).toContain('name: subjects');
  });

  it('permite añadir, ordenar y eliminar popups desde el CMS', () => {
    const config = read('public/admin/config.yml');

    expect(config).toContain('label: 📣 Popups y avisos');
    expect(config).toContain('name: popups');
    expect(config).toContain('label: Avisos');
    expect(config).toContain('name: items');
    expect(config).toContain('name: delaySeconds');
    expect(config).toContain('label: Imagen del popup');
    expect(config).toContain('label: Descripción accesible de la imagen del popup');
  });

  it('oculta Métricas y Prensa del panel hasta que tengan una edición confiable', () => {
    const config = read('public/admin/config.yml');

    expect(config).not.toContain('- name: metrics');
    expect(config).not.toContain('- name: press');
    expect(config).not.toContain('label: 📊 Nosotros — Métricas');
    expect(config).not.toContain('label: 📰 Nosotros — Prensa');
  });

  it('permite administrar el fondo y la animación del hero', () => {
    const config = read('public/admin/config.yml');

    expect(config).toContain('name: heroAppearance');
    expect(config).toContain('name: backgroundType');
    expect(config).toContain('name: backgroundImage');
    expect(config).toContain('name: backgroundVideo');
    expect(config).toContain('name: animationEnabled');
    expect(config).toContain('label: Mostrar respiración luminosa del fondo');
  });

  it('presenta el panel con marca, iconos y nombres alineados con la web', () => {
    const config = read('public/admin/config.yml');

    expect(config).toContain('logo_url: /brand/lead-mark.png');
    expect(config).toContain('site_url: /');
    expect(config).toContain('label: 🏠 Inicio');
    expect(config).toContain('label: 📅 Eventos');
    expect(config).toContain('label: 🗞️ Noticias');
    expect(config).toContain('label: 👥 Nosotros — Equipo');
    expect(config).toContain('label: 🤝 Alianzas');
  });

  it('permite añadir, ordenar, ocultar y eliminar secciones del inicio', () => {
    const config = read('public/admin/config.yml');

    expect(config).toContain('label: Secciones de Inicio');
    expect(config).toContain('name: sections');
    expect(config).toContain('name: sectionType');
    expect(config).toContain('name: enabled');
    expect(config).not.toContain('value: profile');
    expect(config).not.toContain("value: '/perfil'");
  });

  it('permite añadir imágenes accesibles a popups, eventos, noticias y equipo', () => {
    const config = read('public/admin/config.yml');

    expect(config.match(/name: imageSrc/g)).toHaveLength(4);
    expect(config.match(/name: imageAlt/g)).toHaveLength(3);
    expect(config).toContain('Fotografía del integrante');
    expect(config).toContain('Imagen principal del evento');
    expect(config).toContain('Imagen principal de la noticia');
  });

  it('permite administrar el enlace institucional de LEAD Americas', () => {
    const config = read('public/admin/config.yml');

    expect(config).toContain('label: Enlace de LEAD Americas');
    expect(config).toContain('name: leadPeruUrl');
  });

  it('configura Eventos como colección de archivos con slug automático', () => {
    const config = read('public/admin/config.yml');

    expect(config).toContain('folder: content/events');
    expect(config).toContain("slug: '{{fields.date}}-{{slug}}'");
    expect(config).not.toContain('file: src/content/events.json');
    expect(existsSync('src/content/events.json')).toBe(false);
  });

  it('configura Noticias como colección de archivos con slug automático', () => {
    const config = read('public/admin/config.yml');

    expect(config).toContain('folder: content/news');
    expect(config).toContain('create: true');
    expect(config).toContain("slug: '{{fields.publishedAt}}-{{slug}}'");
    expect(config).not.toContain('file: src/content/news.json');
    expect(existsSync('src/content/news.json')).toBe(false);
  });

  it('configura Pilares como colección administrable de archivos', () => {
    const config = read('public/admin/config.yml');
    const pillars = readCollection(config, 'pillars');

    expect(pillars).toContain('label_singular: Pilar');
    expect(pillars).toContain('folder: content/pillars');
    expect(pillars).toContain('create: true');
    expect(pillars).toContain('{ label: Nombre, name: name, widget: string, required: true }');
    expect(pillars).toContain('{ label: Resumen, name: summary, widget: text, required: true }');
    expect(pillars).toContain('name: icon');
    expect(pillars).toContain('widget: select');
    expect(pillars).toContain('{ label: Portafolio, value: briefcase }');
    expect(pillars).toContain('{ label: Red, value: network }');
    expect(pillars).toContain('{ label: Academia, value: academy }');
    expect(pillars).toContain('{ label: Mujeres, value: women }');
    expect(pillars).toContain('{ label: Comunidad, value: community }');
    expect(pillars).toContain('{ label: Difusión, value: megaphone }');
    expect(pillars).toContain('name: active');
    expect(pillars).toContain('name: order');
    expect(pillars).toContain('widget: number');
  });

  it('configura Equipo como colección relacionada con Pilares', () => {
    const config = read('public/admin/config.yml');
    const members = readCollection(config, 'members');

    expect(members).toContain('folder: content/members');
    expect(members).toContain('create: true');
    expect(config).not.toContain('file: src/content/members.json');
    expect(members).toContain('{ label: Presidencia, value: president }');
    expect(members).toContain('{ label: Vicepresidencia, value: vice-president }');
    expect(members).toContain('{ label: Chief of Staff, value: chief-of-staff }');
    expect(members).toContain('{ label: Dirección de pilar, value: director }');
    expect(members).toContain('{ label: Integrante, value: member }');
    expect(members).toContain('name: pillarSlug');
    expect(members).toContain('collection: pillars');
    expect(members).toContain("value_field: '{{slug}}'");
    expect(members).toContain('required: false');
    expect(members).toContain('name: roleLabel');
    expect(members).toContain('name: term');
    expect(members).toContain('name: active');
    expect(members).toContain('name: order');
    expect(members).toContain('name: bio');
    expect(members).toContain('name: imageSrc');
    expect(members).toContain('name: linkedinUrl');
    expect(members).toContain('Dirección de pilar e Integrante requieren seleccionar un Pilar.');
    expect(members).toContain(
      'Mantén una sola persona activa en Presidencia, Vicepresidencia y Chief of Staff.',
    );
  });

  it('permite asociar cada evento con uno o varios Pilares', () => {
    const config = read('public/admin/config.yml');
    const events = readCollection(config, 'events');

    expect(events).toContain('name: pillarSlugs');
    expect(events).toContain('collection: pillars');
    expect(events).toContain('multiple: true');
    expect(events).toContain('required: false');
    expect(events).toContain(
      'Puede quedar vacío para un evento institucional organizado por todo el chapter.',
    );
  });

  it('exige los datos necesarios para publicar un evento', () => {
    const config = read('public/admin/config.yml');

    expect(config).toMatch(
      /label: Fecha,\s+name: date,\s+widget: datetime,\s+date_format: YYYY-MM-DD,\s+time_format: false,\s+format: YYYY-MM-DD,\s+required: true(?:,|\s*})/,
    );
  });

  it('exige los datos necesarios para publicar una noticia', () => {
    const config = read('public/admin/config.yml');

    expect(config).toMatch(
      /label: Fecha,\s+name: publishedAt,\s+widget: datetime,\s+date_format: YYYY-MM-DD,\s+time_format: false,\s+format: YYYY-MM-DD,\s+required: true(?:,|\s*})/,
    );
    expect(config).toContain('{ label: Autor, name: author, widget: string, required: true }');
  });

  it('deja que Decap serialice su contenido JSON sin bloquear el gate de formato', () => {
    const prettierIgnore = read('.prettierignore');

    expect(prettierIgnore).toContain('content/**/*.json');
    expect(prettierIgnore).toContain('src/content/*.json');
  });

  it('configura un build verificable y publicable en Netlify', () => {
    const netlify = read('netlify.toml');

    expect(netlify).toContain('command = "npm run verify"');
    expect(netlify).toContain('publish = "dist"');
    expect(netlify).toContain('PUBLIC_SITE_URL = "https://lead-unmsm.netlify.app"');
    expect(netlify).toContain('PUBLIC_PROTOTYPE = "true"');
  });
});
