/* Generador de ánimos y reconocimientos de Alma.
   Todo se dibuja en el propio móvil (canvas). No se guarda ni se envía nada a ningún servidor.
   Desde el panel se puede abrir con #motivo=dia-7&nombre=Lucía */
(function () {
  'use strict';
  var A = window.ANIMOS;
  var TODOS = A.hitos.concat(A.logros, [A.vuelta]);
  var porId = {}; TODOS.forEach(function (m) { porId[m.id] = m; });

  var ESTILOS = {
    oscuro:  { bg: '#09070C', tx: '#F4F2F7', tx2: '#A9A0B5', ac: '#D92B7B', ln: '#2A2236', sello: 'img/alma-cruz-sello-claro.svg', tri: 'img/triangulo-magenta.svg', medFondo: '#14101A', medTx: '#F4F2F7' },
    claro:   { bg: '#F5F3F7', tx: '#16111D', tx2: '#4A4255', ac: '#B81D65', ln: '#E2DCE8', sello: 'img/alma-cruz-sello-oscuro.svg', tri: 'img/triangulo-magenta.svg', medFondo: '#16111D', medTx: '#F4F2F7' },
    magenta: { bg: '#D92B7B', tx: '#FFFFFF', tx2: 'rgba(255,255,255,.82)', ac: '#2A0B1A', ln: 'rgba(255,255,255,.35)', sello: 'img/alma-cruz-sello-blanco.svg', tri: 'img/triangulo-blanco.svg', medFondo: '#2A0B1A', medTx: '#FFFFFF' }
  };
  var FORMATOS = {
    historia: { w: 1080, h: 1920, s: 1 },
    cuadrado: { w: 1080, h: 1080, s: 0.74 },
    a4:       { w: 2480, h: 3508, s: 2.1 },
    medalla:  { w: 1024, h: 1024, s: 1 }
  };
  var D = "'Alma Cruz Condensed'", M = 'Manrope';

  var $ = function (id) { return document.getElementById(id); };
  var lienzo = $('lienzo'), ctx = lienzo.getContext('2d');
  var imgs = {};
  var estado = { motivo: 'dia-7' };

  /* ---------- carga de letras e imágenes ---------- */
  function cargarImg(src) {
    return new Promise(function (ok) {
      var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src;
    });
  }
  var listo = Promise.all([
    document.fonts.load('900 100px ' + D), document.fonts.load('800 100px ' + D),
    document.fonts.load('500 40px ' + M), document.fonts.load('700 40px ' + M)
  ].concat(Object.keys(ESTILOS).reduce(function (l, k) {
    var e = ESTILOS[k];
    return l.concat([cargarImg(e.sello).then(function (i) { imgs[e.sello] = i; }), cargarImg(e.tri).then(function (i) { imgs[e.tri] = i; })]);
  }, [])));

  /* ---------- ayudas de texto ---------- */
  function fuente(peso, tam, fam) { ctx.font = peso + ' ' + Math.round(tam) + 'px ' + fam; }
  function espaciado(px) { ctx.letterSpacing = px ? Math.round(px) + 'px' : '0px'; }
  function partir(texto, ancho) {
    var palabras = String(texto).split(/\s+/).filter(Boolean), lineas = [], l = '';
    palabras.forEach(function (p) {
      var prueba = l ? l + ' ' + p : p;
      if (ctx.measureText(prueba).width > ancho && l) { lineas.push(l); l = p; } else l = prueba;
    });
    if (l) lineas.push(l);
    return lineas;
  }
  /* Busca el tamaño mayor (entre min y max) con el que el texto cabe en maxLineas. */
  function ajustar(texto, peso, fam, ancho, max, min, maxLineas) {
    for (var t = max; t >= min; t -= 2) {
      fuente(peso, t, fam);
      var ls = partir(texto, ancho);
      if (ls.length <= maxLineas && ls.every(function (x) { return ctx.measureText(x).width <= ancho; })) return { t: t, lineas: ls };
    }
    fuente(peso, min, fam);
    return { t: min, lineas: partir(texto, ancho) };
  }
  function fechaBonita(v) {
    if (!v) return '';
    var p = v.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  }
  /* La letra de Alma no tiene «º» ni «ª»: se escriben con letra normal. */
  function limpiarDisplay(t) { return String(t || '').replace(/º/g, 'O').replace(/ª/g, 'A').toUpperCase(); }

  /* ---------- piezas comunes ---------- */
  function dibujarSello(e, x, y, alto) {
    var i = imgs[e.sello]; if (!i) return;
    var ancho = alto * 5083.77 / 786;
    ctx.drawImage(i, x, y, ancho, alto);
  }
  function dibujarTriangulo(e, cx, cy, alto, alfa, giro) {
    var i = imgs[e.tri]; if (!i) return;
    var ancho = alto * 52.96 / 61;
    ctx.save(); ctx.globalAlpha = alfa; ctx.translate(cx, cy); ctx.rotate((giro == null ? -90 : giro) * Math.PI / 180);
    ctx.drawImage(i, -ancho / 2, -alto / 2, ancho, alto); ctx.restore();
  }
  function textoEnArco(txt, cx, cy, r, centro, arriba, tam) {
    fuente(900, tam, D); espaciado(tam * 0.14);
    var letras = txt.split(''), anchos = letras.map(function (c) { return ctx.measureText(c).width; });
    var total = anchos.reduce(function (a, b) { return a + b; }, 0);
    var ang = centro + (arriba ? -1 : 1) * (total / r) / 2;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    letras.forEach(function (c, k) {
      var paso = anchos[k] / r;
      var a = ang + (arriba ? 1 : -1) * paso / 2;
      ctx.save(); ctx.translate(cx + r * Math.cos(a), cy + r * Math.sin(a));
      ctx.rotate(a + (arriba ? Math.PI / 2 : -Math.PI / 2));
      ctx.fillText(c, 0, 0); ctx.restore();
      ang += (arriba ? 1 : -1) * paso;
    });
    espaciado(0); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }
  function dibujarMedalla(e, m, cx, cy, r) {
    ctx.save();
    ctx.fillStyle = e === ESTILOS.magenta ? '#FFFFFF' : e.ac;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = e.medFondo;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = e === ESTILOS.magenta ? '#FFFFFF' : e.ac; ctx.lineWidth = r * 0.018;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.56, 0, Math.PI * 2); ctx.stroke();
    var tri = imgs[ESTILOS.oscuro.tri];
    if (tri) { var h = r * 0.62, w = h * 52.96 / 61; ctx.save(); ctx.translate(cx, cy + r * 0.04); ctx.rotate(-Math.PI / 2); ctx.drawImage(tri, -w / 2, -h / 2, w, h); ctx.restore(); }
    ctx.fillStyle = e.medTx;
    var tam = r * 0.17, rt = r * 0.73;
    textoEnArco('ALMA CRUZ', cx, cy, rt, -Math.PI / 2, true, tam);
    var lab = limpiarDisplay(m.medalla || m.titulo);
    var t2 = tam; fuente(900, t2, D); espaciado(t2 * 0.14);
    while (ctx.measureText(lab).width > rt * 2.4 && t2 > r * 0.09) { t2 -= 1; fuente(900, t2, D); espaciado(t2 * 0.14); }
    textoEnArco(lab, cx, cy, rt, Math.PI / 2, false, t2);
    // dos puntos triangulares entre los textos
    ctx.fillStyle = e === ESTILOS.magenta ? '#FFFFFF' : e.ac;
    [Math.PI, 0].forEach(function (a) {
      var px = cx + rt * Math.cos(a), py = cy + rt * Math.sin(a), q = r * 0.045;
      ctx.beginPath(); ctx.moveTo(px, py - q); ctx.lineTo(px + q, py + q * 0.8); ctx.lineTo(px - q, py + q * 0.8); ctx.fill();
    });
    ctx.restore();
  }

  /* ---------- bloques que se apilan de arriba abajo ---------- */
  function bloqueTexto(o) { // {texto, peso, fam, tam, min, lineas, color, alto(=interlineado), esp, ancho, mayus}
    var txt = o.mayus ? limpiarDisplay(o.texto) : o.texto;
    espaciado(o.esp || 0);
    var r = ajustar(txt, o.peso, o.fam, o.ancho, o.tam, o.min || o.tam, o.lineas || 9);
    espaciado(0);
    var lh = r.t * o.alto;
    return {
      h: lh * r.lineas.length + (o.margen || 0),
      draw: function (x, y) {
        fuente(o.peso, r.t, o.fam); espaciado(o.esp || 0); ctx.fillStyle = o.color; ctx.textBaseline = 'top';
        r.lineas.forEach(function (l, k) { ctx.fillText(l, x, y + k * lh + (lh - r.t) / 2); });
        espaciado(0); ctx.textBaseline = 'alphabetic';
      }
    };
  }
  function bloqueRaya(color, w, h, margen) {
    return { h: h + margen, draw: function (x, y) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); } };
  }
  function hueco(h) { return { h: h, draw: function () {} }; }
  function apilar(bloques, x, arriba, abajo) {
    var total = bloques.reduce(function (a, b) { return a + b.h; }, 0);
    var y = arriba + Math.max(0, (abajo - arriba - total) / 2);
    bloques.forEach(function (b) { b.draw(x, y); y += b.h; });
  }

  /* ---------- piezas ---------- */
  function datos() {
    var m = porId[estado.motivo];
    return {
      m: m,
      nombre: $('f-nombre').value.trim(),
      titulo: $('f-titulo').value.trim() || m.titulo,
      detalle: $('f-detalle').value.trim(),
      frase: $('f-frase').value.trim(),
      fecha: fechaBonita($('f-fecha').value),
      e: ESTILOS[document.querySelector('input[name=estilo]:checked').value],
      f: document.querySelector('input[name=formato]:checked').value
    };
  }

  function fondo(e, W, H) { ctx.fillStyle = e.bg; ctx.fillRect(0, 0, W, H); }

  function pie(d, W, H, s, m, aviso) {
    var e = d.e, y = H - m - 40 * s;
    ctx.fillStyle = e.ln; ctx.fillRect(m, y - 34 * s, W - 2 * m, Math.max(2, 2 * s));
    fuente(600, 28 * s, M); ctx.fillStyle = e.tx2; ctx.textBaseline = 'top';
    ctx.fillText(d.fecha, m, y);
    ctx.textAlign = 'right'; ctx.fillText('almacruzfit.es', W - m, y); ctx.textAlign = 'left';
    if (aviso) { fuente(500, 21 * s, M); ctx.globalAlpha = .75; ctx.fillText('Reconocimiento personal de Alma Cruz a tu esfuerzo. No es un título oficial.', m, y + 44 * s); ctx.globalAlpha = 1; }
    ctx.textBaseline = 'alphabetic';
  }

  function diploma(d, W, H, s) {
    var e = d.e, m = Math.round(90 * s), ancho = W - 2 * m;
    fondo(e, W, H);
    dibujarTriangulo(e, W - 120 * s, H - 430 * s, 1000 * s, e === ESTILOS.magenta ? .10 : .06, -90);
    if (d.f === 'a4') { ctx.strokeStyle = e.ac; ctx.lineWidth = 6; ctx.strokeRect(60, 60, W - 120, H - 120); }
    dibujarSello(e, m, m + 30 * s, 56 * s);
    dibujarMedalla(e, d.m, W - m - 120 * s, m + 58 * s, 120 * s);
    var b = [];
    b.push(bloqueTexto({ texto: 'RECONOCIMIENTO PARA', peso: 700, fam: M, tam: 30 * s, alto: 1.2, esp: 7 * s, color: e.tx2, ancho: ancho, margen: 18 * s }));
    b.push(bloqueTexto({ texto: d.nombre || 'Tu nombre', peso: 900, fam: D, tam: 200 * s, min: 96 * s, lineas: 2, alto: .95, esp: 2 * s, color: e === ESTILOS.magenta ? '#FFFFFF' : e.ac, ancho: ancho, mayus: true, margen: 26 * s }));
    b.push(bloqueRaya(e === ESTILOS.magenta ? '#FFFFFF' : e.ac, 180 * s, 10 * s, 40 * s));
    b.push(bloqueTexto({ texto: d.titulo, peso: 900, fam: D, tam: 124 * s, min: 80 * s, lineas: 3, alto: .95, esp: 1 * s, color: e.tx, ancho: ancho, mayus: true, margen: 22 * s }));
    if (d.detalle) b.push(bloqueTexto({ texto: d.detalle, peso: 700, fam: M, tam: 38 * s, alto: 1.3, color: e.tx, ancho: ancho, margen: 10 * s }));
    if (d.frase) {
      b.push(hueco(30 * s));
      b.push(bloqueTexto({ texto: '«' + d.frase + '»', peso: 500, fam: M, tam: 42 * s, min: 32 * s, lineas: 5, alto: 1.4, color: e.tx2, ancho: ancho * 0.95, margen: 22 * s }));
      b.push(bloqueTexto({ texto: 'ALMA CRUZ', peso: 800, fam: D, tam: 46 * s, alto: 1, esp: 4 * s, color: e.tx, ancho: ancho }));
    }
    apilar(b, m, m + 260 * s, H - m - 120 * s);
    pie(d, W, H, s, m, d.f !== 'cuadrado');
  }

  /* Número grande con la unidad al lado («7 DÍAS», «12 SEMANAS»). */
  function bloqueNumero(e, mm, ancho, s) {
    var tn = 520 * s; fuente(900, tn, D);
    var wn = ctx.measureText(mm.numero).width;
    if (wn > ancho * 0.62) { tn = tn * ancho * 0.62 / wn; fuente(900, tn, D); wn = ctx.measureText(mm.numero).width; }
    var hueco = 34 * s, libre = ancho - wn - hueco, tu = 150 * s;
    fuente(900, tu, D); espaciado(5 * s);
    while (ctx.measureText(mm.unidad).width > libre && tu > 60 * s) { tu -= 2; fuente(900, tu, D); }
    espaciado(0);
    var alto = tn * 0.74;
    return { h: alto + 56 * s, draw: function (x, y) {
      var base = y + alto;
      fuente(900, tn, D); ctx.fillStyle = e === ESTILOS.magenta ? '#FFFFFF' : e.ac; ctx.textBaseline = 'alphabetic';
      ctx.fillText(mm.numero, x - tn * 0.02, base);
      fuente(900, tu, D); espaciado(5 * s); ctx.fillStyle = e.tx;
      ctx.fillText(mm.unidad, x + wn + hueco, base); espaciado(0);
    } };
  }

  function tarjeta(d, W, H, s) {
    var e = d.e, mm = d.m, m = Math.round(90 * s), ancho = W - 2 * m;
    fondo(e, W, H);
    if (mm.numero) dibujarTriangulo(e, W - 60 * s, H - 330 * s, 760 * s, e === ESTILOS.magenta ? .12 : .07, -90);
    dibujarSello(e, m, m + 30 * s, 56 * s);
    var b = [];
    if (d.nombre) b.push(bloqueTexto({ texto: d.nombre, peso: 700, fam: M, tam: 34 * s, alto: 1.2, esp: 8 * s, color: e.tx2, ancho: ancho, mayus: true, margen: 10 * s }));
    if (mm.numero) {
      b.push(bloqueNumero(e, mm, ancho, s));
    } else {
      b.push({ h: 360 * s, draw: function (x, y) { dibujarTriangulo(e, x + 150 * s, y + 150 * s, 330 * s, 1, -90); } });
      b.push(bloqueTexto({ texto: d.titulo, peso: 900, fam: D, tam: 150 * s, min: 90 * s, lineas: 3, alto: .95, esp: 2 * s, color: e.tx, ancho: ancho, mayus: true, margen: 46 * s }));
    }
    b.push(bloqueRaya(e === ESTILOS.magenta ? '#FFFFFF' : e.ac, 140 * s, 9 * s, 40 * s));
    if (d.frase) b.push(bloqueTexto({ texto: d.frase, peso: 600, fam: M, tam: 52 * s, min: 38 * s, lineas: 5, alto: 1.32, color: e.tx, ancho: ancho * 0.95, margen: 30 * s }));
    b.push(bloqueTexto({ texto: '— ALMA', peso: 800, fam: D, tam: 46 * s, alto: 1, esp: 4 * s, color: e.tx2, ancho: ancho }));
    apilar(b, m, m + 170 * s, H - m - 120 * s);
    pie(d, W, H, s, m, false);
  }

  function medallaSola(d, W) {
    ctx.clearRect(0, 0, W, W);
    dibujarMedalla(d.e, d.m, W / 2, W / 2, W * 0.47);
  }

  function dibujar() {
    var d = datos(), F = FORMATOS[d.f];
    if (d.f === 'a4' && d.m.tipo !== 'diploma') { d.f = 'historia'; F = FORMATOS.historia; }
    lienzo.width = F.w; lienzo.height = F.h;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (d.f === 'medalla') medallaSola(d, F.w);
    else if (d.m.tipo === 'diploma') diploma(d, F.w, F.h, F.s);
    else tarjeta(d, F.w, F.h, F.s);
    lienzo.classList.toggle('transparente', d.f === 'medalla');
    pintarMensajes(d);
  }

  /* ---------- mensajes de WhatsApp ---------- */
  function conNombre(t, n) {
    if (n) return t.replace(/\{nombre\}/g, n);
    return t.replace(/,?\s*\{nombre\}\s*,?\s*/g, ' ').replace(/\s+([.!?,])/g, '$1').replace(/^\s+|\s+$/g, '').replace(/^./, function (c) { return c.toUpperCase(); });
  }
  function pintarMensajes(d) {
    var ul = $('mensajes'); ul.innerHTML = '';
    d.m.mensajes.forEach(function (t) {
      var txt = conNombre(t, d.nombre.split(' ')[0]);
      var li = document.createElement('li');
      var p = document.createElement('p'); p.textContent = txt; li.appendChild(p);
      var bc = document.createElement('button'); bc.type = 'button'; bc.className = 'chico'; bc.textContent = 'Copiar';
      bc.onclick = function () { copiar(txt, bc); };
      var aw = document.createElement('a'); aw.className = 'chico wa'; aw.textContent = 'Abrir WhatsApp';
      aw.href = 'https://wa.me/?text=' + encodeURIComponent(txt); aw.target = '_blank'; aw.rel = 'noopener';
      var fila = document.createElement('div'); fila.className = 'fila'; fila.appendChild(bc); fila.appendChild(aw);
      li.appendChild(fila); ul.appendChild(li);
    });
  }
  function copiar(txt, boton) {
    var hecho = function () { var o = boton.textContent; boton.textContent = 'Copiado ✓'; setTimeout(function () { boton.textContent = o; }, 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(hecho, function () { viejo(); });
    else viejo();
    function viejo() { var t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); hecho(); } catch (e) {} t.remove(); }
  }

  /* ---------- guardar, enviar, imprimir ---------- */
  function nombreArchivo() {
    var d = datos();
    var base = (d.m.id + '-' + (d.nombre || 'alma-cruz')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return base + (d.f === 'medalla' ? '-medalla' : '') + '.png';
  }
  function blob() { return new Promise(function (ok) { lienzo.toBlob(ok, 'image/png'); }); }
  $('b-descargar').onclick = function () {
    blob().then(function (b) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombreArchivo();
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    });
  };
  $('b-enviar').onclick = function () {
    blob().then(function (b) {
      var f = new File([b], nombreArchivo(), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        navigator.share({ files: [f] }).catch(function () {});
      } else { $('b-descargar').click(); aviso('Tu navegador no deja enviar directamente: se ha descargado la imagen para que la adjuntes en WhatsApp.'); }
    });
  };
  $('b-imprimir').onclick = function () {
    var radio = document.querySelector('input[name=formato][value=a4]');
    if (!radio.checked) { radio.checked = true; dibujar(); }
    $('impresion').src = lienzo.toDataURL('image/png');
    setTimeout(function () { window.print(); }, 150);
  };
  function aviso(t) { var a = $('aviso'); a.textContent = t; a.hidden = false; setTimeout(function () { a.hidden = true; }, 6000); }

  /* ---------- formulario ---------- */
  function rellenar(id) {
    estado.motivo = id;
    var m = porId[id];
    $('f-titulo').value = m.titulo;
    $('f-detalle').value = m.detalle || '';
    $('f-frase').value = m.frase;
    $('campo-detalle').hidden = m.tipo !== 'diploma';
    $('campo-titulo').hidden = m.tipo !== 'diploma' && !!m.numero;
    $('tipo-pieza').textContent = m.tipo === 'diploma' ? 'Diploma (reconocimiento)' : 'Tarjeta de ánimo';
    $('op-a4').hidden = m.tipo !== 'diploma';
    if (m.tipo !== 'diploma' && document.querySelector('input[name=formato][value=a4]').checked) document.querySelector('input[name=formato][value=historia]').checked = true;
    $('b-imprimir').hidden = m.tipo !== 'diploma';
    document.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.id === id ? 'true' : 'false'); });
    dibujar();
  }
  function chips(lista, cont) {
    lista.forEach(function (m) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (m.tipo === 'diploma' ? ' gordo' : '');
      b.dataset.id = m.id; b.textContent = m.etiqueta + (m.tipo === 'diploma' ? ' ★' : '');
      b.onclick = function () { rellenar(m.id); };
      $(cont).appendChild(b);
    });
  }
  chips(A.hitos, 'chips-dias'); chips(A.logros, 'chips-logros'); chips([A.vuelta], 'chips-vuelta');

  var fr = $('frases');
  A.frases.forEach(function (t) {
    var li = document.createElement('li'); var p = document.createElement('p'); p.textContent = t; li.appendChild(p);
    var b1 = document.createElement('button'); b1.type = 'button'; b1.className = 'chico'; b1.textContent = 'Copiar'; b1.onclick = function () { copiar(t, b1); };
    var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'chico'; b2.textContent = 'Usar en la tarjeta';
    b2.onclick = function () { $('f-frase').value = t; dibujar(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    var fila = document.createElement('div'); fila.className = 'fila'; fila.appendChild(b1); fila.appendChild(b2); li.appendChild(fila);
    fr.appendChild(li);
  });

  var hoy = new Date();
  $('f-fecha').value = hoy.getFullYear() + '-' + String(hoy.getMonth() + 1).padStart(2, '0') + '-' + String(hoy.getDate()).padStart(2, '0');
  ['f-nombre', 'f-titulo', 'f-detalle', 'f-frase', 'f-fecha'].forEach(function (id) { $(id).addEventListener('input', dibujar); });
  document.querySelectorAll('input[name=estilo],input[name=formato]').forEach(function (r) { r.addEventListener('change', dibujar); });
  $('b-restaurar').onclick = function () { rellenar(estado.motivo); };

  /* #motivo=dia-7&nombre=Lucía (para abrirlo desde la ficha del cliente). Va detrás de #: no llega a ningún servidor. */
  function leerHash() {
    var q = new URLSearchParams(location.hash.slice(1));
    if (q.get('nombre')) $('f-nombre').value = q.get('nombre');
    if (q.get('estilo') && ESTILOS[q.get('estilo')]) document.querySelector('input[name=estilo][value=' + q.get('estilo') + ']').checked = true;
    if (q.get('formato') && FORMATOS[q.get('formato')]) document.querySelector('input[name=formato][value=' + q.get('formato') + ']').checked = true;
    return porId[q.get('motivo')] ? q.get('motivo') : 'dia-7';
  }
  listo.then(function () { rellenar(leerHash()); });
  window.ANIMOS.dibujar = dibujar;
  window.ANIMOS.listo = listo;
})();
