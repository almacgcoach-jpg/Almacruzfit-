/* Alma Cruz — datos de la calculadora de baremos de oposiciones.
 *
 * REGLA: aquí solo entran marcas copiadas del texto oficial (BOE o bases municipales),
 * con su convocatoria, enlace y fecha de revisión. Un cuerpo con `verificado: false`
 * NO enseña cifras: la calculadora le ofrece el modo libre (la persona mete las marcas
 * de sus propias bases). Cuando salga una convocatoria nueva, se revisa todo el bloque.
 *
 * Modos:
 *  - 'puntos'  : cada prueba puntúa de 0 a 10 por tramos (tabla). Ej.: Policía Nacional.
 *  - 'minimos' : apto / no apto con una marca mínima por sexo y tramo de edad. Ej.: Guardia Civil.
 *  - 'libre'   : sin tabla nacional; la persona escribe sus pruebas y la mínima de sus bases.
 *
 * Unidades: 's' (segundos con décimas), 'mmss' (minutos y segundos; se guarda en segundos),
 *           'reps' (repeticiones), 'm' (metros).
 * tipo: 'menos' = menos es mejor (tiempos); 'mas' = más es mejor (repeticiones, segundos colgado…).
 *
 * Tabla de modo 'puntos': lista de [puntos, marca límite], del 10 hacia abajo.
 *   'menos': consigues esos puntos si tu marca es <= límite.  'mas': si es >= límite.
 *   Si no llegas a ningún tramo, 0 puntos.  `elimina`: marca a partir de la cual quedas fuera.
 */
window.BAREMOS = {
  /* URL pública para los enlaces que se comparten. */
  urlPublica: 'https://almacruzfit.es/calculadora-baremos-oposiciones/',

  cuerpos: {
    policia_nacional: {
      nombre: 'Policía Nacional',
      escala: 'Escala Básica',
      modo: 'puntos',
      verificado: true, // Copiado del anexo II (apartado B, sistema de calificación) el 25-12-2026
      convocatoria: 'Resolución de 7 de julio de 2026, de la Dirección General de la Policía',
      boe: 'BOE núm. 167, de 10 de julio de 2026 (BOE-A-2026-15055)',
      fuenteUrl: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-15055',
      fechaRevision: '25/12/2026',
      regla: { media: 5, ceroElimina: true },
      texto: 'Tres pruebas puntuadas de 0 a 10. Un 0 en cualquiera te deja fuera y necesitas una media de 5.',
      /* Anexo II, B) Sistema de calificación. Agilidad: 11,7 s o más (H) / 12,8 s o más (M) = 0 y elimina. */
      pruebas: {
        H: [
          { id: 'agilidad', nombre: 'Circuito de agilidad', unidad: 's', tipo: 'menos',
            tabla: [[10, 8.2], [9, 8.8], [8, 9.3], [7, 9.7], [6, 10.1], [5, 10.5], [4, 10.9], [3, 11.2], [2, 11.4], [1, 11.6]] },
          { id: 'dominadas', nombre: 'Dominadas', unidad: 'reps', tipo: 'mas',
            tabla: [[10, 17], [9, 16], [8, 15], [7, 14], [6, 12], [5, 10], [4, 8], [3, 7], [2, 6], [1, 5]] },
          { id: 'mil', nombre: 'Carrera de 1.000 m', unidad: 'mmss', tipo: 'menos',
            tabla: [[10, 174], [9, 180], [8, 186], [7, 192], [6, 198], [5, 204], [4, 210], [3, 216], [2, 222], [1, 228]] }
        ],
        M: [
          { id: 'agilidad', nombre: 'Circuito de agilidad', unidad: 's', tipo: 'menos',
            tabla: [[10, 9.3], [9, 9.8], [8, 10.3], [7, 10.8], [6, 11.2], [5, 11.6], [4, 12.0], [3, 12.3], [2, 12.5], [1, 12.7]] },
          { id: 'suspension', nombre: 'Suspensión en barra', unidad: 's', tipo: 'mas',
            tabla: [[10, 95], [9, 86], [8, 78], [7, 70], [6, 63], [5, 57], [4, 52], [3, 46], [2, 41], [1, 36]] },
          { id: 'mil', nombre: 'Carrera de 1.000 m', unidad: 'mmss', tipo: 'menos',
            tabla: [[10, 204], [9, 213], [8, 222], [7, 231], [6, 240], [5, 249], [4, 258], [3, 267], [2, 276], [1, 285]] }
        ]
      }
    },

    guardia_civil: {
      nombre: 'Guardia Civil',
      escala: 'Escala de Cabos y Guardias',
      modo: 'minimos',
      verificado: true, // Comparado con el apéndice II de BOE-A-2026-9982 el 25-12-2026
      convocatoria: 'Resolución 160/38243/2026, de 5 de mayo, de la Dirección General de la Guardia Civil',
      boe: 'BOE núm. 112, de 8 de mayo de 2026 (BOE-A-2026-9982)',
      fuenteUrl: 'https://www.boe.es/boe/dias/2026/05/08/pdfs/BOE-A-2026-9982.pdf',
      fechaRevision: '25/12/2026',
      texto: 'Apto o no apto: tienes que llegar a la marca mínima en todas las pruebas. Un solo fallo te deja fuera.',
      edades: ['Menos de 35 años', 'De 35 a 39 años', '40 años o más'],
      /* Apéndice II de la convocatoria de 2026 (iguales a las de 2025, BOE-A-2025-10521).
         «No superior» a la marca en tiempos; «no inferior» en extensiones. */
      pruebas: {
        H: [
          { id: 'r2', nombre: 'Carrera de 2.000 m', unidad: 'mmss', tipo: 'menos', minimos: [565, 588, 633] },
          { id: 'c1', nombre: 'Circuito de agilidad y coordinación', unidad: 's', tipo: 'menos', minimos: [14.0, 14.4, 15.1] },
          { id: 'p3', nombre: 'Extensiones de brazos', unidad: 'reps', tipo: 'mas', minimos: [16, 16, 14] },
          { id: 'o1', nombre: '50 m de natación', unidad: 's', tipo: 'menos', minimos: [70, 71, 73] }
        ],
        M: [
          { id: 'r2', nombre: 'Carrera de 2.000 m', unidad: 'mmss', tipo: 'menos', minimos: [674, 695, 769] },
          { id: 'c1', nombre: 'Circuito de agilidad y coordinación', unidad: 's', tipo: 'menos', minimos: [16.0, 16.4, 17.9] },
          { id: 'p3', nombre: 'Extensiones de brazos', unidad: 'reps', tipo: 'mas', minimos: [11, 11, 9] },
          { id: 'o1', nombre: '50 m de natación', unidad: 's', tipo: 'menos', minimos: [81, 83, 88] }
        ]
      }
    },

    bomberos: {
      nombre: 'Bomberos',
      modo: 'libre',
      verificado: true,
      texto: 'Cada servicio de bomberos (ayuntamiento, consorcio o comunidad) pone sus propias pruebas y marcas. Escribe las de tus bases y te digo cuánto margen tienes.'
    },

    policia_local: {
      nombre: 'Policía Local',
      modo: 'libre',
      verificado: true,
      texto: 'Las pruebas de Policía Local dependen de tu comunidad autónoma y de las bases de cada ayuntamiento. Escribe las de tu convocatoria y te digo cuánto margen tienes.'
    }
  }
};
