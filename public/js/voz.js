// Grabar mensajes de voz, dictar texto y achicar fotos.
window.Voz = {
  grabador: null,
  async grabar(alTerminar, cadaSegundo) {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new Error('Este navegador no puede grabar. Prueba con Chrome, o escribe tu mensaje.');
    let flujo;
    try { flujo = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { throw new Error(e.name === 'NotFoundError' ? 'No encontramos un micrófono en este equipo.' : 'Falta permiso para el micrófono. Acéptalo arriba, junto a la dirección de la página.'); }
    const tipo = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported(t));
    const r = new MediaRecorder(flujo, tipo ? { mimeType: tipo, audioBitsPerSecond: 32000 } : {}), partes = [];
    let s = 0; const reloj = setInterval(() => { cadaSegundo(++s); if (s >= 180) this.parar(); }, 1000);
    r.ondataavailable = e => e.data.size && partes.push(e.data);
    r.onstop = () => { clearInterval(reloj); flujo.getTracks().forEach(t => t.stop()); this.grabador = null; alTerminar(r.cancelado || !partes.length ? null : new Blob(partes, { type: r.mimeType })); };
    this.grabador = r; r.start();
  },
  parar(cancelar) { const r = this.grabador; if (r && r.state !== 'inactive') { r.cancelado = cancelar; r.stop(); } },
  puedeDictar: !!(window.SpeechRecognition || window.webkitSpeechRecognition),
  dictado: null,
  dictar(alTexto, alFin) {
    if (this.dictado) { this.dictado.stop(); return; }
    const r = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    r.lang = 'es-PE'; r.continuous = true; let error = '';
    r.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) alTexto(e.results[i][0].transcript.trim()); };
    r.onerror = e => { if (e.error !== 'aborted' && e.error !== 'no-speech') error = e.error === 'not-allowed' ? 'Falta permiso para el micrófono.' : 'No se pudo dictar. Revisa tu internet o escribe el mensaje.'; };
    r.onend = () => { this.dictado = null; alFin(error); };
    this.dictado = r; r.start();
  },
  async achicarFoto(archivo) {
    const url = URL.createObjectURL(archivo);
    try {
      const im = new Image(); im.src = url; await im.decode();
      const k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      return await new Promise(ok => c.toBlob(ok, 'image/jpeg', .8));
    } catch { throw new Error('No pudimos abrir esa foto. Prueba con otra.'); } finally { URL.revokeObjectURL(url); }
  }
};
