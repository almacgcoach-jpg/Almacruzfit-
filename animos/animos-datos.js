/* Ánimos y reconocimientos de Alma: textos y piezas.
   Lo usan animos.html (generador) y, más adelante, el panel (aviso de a quién le toca).
   {nombre} se cambia por el nombre del cliente. Nada de esto se guarda en ningún sitio.

   tipo:     'tarjeta' (ánimo sencillo) o 'diploma' (reconocimiento, solo para hitos grandes)
   dias:     días que lleva la persona desde que empezó (para que el panel sepa cuándo toca)
   numero/unidad: lo que se ve en grande en la tarjeta
   medalla:  texto corto que va en la medalla
   Reglas de los textos: neutros (hombre o mujer), premian la constancia, sin kilos,
   sin cuerpo, sin promesas de resultados y sin datos médicos. No prometer frecuencias
   («cada semana», «los domingos»). */
window.ANIMOS = {
  hitos: [
    { id: 'dia-3', dias: 3, tipo: 'tarjeta', etiqueta: 'Día 3', numero: '3', unidad: 'DÍAS',
      titulo: 'TRES DÍAS DENTRO', medalla: 'DÍA 3',
      frase: 'Aquí es donde mucha gente se cae. Y tú sigues.',
      mensajes: [
        '{nombre}, tercer día. Aquí es donde mucha gente se cae y tú sigues. Hoy solo te pido una cosa: que lo hagas, aunque salga regular.',
        'Día 3 ✅ No hace falta que sea perfecto, {nombre}, hace falta que sigas apareciendo. Vas muy bien.',
        '{nombre}, lo más difícil era empezar y eso ya está hecho. Tres días. Mañana, uno más 💪'
      ] },
    { id: 'dia-7', dias: 7, tipo: 'tarjeta', etiqueta: 'Día 7', numero: '7', unidad: 'DÍAS',
      titulo: 'UNA SEMANA ENTERA', medalla: 'PRIMERA SEMANA',
      frase: 'Siete días eligiéndote. Esto ya no es un intento, es un comienzo.',
      mensajes: [
        '{nombre}, primera semana hecha 🔥 Ya no es un intento, es un comienzo de verdad.',
        'Una semana, {nombre}. Mucha gente no pasa del día 3 y tú ya vas por el 7. Lo estás haciendo muy bien.',
        'Siete días ✅ Cuéntame, {nombre}: ¿qué es lo que más te ha costado? Lo ajustamos para que te resulte más fácil.'
      ] },
    { id: 'dia-14', dias: 14, tipo: 'tarjeta', etiqueta: 'Día 14', numero: '14', unidad: 'DÍAS',
      titulo: 'DOS SEMANAS', medalla: 'DOS SEMANAS',
      frase: 'Ya no dependes de las ganas. Dependes de ti.',
      mensajes: [
        '{nombre}, dos semanas. Ahora es cuando las ganas bajan y manda la constancia. Y tú sigues aquí 👏',
        '14 días, {nombre}. Lo que haces ya empieza a ser rutina. Así es como se construye.',
        'Dos semanas ✅ Un consejo: el día que cueste, haz la versión corta. Contar, cuenta igual.'
      ] },
    { id: 'dia-21', dias: 21, tipo: 'tarjeta', etiqueta: 'Día 21', numero: '21', unidad: 'DÍAS',
      titulo: 'TRES SEMANAS', medalla: '21 DÍAS',
      frase: 'Ya no es un arranque. Lo estás metiendo en tu vida.',
      mensajes: [
        'Tres semanas, {nombre}. Ya no es un arranque, lo estás metiendo en tu vida. ¿Qué es lo que mejor llevas?',
        '21 días 💪 Fíjate en cómo te mueves y en cómo te sientes al acabar. Eso también es avanzar, {nombre}.',
        '{nombre}, 21 días seguidos. Te lo digo claro: esto es lo que marca la diferencia.'
      ] },
    { id: 'dia-30', dias: 30, tipo: 'diploma', etiqueta: 'Un mes', numero: '30', unidad: 'DÍAS',
      titulo: 'UN MES DE CONSTANCIA', detalle: '30 días seguidos', medalla: 'UN MES',
      frase: 'Un mes apareciendo, también los días que no apetecía. Eso es lo que lo cambia todo.',
      mensajes: [
        '{nombre}, ¡un mes! 🎉 Te he preparado algo, míralo 👇',
        '30 días contigo, {nombre}. Un mes entero de trabajo de verdad. Este reconocimiento es tuyo 👇',
        'Un mes ✅ Mira de dónde vienes, {nombre}. Y lo mejor es que esto no ha hecho más que empezar.'
      ] },
    { id: 'dia-45', dias: 45, tipo: 'tarjeta', etiqueta: 'Día 45', numero: '45', unidad: 'DÍAS',
      titulo: 'MES Y MEDIO', medalla: '45 DÍAS',
      frase: 'Has seguido cuando ya no era novedad. Eso es lo que más cuenta.',
      mensajes: [
        '{nombre}, lo de ahora no se ve en la foto, pero es lo que más cuenta: has seguido cuando ya no era novedad.',
        'Mes y medio, {nombre}. Lo que al principio costaba, ahora ya te sale casi solo. Eso no es suerte, es trabajo tuyo.',
        '45 días ✅ ¿Te acuerdas de lo que te costaba la primera semana? Pues mírate ahora, {nombre}.'
      ] },
    { id: 'dia-60', dias: 60, tipo: 'tarjeta', etiqueta: 'Dos meses', numero: '60', unidad: 'DÍAS',
      titulo: 'DOS MESES', medalla: 'DOS MESES',
      frase: 'Dos meses sin soltar. Esto ya es tuyo.',
      mensajes: [
        '{nombre}, dos meses 🔥 Esto ya no es algo que haces, es parte de cómo vives.',
        'Dos meses, {nombre}. Hubo días con ganas y días sin ellas, y en todos has estado. Eso vale mucho.',
        '60 días ✅ Para un momento y mira todo lo que has hecho, {nombre}. Lo has hecho tú.'
      ] },
    { id: 'semana-12', dias: 84, tipo: 'diploma', etiqueta: '12 semanas', numero: '12', unidad: 'SEMANAS',
      titulo: 'DOCE SEMANAS SIN SOLTAR', detalle: '12 semanas de trabajo', medalla: '12 SEMANAS',
      frase: 'Tres meses de trabajo de verdad. Mira todo lo que has construido.',
      mensajes: [
        '{nombre}, ¡12 semanas! 🎉 Tres meses de trabajo de verdad. Esto es para ti 👇',
        '12 semanas, {nombre}. Mira de dónde vienes y lo que has construido. Ha sido un gusto acompañarte. ¿Hablamos de lo que viene?',
        'Tres meses sin soltar ✅ {nombre}, te mereces celebrarlo. Te mando tu reconocimiento 👇'
      ] }
  ],

  logros: [
    { id: 'semana', tipo: 'tarjeta', etiqueta: 'Buena semana', numero: '', unidad: '',
      titulo: 'SEMANA CUMPLIDA', medalla: 'SEMANA CUMPLIDA',
      frase: 'No has buscado excusas, has buscado la forma. Así se avanza.',
      mensajes: [
        '{nombre}, qué semana 👏 No has buscado excusas, has buscado la forma. Así se avanza.',
        'Semana cumplida ✅ Lo has hecho fácil, {nombre}. Descansa bien, que te lo has ganado.',
        '{nombre}, esta semana se ha notado tu trabajo. Gracias por ponérmelo tan fácil 💪'
      ] },
    { id: 'reto-7', tipo: 'diploma', etiqueta: 'Reto 7 días', numero: '7', unidad: 'DE 7',
      titulo: 'RETO DE 7 DÍAS SUPERADO', detalle: '7 de 7 días', medalla: 'RETO 7 DÍAS',
      frase: 'Siete días seguidos eligiéndote. Lo difícil era empezar y lo has terminado.',
      mensajes: [
        '{nombre}, ¡reto terminado! 🎉 Siete de siete. Te he preparado tu reconocimiento 👇',
        '7 de 7, {nombre}. Lo difícil era empezar y no solo empezaste: lo terminaste. Enhorabuena 👏',
        'Reto superado ✅ {nombre}, ¿qué día te costó más? Me encantaría saber cómo lo has vivido.'
      ] },
    { id: 'dominada', tipo: 'diploma', etiqueta: 'Primera dominada', numero: '1', unidad: 'DOMINADA',
      titulo: 'PRIMERA DOMINADA', detalle: '', medalla: 'PRIMERA DOMINADA',
      frase: 'La que parecía imposible. Ya es tuya, y vienen más.',
      mensajes: [
        '{nombre}, ¡¡tu primera dominada!! 🎉 La que parecía imposible. Esto se celebra 👇',
        'Primera dominada ✅ {nombre}, acuérdate de este día. Ahora vienen más.',
        '{nombre}, todo el trabajo de estas semanas estaba ahí, y hoy ha salido. Enhorabuena 💪'
      ] },
    { id: 'prueba', tipo: 'diploma', etiqueta: 'Prueba física', numero: '', unidad: '',
      titulo: 'PRUEBA FÍSICA SUPERADA', detalle: '', medalla: 'PRUEBA SUPERADA',
      frase: 'Todo lo entrenado salió el día que tocaba. Te lo has ganado.',
      mensajes: [
        '{nombre}, ¡¡prueba superada!! 🎉 Todo lo entrenado salió el día que tocaba. Te lo has ganado.',
        'Enhorabuena, {nombre} 👏 Cada sesión de estos meses estaba hoy contigo en la pista.',
        '{nombre}, lo has hecho. Disfruta este momento, que es tuyo 💪'
      ] },
    { id: 'marca', tipo: 'diploma', etiqueta: 'Marca personal', numero: '', unidad: '',
      titulo: 'NUEVA MARCA PERSONAL', detalle: '', medalla: 'NUEVA MARCA',
      frase: 'Hoy has hecho algo que antes no podías. Eso es avanzar.',
      mensajes: [
        '{nombre}, ¡nueva marca! 🔥 Hoy has hecho algo que antes no podías.',
        'Marca personal ✅ {nombre}, esto no sale de la nada: sale de todos los días que has seguido.',
        '{nombre}, apúntate el día de hoy. Lo has superado tú 💪'
      ] },
    { id: 'libre', tipo: 'diploma', etiqueta: 'Otro (escribe tú)', numero: '', unidad: '',
      titulo: 'LO HAS CONSEGUIDO', detalle: '', medalla: 'CONSEGUIDO',
      frase: 'Te lo propusiste y lo has hecho. Enhorabuena.',
      mensajes: [
        '{nombre}, ¡lo has conseguido! 🎉 Te he preparado algo 👇',
        'Enhorabuena, {nombre} 👏 Te lo propusiste y lo has hecho.'
      ] }
  ],

  vuelta: { id: 'vuelta', tipo: 'tarjeta', etiqueta: 'Ha fallado unos días', numero: '', unidad: '',
    titulo: 'AQUÍ SIGUES', medalla: 'SE VUELVE',
    frase: 'Unos días fuera no borran lo que has hecho. Lo que cuenta es volver.',
    mensajes: [
      '{nombre}, no pasa nada por parar. Lo que cuenta es volver. ¿Empezamos mañana con algo corto?',
      'Hola, {nombre} 😊 Unos días fuera no borran nada de lo que has hecho. Hoy solo la versión corta, y listo.',
      '{nombre}, sin culpas ni explicaciones. Dime cómo estás y ajustamos lo que haga falta para que vuelva a encajar en tu día.'
    ] },

  /* Frases sueltas para cualquier día (estado de WhatsApp, un mensaje sin motivo, una story). */
  frases: [
    'No hace falta que sea perfecto. Hace falta que sigas.',
    'El día que cuesta es el que más cuenta.',
    'Hoy, la versión corta. Mañana, ya veremos.',
    'Las ganas van y vienen. La constancia se queda.',
    'No vas tarde. Vas a tu ritmo.',
    'Lo que haces hoy lo notas dentro de un mes.',
    'Un mal día no borra una buena semana.',
    'Hecho es mejor que perfecto.',
    'No compitas con nadie. Solo con quien eras ayer.',
    'Volver también es avanzar.'
  ]
};

/* Para el panel: qué hito toca según los días que lleva (o null si hoy no toca ninguno). */
window.ANIMOS.hitoDelDia = function (dias) {
  return window.ANIMOS.hitos.find(function (h) { return h.dias === dias; }) || null;
};
