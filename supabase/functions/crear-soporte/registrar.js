const no = (estado, error) => ({ estado, cuerpo: { error } });

export async function registrar(sb, token, datos) {
  const { data: sesion } = token ? await sb.auth.getUser(token) : { data: null };
  if (!sesion?.user) return no(401, 'Vuelve a entrar.');
  const { data: jefe } = await sb.from('perfiles').select('rol, activo').eq('id', sesion.user.id).maybeSingle();
  if (!jefe?.activo || jefe.rol !== 'admin') return no(403, 'Solo el administrador puede registrar soporte.');

  const t = k => typeof datos?.[k] === 'string' ? datos[k].trim() : '';
  const nombre = t('nombre'), email = t('email').toLowerCase(), lugar = t('lugar'), area_id = t('area_id'), sede_id = t('sede_id');
  const clave = typeof datos?.clave === 'string' ? datos.clave : '';
  const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
  if (!nombre || nombre.length > 80 || !lugar || lugar.length > 80 || !uuid.test(area_id) || !uuid.test(sede_id)) return no(400, 'Completa todos los datos.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return no(400, 'El correo no está bien escrito.');
  if (clave.length < 8 || !/\p{L}/u.test(clave) || !/\d/.test(clave) || !/[^\p{L}\p{N}\s]/u.test(clave)) return no(400, 'La clave necesita 8 caracteres o más, con letras, números y un signo como @ . # -');

  const { data: nuevo, error } = await sb.auth.admin.createUser({ email, password: clave, email_confirm: true, user_metadata: { nombre, area_id, sede_id, lugar } });
  if (error) {
    if (error.code === 'email_exists' || /already/i.test(error.message)) return no(409, 'Ese correo ya tiene una cuenta. Búscalo en la lista y cambia su permiso.');
    if (error.code === 'weak_password') return no(400, 'La clave es muy fácil. Usa letras y números.');
    console.error('createUser', error.code, error.message);
    return no(500, 'No se pudo registrar. Prueba otra vez.');
  }
  const { data: listo, error: e2 } = await sb.from('perfiles').update({ rol: 'tecnico', activo: true }).eq('id', nuevo.user.id).select('id').maybeSingle();
  if (e2 || !listo) {
    // Si no se pudo dar el permiso, se quita la cuenta recién creada para no dejarla a medias.
    await sb.auth.admin.deleteUser(nuevo.user.id);
    console.error('perfil', e2?.message);
    return no(500, 'No se pudo registrar. Prueba otra vez.');
  }
  return { estado: 200, cuerpo: { id: listo.id } };
}
