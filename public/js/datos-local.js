// MODO PRUEBA: guarda todo en este navegador (IndexedDB). Tiene las mismas
// funciones que datos-supabase.js, así la pantalla no nota la diferencia.
(() => {
  const H = 36e5;
  const id = () => crypto.randomUUID ? crypto.randomUUID() : 'x' + Date.now() + Math.random().toString(16).slice(2);
  const iso = ms => new Date(ms).toISOString();
  let idb, avisar = () => {}, canal;
  const pedir = r => new Promise((ok, mal) => { r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
  const leer = (t, k) => pedir(idb.transaction(t).objectStore(t).get(k));
  const poner = (t, k, v) => new Promise((ok, mal) => {
    const tx = idb.transaction(t, 'readwrite'); tx.objectStore(t).put(v, k);
    tx.oncomplete = () => ok(); tx.onerror = tx.onabort = () => mal(new Error('No hay espacio para guardar en este navegador.'));
  });
  const guardar = async d => { await poner('kv', 'db', d); canal?.postMessage(1); };
  const db = () => leer('kv', 'db');
  // Las acciones van en fila para que dos guardados no se pisen.
  let fila = Promise.resolve();
  const cambiar = fn => { const p = fila.then(async () => { const d = await db(); const r = await fn(d); await guardar(d); return r; }); fila = p.catch(() => {}); return p; };
  const yo = () => sessionStorage.getItem('coopact_yo');
  const quien = d => { const p = d.perfiles.find(x => x.id === yo()); if (!p || !p.activo) throw new Error('Vuelve a entrar.'); return p; };
  const esStaff = p => p.rol !== 'usuario';
  const vence = (d, desde, u) => iso(desde + d.ajustes['horas_' + u] * H);
  const evento = (d, tid, autor, texto, t = Date.now()) => d.mensajes.push({ id: id(), ticket_id: tid, autor_id: autor, tipo: 'evento', texto, created_at: iso(t) });

  async function adjuntar(d, tid, mid, archivos, autor) {
    for (const a of archivos || []) {
      const path = id(); await poner('archivos', path, a.blob);
      d.adjuntos.push({ id: id(), ticket_id: tid, mensaje_id: mid, autor_id: autor, tipo: a.tipo, path, created_at: iso(Date.now()) });
    }
  }
  function buscar(d, tid) {
    const p = quien(d), t = d.tickets.find(x => x.id === tid);
    if (!t || !(esStaff(p) || t.autor_id === p.id)) throw new Error('No encontramos ese ticket.');
    return [p, t];
  }
  function reabrir(d, t) { t.estado = 'proceso'; t.resuelto_at = null; t.calificacion = null; t.comentario_cal = null; t.vence_at = vence(d, Date.now(), t.urgencia); }

  function semilla() {
    const areas = ['Caja y Operaciones', 'Créditos', 'Cobranzas', 'Atención al Socio', 'Contabilidad', 'Recursos Humanos', 'Gerencia', 'Sistemas'].map(nombre => ({ id: id(), nombre, activo: true }));
    const sedes = ['Oficina Principal Tocache', 'Agencia 2 (cambiar nombre)'].map(nombre => ({ id: id(), nombre, activo: true }));
    const P = (nombre, email, a, s, lugar, rol = 'usuario') => ({ id: id(), nombre, email, area_id: areas[a].id, sede_id: sedes[s].id, lugar, rol, activo: true, created_at: iso(Date.now() - 60 * 24 * H) });
    const perfiles = [
      P('Rosa Ejemplo', 'rosa@ejemplo.pe', 0, 0, 'Ventanilla 2'), P('Luis Soporte', 'luis@ejemplo.pe', 7, 0, 'Oficina de Sistemas', 'tecnico'),
      P('Ana Jefa', 'ana@ejemplo.pe', 7, 0, 'Oficina de Sistemas', 'admin'), P('Pedro Prueba', 'pedro@ejemplo.pe', 1, 1, 'Escritorio 4'),
      P('Carla Muestra', 'carla@ejemplo.pe', 3, 0, 'Módulo de atención'), P('Jorge Modelo', 'jorge@ejemplo.pe', 4, 0, 'Segundo piso')];
    const d = { areas, sedes, perfiles, tickets: [], mensajes: [], adjuntos: [], ajustes: { horas_alta: 4, horas_media: 24, horas_baja: 72 }, numero: 0 };
    // [autor, categoría, título, detalle, urgencia, estado, hace horas, duró horas, nota]
    const filas = [
      [3, 'internet', 'No hay internet', 'Desde temprano no carga ninguna página.', 'alta', 'cerrado', 640, 3, 5], [4, 'impresora', 'Papel atascado', '', 'media', 'cerrado', 560, 6, 4],
      [5, 'sistema', 'Sale un error', 'Al abrir el reporte del mes sale un mensaje rojo.', 'media', 'cerrado', 500, 30, 3], [0, 'computadora', 'Está muy lenta', '', 'baja', 'cerrado', 430, 20, 5],
      [3, 'clave', 'Olvidé mi clave', 'La del correo.', 'media', 'cerrado', 330, 1, 5], [0, 'impresora', 'No imprime', 'La impresora de vouchers.', 'alta', 'cerrado', 260, 2, 5],
      [4, 'telefono', 'No se escucha', '', 'baja', 'cerrado', 210, 50, 4], [5, 'impresora', 'No tiene tinta o tóner', '', 'baja', 'cerrado', 150, 12, 4],
      [0, 'sistema', 'Se quedó congelado', 'Se congela al buscar un socio.', 'alta', 'solucionado', 9, 3, null], [3, 'computadora', 'El teclado o el mouse no funciona', 'La tecla Enter no responde.', 'media', 'proceso', 30, null, null],
      [0, 'impresora', 'Sale borroso', 'Los recibos salen con rayas.', 'media', 'proceso', 5, null, null], [4, 'internet', 'Se va y regresa', 'Pasa cada 10 minutos.', 'alta', 'nuevo', 1, null, null],
      [5, 'local', 'El aire o ventilador no funciona', '', 'baja', 'nuevo', 3, null, null]];
    for (const [a, categoria, titulo, descripcion, urgencia, estado, hace, dur, cal] of filas) {
      const p = perfiles[a], ini = Date.now() - hace * H, t = { id: id(), numero: ++d.numero, titulo, descripcion, categoria, urgencia, estado, autor_id: p.id, area_id: p.area_id, sede_id: p.sede_id, lugar: p.lugar,
        asignado_id: estado === 'nuevo' ? null : perfiles[1].id, created_at: iso(ini), updated_at: iso(ini + (dur || 0.3) * H), vence_at: vence(d, ini, urgencia), resuelto_at: dur ? iso(ini + dur * H) : null, calificacion: cal, comentario_cal: null };
      d.tickets.push(t); evento(d, t.id, p.id, 'Ticket enviado', ini);
      if (estado !== 'nuevo') { evento(d, t.id, perfiles[1].id, 'Luis Soporte está atendiendo', ini + .3 * H); d.mensajes.push({ id: id(), ticket_id: t.id, autor_id: perfiles[1].id, tipo: 'texto', texto: `Hola ${p.nombre.split(' ')[0]}, ya lo estoy revisando.`, created_at: iso(ini + .3 * H + 1000) }); }
      if (dur) evento(d, t.id, perfiles[1].id, 'Cambió a: Solucionado', ini + dur * H);
      if (estado === 'cerrado') evento(d, t.id, p.id, 'Confirmó que ya funciona', ini + dur * H + 6e4);
    }
    return d;
  }

  window.DatosLocal = {
    modo: 'prueba',
    async iniciar(cb) {
      avisar = cb;
      const r = indexedDB.open('coopact-tickets', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('archivos'); };
      idb = await pedir(r);
      try { canal = new BroadcastChannel('coopact'); canal.onmessage = () => avisar(); } catch { /* sin aviso entre pestañas */ }
      if (!await db()) await guardar(semilla());
    },
    async reiniciar() {
      const tx = idb.transaction('archivos', 'readwrite'); tx.objectStore('archivos').clear();
      await guardar(semilla()); sessionStorage.removeItem('coopact_yo');
    },
    async sesion() { const d = await db(); return d.perfiles.find(p => p.id === yo()) || null; },
    async catalogos() { const d = await db(); return { areas: d.areas, sedes: d.sedes }; },
    async entrar({ email }) {
      const p = (await db()).perfiles.find(x => x.email.toLowerCase() === email.trim().toLowerCase());
      if (!p) throw new Error('No encontramos ese correo. ¿Ya creaste tu cuenta?');
      sessionStorage.setItem('coopact_yo', p.id);
    },
    async registrar({ nombre, email, area_id, sede_id, lugar }) {
      await cambiar(d => {
        if (d.perfiles.some(x => x.email.toLowerCase() === email.toLowerCase())) throw new Error('Ese correo ya tiene una cuenta. Prueba con Entrar.');
        const p = { id: id(), nombre, email, area_id, sede_id, lugar, rol: 'usuario', activo: true, created_at: iso(Date.now()) };
        d.perfiles.push(p); sessionStorage.setItem('coopact_yo', p.id);
      });
      return { listo: true };
    },
    async salir() { sessionStorage.removeItem('coopact_yo'); },
    async cargar() {
      const d = await db(), p = quien(d);
      return { perfiles: d.perfiles, areas: d.areas, sedes: d.sedes, ajustes: d.ajustes, tickets: d.tickets.filter(t => esStaff(p) || t.autor_id === p.id).sort((a, b) => b.numero - a.numero) };
    },
    async detalle(tid) {
      const d = await db(), [p] = buscar(d, tid);
      return { mensajes: d.mensajes.filter(m => m.ticket_id === tid && (m.tipo !== 'nota' || esStaff(p))).sort((a, b) => a.created_at.localeCompare(b.created_at)), adjuntos: d.adjuntos.filter(a => a.ticket_id === tid) };
    },
    async urlAdjunto(a) { const b = await leer('archivos', a.path); if (!b) throw new Error('Archivo no encontrado'); return URL.createObjectURL(b); },
    crearTicket: (n, archivos) => cambiar(async d => {
      const p = quien(d), ahora = Date.now();
      const t = { id: id(), numero: ++d.numero, titulo: n.titulo, descripcion: n.descripcion, categoria: n.categoria, urgencia: n.urgencia, estado: 'nuevo', autor_id: p.id, area_id: p.area_id, sede_id: p.sede_id, lugar: n.lugar,
        asignado_id: null, created_at: iso(ahora), updated_at: iso(ahora), vence_at: vence(d, ahora, n.urgencia), resuelto_at: null, calificacion: null, comentario_cal: null };
      await adjuntar(d, t.id, null, archivos, p.id); d.tickets.push(t); evento(d, t.id, p.id, 'Ticket enviado'); return t;
    }),
    actualizarTicket: (tid, c) => cambiar(d => {
      const [p, t] = buscar(d, tid); if (!esStaff(p)) throw new Error('No tienes permiso.');
      if ('asignado_id' in c && c.asignado_id !== t.asignado_id) { t.asignado_id = c.asignado_id; const a = d.perfiles.find(x => x.id === c.asignado_id); evento(d, tid, p.id, a ? `${a.nombre} está a cargo` : 'Quedó sin persona a cargo'); }
      if (c.urgencia && c.urgencia !== t.urgencia) { t.urgencia = c.urgencia; t.vence_at = vence(d, Date.parse(t.created_at), c.urgencia); evento(d, tid, p.id, 'Urgencia: ' + URGENCIAS[c.urgencia].nombre); }
      if (c.estado && c.estado !== t.estado) {
        if (['solucionado', 'cerrado'].includes(t.estado) && ['nuevo', 'proceso'].includes(c.estado)) reabrir(d, t);
        t.estado = c.estado; if (['solucionado', 'cerrado'].includes(c.estado)) t.resuelto_at ||= iso(Date.now());
        evento(d, tid, p.id, 'Cambió a: ' + ESTADOS[c.estado].nombre);
      }
      t.updated_at = iso(Date.now());
    }),
    comentar: (tid, texto, nota, archivos) => cambiar(async d => {
      const [p, t] = buscar(d, tid); if (nota && !esStaff(p)) throw new Error('No tienes permiso.');
      const m = { id: id(), ticket_id: tid, autor_id: p.id, tipo: nota ? 'nota' : 'texto', texto, created_at: iso(Date.now()) };
      await adjuntar(d, tid, m.id, archivos, p.id); d.mensajes.push(m); if (!nota) t.updated_at = m.created_at;
    }),
    confirmar: (tid, calificacion, comentario) => cambiar(d => {
      const [p, t] = buscar(d, tid); if (t.autor_id !== p.id || t.estado !== 'solucionado') throw new Error('Este ticket ya cambió. Míralo otra vez.');
      Object.assign(t, { estado: 'cerrado', calificacion, comentario_cal: comentario || null, updated_at: iso(Date.now()) }); evento(d, tid, p.id, 'Confirmó que ya funciona');
    }),
    reabrir: tid => cambiar(d => {
      const [p, t] = buscar(d, tid); if (t.autor_id !== p.id || t.estado !== 'solucionado') throw new Error('Este ticket ya cambió. Míralo otra vez.');
      reabrir(d, t); t.updated_at = iso(Date.now()); evento(d, tid, p.id, 'Avisó que todavía no funciona');
    }),
    guardarPerfil: (pid, c) => cambiar(d => {
      const p = quien(d); if (pid !== p.id && p.rol !== 'admin') throw new Error('No tienes permiso.');
      if (p.rol !== 'admin' || pid === p.id) { delete c.rol; delete c.activo; }
      Object.assign(d.perfiles.find(x => x.id === pid), c);
    }),
    registrarSoporte: ({ nombre, email, area_id, sede_id, lugar }) => cambiar(d => {
      if (quien(d).rol !== 'admin') throw new Error('No tienes permiso.');
      if (d.perfiles.some(x => x.email.toLowerCase() === email.toLowerCase())) throw new Error('Ese correo ya tiene una cuenta. Búscalo en la lista y cambia su permiso.');
      d.perfiles.push({ id: id(), nombre, email, area_id, sede_id, lugar, rol: 'tecnico', activo: true, created_at: iso(Date.now()) });
    }),
    guardarCatalogo: (tabla, f) => cambiar(d => {
      if (quien(d).rol !== 'admin') throw new Error('No tienes permiso.');
      const v = d[tabla].find(x => x.id === f.id); if (v) Object.assign(v, f); else d[tabla].push({ id: id(), activo: true, nombre: f.nombre });
    }),
    guardarAjustes: a => cambiar(d => { if (quien(d).rol !== 'admin') throw new Error('No tienes permiso.'); Object.assign(d.ajustes, a); })
  };
})();
