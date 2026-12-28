# Cloudflare

Cómo está configurada la publicación y cómo repetirla en otra cuenta. Cada cambio en `main` se publica solo.

Usa cuentas de LEAD, no personales. Las claves se pegan solo donde indica cada paso: nunca en el repositorio, un chat o un correo.

## 1. Formulario de Google

Mientras falte, la sección de contacto ofrece Instagram y LinkedIn.

1. Con la cuenta de Google de LEAD, crea un formulario en [forms.google.com](https://forms.google.com) llamado `Contacto LEAD UNMSM`.
2. Agrega estas preguntas, todas obligatorias:

   | Pregunta           | Tipo                                                                                     |
   | ------------------ | ---------------------------------------------------------------------------------------- |
   | Nombre completo    | Respuesta corta                                                                          |
   | Correo electrónico | Respuesta corta, con validación de correo                                                |
   | Asunto             | Desplegable: Alianzas y patrocinio, Eventos y actividades, Prensa y comunicaciones, Otro |
   | Mensaje            | Párrafo                                                                                  |

3. En **Configuración → Respuestas**, deja desactivado **Limitar a 1 respuesta**. Si se activa, obliga a iniciar sesión en Google.
4. Pulsa **Publicar** y, en **Gestionar**, permite que responda cualquier persona con el enlace.
5. En **Respuestas → Más**, activa **Recibir notificaciones por correo electrónico de respuestas nuevas**.
6. Copia el enlace para quien responde. Empieza con `https://forms.gle/` o termina en `/viewform`. El que termina en `/edit` no sirve.
7. Pégalo en el panel, en **Alianzas → Formulario de contacto**.

Ábrelo en una ventana de incógnito para confirmar que no pide iniciar sesión.

## 2. Proyecto en Cloudflare

1. Crea una cuenta en [cloudflare.com](https://dash.cloudflare.com/sign-up).
2. Abre **Workers & Pages → Create application → GitHub** y autoriza solo este repositorio.
3. Completa la configuración:

   | Campo              | Valor                                                  |
   | ------------------ | ------------------------------------------------------ |
   | Nombre             | `lead-unmsm` (debe ser idéntico al de `wrangler.json`) |
   | Rama de producción | `main`                                                 |
   | Build command      | `npm run verify`                                       |
   | Deploy command     | `npm run deploy:cloudflare`                            |

4. En **Build variables and secrets** agrega:

   | Variable           | Valor  |
   | ------------------ | ------ |
   | `PUBLIC_PROTOTYPE` | `true` |

5. Pulsa **Save and Deploy**.
6. Desactiva **Enable Preview Builds** en **Settings → Build → Branch control**. Así los borradores del panel no gastan minutos.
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

Los editores siguen siendo colaboradores del repositorio. El panel solo alcanza este repositorio.

## 4. Prueba

- [ ] La portada, Eventos, Noticias, Nosotros y Alianzas se ven bien en el móvil y en la computadora.
- [ ] Una dirección inventada muestra "Esta ruta no existe".
- [ ] **Escríbenos** abre el formulario sin pedir una cuenta, y la respuesta llega.
- [ ] En `/admin/` se puede entrar con GitHub.
- [ ] Se puede guardar un borrador y eliminarlo.

El panel edita el contenido real. No publiques nada que no quieras ver en la web.

Se entra al panel desde la dirección principal. Si cambia, por ejemplo al conectar un dominio, agrega la nueva **Callback URL** en la GitHub App y actualiza `PUBLIC_SITE_URL`.

## Si algo falla

| Mensaje                                  | Causa                                                           |
| ---------------------------------------- | --------------------------------------------------------------- |
| Contáctanos muestra Instagram y LinkedIn | Aún no se guardó el enlace del formulario de Google             |
| Faltan las claves de GitHub              | Los dos secretos del paso 3 no están guardados                  |
| GitHub rechazó las claves                | El Client secret está mal copiado o es de otra aplicación       |
| `redirect_uri` no coincide               | La Callback URL no es idéntica a la dirección usada             |
| El inicio de sesión venció               | Pasaron más de 10 minutos o el navegador bloquea las cookies    |
| No tienes acceso al repositorio          | La persona no es colaboradora o la aplicación no está instalada |

Para volver a una versión anterior, abre **Deployments** en Cloudflare y elige una publicación previa.

## Límites del plan gratuito

3000 minutos de build al mes y archivos de hasta 25 MB. Ver los archivos de la web no tiene costo; el acceso al panel y las direcciones inexistentes cuentan dentro de 100 000 solicitudes diarias.

Referencias: [publicar desde GitHub](https://developers.cloudflare.com/workers/ci-cd/builds/), [archivos estáticos](https://developers.cloudflare.com/workers/static-assets/), [límites](https://developers.cloudflare.com/workers/platform/limits/), [registrar una GitHub App](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/registering-a-github-app) y [Google Forms](https://support.google.com/docs/answer/2839588?hl=es).
