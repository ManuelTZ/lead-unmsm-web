# Mudanza de Netlify a Cloudflare

El código de esta rama funciona en los dos servicios. Netlify sigue publicando `main` hasta el último paso, así que se puede probar sin cortes y volver atrás.

| Lo que hacía Netlify   | Quién lo hace en Cloudflare                                      |
| ---------------------- | ---------------------------------------------------------------- |
| Publicar la web        | Cloudflare Workers, desde el mismo repositorio (`wrangler.json`) |
| Cabeceras de seguridad | `public/_headers`, que ambos leen                                |
| Acceso al panel        | `worker/index.ts`, en la misma web                               |
| Formulario de contacto | Formspree                                                        |

Usa cuentas de LEAD, no personales. Las claves se pegan solo donde indica cada paso: nunca en el repositorio, un chat o un correo.

## 1. Formulario en Formspree

1. Crea una cuenta en [formspree.io](https://formspree.io) con el correo de LEAD.
2. Crea un formulario llamado `Contacto LEAD UNMSM` y copia su dirección: `https://formspree.io/f/…`.
3. En la configuración del formulario, desactiva **reCAPTCHA**. La web envía el mensaje sin salir de la página y ya incluye un campo trampa contra spam.

El plan gratuito admite 50 mensajes al mes y guarda cada uno 30 días en su panel. Los mensajes también llegan por correo.

## 2. Proyecto en Cloudflare

1. Crea una cuenta en [cloudflare.com](https://dash.cloudflare.com/sign-up).
2. Abre **Workers & Pages → Create application → GitHub** y autoriza solo este repositorio.
3. Completa la configuración:

   | Campo              | Valor                                                  |
   | ------------------ | ------------------------------------------------------ |
   | Nombre             | `lead-unmsm` (debe ser idéntico al de `wrangler.json`) |
   | Rama de producción | `feat/cloudflare` durante la prueba                    |
   | Build command      | `npm run verify`                                       |
   | Deploy command     | `npm run deploy:cloudflare`                            |

4. En **Build variables and secrets** agrega:

   | Variable                  | Valor                     |
   | ------------------------- | ------------------------- |
   | `PUBLIC_CONTACT_FORM_URL` | La dirección de Formspree |
   | `PUBLIC_PROTOTYPE`        | `true`                    |

5. Pulsa **Save and Deploy**. Si no pudiste elegir la rama, el primer intento usará `main` y fallará: cámbiala en **Settings → Build → Branch control** y vuelve a desplegar.
6. Desactiva **Enable Preview Builds** en el mismo lugar. Así los borradores del panel no gastan minutos.
7. Copia la dirección final, parecida a `https://lead-unmsm.TU-CUENTA.workers.dev`. Agrégala como variable de build `PUBLIC_SITE_URL` y vuelve a desplegar.

## 3. Acceso al panel

1. En GitHub, con la cuenta dueña del repositorio, abre **Settings → Developer settings → GitHub Apps → New GitHub App**.
2. Completa:

   | Campo                            | Valor                                                      |
   | -------------------------------- | ---------------------------------------------------------- |
   | Nombre                           | `Panel LEAD UNMSM` (si está ocupado, agrega algo al final) |
   | Homepage URL                     | La dirección de Cloudflare                                 |
   | Callback URL                     | La dirección de Cloudflare terminada en `/callback`        |
   | Expire user authorization tokens | Activado                                                   |
   | Webhook → Active                 | Desactivado                                                |
   | Repository permissions           | **Contents** y **Pull requests**: Read and write           |
   | Where can this app be installed  | Only on this account                                       |

3. Crea la aplicación, copia el **Client ID** y genera un **Client secret**.
4. Abre **Install App**, instálala y elige **Only select repositories → lead-unmsm-web**.
5. En Cloudflare, abre el proyecto y entra en **Settings → Variables and Secrets**. Agrega ambos con tipo **Secret**:
   - `GITHUB_CLIENT_ID`
   - `GITHUB_CLIENT_SECRET`

Deben ser de tipo Secret: las variables de texto pueden perderse en el siguiente despliegue.

Los editores siguen siendo colaboradores del repositorio. La diferencia es que el panel ya solo alcanza este repositorio.

## 4. Prueba

- [ ] La portada, Eventos, Noticias, Nosotros y Alianzas se ven bien en el móvil y en la computadora.
- [ ] Una dirección inventada muestra "Esta ruta no existe".
- [ ] El formulario muestra "Mensaje recibido" y el correo llega.
- [ ] En `/admin/` se puede entrar con GitHub.
- [ ] Se puede guardar un borrador y eliminarlo.

El panel de prueba edita el contenido real. No publiques nada que no quieras ver en la web.

Se entra al panel desde la dirección principal. Si cambia, por ejemplo al conectar un dominio, agrega la nueva **Callback URL** en la GitHub App y actualiza `PUBLIC_SITE_URL`.

## 5. Cambio definitivo

1. Fusiona esta rama en `main`.
2. En Cloudflare, cambia la rama de producción a `main` y despliega.
3. Repite la prueba.
4. Actualiza la dirección donde esté compartida: Instagram, LinkedIn y el repositorio.
5. Descarga de Netlify los mensajes recibidos en **Forms**.
6. Deja Netlify unos días redirigiendo a la dirección nueva y después elimina el proyecto y la OAuth App antigua de GitHub.

## Si algo falla

| Mensaje                         | Causa                                                           |
| ------------------------------- | --------------------------------------------------------------- |
| Falta PUBLIC_CONTACT_FORM_URL   | No se agregó como variable de build                             |
| Faltan las claves de GitHub     | Los dos secretos del paso 3 no están guardados                  |
| `redirect_uri` no coincide      | La Callback URL no es idéntica a la dirección usada             |
| El inicio de sesión venció      | Pasaron más de 10 minutos o el navegador bloquea las cookies    |
| No tienes acceso al repositorio | La persona no es colaboradora o la aplicación no está instalada |

Para volver atrás basta con seguir usando la dirección de Netlify.

## Límites del plan gratuito

3000 minutos de build al mes y archivos de hasta 25 MB. Ver los archivos de la web no tiene costo; el acceso al panel y las direcciones inexistentes cuentan dentro de 100 000 solicitudes diarias.

Referencias: [publicar desde GitHub](https://developers.cloudflare.com/workers/ci-cd/builds/), [archivos estáticos](https://developers.cloudflare.com/workers/static-assets/), [límites](https://developers.cloudflare.com/workers/platform/limits/), [registrar una GitHub App](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/registering-a-github-app) y [Formspree](https://help.formspree.io/).
