/* Alma Cruz — calculadora de baremos de oposiciones. Sin datos personales: todo se calcula en el navegador. */
(function () {
  'use strict';
  var B = window.BAREMOS;
  var raiz = document.querySelector('[data-baremos]');
  if (!B || !raiz) return;

  var WA = '34658937953';
  var $ = function (s, el) { return (el || raiz).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || raiz).querySelectorAll(s)); };

  var est = { cuerpo: 'policia_nacional', sexo: 'H', edad: 0, fecha: '', marcas: {}, libre: [] };

  /* ---------- utilidades ---------- */
  function num(v) {
    if (v === '' || v == null) return null;
    var n = Number(String(v).trim().replace(',', '.'));
    return isFinite(n) && n >= 0 ? n : null;
  }
  function mmss(seg) {
    seg = Math.round(seg);
    var m = Math.floor(seg / 60), s = seg % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function dec(n) { return String(Math.round(n * 100) / 100).replace('.', ','); }
  function fmt(v, u) {
    if (v == null) return '—';
    if (u === 'mmss') return mmss(v);
    if (u === 's') return dec(v) + ' s';
    if (u === 'm') return dec(v) + ' m';
    return dec(v) + (u === 'reps' ? ' rep.' : '');
  }
  function fmtDif(d, u) {
    if (u === 'mmss') return d >= 60 ? mmss(d) + ' min' : Math.round(d) + ' s';
    if (u === 's') return dec(d) + ' s';
    if (u === 'm') return dec(d) + ' m';
    return Math.ceil(d) + (Math.ceil(d) === 1 ? ' repetición' : ' repeticiones');
  }
  function semanasHasta(iso) {
    if (!iso) return null;
    var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    var ex = new Date(iso + 'T00:00:00');
    if (isNaN(ex)) return null;
    var dias = Math.round((ex - hoy) / 864e5);
    return dias > 0 ? Math.ceil(dias / 7) : 0;
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- campo de marca con − / + ---------- */
  function campo(id, unidad, valor, etiqueta) {
    var w = document.createElement('div');
    w.className = 'cb-campo';
    var paso = unidad === 's' ? 0.1 : 1;
    var html = '<button type="button" class="cb-paso" data-d="-1" aria-label="Restar">−</button>';
    if (unidad === 'mmss') {
      var m = valor != null ? Math.floor(valor / 60) : '', s = valor != null ? Math.round(valor % 60) : '';
      html += '<span class="cb-mmss"><input id="' + id + '" data-p="min" type="text" inputmode="numeric" pattern="[0-9]*" placeholder="min" value="' + m + '" aria-label="' + esc(etiqueta) + ', minutos">' +
        '<b>:</b><input data-p="seg" type="text" inputmode="numeric" pattern="[0-9]*" placeholder="seg" value="' + s + '" aria-label="' + esc(etiqueta) + ', segundos"></span>';
    } else {
      html += '<input id="' + id + '" type="text" inputmode="decimal" placeholder="' + (unidad === 's' ? '0,0' : '0') + '" value="' + (valor != null ? dec(valor) : '') + '" aria-label="' + esc(etiqueta) + '">';
    }
    html += '<button type="button" class="cb-paso" data-d="1" aria-label="Sumar">+</button>';
    w.innerHTML = html;
    w.leer = function () {
      if (unidad === 'mmss') {
        var mi = num($('[data-p="min"]', w).value), se = num($('[data-p="seg"]', w).value);
        if (mi == null && se == null) return null;
        if ((se || 0) >= 60) return null;
        return (mi || 0) * 60 + (se || 0);
      }
      return num($('input', w).value);
    };
    w.poner = function (v) {
      if (unidad === 'mmss') {
        $('[data-p="min"]', w).value = Math.floor(v / 60);
        $('[data-p="seg"]', w).value = Math.round(v % 60);
      } else {
        $('input', w).value = dec(v);
      }
    };
    $$('.cb-paso', w).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = w.leer();
        var n = Math.max(0, Math.round(((v == null ? 0 : v) + paso * Number(b.dataset.d)) * 10) / 10);
        w.poner(n);
        w.dispatchEvent(new Event('input', { bubbles: true }));
      });
    });
    return w;
  }

  /* ---------- cálculo ---------- */
  function puntosDe(v, p) {
    if (v == null) return null;
    if (p.elimina != null && (p.tipo === 'menos' ? v > p.elimina : v < p.elimina)) return 0;
    for (var i = 0; i < p.tabla.length; i++) {
      var t = p.tabla[i];
      if (p.tipo === 'menos' ? v <= t[1] : v >= t[1]) return t[0];
    }
    return 0;
  }
  function faltaPara(v, p, pts) {
    var t = p.tabla.filter(function (r) { return r[0] >= pts; }).pop();
    if (!t) return null;
    var d = p.tipo === 'menos' ? v - t[1] : t[1] - v;
    return d > 0 ? d : 0;
  }
  /* margen relativo: + = te sobra, - = te falta */
  function margen(v, min, tipo) {
    if (!min) return 0;
    return tipo === 'menos' ? (min - v) / min : (v - min) / min;
  }

  function evaluar() {
    var c = B.cuerpos[est.cuerpo];
    var modo = (c.modo !== 'libre' && !c.verificado) ? 'libre' : c.modo;
    var filas = [], estado = 'incompleto', cabeza = '', nota = null;

    if (modo === 'puntos') {
      var ps = c.pruebas[est.sexo] || [];
      filas = ps.map(function (p) {
        var v = est.marcas[p.id];
        var pts = puntosDe(v, p);
        var sig = pts != null && pts < 10 ? faltaPara(v, p, pts + 1) : null;
        var a5 = pts != null && pts < 5 ? faltaPara(v, p, 5) : null;
        return { nombre: p.nombre, unidad: p.unidad, tipo: p.tipo, v: v, pts: pts, nivel: pts == null ? null : pts === 0 ? 0 : pts < 5 ? 1 : pts < 7 ? 2 : 3,
          barra: pts == null ? 0 : pts / 10, falta: a5, falta5: true, sig: sig, peso: pts };
      });
      if (filas.length && filas.every(function (f) { return f.pts != null; })) {
        nota = filas.reduce(function (a, f) { return a + f.pts; }, 0) / filas.length;
        var cero = c.regla.ceroElimina && filas.some(function (f) { return f.pts === 0; });
        estado = cero || nota < c.regla.media ? 'no' : nota < c.regla.media + 1 ? 'justo' : 'si';
        cabeza = dec(Math.round(nota * 100) / 100);
      }
    } else if (modo === 'minimos') {
      var pm = c.pruebas[est.sexo] || [];
      filas = pm.map(function (p) {
        var v = est.marcas[p.id], min = p.minimos[est.edad];
        if (v == null) return { nombre: p.nombre, unidad: p.unidad, v: null, min: min, nivel: null, barra: 0 };
        var mg = margen(v, min, p.tipo);
        var d = p.tipo === 'menos' ? v - min : min - v;
        return { nombre: p.nombre, unidad: p.unidad, v: v, min: min, mg: mg, falta: d > 0 ? d : 0,
          nivel: mg < 0 ? 0 : mg < 0.03 ? 2 : 3, barra: Math.max(0.04, Math.min(1, 0.7 + mg * 3)), peso: mg };
      });
      if (filas.length && filas.every(function (f) { return f.v != null; })) {
        var fuera = filas.some(function (f) { return f.mg < 0; });
        var justo = filas.some(function (f) { return f.mg < 0.03; });
        estado = fuera ? 'no' : justo ? 'justo' : 'si';
        var ok = filas.filter(function (f) { return f.mg >= 0; }).length;
        cabeza = ok + '/' + filas.length;
      }
    } else {
      filas = est.libre.filter(function (r) { return r.nombre || r.v != null || r.min != null; }).map(function (r) {
        var nombre = r.nombre || 'Prueba sin nombre';
        if (r.v == null || r.min == null) return { nombre: nombre, unidad: r.unidad, v: r.v, min: r.min, nivel: null, barra: 0 };
        var mg = margen(r.v, r.min, r.tipo);
        var d = r.tipo === 'menos' ? r.v - r.min : r.min - r.v;
        return { nombre: nombre, unidad: r.unidad, v: r.v, min: r.min, mg: mg, falta: d > 0 ? d : 0,
          nivel: mg < 0 ? 0 : mg < 0.03 ? 2 : 3, barra: Math.max(0.04, Math.min(1, 0.7 + mg * 3)), peso: mg };
      });
      var llenas = filas.filter(function (f) { return f.nivel != null; });
      if (llenas.length && llenas.length === filas.length) {
        var f2 = llenas.some(function (f) { return f.mg < 0; });
        var j2 = llenas.some(function (f) { return f.mg < 0.03; });
        estado = f2 ? 'no' : j2 ? 'justo' : 'si';
        cabeza = llenas.filter(function (f) { return f.mg >= 0; }).length + '/' + llenas.length;
      }
    }

    var floja = null;
    filas.forEach(function (f) { if (f.peso != null && (floja == null || f.peso < floja.peso)) floja = f; });
    return { c: c, modo: modo, filas: filas, estado: estado, cabeza: cabeza, nota: nota, floja: floja, semanas: semanasHasta(est.fecha) };
  }

  /* ---------- pintar formulario ---------- */
  function pintarCampos() {
    var c = B.cuerpos[est.cuerpo];
    var modo = (c.modo !== 'libre' && !c.verificado) ? 'libre' : c.modo;
    var caja = $('[data-campos]');
    caja.innerHTML = '';

    var aviso = $('[data-aviso]');
    var txt = c.texto;
    if (c.modo !== 'libre' && !c.verificado) {
      txt = 'Estoy comprobando las marcas de ' + c.nombre + ' con el texto del BOE antes de ponerlas aquí. Mientras tanto, escribe las pruebas y las marcas de tus bases y te calculo el margen igual.';
    }
    aviso.textContent = txt;

    $('[data-edad-caja]').hidden = modo !== 'minimos';
    $('[data-sexo-caja]').hidden = modo === 'libre';

    if (modo === 'libre') {
      if (!est.libre.length) est.libre = [nuevaFila(), nuevaFila(), nuevaFila()];
      est.libre.forEach(function (r, i) { caja.appendChild(filaLibre(r, i)); });
      var mas = document.createElement('button');
      mas.type = 'button'; mas.className = 'btn btn-line cb-anadir'; mas.textContent = '+ Añadir prueba';
      mas.hidden = est.libre.length >= 6;
      mas.addEventListener('click', function () { est.libre.push(nuevaFila()); pintarCampos(); calcular(); });
      caja.appendChild(mas);
      return;
    }

    (c.pruebas[est.sexo] || []).forEach(function (p) {
      var d = document.createElement('div');
      d.className = 'cb-prueba';
      var pista = modo === 'minimos'
        ? 'Mínimo: ' + fmt(p.minimos[est.edad], p.unidad)
        : (p.unidad === 'mmss' ? 'min:seg' : p.unidad === 's' ? 'segundos' : 'repeticiones');
      d.innerHTML = '<label for="cb-' + p.id + '">' + esc(p.nombre) + ' <small>' + esc(pista) + '</small></label>';
      var f = campo('cb-' + p.id, p.unidad, est.marcas[p.id], p.nombre);
      f.addEventListener('input', function () { est.marcas[p.id] = f.leer(); calcular(); });
      d.appendChild(f);
      caja.appendChild(d);
    });
  }

  function nuevaFila() { return { nombre: '', unidad: 's', tipo: 'menos', v: null, min: null }; }

  function filaLibre(r, i) {
    var d = document.createElement('div');
    d.className = 'cb-prueba cb-libre';
    d.innerHTML =
      '<div class="cb-libre-cab">' +
        '<input class="cb-nombre" type="text" placeholder="Prueba ' + (i + 1) + ' (p. ej. 1.000 m)" value="' + esc(r.nombre) + '" aria-label="Nombre de la prueba ' + (i + 1) + '">' +
        '<button type="button" class="cb-quitar" aria-label="Quitar prueba ' + (i + 1) + '">×</button>' +
      '</div>' +
      '<div class="cb-libre-opc">' +
        '<select class="cb-unidad" aria-label="Cómo se mide">' +
          '<option value="s">Segundos</option><option value="mmss">Minutos y segundos</option>' +
          '<option value="reps">Repeticiones</option><option value="m">Metros</option></select>' +
        '<select class="cb-tipo" aria-label="Qué es mejor">' +
          '<option value="menos">Menos es mejor</option><option value="mas">Más es mejor</option></select>' +
      '</div>' +
      '<div class="cb-libre-marcas"><div><span class="cb-mini">Tu marca hoy</span></div><div><span class="cb-mini">Mínima de tus bases</span></div></div>';
    $('.cb-unidad', d).value = r.unidad;
    $('.cb-tipo', d).value = r.tipo;
    var cols = $$('.cb-libre-marcas > div', d);
    var fv = campo('cb-l' + i + 'v', r.unidad, r.v, (r.nombre || 'Prueba ' + (i + 1)) + ', tu marca');
    var fm = campo('cb-l' + i + 'm', r.unidad, r.min, (r.nombre || 'Prueba ' + (i + 1)) + ', mínima');
    cols[0].appendChild(fv); cols[1].appendChild(fm);
    fv.addEventListener('input', function () { r.v = fv.leer(); calcular(); });
    fm.addEventListener('input', function () { r.min = fm.leer(); calcular(); });
    $('.cb-nombre', d).addEventListener('input', function (e) { r.nombre = e.target.value.trim().slice(0, 60); calcular(); });
    $('.cb-unidad', d).addEventListener('change', function (e) {
      r.unidad = e.target.value;
      if (r.unidad === 'reps' || r.unidad === 'm') r.tipo = 'mas';
      if (r.unidad === 'mmss') r.tipo = 'menos';
      pintarCampos(); calcular();
    });
    $('.cb-tipo', d).addEventListener('change', function (e) { r.tipo = e.target.value; calcular(); });
    $('.cb-quitar', d).addEventListener('click', function () {
      est.libre.splice(i, 1);
      if (!est.libre.length) est.libre.push(nuevaFila());
      pintarCampos(); calcular();
    });
    return d;
  }

  /* ---------- pintar resultado ---------- */
  var ESTADOS = { si: 'Apto con margen', justo: 'Apto justo', no: 'Hoy no llegas' };

  function calcular() {
    var r = evaluar();
    var res = $('[data-res]');
    var vacio = $('[data-res-vacio]'), lleno = $('[data-res-lleno]');
    var hay = r.filas.some(function (f) { return f.nivel != null; });
    vacio.hidden = hay; lleno.hidden = !hay;
    guardarUrl();
    if (!hay) return;

    res.dataset.estado = r.estado;
    $('[data-r="estado"]').textContent = r.estado === 'incompleto' ? 'Te faltan marcas' : ESTADOS[r.estado];
    $('[data-r="cifra"]').textContent = r.estado === 'incompleto' ? '…' : r.cabeza;
    $('[data-r="cifra-tit"]').textContent = r.modo === 'puntos' ? 'Nota media orientativa' : 'Pruebas superadas';

    $('[data-r="barras"]').innerHTML = r.filas.map(function (f) {
      var dcha = f.nivel == null ? 'Sin marca' :
        r.modo === 'puntos' ? f.pts + ' / 10' :
        f.mg < 0 ? 'Faltan ' + fmtDif(f.falta, f.unidad) : 'Mínimo ' + fmt(f.min, f.unidad);
      return '<li data-n="' + (f.nivel == null ? '' : f.nivel) + '"><div class="cb-b-cab"><span>' + esc(f.nombre) +
        ' <small>' + fmt(f.v, f.unidad) + '</small></span><b>' + esc(dcha) + '</b></div><i style="--w:' + Math.round(f.barra * 100) + '%"></i></li>';
    }).join('');

    var diag = '';
    var fl = r.floja;
    if (fl) {
      if (r.modo === 'puntos') {
        diag = fl.pts < 5 && fl.falta != null
          ? 'Tu cuello de botella hoy es <b>' + esc(fl.nombre) + '</b>: te faltan <b>' + fmtDif(fl.falta, fl.unidad) + '</b> para llegar al 5.'
          : fl.pts < 10 && fl.sig != null
            ? 'Tu prueba más floja es <b>' + esc(fl.nombre) + '</b>. ' + (fl.tipo === 'menos' ? 'Si bajas <b>' + fmtDif(fl.sig, fl.unidad) + '</b>' : 'Con <b>' + fmtDif(fl.sig, fl.unidad) + '</b> más') + ' subes un punto.'
            : 'Vas con todo al máximo. Ahora toca mantenerlo hasta el día de la prueba.';
      } else {
        diag = fl.mg < 0
          ? 'Tu cuello de botella hoy es <b>' + esc(fl.nombre) + '</b>: te faltan <b>' + fmtDif(fl.falta, fl.unidad) + '</b> para la mínima.'
          : fl.mg < 0.03
            ? 'Llegas a todo, pero en <b>' + esc(fl.nombre) + '</b> tienes muy poco margen. Un mal día en el examen y te quedas fuera.'
            : 'Llegas a todas con margen. Tu prueba más ajustada es <b>' + esc(fl.nombre) + '</b>.';
      }
      if (r.c.modo === 'puntos' && fl.pts === 0) diag += ' Ojo: con un 0 en una prueba quedas fuera aunque la media salga bien.';
    }
    $('[data-r="diag"]').innerHTML = diag;

    var sem = $('[data-r="semanas"]');
    if (r.semanas == null) sem.innerHTML = 'Pon la fecha de tus pruebas y te digo cuántas semanas te quedan.';
    else if (r.semanas === 0) sem.innerHTML = 'La fecha que has puesto ya ha pasado o es hoy.';
    else sem.innerHTML = 'Te quedan <b>' + r.semanas + ' ' + (r.semanas === 1 ? 'semana' : 'semanas') + '</b> hasta las pruebas. ' +
      (r.semanas < 6 ? 'Es poco: hay que elegir muy bien qué entrenar.' : r.semanas < 12 ? 'Da para una fase específica y simulacros.' : 'Da para construir base antes de lo específico.');

    var fuente = $('[data-r="fuente"]');
    if (r.modo !== 'libre') {
      fuente.innerHTML = 'Marcas de la ' + esc(r.c.convocatoria) + ', ' + esc(r.c.boe) + '. <a href="' + esc(r.c.fuenteUrl) + '" target="_blank" rel="noopener">Ver bases oficiales</a>' +
        (r.c.fechaRevision ? '. Revisado el ' + esc(r.c.fechaRevision) : '') + '. Es una orientación: lo que vale es lo que publique tu convocatoria.';
    } else {
      fuente.textContent = 'Calculado con las marcas que has escrito tú. Compruébalas siempre con las bases de tu convocatoria.';
    }

    $('[data-r="wa"]').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(textoAlma(r));
    $('[data-r="compartir"]').href = 'https://wa.me/?text=' + encodeURIComponent(textoAmigo(r));
  }

  function lineaMarcas(r) {
    return r.filas.filter(function (f) { return f.v != null; }).map(function (f) { return f.nombre + ': ' + fmt(f.v, f.unidad); }).join(' | ');
  }
  function etiquetaCuerpo(r) {
    return r.c.nombre + (r.modo === 'libre' ? '' : ' (' + (est.sexo === 'M' ? 'mujer' : 'hombre') + ')');
  }
  function textoAlma(r) {
    var res = r.estado === 'incompleto' ? 'sin terminar' : (r.modo === 'puntos' ? r.cabeza + ' de media, ' : r.cabeza + ' pruebas, ') + ESTADOS[r.estado].toLowerCase();
    return 'Hola, Alma. He probado la calculadora de baremos para ' + etiquetaCuerpo(r) + '.\n' +
      'Mis marcas ahora: ' + (lineaMarcas(r) || '—') + '.\n' +
      'Resultado orientativo: ' + res + '.\n' +
      (r.floja ? 'Prueba más floja: ' + r.floja.nombre + '.\n' : '') +
      'Fecha de las pruebas: ' + (est.fecha ? est.fecha.split('-').reverse().join('/') : 'sin confirmar') + '.\n' +
      '¿Me cuentas cómo lo prepararías?';
  }
  function textoAmigo(r) {
    return 'Mira cómo voy para las físicas de ' + r.c.nombre + (r.floja ? ': mi punto flojo ahora mismo es ' + r.floja.nombre : '') +
      '. Prueba tus marcas aquí, sin dejar datos: ' + urlCompartir();
  }

  /* ---------- URL compartible (?cuerpo=…&sexo=…&edad=…) ---------- */
  function urlCompartir() {
    var q = 'cuerpo=' + est.cuerpo + (B.cuerpos[est.cuerpo].modo !== 'libre' ? '&sexo=' + est.sexo : '') +
      (B.cuerpos[est.cuerpo].modo === 'minimos' ? '&edad=' + est.edad : '');
    return B.urlPublica + '?' + q;
  }
  function guardarUrl() {
    if (!history.replaceState || location.protocol === 'file:') return;
    try {
      var u = new URL(location.href);
      u.search = urlCompartir().split('?')[1];
      history.replaceState(null, '', u);
    } catch (e) { /* vista previa sin permiso: no pasa nada */ }
  }
  function leerUrl() {
    var p = new URLSearchParams(location.search);
    if (Object.prototype.hasOwnProperty.call(B.cuerpos, p.get('cuerpo'))) est.cuerpo = p.get('cuerpo');
    if (p.get('sexo') === 'M' || p.get('sexo') === 'H') est.sexo = p.get('sexo');
    var e = Number(p.get('edad'));
    if (e >= 0 && e <= 2) est.edad = e;
  }

  /* ---------- eventos ---------- */
  function sincronizar() {
    $$('input[name="cuerpo"]').forEach(function (i) { i.checked = i.value === est.cuerpo; });
    $$('input[name="sexo"]').forEach(function (i) { i.checked = i.value === est.sexo; });
    var sel = $('[name="edad"]');
    sel.innerHTML = (B.cuerpos.guardia_civil.edades || []).map(function (t, i) { return '<option value="' + i + '">' + t + '</option>'; }).join('');
    sel.value = String(est.edad);
  }

  raiz.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'cuerpo') { est.cuerpo = t.value; est.marcas = {}; est.libre = []; pintarCampos(); calcular(); }
    else if (t.name === 'sexo') { est.sexo = t.value; est.marcas = {}; pintarCampos(); calcular(); }
    else if (t.name === 'edad') { est.edad = Number(t.value); pintarCampos(); calcular(); }
    else if (t.name === 'fecha') { est.fecha = t.value; calcular(); }
  });

  function pintarFichas() {
    var caja = document.querySelector('[data-fichas]');
    if (!caja) return;
    caja.innerHTML = Object.keys(B.cuerpos).map(function (k) {
      var c = B.cuerpos[k];
      var sello = c.modo === 'libre' ? '<span class="cb-sello libre">Sin tabla nacional</span>'
        : c.verificado ? '<span class="cb-sello ok">Baremo oficial cargado</span>'
        : '<span class="cb-sello rev">En revisión</span>';
      var cuerpo = c.modo === 'libre' ? '<p>' + esc(c.texto) + '</p>'
        : '<p>' + esc(c.escala) + '. ' + esc(c.texto) + '</p>' +
          '<p><b>Convocatoria:</b> ' + esc(c.convocatoria) + ', ' + esc(c.boe) + '.</p>' +
          '<p><a href="' + esc(c.fuenteUrl) + '" target="_blank" rel="noopener">Bases oficiales en el BOE</a>' +
          (c.fechaRevision ? ' · Revisado el ' + esc(c.fechaRevision) : '') + '</p>';
      return '<div class="cb-ficha">' + sello + '<h3>' + esc(c.nombre) + '</h3>' + cuerpo + '</div>';
    }).join('');
  }

  pintarFichas();
  leerUrl();
  sincronizar();
  pintarCampos();
  calcular();
})();
