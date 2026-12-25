(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const D = CONFIG.SUPABASE_URL && CONFIG.SUPABASE_KEY ? DatosSupabase : DatosLocal;
  const prueba = D.modo === 'prueba';

  /* ---------- Dibujos ---------- */
  const I = {
    pc: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', wifi: '<path d="M2 9a15 15 0 0 1 20 0M5.5 13a10 10 0 0 1 13 0M9 16.5a5 5 0 0 1 6 0"/><circle cx="12" cy="20" r=".6"/>',
    impresora: '<path d="M7 9V3h10v6M7 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-3"/><path d="M7 14h10v7H7z"/>', ventana: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01M10 13l4 4M14 13l-4 4"/>',
    llave: '<circle cx="8" cy="15" r="5"/><path d="M11.5 11.5 20 3M16 7l3 3"/>', telefono: '<path d="M6 3h3l2 5-2.5 1.500a12 12 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>',
    foco: '<path d="M9 18h6M10 21h4M8 14.500a6 6 0 1 1 8 0c-.7.700-1 1.500-1 3.500H9c0-2-.3-2.800-1-3.500z"/>', puntos: '<circle cx="5" cy="12" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="19" cy="12" r="1.500"/>',
    caraFeliz: '<circle cx="12" cy="12" r="9"/><path d="M8 14c1 2 2.500 3 4 3s3-1 4-3M9 9.500h.01M15 9.500h.01"/>', caraSeria: '<circle cx="12" cy="12" r="9"/><path d="M8.500 15h7M9 9.500h.01M15 9.500h.01"/>', caraTriste: '<circle cx="12" cy="12" r="9"/><path d="M8 16.500c1-2 2.500-3 4-3s3 1 4 3M9 9.500h.01M15 9.500h.01"/>',
    casa: '<path d="M3 11 12 4l9 7M5.500 9.500V20h13V9.500M10 20v-6h4v6"/>', mas: '<path d="M12 5v14M5 12h14"/>', lista: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', ayuda: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 17h.01"/>',
    grafico: '<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/>', ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', bandeja: '<path d="M3 13l3-8h12l3 8v6H3zM3 13h5l1.500 3h5L16 13h5"/>',
    micro: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', camara: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>', lapiz: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>', visto: '<path d="M4 12.500 9.500 18 20 6.500"/>',
    equis: '<path d="M6 6l12 12M18 6 6 18"/>', atras: '<path d="M14 5l-7 7 7 7"/>', lugar: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.500"/>', reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', salir: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>', bajar: '<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>', candado: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', persona: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.500-6 8-6s8 2 8 6"/>', campana: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>', enviar: '<path d="M4 12 20 4l-5 16-3.500-6.500z"/>'
  };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  // El pinito del logo: crece de abajo hacia arriba según avanza el ticket.
  const pino = etapa => {
    let s = '';
    for (let i = 0; i < 9; i++) {
      const lleno = 9 - i <= etapa * 3, w = 5 + i * 4.2, y = i * 12;
      s += `<path d="M${50 - w} ${y}h${w * 2}l3 9h-${w * 2 + 6}z" fill="${lleno ? (i % 2 ? '#5bbf17' : '#012c61') : '#d7e0ec'}"/>`;
    }
    return `<svg class="pino" viewBox="4 0 92 106" aria-hidden="true">${s}</svg>`;
  };

  const rito = (feliz, c = '') => `<img class="rito ${c}" src="assets/rito${feliz ? '-feliz' : ''}.webp" alt="" width="${feliz ? 400 : 392}" height="${feliz ? 434 : 336}">`;
  const saludo = () => { const h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; };

  /* ---------- Estado ---------- */
  const S = { yo: null, cat: { areas: [], sedes: [] }, d: null, vista: '', tid: null, filtro: 'activos', q: '', fArea: '', fSede: '', rango: 30, tab: 'personas', acceso: 'entrar' };
  const borradorNuevo = () => ({ paso: 1, categoria: null, frase: '', texto: '', archivos: [], urgencia: null, lugar: null });
  let B = borradorNuevo(), R = { texto: '', archivos: [], nota: false }, detalle = null, urls = [], grabando = false, ocupado = false;
  const staff = () => S.yo?.rol !== 'usuario', admin = () => S.yo?.rol === 'admin';
  const per = id => S.d.perfiles.find(p => p.id === id), nom = (t, id) => S.d[t].find(x => x.id === id)?.nombre || 'Sin dato';
  const num = t => 'N.º ' + String(t.numero).padStart(4, '0');
  const abierto = t => t.estado === 'nuevo' || t.estado === 'proceso', tarde = t => abierto(t) && Date.now() > Date.parse(t.vence_at);
  const fecha = f => new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(f));
  const dura = ms => { const m = Math.max(1, Math.round(ms / 6e4)); return m < 60 ? `${m} min` : m < 2880 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} días`; };
  const claveVistos = () => 'coopact_vistos_' + S.yo.id;
  const vistos = () => { try { return JSON.parse(localStorage.getItem(claveVistos())) || {}; } catch { return {}; } };
  const marcar = t => { const v = vistos(); v[t.id] = t.updated_at; localStorage.setItem(claveVistos(), JSON.stringify(v)); };
  const nuevo = t => { const v = vistos()[t.id]; return v ? v < t.updated_at : t.autor_id !== S.yo.id && t.estado === 'nuevo'; };

  let relojAviso;
  const aviso = (m, mal) => { const a = $('#aviso'); a.textContent = m; a.className = 'ver' + (mal ? ' mal' : ''); clearTimeout(relojAviso); relojAviso = setTimeout(() => a.className = '', 5000); };

  /* ---------- Piezas ---------- */
  const op = (lista, sel) => lista.filter(x => x.activo || x.id === sel).map(x => `<option value="${x.id}" ${x.id === sel ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('');
  const sello = t => `<span class="sello ${t.estado}">${ESTADOS[t.estado].nombre}</span>`;
  const urg = t => `<span class="urg ${t.urgencia}">${URGENCIAS[t.urgencia].nombre}</span>`;
  const vacio = (t, p) => `<div class="vacio">${rito(1)}<h3>${t}</h3><p>${p}</p></div>`;
  function fila(t) {
    const a = per(t.autor_id), quien = staff() ? `${esc(a?.nombre || 'Persona')} · ${esc(nom('areas', t.area_id))} · ${esc(nom('sedes', t.sede_id))}` : (t.asignado_id ? `Lo atiende ${esc(per(t.asignado_id)?.nombre || 'Soporte')}` : 'Esperando a que alguien lo atienda');
    return `<a class="fila" href="#ticket/${t.id}"><span class="ficha">${ic(CATEGORIAS[t.categoria]?.icono || 'puntos')}</span>
      <span class="cuerpo"><strong>${esc(t.titulo)}${nuevo(t) ? '<em class="punto">Nuevo</em>' : ''}</strong><small>${num(t)} · ${quien}</small><small>Hace ${dura(Date.now() - Date.parse(t.created_at))}${staff() && abierto(t) ? (tarde(t) ? ' · <b class="tarde">Pasó el tiempo límite</b>' : ` · Quedan ${dura(Date.parse(t.vence_at) - Date.now())}`) : ''}</small></span>
      <span class="lado">${sello(t)}${staff() && abierto(t) ? urg(t) : ''}</span></a>`;
  }
  const adjuntosHtml = o => o.archivos.map((a, i) => `<div class="adj">${a.tipo === 'foto' ? `<img src="${a.url}" alt="Foto que vas a enviar">` : `<audio controls src="${a.url}"></audio>`}<button type="button" class="redondo" data-a="quitarArchivo" data-v="${i}" aria-label="Quitar">${ic('equis')}</button></div>`).join('');
  const herramientas = () => `<div class="herr">
      <button type="button" class="b claro" data-a="grabar" id="bGrabar">${ic('micro')}<span>Mensaje de voz</span></button>
      <label class="b claro">${ic('camara')}<span>Foto</span><input type="file" accept="image/*" multiple data-c="foto" class="oculto"></label>
      ${Voz.puedeDictar ? `<button type="button" class="b claro" data-a="dictar" id="bDictar">${ic('lapiz')}<span>Hablar y que se escriba</span></button>` : ''}
    </div><div id="adjuntos" class="adjs"></div>`;

  const reglasClave = () => `<span class="reglas">${REGLAS_CLAVE.map(([t]) => `<span>${ic('visto')}${t}</span>`).join('')}</span>`;
  const revisarClave = c => { if (!REGLAS_CLAVE.every(([, r]) => r.test(c))) throw new Error('La clave necesita 8 caracteres o más, con letras, números y un signo como @ . # -'); };

  /* ---------- Entrar ---------- */
  function vAcceso() {
    const reg = S.acceso === 'registro', clave = prueba ? '' : `<label>Clave<input name="clave" type="password" required autocomplete="${reg ? 'new-password' : 'current-password'}">${reg ? reglasClave() : ''}</label>`;
    let f;
    if (S.acceso === 'nuevaClave') f = `<h1>Crea tu clave nueva</h1><form data-f="nuevaClave"><label>Clave nueva<input name="clave" type="password" required autocomplete="new-password">${reglasClave()}</label><button class="b fuerte">Guardar clave</button></form>`;
    else f = `<div class="tabs dos"><button data-a="acceso" data-v="entrar" aria-pressed="${!reg}">Entrar</button><button data-a="acceso" data-v="registro" aria-pressed="${reg}">Crear cuenta</button></div>` + (reg ? `
      <form data-f="registro"><p class="nota">Esta cuenta es para trabajadores. Las de soporte las crea el administrador.</p><label>Tu nombre y apellido<input name="nombre" required maxlength="80" autocomplete="name"></label>
      <label>Tu correo<input name="email" type="email" required autocomplete="email"></label>${clave}
      <label>¿En qué área trabajas?<select name="area_id" required><option value="">Elige tu área</option>${op(S.cat.areas)}</select></label>
      <label>¿En qué oficina estás?<select name="sede_id" required><option value="">Elige tu oficina</option>${op(S.cat.sedes)}</select></label>
      <label>¿Cuál es tu lugar?<input name="lugar" required maxlength="80" placeholder="Ejemplo: Ventanilla 2"></label><button class="b fuerte">Crear mi cuenta</button></form>` : `
      <form data-f="entrar"><label>Tu correo<input name="email" type="email" required autocomplete="email"></label>${clave}<button class="b fuerte">Entrar</button>${prueba ? '' : '<button type="button" class="enlace" data-a="olvide">Olvidé mi clave</button>'}</form>`);
    return `<main class="acceso"><section class="marca"><img src="assets/logo.png" alt="COOPACT, Cooperativa de Ahorro y Crédito Tocache" width="400" height="118">
      <div class="habla">${rito(0)}<h2>¡Hola, soy Rito! ¿Algo no funciona? Cuéntame y te ayudamos.</h2></div><ol class="pasitos"><li>${pino(1)}<span>Lo envías</span></li><li>${pino(2)}<span>Lo atendemos</span></li><li>${pino(3)}<span>¡Listo!</span></li></ol></section>
      <section class="tarjeta">${f}${prueba && S.acceso !== 'nuevaClave' ? `<div class="demo"><p><b>Modo prueba.</b> No pide clave y todo se guarda solo en este navegador. Mira la app como:</p><div class="herr"><button class="b claro" data-a="demo" data-v="rosa@ejemplo.pe">Trabajador</button><button class="b claro" data-a="demo" data-v="luis@ejemplo.pe">Soporte</button><button class="b claro" data-a="demo" data-v="ana@ejemplo.pe">Administrador</button></div></div>` : ''}</section></main>`;
  }

  /* ---------- Marco ---------- */
  function marco(html) {
    const n = S.d.tickets.filter(nuevo).length;
    const menu = staff() && !admin() ? [['bandeja', 'bandeja', 'Tickets'], ['ayuda', 'ayuda', 'Consejos']] : staff() ? [['bandeja', 'bandeja', 'Tickets'], ['nuevo', 'mas', 'Reportar'], ['reportes', 'grafico', 'Resultados'], ['ayuda', 'ayuda', 'Ayuda'], ['ajustes', 'ajustes', 'Ajustes']] : [['inicio', 'casa', 'Inicio'], ['nuevo', 'mas', 'Reportar'], ['mis', 'lista', 'Mis tickets'], ['ayuda', 'ayuda', 'Ayuda']];
    const act = S.vista === 'ticket' ? (staff() ? 'bandeja' : 'mis') : S.vista;
    return `<header class="top"><a href="#${staff() ? 'bandeja' : 'inicio'}"><img src="assets/logo.png" alt="COOPACT, ir al inicio" width="400" height="118"></a>
      <nav aria-label="Menú">${menu.map(([v, i, t]) => `<a href="#${v}" ${act === v ? 'aria-current="page"' : ''}>${ic(i)}<span>${t}</span>${n && (v === 'bandeja' || v === 'mis') ? `<b class="cuenta" aria-label="${n} con novedades">${n}</b>` : ''}</a>`).join('')}</nav>
      <a class="yo" href="#perfil" aria-label="Mi cuenta">${ic('persona')}<span>${esc(S.yo.nombre.split(' ')[0])}</span></a></header>
      ${prueba ? '<p class="cinta">Modo prueba: los datos son de ejemplo y se guardan solo en este navegador.</p>' : ''}<main class="cont">${html}</main>`;
  }

  /* ---------- Trabajador ---------- */
  function vInicio() {
    const mios = S.d.tickets.filter(t => t.autor_id === S.yo.id), act = mios.filter(t => t.estado !== 'cerrado'), fin = mios.filter(t => t.estado === 'cerrado').slice(0, 3);
    return `<section class="heroe"><div><h1>${saludo()}, ${esc(S.yo.nombre.split(' ')[0])}</h1><p>¿Algo no funciona? Avísanos en 3 pasos.</p><a class="b verde grande" href="#nuevo">${ic('mas')}Tengo un problema</a></div>${rito(1)}</section>
      <h2>¿Qué está fallando?</h2><div class="cats atajos">${Object.entries(CATEGORIAS).map(([k, x]) => `<button data-a="reportarDe" data-v="${k}">${ic(x.icono)}<span>${x.nombre}</span></button>`).join('')}</div>
      <h2>Tus tickets de ahora</h2>${act.length ? `<div class="seguir">${act.map(t => `<a class="tarjeta seg" href="#ticket/${t.id}">${pino(ESTADOS[t.estado].etapa)}<div>${sello(t)}<h3>${esc(t.titulo)}</h3><p>${ESTADOS[t.estado].explica}</p><small>${num(t)} · ${fecha(t.created_at)}</small></div></a>`).join('')}</div>` : vacio('No tienes problemas pendientes', 'Cuando envíes un ticket, aquí verás cómo avanza.')}${fin.length ? `<h2 class="sep">Lo último que resolvimos</h2><div class="lista">${fin.map(fila).join('')}</div>` : ''}`;
  }
  const vMis = () => { const l = S.d.tickets.filter(t => t.autor_id === S.yo.id); return `<h1>Mis tickets</h1>${l.length ? `<div class="lista">${l.map(fila).join('')}</div>` : vacio('Todavía no enviaste ninguno', 'Toca «Reportar» cuando algo no funcione.')}`; };

  function vNuevo() {
    const c = CATEGORIAS[B.categoria];
    const cab = `<div class="avance"><p>Paso ${B.paso} de 3</p><div class="barra3">${[1, 2, 3].map(i => `<i class="${i <= B.paso ? 'si' : ''}"></i>`).join('')}</div></div>`;
    if (B.paso === 1) return `<div class="angosto">${cab}<h1>¿Qué está fallando?</h1><div class="cats">${Object.entries(CATEGORIAS).map(([k, x]) => `<button data-a="categoria" data-v="${k}" aria-pressed="${B.categoria === k}">${ic(x.icono)}<span>${x.nombre}</span></button>`).join('')}</div></div>`;
    if (B.paso === 2) return `<div class="angosto">${cab}<h1>¿Qué pasó?</h1>
      <details class="consejo"><summary>${rito(0, 'mini')}Rito te aconseja: prueba esto primero</summary><ul>${c.consejos.map(x => `<li>${x}</li>`).join('')}</ul><button class="b claro" data-a="arreglado">${ic('visto')}¡Ya se arregló!</button></details>
      ${c.frases.length ? `<p class="et">Toca lo que más se parece</p><div class="frases">${c.frases.map(x => `<button data-a="frase" data-v="${esc(x)}" aria-pressed="${B.frase === x}">${x}</button>`).join('')}</div>` : ''}
      <label class="et" for="texto">Cuéntanos escribiendo, hablando o con una foto</label><textarea id="texto" data-c="texto" rows="4" maxlength="3000" placeholder="Ejemplo: la impresora hace ruido y no sale el papel">${esc(B.texto)}</textarea>
      ${herramientas()}<p class="nota">No escribas claves ni datos de las cuentas de los socios.</p>
      <div class="pie"><button class="b claro" data-a="paso" data-v="1">${ic('atras')}Atrás</button><button class="b fuerte" data-a="aPaso3">Seguir</button></div></div>`;
    return `<div class="angosto">${cab}<h1>¿Puedes seguir trabajando?</h1><div class="caras">${Object.entries(URGENCIAS).map(([k, u]) => `<button class="${k}" data-a="urgencia" data-v="${k}" aria-pressed="${B.urgencia === k}">${ic(u.icono)}<strong>${u.pregunta}</strong><small>${u.detalle}</small></button>`).join('')}</div>
      <label class="et" for="lugar">¿Dónde está el problema?</label><input id="lugar" data-c="lugar" maxlength="80" value="${esc(B.lugar ?? S.yo.lugar)}"><p class="nota">${esc(nom('areas', S.yo.area_id))} · ${esc(nom('sedes', S.yo.sede_id))}</p>
      <div class="pie"><button class="b claro" data-a="paso" data-v="2">${ic('atras')}Atrás</button><button class="b verde" data-a="enviar">${ic('enviar')}Enviar ticket</button></div></div>`;
  }
  const vEnviado = () => { const t = S.d.tickets.find(x => x.id === S.tid); return t ? `<div class="vacio exito">${rito(1)}<h1>¡Listo! Ya lo recibimos</h1><p>Tu ticket es el <b>${num(t)}</b>. El pinito se irá llenando cuando avancemos.</p><div class="herr"><a class="b fuerte" href="#ticket/${t.id}">Ver mi ticket</a><a class="b claro" href="#${staff() ? 'bandeja' : 'inicio'}">Volver al inicio</a></div></div>` : vMis(); };
  const vAyuda = () => `<div class="angosto"><div class="habla">${rito(0)}<div><h1>Prueba esto primero</h1><p>Muchos problemas se arreglan en un minuto.</p></div></div>${Object.entries(CATEGORIAS).filter(([k]) => k !== 'otro').map(([k, c]) => `<details class="consejo"><summary>${ic(c.icono)}${c.nombre}</summary><ul>${c.consejos.map(x => `<li>${x}</li>`).join('')}</ul>${permitida('nuevo') ? `<button class="b claro" data-a="reportarDe" data-v="${k}">Sigue fallando, reportar</button>` : ''}</details>`).join('')}</div>`;

  /* ---------- Ticket ---------- */
  function vTicket() {
    const t = S.d.tickets.find(x => x.id === S.tid);
    if (!t) return vacio('No encontramos ese ticket', 'Puede que no tengas permiso para verlo.');
    if (!detalle || detalle.tid !== t.id) return '<p class="cargando">Cargando…</p>';
    const a = per(t.autor_id), e = ESTADOS[t.estado], mio = t.autor_id === S.yo.id;
    const media = mid => detalle.adjuntos.filter(x => x.mensaje_id === mid).map(x => x.tipo === 'foto' ? `<a data-adj="${x.id}" target="_blank" rel="noopener"><img alt="Foto enviada"></a>` : `<audio controls data-adj="${x.id}"></audio>`).join('');
    const msjs = detalle.mensajes.map(m => m.tipo === 'evento' ? `<p class="evento">${esc(m.texto)} · ${fecha(m.created_at)}</p>` : `<div class="msj ${m.autor_id === S.yo.id ? 'mio' : ''} ${m.tipo}"><small>${m.tipo === 'nota' ? ic('candado') + 'Nota solo para soporte · ' : ''}${esc(per(m.autor_id)?.nombre || 'Persona')} · ${fecha(m.created_at)}</small>${m.texto ? `<p>${esc(m.texto)}</p>` : ''}${media(m.id)}</div>`).join('');
    const confirmar = mio && t.estado === 'solucionado' ? `<section class="tarjeta pregunta"><h2>¿Ya funciona?</h2><p>Si dices que sí, elige una carita para calificar la ayuda.</p><div class="estrellas">${[[1, 'caraTriste', 'Mala'], [3, 'caraSeria', 'Más o menos'], [5, 'caraFeliz', 'Muy buena']].map(([n, i, x]) => `<button data-a="calificar" data-v="${n}">${ic(i)}<span>Sí, ayuda ${x.toLowerCase()}</span></button>`).join('')}</div><button class="b claro" data-a="noFunciona">${ic('equis')}No, sigue fallando</button></section>` : '';
    const soportes = S.d.perfiles.filter(p => p.activo && p.rol !== 'usuario' || p.id === t.asignado_id);
    const gestion = staff() ? `<section class="tarjeta gestion"><h2>Atender</h2>
      ${t.estado === 'nuevo' ? '<button class="b verde" data-a="atender">Yo lo atiendo</button>' : ''}${t.estado === 'proceso' ? `<button class="b verde" data-a="estado" data-v="solucionado">${ic('visto')}Ya lo solucioné</button>` : ''}
      ${t.estado === 'solucionado' ? '<button class="b fuerte" data-a="estado" data-v="cerrado">Cerrar ticket</button>' : ''}${!abierto(t) ? '<button class="b claro" data-a="estado" data-v="proceso">Volver a abrir</button>' : ''}
      <label>Persona a cargo<select data-c="asignado"><option value="">Nadie todavía</option>${soportes.map(p => `<option value="${p.id}" ${p.id === t.asignado_id ? 'selected' : ''}>${esc(p.nombre)}</option>`).join('')}</select></label>
      <label>Urgencia<select data-c="urgenciaT">${Object.entries(URGENCIAS).map(([k, u]) => `<option value="${k}" ${k === t.urgencia ? 'selected' : ''}>${u.nombre}</option>`).join('')}</select></label>
      <p class="${tarde(t) ? 'tarde' : 'nota'}">${abierto(t) ? (tarde(t) ? 'Pasó el tiempo límite: ' : 'Tiempo límite: ') + fecha(t.vence_at) : 'Se solucionó en ' + dura(Date.parse(t.resuelto_at) - Date.parse(t.created_at))}</p></section>` : '';
    return `<a class="volver" href="#${staff() ? 'bandeja' : 'mis'}">${ic('atras')}Volver</a><div class="dosCol"><div>
      <section class="tarjeta estado">${pino(e.etapa)}<div>${sello(t)}<h1>${esc(t.titulo)}</h1><p>${staff() && !mio ? `${CATEGORIAS[t.categoria]?.nombre || 'Otro'} · ${num(t)}` : e.explica}</p></div></section>${confirmar}
      <section class="tarjeta"><h2>Lo que pasó</h2>${t.descripcion ? `<p class="desc">${esc(t.descripcion)}</p>` : '<p class="nota">No escribió más detalles.</p>'}<div class="media">${media(null)}</div></section>
      <section class="tarjeta"><h2>Conversación</h2><div class="chat">${msjs}</div>${t.estado === 'cerrado' ? '<p class="nota">Este ticket está cerrado. Si pasa otra vez, crea uno nuevo.</p>' : `
        <form data-f="mensaje">${staff() ? `<p class="et">Respuestas rápidas</p><div class="frases">${RESPUESTAS.map(x => `<button type="button" data-a="respuesta" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''}<label class="et" for="resp">Escribe un mensaje</label><textarea id="resp" data-c="resp" rows="3" maxlength="3000">${esc(R.texto)}</textarea>${herramientas()}
        ${staff() ? `<label class="check"><input type="checkbox" data-c="nota" ${R.nota ? 'checked' : ''}>Nota solo para soporte (el trabajador no la ve)</label>` : ''}<button class="b fuerte">${ic('enviar')}Enviar mensaje</button></form>`}</section></div>
      <aside>${gestion}<section class="tarjeta datos"><h2>Datos</h2><dl><dt>Ticket</dt><dd>${num(t)}</dd><dt>Persona</dt><dd>${esc(a?.nombre || 'Persona')}</dd><dt>Área</dt><dd>${esc(nom('areas', t.area_id))}</dd><dt>Oficina</dt><dd>${esc(nom('sedes', t.sede_id))}</dd><dt>Lugar</dt><dd>${esc(t.lugar || 'Sin dato')}</dd><dt>Enviado</dt><dd>${fecha(t.created_at)}</dd><dt>Lo atiende</dt><dd>${t.asignado_id ? esc(per(t.asignado_id)?.nombre || 'Soporte') : 'Nadie todavía'}</dd>${t.calificacion ? `<dt>Calificación</dt><dd>${t.calificacion} de 5</dd>` : ''}</dl></section></aside></div>`;
  }

  /* ---------- Soporte ---------- */
  const FILTROS = { activos: ['Todos los activos', t => t.estado !== 'cerrado'], mios: ['A mi cargo', t => t.asignado_id === S.yo.id && abierto(t)], urgentes: ['Urgentes', t => t.urgencia === 'alta' && abierto(t)], tarde: ['Atrasados', tarde], fin: ['Terminados', t => t.estado === 'cerrado'] };
  const COLUMNAS = [['nuevo', 'Por atender', 'No hay tickets esperando.'], ['proceso', 'En atención', 'Nadie está atendiendo ahora.'], ['solucionado', 'Falta que confirmen', 'Nada por confirmar.']];
  function carta(t) {
    const a = per(t.autor_id), ini = Date.parse(t.created_at), fin = Date.parse(t.vence_at), usado = Math.min(100, Math.max(4, (Date.now() - ini) / (fin - ini) * 100)), quien = t.asignado_id && per(t.asignado_id);
    const boton = t.estado === 'nuevo' || (t.estado === 'proceso' && !t.asignado_id) ? `<button class="b verde" data-a="rapido" data-v="${t.id}" data-e="proceso">Yo lo atiendo</button>` : t.estado === 'proceso' && t.asignado_id === S.yo.id ? `<button class="b fuerte" data-a="rapido" data-v="${t.id}" data-e="solucionado">${ic('visto')}Ya lo solucioné</button>` : '';
    return `<article class="tk"><a href="#ticket/${t.id}"><span class="tkTop"><span class="ficha">${ic(CATEGORIAS[t.categoria]?.icono || 'puntos')}</span><span><strong>${esc(t.titulo)}</strong><small>${num(t)} · hace ${dura(Date.now() - ini)}</small></span>${nuevo(t) ? '<em class="punto">Nuevo</em>' : ''}</span>
      <span class="tkDatos"><span>${ic('persona')}${esc(a?.nombre || 'Persona')}</span><span>${ic('lugar')}${esc([t.lugar, nom('sedes', t.sede_id)].filter(Boolean).join(', '))}</span></span></a>
      ${abierto(t) ? `<div class="tiempo ${tarde(t) ? 'pasado' : ''}"><span>${urg(t)}<small>${tarde(t) ? 'Pasó el tiempo límite' : 'Quedan ' + dura(fin - Date.now())}</small></span><i><b style="width:${usado}%"></b></i></div>` : ''}
      ${quien && t.asignado_id !== S.yo.id ? `<p class="nota">Lo atiende ${esc(quien.nombre)}</p>` : ''}${boton}</article>`;
  }
  const listaBandeja = () => {
    const q = S.q.trim().toLowerCase(), peso = { alta: 0, media: 1, baja: 2 };
    const l = S.d.tickets.filter(FILTROS[S.filtro][1]).filter(t => (!S.fArea || t.area_id === S.fArea) && (!S.fSede || t.sede_id === S.fSede) && (!q || [num(t), t.numero, t.titulo, t.descripcion, per(t.autor_id)?.nombre, t.lugar].join(' ').toLowerCase().includes(q)));
    if (S.filtro === 'fin') return l.length ? `<div class="lista">${l.map(fila).join('')}</div>` : vacio('Nada por aquí', 'Aquí verás los tickets que ya se cerraron.');
    if (!l.length) return q || S.fArea || S.fSede ? vacio('No encontramos tickets', 'Prueba con otra búsqueda o quita los filtros.') : vacio('¡Todo al día!', 'No hay tickets en este grupo.');
    l.sort((a, b) => tarde(b) - tarde(a) || peso[a.urgencia] - peso[b.urgencia] || a.vence_at.localeCompare(b.vence_at));
    return `<div class="tablero">${COLUMNAS.filter(([e]) => e !== 'solucionado' || S.filtro === 'activos').map(([e, n, v]) => { const c = l.filter(t => t.estado === e); return `<section class="col ${e}"><h2>${n}<b>${c.length}</b></h2>${c.map(carta).join('') || `<p class="nota">${v}</p>`}</section>`; }).join('')}</div>`;
  };
  const vBandeja = () => { const n = S.d.tickets.filter(t => t.estado === 'nuevo').length; return `<div class="titulo"><div><h1>${saludo()}, ${esc(S.yo.nombre.split(' ')[0])}</h1><p>${n ? `Hay <b>${n} ${n === 1 ? 'ticket' : 'tickets'}</b> por atender.` : 'No hay tickets esperando. ¡Buen trabajo!'}</p></div>${'Notification' in window && Notification.permission === 'default' ? `<button class="b claro" data-a="avisos">${ic('campana')}Avisarme de tickets nuevos</button>` : ''}</div>
    <div class="conteos">${Object.entries(FILTROS).map(([k, [t, f]]) => { const c = S.d.tickets.filter(f).length; return `<button data-a="filtro" data-v="${k}" aria-pressed="${S.filtro === k}" class="${k === 'tarde' && c ? 'alerta' : ''}"><b>${c}</b><span>${t}</span></button>`; }).join('')}</div>
    <div class="filtros"><input type="search" data-c="q" value="${esc(S.q)}" placeholder="Buscar por número, nombre o problema" aria-label="Buscar"><select data-c="fArea" aria-label="Área"><option value="">Todas las áreas</option>${S.d.areas.map(a => `<option value="${a.id}" ${a.id === S.fArea ? 'selected' : ''}>${esc(a.nombre)}</option>`).join('')}</select><select data-c="fSede" aria-label="Oficina"><option value="">Todas las oficinas</option>${S.d.sedes.map(a => `<option value="${a.id}" ${a.id === S.fSede ? 'selected' : ''}>${esc(a.nombre)}</option>`).join('')}</select></div><div id="lista">${listaBandeja()}</div>`; };

  const enRango = () => S.d.tickets.filter(t => !S.rango || Date.parse(t.created_at) > Date.now() - S.rango * 864e5);
  const prom = l => l.reduce((a, b) => a + b, 0) / l.length;
  function vReportes() {
    const l = enRango(), res = l.filter(t => t.resuelto_at), cal = l.filter(t => t.calificacion), aTiempo = res.filter(t => t.resuelto_at <= t.vence_at).length;
    const barras = (titulo, clave, nombre, base = l) => {
      const m = {}; base.forEach(t => { const k = t[clave]; if (k) m[k] = (m[k] || 0) + 1; });
      const f = Object.entries(m).sort((a, b) => b[1] - a[1]), max = f[0]?.[1] || 1;
      return `<section class="tarjeta"><h2>${titulo}</h2>${f.length ? `<table class="barras"><tbody>${f.map(([k, n]) => `<tr title="${esc(nombre(k))}: ${n} de ${base.length}"><th scope="row">${esc(nombre(k))}</th><td><i style="width:${n / max * 100}%"></i></td><td class="n">${n}</td></tr>`).join('')}</tbody></table>` : '<p class="nota">Sin datos en estas fechas.</p>'}</section>`;
    };
    return `<div class="titulo"><h1>Resultados</h1><div class="herr noImp"><button class="b claro" data-a="csv">${ic('bajar')}Descargar para Excel</button><button class="b claro" data-a="imprimir">${ic('impresora')}Imprimir</button></div></div>
      <div class="tabs noImp">${[[7, '7 días'], [30, '30 días'], [90, '3 meses'], [0, 'Todo']].map(([n, t]) => `<button data-a="rango" data-v="${n}" aria-pressed="${S.rango === n}">${t}</button>`).join('')}</div>
      <dl class="cifras"><div><dt>Tickets recibidos</dt><dd>${l.length}</dd></div><div><dt>Solucionados</dt><dd>${res.length}</dd></div><div><dt>Tiempo promedio</dt><dd>${res.length ? dura(prom(res.map(t => Date.parse(t.resuelto_at) - Date.parse(t.created_at)))) : 'Sin datos'}</dd></div><div><dt>Solucionados a tiempo</dt><dd>${res.length ? Math.round(aTiempo / res.length * 100) + '%' : 'Sin datos'}</dd></div><div><dt>Calificación</dt><dd>${cal.length ? prom(cal.map(t => t.calificacion)).toFixed(1) + ' de 5' : 'Sin datos'}</dd></div></dl>
      <div class="rejilla">${barras('¿Qué falla más?', 'categoria', k => CATEGORIAS[k]?.nombre || 'Otro')}${barras('¿Qué área pide más ayuda?', 'area_id', k => nom('areas', k))}${barras('¿En qué oficina?', 'sede_id', k => nom('sedes', k))}${barras('¿Quién solucionó más?', 'asignado_id', k => per(k)?.nombre || 'Persona', res)}</div>`;
  }
  function csv() {
    const c = v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
    const f = [['Numero', 'Fecha', 'Problema', 'Detalle', 'Tipo', 'Urgencia', 'Estado', 'Persona', 'Area', 'Oficina', 'Lugar', 'Lo atiende', 'Fecha limite', 'Solucionado', 'A tiempo', 'Calificacion'], ...enRango().map(t => [t.numero, new Date(t.created_at).toLocaleString('es-PE'), t.titulo, t.descripcion, CATEGORIAS[t.categoria]?.nombre, URGENCIAS[t.urgencia].nombre, ESTADOS[t.estado].nombre, per(t.autor_id)?.nombre, nom('areas', t.area_id), nom('sedes', t.sede_id), t.lugar, per(t.asignado_id)?.nombre, new Date(t.vence_at).toLocaleString('es-PE'), t.resuelto_at && new Date(t.resuelto_at).toLocaleString('es-PE'), t.resuelto_at ? (t.resuelto_at <= t.vence_at ? 'Si' : 'No') : '', t.calificacion])];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + f.map(x => x.map(c).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    a.download = `tickets-coopact-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* ---------- Administrador y cuenta ---------- */
  function vAjustes() {
    const cat = (tabla, que) => `<section class="tarjeta"><form class="agregar" data-f="catalogo" data-t="${tabla}"><label>Agregar ${que}<input name="nombre" required maxlength="80"></label><button class="b fuerte">Agregar</button></form>${S.d[tabla].map(x => `<form class="linea" data-f="catalogo" data-t="${tabla}" data-id="${x.id}"><input name="nombre" value="${esc(x.nombre)}" required maxlength="80" aria-label="Nombre"><label class="check"><input type="checkbox" name="activo" ${x.activo ? 'checked' : ''}>Se usa</label><button class="b claro">Guardar</button></form>`).join('')}</section>`;
    const cont = {
      personas: () => `<details class="consejo alta-soporte"><summary>${ic('mas')}Registrar a una persona de soporte</summary><form data-f="soporte"><p>Solo tú puedes crear estas cuentas. Los trabajadores se registran solos desde la página de entrada.</p>
        <div class="dosCampos"><label>Nombre y apellido<input name="nombre" required maxlength="80" autocomplete="off"></label><label>Correo<input name="email" type="email" required autocomplete="off"></label>
        ${prueba ? '' : `<label>Clave inicial<input name="clave" required autocomplete="off" spellcheck="false"><small>Dásela en persona; luego la cambia en «Mi cuenta».</small>${reglasClave()}</label>`}
        <label>Lugar<input name="lugar" required maxlength="80" placeholder="Ejemplo: Oficina de Sistemas"></label><label>Área<select name="area_id" required>${op(S.d.areas, S.yo.area_id)}</select></label><label>Oficina<select name="sede_id" required>${op(S.d.sedes, S.yo.sede_id)}</select></label></div><button class="b verde">Registrar soporte</button></form></details><section class="tarjeta">${[...S.d.perfiles].sort((a, b) => a.activo - b.activo || a.nombre.localeCompare(b.nombre)).map(p => `<div class="linea persona"><div><strong>${esc(p.nombre)}</strong>${p.activo ? '' : '<em class="punto">Sin acceso</em>'}<small>${esc(p.email)}</small><small>${esc(nom('areas', p.area_id))} · ${esc(nom('sedes', p.sede_id))} · ${esc(p.lugar)}</small></div>${p.id === S.yo.id ? '<span class="nota">Eres tú</span>' : `<select data-c="rol" data-id="${p.id}" aria-label="Permiso de ${esc(p.nombre)}">${Object.entries(ROLES).map(([k, n]) => `<option value="${k}" ${k === p.rol ? 'selected' : ''}>${n}</option>`).join('')}</select><button class="b ${p.activo ? 'claro' : 'verde'}" data-a="activar" data-v="${p.id}">${p.activo ? 'Quitar acceso' : 'Dar acceso'}</button>`}</div>`).join('')}</section>`,
      areas: () => cat('areas', 'un área'), sedes: () => cat('sedes', 'una oficina'),
      tiempos: () => `<section class="tarjeta"><form data-f="tiempos"><p>¿En cuántas horas se debe solucionar cada ticket? Cuentan todas las horas del día. El cambio vale para los tickets nuevos.</p>${Object.entries(URGENCIAS).reverse().map(([k, u]) => `<label>${u.nombre}<input type="number" name="horas_${k}" min="1" max="720" required value="${S.d.ajustes['horas_' + k]}"></label>`).join('')}<button class="b fuerte">Guardar tiempos</button></form></section>${prueba ? '<section class="tarjeta"><h2>Datos de ejemplo</h2><p>Borra todo lo de este navegador y vuelve a poner los ejemplos.</p><button class="b rojo" data-a="reiniciar">Empezar de cero</button></section>' : ''}`
    };
    return `<div class="medio"><h1>Ajustes</h1><div class="tabs">${[['personas', 'Personas'], ['areas', 'Áreas'], ['sedes', 'Oficinas'], ['tiempos', 'Tiempos']].map(([k, n]) => `<button data-a="tab" data-v="${k}" aria-pressed="${S.tab === k}">${n}</button>`).join('')}</div>${cont[S.tab]()}</div>`;
  }
  const vPerfil = () => `<div class="angosto"><h1>Mi cuenta</h1><section class="tarjeta"><form data-f="perfil"><label>Nombre y apellido<input name="nombre" required maxlength="80" value="${esc(S.yo.nombre)}"></label><label>Área<select name="area_id" required>${op(S.d.areas, S.yo.area_id)}</select></label><label>Oficina<select name="sede_id" required>${op(S.d.sedes, S.yo.sede_id)}</select></label><label>Mi lugar<input name="lugar" required maxlength="80" value="${esc(S.yo.lugar)}"></label><p class="nota">${esc(S.yo.email)} · ${ROLES[S.yo.rol]}</p><button class="b fuerte">Guardar cambios</button></form></section>${prueba ? '' : `<section class="tarjeta"><h2>Cambiar mi clave</h2><form data-f="miClave"><label>Clave nueva<input name="clave" type="password" required autocomplete="new-password">${reglasClave()}</label><label>Escríbela otra vez<input name="otra" type="password" required autocomplete="new-password"></label><button class="b fuerte">Cambiar clave</button></form></section>`}<button class="b claro" data-a="salir">${ic('salir')}Salir</button></div>`;

  /* ---------- Pintar ---------- */
  const VISTAS = { inicio: vInicio, mis: vMis, nuevo: vNuevo, enviado: vEnviado, ayuda: vAyuda, ticket: vTicket, perfil: vPerfil, bandeja: vBandeja, reportes: vReportes, ajustes: vAjustes };
  const permitida = v => ['ajustes', 'reportes'].includes(v) ? admin() : v === 'nuevo' ? !staff() || admin() : v === 'bandeja' ? staff() : !!VISTAS[v];
  function pintar() {
    if (S.acceso === 'nuevaClave' || !S.yo) return void ($('#app').innerHTML = vAcceso());
    if (!S.yo.activo) return void ($('#app').innerHTML = `<main class="vacio exito">${rito(0)}<h1>Tu cuenta está esperando permiso</h1><p>Avisa al administrador para que te dé acceso. Después toca «Revisar».</p><div class="herr"><button class="b fuerte" data-a="revisar">Revisar</button><button class="b claro" data-a="salir">Salir</button></div></main>`);
    $('#app').innerHTML = marco(VISTAS[S.vista]()); pintarAdjuntos();
    if (S.vista === 'ticket') ponerMedios();
  }
  const actual = () => S.vista === 'nuevo' ? B : R;
  const pintarAdjuntos = () => { const a = $('#adjuntos'); if (a) a.innerHTML = adjuntosHtml(actual()); };
  async function ponerMedios() {
    const det = detalle; if (!det) return;
    for (const a of det.adjuntos) {
      try { a.url ||= await D.urlAdjunto(a); if (det !== detalle) return; const e = $(`[data-adj="${a.id}"]`); if (e) { if (a.tipo === 'foto') { e.href = a.url; $('img', e).src = a.url; } else e.src = a.url; if (prueba) urls.push(a.url); } }
      catch { const e = $(`[data-adj="${a.id}"]`); if (e) e.outerHTML = '<p class="nota">No se pudo abrir el archivo.</p>'; }
    }
  }
  async function traerDetalle() {
    const tid = S.tid, t = S.d.tickets.find(x => x.id === tid); if (!t) return;
    const x = await D.detalle(tid); if (S.tid !== tid || S.vista !== 'ticket') return;
    const antes = detalle?.tid === tid ? detalle.adjuntos : [];
    x.adjuntos.forEach(a => a.url = antes.find(b => b.id === a.id)?.url); detalle = { tid, ...x }; marcar(t);
  }
  // Avisa cuando llega un ticket nuevo (soporte) o cuando el tuyo avanza (trabajador).
  let previo = null;
  function novedades() {
    const antes = previo; previo = new Map(S.d.tickets.map(t => [t.id, t.estado])); if (!antes || ocupado) return;
    for (const t of S.d.tickets) {
      const e = antes.get(t.id); let m = '';
      if (staff() && !e && t.autor_id !== S.yo.id) m = `Ticket nuevo: ${t.titulo}`;
      if (!staff() && e && e !== t.estado && t.estado !== 'cerrado') m = `${t.titulo}: ${ESTADOS[t.estado].nombre}`;
      if (!m) continue;
      aviso(m); sonar();
      try { if (document.hidden && Notification.permission === 'granted') { const n = new Notification('COOPACT Ticket', { body: m, icon: 'assets/icono.png', tag: t.id }); n.onclick = () => { focus(); location.hash = 'ticket/' + t.id; }; } } catch { /* algunos celulares no lo permiten */ }
    }
  }
  function sonar() { try { const c = new AudioContext(), o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.setValueAtTime(660, 0); o.frequency.setValueAtTime(880, .12); g.gain.value = .08; o.start(); o.stop(.28); o.onended = () => c.close(); } catch { /* sin sonido */ } }
  async function cargar() { S.yo = await D.sesion(); if (S.yo?.activo) { S.d = await D.cargar(); novedades(); } }
  async function recargar() { await cargar(); if (S.yo?.activo && S.vista === 'ticket') await traerDetalle(); pintar(); }
  let pendiente = false;
  async function cambioExterno() {
    if (!S.yo || S.acceso === 'nuevaClave') return;
    // No repintar mientras la persona escribe, graba o llena un formulario.
    const escribiendo = document.activeElement?.matches('input,textarea,select') || grabando || ocupado || ['nuevo', 'ajustes', 'perfil'].includes(S.vista) || R.archivos.length || $$('audio').some(a => !a.paused);
    if (escribiendo) { pendiente = true; return; }
    pendiente = false; try { await recargar(); } catch { pendiente = true; }
  }
  setInterval(() => pendiente && cambioExterno(), 4000);
  async function ruta() {
    if (!S.yo?.activo || !S.d) return pintar();
    Voz.parar(true); Voz.dictado?.stop();
    let [v, tid] = location.hash.slice(1).split('/');
    if (!permitida(v)) { history.replaceState(null, '', '#' + (v = staff() ? 'bandeja' : 'inicio')); tid = null; }
    if (v === 'ticket' && tid !== S.tid || v !== 'ticket') { R.archivos.forEach(a => URL.revokeObjectURL(a.url)); R = { texto: '', archivos: [], nota: false }; }
    if (v !== 'ticket') { detalle = null; urls.splice(0).forEach(u => URL.revokeObjectURL(u)); }
    S.vista = v; S.tid = tid || null; pintar(); scrollTo(0, 0);
    if (v === 'ticket') { try { await traerDetalle(); if (S.vista === 'ticket') pintar(); } catch (e) { aviso(e.message, 1); } }
  }
  // Evita doble envío y muestra los errores con palabras simples.
  async function hacer(fn, bien, boton) {
    if (ocupado) return; ocupado = true; if (boton) boton.disabled = true;
    try { await fn(); if (bien) aviso(bien); return true; } catch (e) { aviso(e.message || 'Algo salió mal. Prueba otra vez.', 1); }
    finally { ocupado = false; if (boton?.isConnected) boton.disabled = false; }
  }
  async function alEntrar() { await cargar(); if (!S.yo) throw new Error('No encontramos tu perfil. Avisa al administrador.'); B = borradorNuevo(); S.filtro = 'activos'; await ruta(); }
  const cambiarT = (c, m, b) => hacer(async () => { await D.actualizarTicket(S.tid, c); await recargar(); }, m, b);

  /* ---------- Botones ---------- */
  const A = {
    acceso: v => { S.acceso = v; pintar(); }, demo: (v, b) => hacer(async () => { await D.entrar({ email: v }); await alEntrar(); }, '', b),
    olvide: (v, b) => { const c = $('[name=email]'); if (!c.reportValidity()) return; hacer(() => D.olvide(c.value.trim()), 'Si ese correo tiene cuenta, te llegará un mensaje para cambiar la clave.', b); },
    revisar: (v, b) => hacer(async () => { await cargar(); await ruta(); }, '', b),
    salir: () => hacer(async () => { Voz.parar(true); await D.salir(); S.yo = S.d = detalle = previo = null; S.acceso = 'entrar'; B = borradorNuevo(); history.replaceState(null, '', location.pathname); S.cat = await D.catalogos(); pintar(); }),
    categoria: v => { if (B.categoria !== v) B.frase = ''; B.categoria = v; B.paso = 2; pintar(); scrollTo(0, 0); }, reportarDe: v => { A.categoria(v); location.hash = 'nuevo'; },
    frase: (v, b) => { B.frase = B.frase === v ? '' : v; $$('.frases button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === B.frase)); },
    paso: v => { if (grabando) return aviso('Primero termina de grabar.', 1); B.paso = +v; pintar(); scrollTo(0, 0); },
    aPaso3: () => { if (grabando) return aviso('Primero termina de grabar.', 1); if (!B.frase && !B.texto.trim() && !B.archivos.length) return aviso('Cuéntanos qué pasó: toca una frase, escribe, habla o pon una foto.', 1); Voz.dictado?.stop(); A.paso(3); },
    urgencia: v => { B.urgencia = v; $$('.caras button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === v)); },
    arreglado: () => { B = borradorNuevo(); aviso('¡Qué bueno! Lo arreglaste tú.'); location.hash = staff() ? 'bandeja' : 'inicio'; },
    enviar: (v, b) => {
      if (!B.urgencia) return aviso('Elige una carita: ¿puedes seguir trabajando?', 1);
      const texto = B.texto.trim(), linea = texto.split('\n')[0];
      const titulo = B.frase || (linea.length > 70 ? linea.slice(0, 67) + '…' : linea) || (B.archivos.some(a => a.tipo === 'audio') ? 'Mensaje de voz' : 'Foto del problema');
      hacer(async () => { const t = await D.crearTicket({ titulo, descripcion: texto, categoria: B.categoria, urgencia: B.urgencia, lugar: (B.lugar ?? S.yo.lugar).trim() }, B.archivos); B.archivos.forEach(a => URL.revokeObjectURL(a.url)); B = borradorNuevo(); S.d = await D.cargar(); marcar(S.d.tickets.find(x => x.id === t.id) || t); location.hash = 'enviado/' + t.id; if (t.avisoArchivos) setTimeout(() => aviso('El ticket se envió, pero falló la foto o el audio. Ábrelo y agrégalo otra vez.', 1), 300); }, '', b);
    },
    quitarArchivo: v => { const o = actual(); URL.revokeObjectURL(o.archivos.splice(+v, 1)[0].url); pintarAdjuntos(); },
    grabar: async (v, b) => {
      if (Voz.grabador) return Voz.parar(); if (grabando) return; grabando = true; Voz.dictado?.stop(); const o = actual(), et = $('span', b);
      try {
        await Voz.grabar(blob => { grabando = false; if (blob && o === actual()) o.archivos.push({ tipo: 'audio', blob, url: URL.createObjectURL(blob) }); const x = $('#bGrabar'); if (x) { x.classList.remove('graba'); $('span', x).textContent = 'Mensaje de voz'; } pintarAdjuntos(); }, s => et.textContent = `Terminar (${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')})`);
        if (o !== actual() || !b.isConnected) return Voz.parar(true); b.classList.add('graba'); et.textContent = 'Terminar (0:00)';
      } catch (e) { grabando = false; aviso(e.message, 1); }
    },
    dictar: (v, b) => {
      if (grabando) return aviso('Primero termina de grabar.', 1); const o = actual(); b.classList.toggle('graba', !Voz.dictado); if (!Voz.dictado) $('span', b).textContent = 'Te escucho… toca para parar';
      Voz.dictar(x => { o.texto = (o.texto + ' ' + x).trim().slice(0, 3000); const c = $('textarea'); if (c && o === actual()) c.value = o.texto; }, e => { if (b.isConnected) { b.classList.remove('graba'); $('span', b).textContent = 'Hablar y que se escriba'; } if (e) aviso(e, 1); });
    },
    atender: (v, b) => cambiarT({ asignado_id: S.yo.id, estado: 'proceso' }, 'Ahora está a tu cargo.', b), estado: (v, b) => cambiarT({ estado: v }, 'Ticket actualizado.', b),
    calificar: (v, b) => hacer(async () => { await D.confirmar(S.tid, +v); await recargar(); }, '¡Gracias por avisar!', b), noFunciona: (v, b) => hacer(async () => { await D.reabrir(S.tid); await recargar(); }, 'Lo volvemos a revisar. Cuéntanos abajo qué sigue pasando.', b),
    rapido: (v, b) => hacer(async () => { await D.actualizarTicket(v, b.dataset.e === 'proceso' ? { asignado_id: S.yo.id, estado: 'proceso' } : { estado: 'solucionado' }); await recargar(); }, b.dataset.e === 'proceso' ? 'Ahora está a tu cargo.' : 'Le avisamos al trabajador para que lo confirme.', b),
    respuesta: v => { R.texto = (R.texto.trim() + ' ' + v).trim().slice(0, 3000); const c = $('#resp'); c.value = R.texto; c.focus(); },
    avisos: async () => { const p = await Notification.requestPermission(); aviso(p === 'granted' ? 'Listo. Te avisaremos mientras esta página esté abierta.' : 'El navegador no dio permiso para avisar.', p !== 'granted'); pintar(); },
    filtro: v => { S.filtro = v; pintar(); }, rango: v => { S.rango = +v; pintar(); }, tab: v => { S.tab = v; pintar(); }, csv, imprimir: () => print(),
    activar: (v, b) => hacer(async () => { await D.guardarPerfil(v, { activo: !per(v).activo }); await recargar(); }, 'Permiso actualizado.', b),
    reiniciar: () => { if (confirm('¿Borrar todo lo de este navegador y volver a los ejemplos?')) hacer(async () => { await D.reiniciar(); location.hash = ''; location.reload(); }); }
  };
  const F = {
    entrar: async x => { await D.entrar(x); await alEntrar(); },
    registro: async x => { for (const k in x) if (k !== 'clave') x[k] = x[k].trim(); if (!x.nombre || !x.lugar) throw new Error('Completa tu nombre y tu lugar.'); if (!prueba) revisarClave(x.clave); const r = await D.registrar(x); if (r.listo) return alEntrar(); S.acceso = 'entrar'; pintar(); aviso('Te enviamos un correo. Ábrelo para confirmar tu cuenta y luego entra.'); },
    nuevaClave: async x => { revisarClave(x.clave); await D.nuevaClave(x.clave); S.acceso = 'entrar'; await alEntrar(); aviso('Tu clave nueva ya está guardada.'); },
    mensaje: async () => { if (grabando) throw new Error('Primero termina de grabar.'); const t = R.texto.trim(); if (!t && !R.archivos.length) throw new Error('Escribe algo, graba tu voz o pon una foto.'); if (R.nota && R.archivos.length) throw new Error('Las notas de soporte son solo de texto. Quita los archivos.'); Voz.dictado?.stop(); await D.comentar(S.tid, t, R.nota, R.archivos); R.archivos.forEach(a => URL.revokeObjectURL(a.url)); R = { texto: '', archivos: [], nota: false }; await recargar(); },
    catalogo: async (x, f) => { const nombre = x.nombre.trim(); if (!nombre) throw new Error('Escribe un nombre.'); await D.guardarCatalogo(f.dataset.t, f.dataset.id ? { id: f.dataset.id, nombre, activo: 'activo' in x } : { nombre }); await recargar(); aviso('Guardado.'); },
    tiempos: async x => { await D.guardarAjustes(Object.fromEntries(Object.entries(x).map(([k, v]) => [k, +v]))); await recargar(); aviso('Tiempos guardados.'); },
    soporte: async x => { for (const k in x) if (k !== 'clave') x[k] = x[k].trim(); if (!x.nombre || !x.lugar) throw new Error('Completa el nombre y el lugar.'); if (!prueba) revisarClave(x.clave); await D.registrarSoporte(x); await recargar(); aviso(`${x.nombre} ya puede entrar como soporte.`); },
    miClave: async (x, f) => { if (x.clave !== x.otra) throw new Error('Las dos claves no son iguales.'); revisarClave(x.clave); await D.nuevaClave(x.clave); f.reset(); aviso('Tu clave nueva ya está guardada.'); },
    perfil: async x => { for (const k in x) x[k] = x[k].trim(); if (!x.nombre || !x.lugar) throw new Error('Completa tu nombre y tu lugar.'); await D.guardarPerfil(S.yo.id, x); await recargar(); aviso('Cambios guardados.'); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a](b.dataset.v, b); });
  document.addEventListener('submit', e => { const f = e.target.closest('[data-f]'); if (!f) return; e.preventDefault(); hacer(() => F[f.dataset.f](Object.fromEntries(new FormData(f)), f), '', $('button:not([type=button])', f)); });
  document.addEventListener('input', e => { const c = e.target, k = c.dataset.c; if (c.name === 'clave') $$('.reglas>span', c.parentElement).forEach((x, i) => x.classList.toggle('si', REGLAS_CLAVE[i][1].test(c.value))); if (k === 'texto') B.texto = c.value; else if (k === 'lugar') B.lugar = c.value; else if (k === 'resp') R.texto = c.value; else if (k === 'q') { S.q = c.value; $('#lista').innerHTML = listaBandeja(); } });
  document.addEventListener('change', async e => {
    const c = e.target, k = c.dataset.c;
    if (k === 'fArea' || k === 'fSede') { S[k] = c.value; $('#lista').innerHTML = listaBandeja(); }
    else if (k === 'nota') R.nota = c.checked;
    else if (k === 'asignado') { if (!await cambiarT({ asignado_id: c.value || null }, 'Persona a cargo actualizada.')) pintar(); }
    else if (k === 'urgenciaT') { if (!await cambiarT({ urgencia: c.value }, 'Urgencia actualizada.')) pintar(); }
    else if (k === 'rol') { const id = c.dataset.id, v = c.value; if (!await hacer(async () => { await D.guardarPerfil(id, { rol: v }); await recargar(); }, 'Permiso actualizado.')) pintar(); }
    else if (k === 'foto') { const o = actual(), fs = [...c.files]; c.value = ''; for (const f of fs) { if (o.archivos.length >= 5) { aviso('Puedes enviar hasta 5 archivos.', 1); break; } try { const blob = await Voz.achicarFoto(f); o.archivos.push({ tipo: 'foto', blob, url: URL.createObjectURL(blob) }); } catch (x) { aviso(x.message, 1); } } if (o === actual()) pintarAdjuntos(); }
  });
  addEventListener('hashchange', ruta);

  (async () => {
    try {
      await D.iniciar(cambioExterno, () => { S.acceso = 'nuevaClave'; pintar(); });
      S.cat = await D.catalogos(); await cargar(); await ruta();
    } catch (e) { $('#app').innerHTML = `<main class="vacio exito"><h1>No pudimos abrir la app</h1><p>${esc(e.message)}</p><a class="b fuerte" href="">Probar otra vez</a></main>`; }
  })();
})();
