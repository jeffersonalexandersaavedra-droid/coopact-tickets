// Tipos de problema, frases rápidas y consejos. Se puede editar con libertad.
window.CATEGORIAS = {
  computadora: { nombre: 'Computadora', icono: 'pc',
    frases: ['No prende', 'Está muy lenta', 'Se apaga sola', 'El teclado o el mouse no funciona'],
    consejos: ['Mira si el cable de luz está bien conectado.', 'Mantén apretado el botón de encendido 10 segundos y vuelve a prenderla.', 'Si está lenta, guarda tu trabajo y reiníciala.'] },
  internet: { nombre: 'Internet', icono: 'wifi',
    frases: ['No hay internet', 'Está muy lento', 'Se va y regresa'],
    consejos: ['Pregunta a tu compañero de al lado si a él le funciona.', 'Mira si el cable de red está bien puesto, o si el wifi está prendido.', 'Reinicia tu computadora.'] },
  impresora: { nombre: 'Impresora', icono: 'impresora',
    frases: ['No imprime', 'Papel atascado', 'Sale borroso', 'No tiene tinta o tóner'],
    consejos: ['Mira si está prendida y tiene papel.', 'Apágala, cuenta hasta 10 y préndela otra vez.', 'Si el papel se atascó, no lo jales con fuerza: avísanos.'] },
  sistema: { nombre: 'Sistema o programa', icono: 'ventana',
    frases: ['No abre', 'Sale un error', 'Se quedó congelado', 'No guarda'],
    consejos: ['Cierra el programa y ábrelo de nuevo.', 'Si sale un mensaje de error, tómale una foto y envíala aquí.', 'Antes de repetir una operación con dinero, revisa si ya se guardó.'] },
  clave: { nombre: 'Clave o correo', icono: 'llave',
    frases: ['Olvidé mi clave', 'Mi usuario está bloqueado', 'No llegan mis correos'],
    consejos: ['Mira si las mayúsculas (Bloq Mayús) están activadas.', 'Nunca escribas tu clave en un ticket. Nadie te la va a pedir.'] },
  telefono: { nombre: 'Teléfono', icono: 'telefono',
    frases: ['No tiene línea', 'No se escucha', 'No entran llamadas'],
    consejos: ['Mira si el cable del teléfono está bien puesto.', 'Prueba llamando a otro anexo.'] },
  local: { nombre: 'Luz o local', icono: 'foco',
    frases: ['No hay luz', 'Hay una fuga de agua', 'Algo está roto', 'El aire o ventilador no funciona'],
    consejos: ['Si ves chispas o hueles a quemado, aléjate y avisa a tu jefe ahora mismo.', 'No toques cables sueltos ni mojados.'] },
  otro: { nombre: 'Otra cosa', icono: 'puntos', frases: [], consejos: ['Cuéntanos con tus palabras. Una foto ayuda mucho.'] }
};
window.URGENCIAS = {
  baja: { nombre: 'Puede esperar', pregunta: 'Sí, puedo trabajar', detalle: 'Es una molestia pequeña', icono: 'caraFeliz' },
  media: { nombre: 'Importante', pregunta: 'Solo un poco', detalle: 'Me cuesta hacer mi trabajo', icono: 'caraSeria' },
  alta: { nombre: 'Urgente', pregunta: 'No, estoy parado', detalle: 'No puedo trabajar o atender socios', icono: 'caraTriste' }
};
window.ESTADOS = {
  nuevo: { nombre: 'Enviado', explica: 'Ya lo recibimos. Pronto alguien lo atenderá.', etapa: 1 },
  proceso: { nombre: 'En atención', explica: 'Alguien ya está trabajando en tu problema.', etapa: 2 },
  solucionado: { nombre: 'Solucionado', explica: 'Creemos que ya quedó. ¿Nos lo confirmas?', etapa: 3 },
  cerrado: { nombre: 'Cerrado', explica: 'Todo terminado. ¡Gracias!', etapa: 3 }
};
window.ROLES = { usuario: 'Trabajador', tecnico: 'Soporte', admin: 'Administrador' };
window.RESPUESTAS = ['Hola, ya lo estoy revisando.', 'Voy a tu lugar ahora.', '¿Me envías una foto, por favor?', 'Ya quedó. ¿Puedes probar?'];
// Reglas para las claves nuevas. La función crear-soporte repite estas mismas reglas.
window.REGLAS_CLAVE = [['8 caracteres o más', /^.{8,}$/s], ['Una letra', /\p{L}/u], ['Un número', /\d/], ['Un signo, como @ . # -', /[^\p{L}\p{N}\s]/u]];
