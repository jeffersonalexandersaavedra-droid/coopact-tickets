# COOPACT Tickets

App para reportar incidencias por texto, voz o foto y seguir su solución. HTML, CSS y JavaScript, sin instalar nada.

## Modo real y modo prueba
La app está conectada a Supabase en `public/js/config.js`. Para verla en **modo prueba**, con datos de ejemplo guardados solo en tu navegador, deja vacíos `SUPABASE_URL` y `SUPABASE_KEY` en tu copia, sin subir ese cambio.

## Carpetas
- `public/`: la página (esto es lo único que se publica)
  - `js/config.js`: conexión a Supabase
  - `js/catalogo.js`: tipos de problema, frases y consejos
  - `js/app.js`: pantallas
  - `js/datos-local.js` y `js/datos-supabase.js`: dónde se guardan los datos
- `supabase/schema.sql`: tablas y permisos

## 1. Supabase
1. Crea un proyecto y ejecuta `supabase/schema.sql` en **SQL Editor**.
2. Copia la URL y la clave **publishable** (o `anon`) en `public/js/config.js`. Nunca la `secret` ni la `service_role`.
3. En **Authentication > URL Configuration** pon la dirección final de la página.
4. Crea tu cuenta en la app y ejecuta `supabase/primer-admin.sql` con tu correo.
5. Publica la función `supabase/functions/crear-soporte` (con verificación de JWT activada).
6. Apaga **Confirm email** en **Authentication > Sign In / Providers > Email**: los trabajadores se registran solos y entran directo. El administrador puede quitarles el acceso en **Ajustes > Personas**, y ahí mismo registra al personal de soporte.

Para uso diario configura un correo SMTP propio en Supabase: el que viene incluido envía muy pocos mensajes por hora.

## 2. GitHub
Sube la carpeta completa a un repositorio privado.

## 3. Cloudflare Pages
Conecta el repositorio, deja vacío el comando de compilación y pon `public` como carpeta de salida. El micrófono necesita HTTPS, que Cloudflare ya incluye.
