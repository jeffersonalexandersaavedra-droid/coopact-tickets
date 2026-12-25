// MODO REAL: guarda todo en Supabase. Los permisos de verdad están en
// supabase/schema.sql (RLS); aquí solo se piden y envían los datos.
(() => {
  let sb;
  const traducir = e => {
    const m = e?.message || String(e);
    const t = [['Invalid login credentials', 'El correo o la clave no son correctos.'], ['Email not confirmed', 'Primero abre el correo que te enviamos y confirma tu cuenta.'], ['already registered', 'Ese correo ya tiene una cuenta. Prueba con Entrar.'],
      ['Password should be', 'La clave necesita 8 caracteres o más, con letras, números y un signo como @ . # -'], ['rate limit', 'Muchos intentos. Espera unos minutos.'], ['Failed to fetch', 'No hay internet. Revisa tu conexión y prueba otra vez.'], ['row-level security', 'No tienes permiso para hacer eso.'], ['permission denied', 'No tienes permiso para hacer eso.']].find(([a]) => m.includes(a));
    return new Error(t ? t[1] : m);
  };
  const ok = async p => { const { data, error } = await p; if (error) throw traducir(error); return data; };
  const uid = async () => (await sb.auth.getSession()).data.session?.user.id;
  // Supabase entrega máximo 1000 filas por pedido: se piden por partes.
  const todo = async consulta => { const r = []; for (let i = 0; ; i += 1000) { const x = await ok(consulta().range(i, i + 999)); r.push(...x); if (x.length < 1000) return r; } };

  async function adjuntar(tid, mid, archivos) {
    for (const a of archivos || []) {
      const tipo = a.blob.type.split(';')[0], ext = { 'image/jpeg': 'jpg', 'audio/webm': 'webm', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg' }[tipo] || 'bin';
      const path = `${tid}/${crypto.randomUUID()}.${ext}`;
      await ok(sb.storage.from('adjuntos').upload(path, a.blob, { contentType: tipo }));
      await ok(sb.from('adjuntos').insert({ ticket_id: tid, mensaje_id: mid, tipo: a.tipo, path }));
    }
  }
  const cargarLibreria = () => new Promise((si, no) => {
    const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
    s.onload = si; s.onerror = () => no(new Error('No se pudo conectar. Revisa tu internet.')); document.head.append(s);
  });

  window.DatosSupabase = {
    modo: 'real',
    async iniciar(cb, alRecuperar) {
      await cargarLibreria();
      sb = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);
      let espera; const avisar = () => { clearTimeout(espera); espera = setTimeout(cb, 400); };
      let canal;
      sb.auth.onAuthStateChange((ev, s) => {
        if (ev === 'PASSWORD_RECOVERY') setTimeout(alRecuperar, 0);
        if (s && !canal) canal = sb.channel('cambios').on('postgres_changes', { event: '*', schema: 'public', table: 'tickets' }, avisar).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'mensajes' }, avisar).subscribe();
        if (!s && canal) { sb.removeChannel(canal); canal = null; }
      });
    },
    async sesion() { const u = await uid(); return u ? ok(sb.from('perfiles').select('*').eq('id', u).maybeSingle()) : null; },
    async catalogos() { const [areas, sedes] = await Promise.all([ok(sb.from('areas').select('*').order('nombre')), ok(sb.from('sedes').select('*').order('nombre'))]); return { areas, sedes }; },
    entrar: ({ email, clave }) => ok(sb.auth.signInWithPassword({ email: email.trim(), password: clave })),
    async registrar({ email, clave, ...data }) { const r = await ok(sb.auth.signUp({ email, password: clave, options: { data, emailRedirectTo: location.origin } })); return { listo: !!r.session }; },
    olvide: email => ok(sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin })),
    nuevaClave: clave => ok(sb.auth.updateUser({ password: clave })),
    salir: () => ok(sb.auth.signOut({ scope: 'local' }).then(r => ({ data: 1, error: r.error }))),
    async cargar() {
      const [perfiles, c, ajustes, tickets] = await Promise.all([todo(() => sb.from('perfiles').select('*').order('nombre').order('id')), this.catalogos(), ok(sb.from('ajustes').select('*').single()), todo(() => sb.from('tickets').select('*').order('numero', { ascending: false }))]);
      return { perfiles, ...c, ajustes, tickets };
    },
    async detalle(tid) { const [mensajes, adjuntos] = await Promise.all([todo(() => sb.from('mensajes').select('*').eq('ticket_id', tid).order('created_at').order('id')), todo(() => sb.from('adjuntos').select('*').eq('ticket_id', tid).order('created_at').order('id'))]); return { mensajes, adjuntos }; },
    urlAdjunto: async a => (await ok(sb.storage.from('adjuntos').createSignedUrl(a.path, 3600))).signedUrl,
    async crearTicket(n, archivos) {
      const { titulo, descripcion, categoria, urgencia, lugar } = n;
      const t = await ok(sb.from('tickets').insert({ titulo, descripcion, categoria, urgencia, lugar }).select().single());
      // El ticket ya existe: si falla una foto, no se pierde ni se duplica.
      try { await adjuntar(t.id, null, archivos); } catch { t.avisoArchivos = true; }
      return t;
    },
    actualizarTicket: (tid, c) => ok(sb.from('tickets').update(c).eq('id', tid)),
    async comentar(tid, texto, nota, archivos) { const m = await ok(sb.from('mensajes').insert({ ticket_id: tid, texto, tipo: nota ? 'nota' : 'texto' }).select().single()); await adjuntar(tid, m.id, archivos); },
    confirmar: (tid, n, c) => ok(sb.rpc('confirmar_ticket', { p_id: tid, p_calificacion: n, p_comentario: c || null })),
    reabrir: tid => ok(sb.rpc('reabrir_ticket', { p_id: tid })),
    guardarPerfil: (pid, c) => ok(sb.from('perfiles').update(c).eq('id', pid)),
    async registrarSoporte(datos) {
      const { error } = await sb.functions.invoke('crear-soporte', { body: datos });
      if (!error) return;
      let m; try { m = (await error.context.json()).error; } catch { /* sin detalle */ }
      throw new Error(m || 'No se pudo registrar. Revisa tu internet y prueba otra vez.');
    },
    guardarCatalogo: (tabla, f) => f.id ? ok(sb.from(tabla).update({ nombre: f.nombre, activo: f.activo }).eq('id', f.id)) : ok(sb.from(tabla).insert({ nombre: f.nombre })),
    guardarAjustes: a => ok(sb.from('ajustes').update(a).eq('id', 1))
  };
})();
