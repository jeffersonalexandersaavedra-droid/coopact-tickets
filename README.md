# COOPACT Tickets

App para reportar incidencias por texto, voz o foto y seguir su solución. HTML, CSS y JavaScript, sin instalar nada.

## Verla ahora
Abre `public/index.html` con Chrome o Edge. Funciona en **modo prueba**: los datos son de ejemplo y se guardan solo en ese navegador. Abre dos pestañas para entrar como trabajador en una y como soporte en la otra.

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
5. Las demás personas se registran solas y esperan a que les des acceso en **Ajustes > Personas**.

Para uso diario configura un correo SMTP propio en Supabase: el que viene incluido envía muy pocos mensajes por hora.

## 2. GitHub
Sube la carpeta completa a un repositorio privado.

## 3. Cloudflare Pages
Conecta el repositorio, deja vacío el comando de compilación y pon `public` como carpeta de salida. El micrófono necesita HTTPS, que Cloudflare ya incluye.
