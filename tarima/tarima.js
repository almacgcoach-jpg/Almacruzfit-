/* La Tarima — Hoy, clientes, cobros, mensajes, ánimos y avisos de la web.
   La entrada, las solicitudes, los textos de la web, los testimonios y las visitas van en panel-web.js y estadisticas.js.
   Nada se envía solo: los botones de WhatsApp abren el mensaje escrito y lo manda Alma. */
(function(){
  'use strict';
  var T = window.AC.tarima, D = window.AC.datos, P = function(){ return window.AC.panel; };
  var DIA = 864e5;
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var hoja = $('#hoja'), hojaCuerpo = $('#hoja-cuerpo'), dlgBus = $('#buscar'), txtBus = $('#buscar-txt');

  var S = {clientes: [], movimientos: [], avisos: [], hechos: {}, ajustes: {}, notas: {}};
  var cargado = false, fichaAbierta = null, mesVisto = null, textoCli = '', filtroCli = 'Todos';

  /* ---------- utilidades ---------- */
  function esc(t){ return String(t == null ? '' : t).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function hoyISO(){ var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function iso(d){ return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dias(f){ if(!f) return 0; return Math.round((new Date(f + 'T12:00:00') - new Date(hoyISO() + 'T12:00:00')) / DIA); }
  function suma(f, n){ var a = new Date(f + 'T12:00:00'); a.setDate(a.getDate() + n); return iso(a); }
  function sumaMes(f, n){ var a = new Date(f + 'T12:00:00'), d = a.getDate(); a.setDate(1); a.setMonth(a.getMonth() + (n == null ? 1 : n)); a.setDate(Math.min(d, new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate())); return iso(a); }
  function fecha(f){ return f ? new Date(f + 'T12:00:00').toLocaleDateString('es-ES', {day: 'numeric', month: 'short'}) : '—'; }
  function cuando(n){ return n === 0 ? 'hoy' : n === 1 ? 'mañana' : n === -1 ? 'ayer' : n > 0 ? 'en ' + n + ' días' : 'hace ' + (-n) + ' días'; }
  function nombre1(n){ return String(n || '').trim().split(/\s+/)[0]; }
  function cli(id){ return S.clientes.filter(function(c){ return c.id === id; })[0]; }
  function sols(){ return (P() && P().solicitudes()) || []; }
  function sol(id){ return sols().filter(function(s){ return String(s.id) === String(id); })[0]; }
  function proxRevision(c){ return suma(c.ultima_revision || c.inicio, c.cada_dias || 14); }
  function finCompromiso(c){ return suma(c.inicio, 90); }
  function diasCon(c){ return -dias(c.inicio); }
  function edadHoras(f){ return Math.max(0, Math.round((Date.now() - new Date(f)) / 36e5)); }
  function mesActual(){ return hoyISO().slice(0, 7); }
  function euros(n){ return (Math.round((+n || 0) * 100) / 100).toLocaleString('es-ES') + ' €'; }
  function telWa(t){ var n = String(t || '').replace(/\D/g, ''); if(n.length === 9) n = '34' + n; return n; }
  function wa(tel, texto){ return 'https://wa.me/' + telWa(tel) + '?text=' + encodeURIComponent(texto); }

  /* ---------- avisos con deshacer ---------- */
  var tToast, deshacer = null;
  function avisa(txt, fnDeshacer){
    var t = $('#toast'); clearTimeout(tToast); deshacer = fnDeshacer || null;
    t.innerHTML = '<span>' + esc(txt) + '</span>' + (deshacer ? '<button type="button" id="deshacer">Deshacer</button>' : '');
    t.classList.add('ver'); tToast = setTimeout(function(){ t.classList.remove('ver'); deshacer = null; }, 5000);
  }
  function fallo(e){
    avisa('No se ha guardado' + (e && e.message ? ': ' + e.message : '') + '. Lo vuelvo a cargar.');
    recarga();
  }

  /* ---------- textos: plantillas y ánimos ---------- */
  var PLANTILLAS = [
    {id: 'solicitud', nombre: 'Responder a una solicitud', texto: 'Hola, {nombre}. Soy Alma. He leído lo que me cuentas en la web y creo que te puedo ayudar. ¿Te va bien que hablemos 10 minutos y te cuento cómo trabajo y el precio exacto?'},
    {id: 'bienvenida', nombre: 'Bienvenida', texto: '{nombre}, te doy la bienvenida al TEAM. En un rato te paso tu plan. Cualquier duda, me escribes aquí mismo.'},
    {id: 'revision', nombre: 'Toca revisión', texto: 'Hola, {nombre}. Toca revisión. Mándame cuando puedas tu peso medio, cómo has ido con los entrenos y qué tal el hambre y el descanso.'},
    {id: 'silencio', nombre: 'Lleva días sin escribir', texto: 'Hola, {nombre}. Hace unos días que no sé de ti. ¿Cómo vas? Si se ha complicado algo, lo ajustamos sin problema.'},
    {id: 'cobro', nombre: 'Recordatorio de pago', texto: 'Hola, {nombre}. Te recuerdo que el {dia} toca la cuota del mes ({cuota} €). Cualquier cosa, me dices.'},
    {id: 'renovacion', nombre: 'Fin de los 3 meses', texto: 'Hola, {nombre}. El {dia} cumples tus primeros 3 meses. ¿Te parece que hagamos balance y vemos cómo seguimos?'},
    {id: 'cumple', nombre: 'Cumpleaños', texto: '¡Feliz cumpleaños, {nombre}! Que este año sea el de tu mejor versión. Hoy toca disfrutar. Un abrazo, Alma'}
  ];
  function plantillas(){
    var o = S.ajustes.plantillas || {};
    return PLANTILLAS.map(function(p){ return {id: p.id, nombre: p.nombre, texto: o[p.id] || p.texto, cambiado: !!o[p.id]}; });
  }
  function plantilla(id, nombre, c, dia){
    var p = plantillas().filter(function(x){ return x.id === id; })[0]; if(!p) return '';
    return p.texto.replace(/\{nombre\}/g, nombre1(nombre)).replace(/\{cuota\}/g, c && c.cuota ? String(c.cuota) : '').replace(/\{dia\}/g, dia || '');
  }
  function hitos(){
    var base = (window.ANIMOS && ANIMOS.hitos) ? ANIMOS.hitos.map(function(h){ return {id: h.id, dia: h.dias, nombre: h.etiqueta, tipo: h.tipo, texto: h.mensajes[0]}; }) :
      [3, 7, 14, 21, 30, 45, 60, 84].map(function(n){ return {id: 'dia-' + n, dia: n, nombre: 'Día ' + n, texto: '{nombre}, ya llevas ' + n + ' días. Sigue así.'}; });
    var o = S.ajustes.hitos || {};
    return base.map(function(h){ var x = o[h.id] || {}; return {id: h.id, nombre: h.nombre, tipo: h.tipo, dia: x.dia || h.dia, on: x.on !== false, texto: x.texto || h.texto}; })
      .sort(function(a, b){ return a.dia - b.dia; });
  }
  function hitoPendiente(c){
    if(c.sin_animo || !c.inicio) return null;
    var n = diasCon(c), hecho = c.ultimo_hito || 0, h = null;
    hitos().forEach(function(x){ if(x.on && x.dia <= n && x.dia > hecho && n - x.dia <= 3) h = x; });
    return h;
  }
  function proxHito(c){ var n = diasCon(c); return hitos().filter(function(x){ return x.on && x.dia > n; })[0]; }
  function textoHito(h, c){ return h.texto.replace(/\{nombre\}/g, nombre1(c.nombre)); }

  /* ---------- cobros ---------- */
  function movDelMes(c, mes){ return S.movimientos.filter(function(m){ return m.cliente_id === c.id && m.fecha.slice(0, 7) === (mes || mesActual()) && !m.anulado_fecha; })[0]; }
  function estaCobrado(c){ return !!movDelMes(c); }

  /* ---------- cargar ---------- */
  function recarga(){
    var H = hoyISO();
    return Promise.all([
      T.lista('clientes', null, 'nombre'), T.lista('movimientos', null, 'fecha'), T.lista('avisos_web', null, 'desde'),
      T.lista('hechos', {fecha: H}), T.ajustes()
    ]).then(function(r){
      S.clientes = r[0]; S.movimientos = r[1]; S.avisos = r[2]; S.ajustes = r[4] || {};
      S.hechos = {}; r[3].forEach(function(h){ S.hechos[h.clave] = h.id; });
      cargado = true; pinta();
    }).catch(function(e){
      $('#hoy').innerHTML = '<p class="nada">No he podido cargar tus datos' + (e && e.message ? ' (' + esc(e.message) + ')' : '') + '. Revisa la conexión y vuelve a entrar.</p>';
    });
  }
  document.addEventListener('ac-panel-arranca', recarga);
  document.addEventListener('tarima-solicitudes', function(){ if(cargado) pinta(); });

  /* ============================================================ HOY */
  function tareasHoy(){
    var H = hoyISO(), t = [];
    sols().forEach(function(s){
      if(s.estado !== 'nueva') return;
      var hr = edadHoras(s.creado), que = s.tipo === 'guia' ? 'Ha pedido la guía' : s.tipo === 'reto' ? 'Se ha apuntado al reto' : 'Pide plaza';
      t.push({k: 'sol:' + s.id, tipo: 'sol', id: s.id, nombre: s.nombre, tel: s.telefono, sem: hr >= 24 ? 'rojo' : hr >= 12 ? 'naranja' : 'verde',
        sub: que + ' · hace ' + (hr < 1 ? 'un momento' : hr < 48 ? hr + ' h' : Math.round(hr / 24) + ' días'), texto: plantilla('solicitud', s.nombre), peso: hr});
    });
    S.clientes.forEach(function(c){
      var r = dias(proxRevision(c));
      if(r <= 0) t.push({k: 'rev:' + c.id, tipo: 'rev', id: c.id, nombre: c.nombre, tel: c.telefono, etq: c.etiqueta, sem: r < -3 ? 'rojo' : r < 0 ? 'naranja' : 'verde',
        sub: (r === 0 ? 'Le toca hoy' : 'Le tocaba ' + cuando(r)) + ' · cada ' + c.cada_dias + ' días', texto: plantilla('revision', c.nombre, c), peso: -r * 24});
      if(c.proximo_cobro && !estaCobrado(c)){
        var p = dias(c.proximo_cobro);
        if(p <= 3) t.push({k: 'cob:' + c.id, tipo: 'cob', id: c.id, nombre: c.nombre, tel: c.telefono, etq: c.etiqueta, sem: p < 0 ? 'rojo' : p === 0 ? 'naranja' : 'verde',
          sub: (c.cuota ? euros(c.cuota) + ' · ' : '') + (p < 0 ? 'venció ' : 'toca ') + cuando(p), texto: plantilla('cobro', c.nombre, c, fecha(c.proximo_cobro)), peso: -p * 24});
      }
      var u = -dias(c.ultimo_contacto || c.inicio);
      if(u >= 7 && r > 0) t.push({k: 'sil:' + c.id, tipo: 'sil', id: c.id, nombre: c.nombre, tel: c.telefono, etq: c.etiqueta, sem: u >= 10 ? 'rojo' : 'naranja', motivo: 'vuelta',
        sub: 'Sin hablar desde hace ' + u + ' días', texto: plantilla('silencio', c.nombre, c), peso: u * 24});
      var f = dias(finCompromiso(c));
      if(f >= 0 && f <= 10) t.push({k: 'fin:' + c.id, tipo: 'fin', id: c.id, nombre: c.nombre, tel: c.telefono, etq: c.etiqueta, sem: f <= 3 ? 'naranja' : 'verde',
        sub: 'Cumple 3 meses ' + cuando(f), texto: plantilla('renovacion', c.nombre, c, fecha(finCompromiso(c))), peso: 0});
      if(c.cumple){
        var cu = dias(H.slice(0, 4) + '-' + c.cumple); if(cu < 0) cu = dias((+H.slice(0, 4) + 1) + '-' + c.cumple);
        if(cu <= 7) t.push({k: 'cum:' + c.id, tipo: 'cum', id: c.id, nombre: c.nombre, tel: c.telefono, etq: c.etiqueta, sem: cu === 0 ? 'naranja' : 'gris',
          sub: cu === 0 ? 'Cumple años hoy' : 'Cumple ' + cuando(cu), texto: cu === 0 ? plantilla('cumple', c.nombre, c) : '', peso: 0, soloInfo: cu !== 0});
      }
    });
    S.clientes.forEach(function(c){
      var hi = hitoPendiente(c); if(!hi) return;
      var otras = t.filter(function(x){ return x.id === c.id && x.tipo !== 'cum' && !S.hechos[x.k]; });
      var rev = otras.filter(function(x){ return x.tipo === 'rev'; })[0];
      if(rev){ rev.texto = textoHito(hi, c) + '\n\n' + rev.texto; rev.sub += ' · y cumple «' + hi.nombre + '»: van juntos'; rev.motivo = hi.id; return; }
      if(otras.length) return; /* ya tiene otro aviso hoy: el ánimo espera */
      t.push({k: 'ani:' + c.id, tipo: 'ani', id: c.id, nombre: c.nombre, tel: c.telefono, etq: c.etiqueta, sem: 'verde', motivo: hi.id,
        sub: hi.nombre + (hi.tipo === 'diploma' ? ' · con diploma' : '') + ' · lleva ' + diasCon(c) + ' días contigo', texto: textoHito(hi, c), peso: 0});
    });
    return t;
  }
  var BLOQUES = [
    ['sol', 'Solicitudes nuevas', 'Gente que ha escrito desde la web. Verde: menos de 12 h. Rojo: más de un día esperando.'],
    ['rev', 'Revisiones', 'Según cada cuánto has elegido revisar a cada cliente.'],
    ['ani', 'Ánimo', 'Han llegado a un hito desde que empezaron. Si alguien está mal o con una lesión, sáltalo o apaga el ánimo en su ficha.'],
    ['cob', 'Cobros', 'Cuotas que vencen en los próximos 3 días o que no han llegado.'],
    ['sil', 'Llevan días sin escribir', 'Un mensaje a tiempo evita que lo dejen.'],
    ['fin', 'Cumplen sus 3 primeros meses', 'Buen momento para hacer balance y ver cómo seguir.'],
    ['cum', 'Cumpleaños', '']
  ];
  var ORDEN = {rojo: 0, naranja: 1, verde: 2, gris: 3};

  function pintaHoy(){
    var todas = tareasHoy(), pend = todas.filter(function(x){ return !S.hechos[x.k] && !x.soloInfo; });
    var urg = pend.filter(function(x){ return x.sem === 'rojo'; }).length, h = new Date().getHours();
    var f = new Date().toLocaleDateString('es-ES', {weekday: 'long', day: 'numeric', month: 'long'});
    var html = '<div class="tm-cabeza"><h1>' + (h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches') + ', Alma</h1><p>' + f.charAt(0).toUpperCase() + f.slice(1) + '</p></div>' +
      '<div class="resumen"><div><b>' + pend.length + '</b><small>Por hacer</small></div><div class="urg"><b>' + urg + '</b><small>Urgentes</small></div><div><b>' + Object.keys(S.hechos).length + '</b><small>Hechas hoy</small></div></div>';
    BLOQUES.forEach(function(b){
      var items = todas.filter(function(x){ return x.tipo === b[0] && !S.hechos[x.k]; }).sort(function(a, z){ return ORDEN[a.sem] - ORDEN[z.sem] || z.peso - a.peso; });
      if(!items.length) return;
      html += '<section class="bloque"><h2>' + b[1] + ' <small>' + items.length + '</small></h2>' + (b[2] ? '<p>' + b[2] + '</p>' : '') + '<ul class="lista">' + items.map(filaHoy).join('') + '</ul></section>';
    });
    if(!pend.length) html += S.clientes.length || sols().length ? '<p class="nada">Todo hecho por hoy. Buen trabajo.</p>' :
      '<p class="nada">Aún no hay nada. Cuando llegue una solicitud de la web o añadas a tus clientes en «Clientes», aquí verás cada día a quién le toca qué.</p>';
    var hk = todas.filter(function(x){ return S.hechos[x.k]; });
    if(hk.length) html += '<p class="hechas-tit">Hecho hoy</p><ul class="lista">' + hk.map(function(x){
      return '<li class="fila hecha"><span class="sem gris"></span><span class="quien"><b>' + esc(x.nombre) + '</b><small>' + esc(x.sub) + '</small></span>' +
        '<button class="btn-texto" type="button" data-reabrir="' + esc(x.k) + '">Volver a poner</button></li>';
    }).join('') + '</ul>';
    $('#hoy').innerHTML = html;
    var g = $('#g-hoy'); g.textContent = pend.length; g.hidden = !pend.length;
  }
  function filaHoy(x){
    var abre = x.tipo === 'sol' ? 'data-ir-sol="' + esc(x.id) + '"' : 'data-ficha="' + esc(x.id) + '"';
    var tarjeta = x.motivo && window.ANIMOS ? '<a class="btn btn-redondo" href="../animos/#motivo=' + encodeURIComponent(x.motivo) + '&nombre=' + encodeURIComponent(nombre1(x.nombre)) +
      '" target="_blank" rel="noopener" aria-label="Hacer su tarjeta" title="Hacer su tarjeta"><svg><use href="#i-med"/></svg></a>' : '';
    var ok = x.soloInfo ? '' : x.tipo === 'ani' ? '<button class="btn btn-redondo" type="button" data-hecho="' + esc(x.k) + '" aria-label="Saltar" title="Saltar"><svg><use href="#i-x"/></svg></button>' :
      '<button class="btn btn-redondo" type="button" data-hecho="' + esc(x.k) + '" aria-label="Hecho" title="' + (x.tipo === 'cob' ? 'Cobrado' : x.tipo === 'rev' ? 'Revisión hecha' : 'Hecho') + '"><svg><use href="#i-ok"/></svg></button>';
    return '<li class="fila' + (x.sem === 'rojo' ? ' urgente' : '') + '"><span class="sem ' + x.sem + '"></span>' +
      '<button class="quien" type="button" ' + abre + '><b>' + esc(x.nombre) + (x.etq ? '<span class="etq">' + esc(String(x.etq).replace(/^TEAM\s*/i, '')) + '</span>' : '') + '</b><small>' + esc(x.sub) + '</small></button>' +
      '<span class="acc">' + tarjeta + (x.texto ? '<a class="btn btn-main btn-redondo" href="' + wa(x.tel, x.texto) + '" target="_blank" rel="noopener" aria-label="Abrir WhatsApp con el mensaje escrito" data-tras="' + esc(x.k) + '"><svg><use href="#i-wa"/></svg></a>' : '') + ok + '</span></li>';
  }

  /* guarda cambios de un cliente y devuelve cómo deshacerlos */
  function cambiaCli(c, cambios){
    var antes = {}; Object.keys(cambios).forEach(function(k){ antes[k] = c[k] == null ? null : c[k]; });
    Object.assign(c, cambios);
    return {p: T.cambia('clientes', c.id, cambios).then(function(r){ if(r) Object.assign(c, r); }), antes: antes};
  }
  function apuntaHecho(k){
    S.hechos[k] = 'pendiente';
    return T.crea('hechos', {fecha: hoyISO(), clave: k}).then(function(r){ S.hechos[k] = r.id; });
  }
  function quitaHecho(k){ var id = S.hechos[k]; delete S.hechos[k]; return id && id !== 'pendiente' ? T.borra('hechos', id) : Promise.resolve(); }

  function marcaHecho(k, porWa){
    var p = k.split(':'), tipo = p[0], id = p.slice(1).join(':'), c = cli(id), H = hoyISO(), ops = [], vuelta = [];
    if(tipo === 'cob' && !porWa && c){ cobrar(c); return; }
    if(!(tipo === 'cob' && porWa)){ ops.push(apuntaHecho(k)); vuelta.push(function(){ return quitaHecho(k); }); }
    if(tipo === 'sol'){
      var s = sol(id);
      if(s){ var era = s.estado; s.estado = 'contactada'; ops.push(D.actualizarSolicitud(s.id, {estado: 'contactada'}));
        vuelta.push(function(){ s.estado = era; return D.actualizarSolicitud(s.id, {estado: era}); });
        P().repintaSolicitudes(); }
    }
    if(c){
      var cambios = {};
      if(porWa) cambios.ultimo_contacto = H;
      if(tipo === 'rev'){ cambios.ultima_revision = H; cambios.ultimo_contacto = H; }
      if(tipo === 'ani' || tipo === 'rev'){ var hp = hitoPendiente(c); if(hp) cambios.ultimo_hito = hp.dia; }
      if(Object.keys(cambios).length){ var r = cambiaCli(c, cambios); ops.push(r.p); vuelta.push(function(){ Object.assign(c, r.antes); return T.cambia('clientes', c.id, r.antes); }); }
      if(tipo === 'rev') ops.push(T.crea('notas_clientes', {cliente_id: c.id, fecha: H, texto: 'Revisión hecha.'}).then(function(n){ if(S.notas[c.id]) S.notas[c.id].unshift(n);
        vuelta.push(function(){ if(S.notas[c.id]) S.notas[c.id] = S.notas[c.id].filter(function(x){ return x.id !== n.id; }); return T.borra('notas_clientes', n.id); }); }));
    }
    pinta();
    Promise.all(ops).catch(fallo);
    var txt = tipo === 'cob' ? 'Recordatorio abierto en WhatsApp' : tipo === 'rev' ? 'Revisión apuntada' : tipo === 'sol' ? 'Pasa a «Contactada»' : tipo === 'ani' ? (porWa ? 'Ánimo apuntado' : 'Saltado') : 'Hecho';
    avisa(txt, vuelta.length ? function(){ Promise.all(vuelta.map(function(f){ return f(); })).then(pinta).catch(fallo); pinta(); P().repintaSolicitudes(); } : null);
  }
  function cobrar(c){
    if(estaCobrado(c)) return;
    var antes = c.proximo_cobro || null, sig = c.proximo_cobro ? sumaMes(c.proximo_cobro) : sumaMes(hoyISO());
    var m = {id: 'tmp' + Date.now(), cliente_id: c.id, nombre: c.nombre, importe: +c.cuota || 0, fecha: hoyISO(), antes: antes};
    S.movimientos.push(m); var r = cambiaCli(c, {proximo_cobro: sig}); pinta();
    var guardado = T.crea('movimientos', {cliente_id: c.id, nombre: c.nombre, importe: m.importe, fecha: m.fecha, antes: antes}).then(function(x){ Object.assign(m, x); pinta(); });
    Promise.all([guardado, r.p]).catch(fallo);
    avisa('Cobro apuntado: ' + euros(m.importe), function(){
      guardado.then(function(){ return anular(m, 'Deshecho al momento'); }).catch(fallo);
    });
  }
  function anular(m, motivo){
    var c = cli(m.cliente_id), cambios = {anulado_fecha: hoyISO(), anulado_motivo: motivo};
    Object.assign(m, cambios);
    var ops = [T.cambia('movimientos', m.id, cambios)];
    if(c && m.antes !== undefined){ ops.push(cambiaCli(c, {proximo_cobro: m.antes}).p); }
    pinta(); return Promise.all(ops).catch(fallo);
  }

  /* ============================================================ CLIENTES */
  var ETIQUETAS = ['TEAM ONLINE', 'TEAM MADRID', 'TEAM SEVILLA', 'TEAM OPOS'];
  function pintaClientes(){
    var etqs = ['Todos'].concat(S.clientes.map(function(c){ return c.etiqueta; }).filter(function(v, i, a){ return v && a.indexOf(v) === i; }).sort());
    if(etqs.indexOf(filtroCli) < 0) filtroCli = 'Todos';
    $('#clientes').innerHTML = '<div class="tm-cabeza"><h1>Clientes</h1><p>' + (S.clientes.length ? S.clientes.length + ' en total. Las etiquetas son las de tu WhatsApp.' : 'Aún no hay ninguno. Añade a quien ya llevas o pasa una solicitud a cliente.') + '</p></div>' +
      (S.clientes.length ? '<input type="search" id="cli-txt" placeholder="Buscar por nombre" value="' + esc(textoCli) + '" aria-label="Buscar cliente" style="margin-bottom:10px">' +
      '<div class="tm-chips">' + etqs.map(function(e){ return '<button class="tm-chip" type="button" data-fcli="' + esc(e) + '" aria-pressed="' + (filtroCli === e) + '">' + esc(e) + '</button>'; }).join('') + '</div>' : '') +
      '<ul class="lista" id="cli-lista"></ul><div class="pie-hoja"><button class="btn btn-main" type="button" data-nuevo>Añadir cliente</button>' +
      (S.clientes.length ? '<button class="btn" type="button" data-csv="clientes">Descargar copia (Excel)</button>' : '') + '</div>';
    pintaListaCli();
  }
  function pintaListaCli(){
    var q = textoCli.toLowerCase(), caja = $('#cli-lista'); if(!caja) return;
    var l = S.clientes.filter(function(c){ return (filtroCli === 'Todos' || c.etiqueta === filtroCli) && String(c.nombre).toLowerCase().indexOf(q) > -1; })
      .sort(function(a, b){ return proxRevision(a) < proxRevision(b) ? -1 : 1; });
    caja.innerHTML = l.map(function(c){
      var r = dias(proxRevision(c));
      return '<li class="fila"><span class="sem ' + (r < -3 ? 'rojo' : r <= 0 ? 'naranja' : 'gris') + '"></span><button class="quien" type="button" data-ficha="' + esc(c.id) + '"><b>' + esc(c.nombre) +
        (c.etiqueta ? '<span class="etq">' + esc(c.etiqueta.replace(/^TEAM\s*/i, '')) + '</span>' : '') + '</b><small>' + esc(c.plan || 'Sin plan') + ' · revisión ' + cuando(r) + '</small></button>' +
        '<svg aria-hidden="true" style="color:var(--humo)"><use href="#i-fl"/></svg></li>';
    }).join('') || (S.clientes.length ? '<li class="nada">Nadie con ese nombre.</li>' : '');
  }
  function cargaNotas(c){
    if(S.notas[c.id]) return Promise.resolve(S.notas[c.id]);
    return T.lista('notas_clientes', {cliente_id: c.id}, 'fecha').then(function(l){ S.notas[c.id] = l.reverse(); return S.notas[c.id]; });
  }
  function opciones(lista, actual){ return lista.map(function(v){ var o = Array.isArray(v) ? v : [v, v]; return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(actual) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  var CADA = [[7, '7 días'], [10, '10 días'], [14, '14 días'], [21, '21 días'], [30, '30 días']];
  function cumpleTxt(c){ return c.cumple ? c.cumple.slice(3) + '/' + c.cumple.slice(0, 2) : ''; }
  function camposCliente(c, pre){
    c = c || {}; pre = pre || {};
    var v = function(k, d){ return c[k] != null ? c[k] : (pre[k] != null ? pre[k] : (d == null ? '' : d)); };
    return '<label for="n-nombre">Nombre *</label><input id="n-nombre" name="nombre" type="text" maxlength="120" required value="' + esc(v('nombre')) + '">' +
      '<label for="n-tel">WhatsApp *</label><input id="n-tel" name="telefono" type="tel" inputmode="tel" maxlength="40" required value="' + esc(v('telefono')) + '">' +
      '<div class="dos"><div><label for="n-plan">Plan</label><select id="n-plan" name="plan">' + opciones(['Entrenamiento', 'Nutrición', 'Pack'], v('plan', 'Pack')) + '</select></div>' +
      '<div><label for="n-cuota">Cuota al mes (€)</label><input id="n-cuota" name="cuota" type="number" inputmode="decimal" min="0" step="0.01" value="' + esc(v('cuota')) + '"></div></div>' +
      '<label for="n-etq">Etiqueta</label><input id="n-etq" name="etiqueta" type="text" list="etiquetas" maxlength="40" value="' + esc(v('etiqueta', 'TEAM ONLINE')) + '">' +
      '<datalist id="etiquetas">' + ETIQUETAS.concat(S.clientes.map(function(x){ return x.etiqueta; })).filter(function(x, i, a){ return x && a.indexOf(x) === i; }).map(function(x){ return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>' +
      '<div class="dos"><div><label for="n-inicio">Empezó el</label><input id="n-inicio" name="inicio" type="date" value="' + esc(v('inicio', hoyISO())) + '"></div>' +
      '<div><label for="n-cobro">Próximo cobro</label><input id="n-cobro" name="proximo_cobro" type="date" value="' + esc(v('proximo_cobro', sumaMes(hoyISO()))) + '"></div></div>' +
      '<div class="dos"><div><label for="n-cada">Revisar cada</label><select id="n-cada" name="cada_dias">' + opciones(CADA, v('cada_dias', 14)) + '</select></div>' +
      '<div><label for="n-cumple">Cumpleaños (día/mes)</label><input id="n-cumple" name="cumple" type="text" inputmode="numeric" placeholder="15/03" maxlength="5" value="' + esc(cumpleTxt(c)) + '"></div></div>' +
      '<label for="n-ten">A tener en cuenta</label><input id="n-ten" name="tener_en_cuenta" type="text" maxlength="140" placeholder="Ej.: entrena por la mañana" value="' + esc(v('tener_en_cuenta')) + '">' +
      '<p class="ayuda">Una línea, sin diagnósticos ni informes médicos. Lo demás sigue en tu WhatsApp.</p>' +
      '<label class="check"><input name="animo" type="checkbox"' + (v('sin_animo') === true ? '' : ' checked') + '> Mensajes de ánimo por los días que lleva</label>';
  }
  function leeForm(f){
    var e = function(n){ return f.elements[n]; }, err = null, cu = e('cumple').value.trim(), cumple = null;
    if(cu){ var m = cu.match(/^(\d{1,2})\s*[\/\-.]\s*(\d{1,2})$/); if(!m || +m[1] < 1 || +m[1] > 31 || +m[2] < 1 || +m[2] > 12) err = ['cumple', 'El cumpleaños va como día/mes, por ejemplo 15/03.']; else cumple = String(m[2]).padStart(2, '0') + '-' + String(m[1]).padStart(2, '0'); }
    if(!e('telefono').value.trim()) err = ['telefono', 'Falta el WhatsApp: lo necesito para abrir sus mensajes.'];
    if(!e('nombre').value.trim()) err = ['nombre', 'Falta el nombre.'];
    if(err) return {err: err};
    return {d: {nombre: e('nombre').value.trim(), telefono: e('telefono').value.trim(), plan: e('plan').value, cuota: e('cuota').value === '' ? null : +e('cuota').value,
      etiqueta: e('etiqueta').value.trim().toUpperCase() || null, inicio: e('inicio').value || hoyISO(), proximo_cobro: e('proximo_cobro').value || null,
      cada_dias: +e('cada_dias').value, cumple: cumple, tener_en_cuenta: e('tener_en_cuenta').value.trim() || null, sin_animo: !e('animo').checked}};
  }
  function abreFicha(id){
    var c = cli(id); if(!c) return; fichaAbierta = id;
    var r = dias(proxRevision(c)), cobrado = estaCobrado(c), ph = proxHito(c), notas = S.notas[c.id];
    hojaCuerpo.innerHTML = '<div class="hoja-cab"><div><h2>' + esc(c.nombre) + '</h2><p class="ayuda">' + esc([c.etiqueta, c.telefono].filter(Boolean).join(' · ')) + '</p></div>' +
      '<button class="btn-icono" type="button" data-cerrar aria-label="Cerrar"><svg><use href="#i-x"/></svg></button></div>' +
      '<div class="pie-hoja" style="margin:0"><a class="btn btn-main" href="' + wa(c.telefono, 'Hola, ' + nombre1(c.nombre) + '. ') + '" target="_blank" rel="noopener" data-contacto="' + esc(c.id) + '"><svg><use href="#i-wa"/></svg>WhatsApp</a>' +
      '<button class="btn" type="button" data-hecho="rev:' + esc(c.id) + '">Revisión hecha</button>' + (cobrado ? '' : '<button class="btn" type="button" data-hecho="cob:' + esc(c.id) + '">Cobrado</button>') + '</div>' +
      '<div class="datos">' +
        '<div><small>Plan</small><b>' + esc(c.plan || '—') + (c.cuota ? ' · ' + euros(c.cuota) + '/mes' : '') + '</b></div>' +
        '<div><small>Lleva contigo</small><b>' + diasCon(c) + ' días</b></div>' +
        '<div><small>Próxima revisión</small><b>' + fecha(proxRevision(c)) + ' (' + cuando(r) + ')</b></div>' +
        '<div><small>Último contacto</small><b>' + (c.ultimo_contacto ? cuando(dias(c.ultimo_contacto)) : '—') + '</b></div>' +
        '<div><small>Este mes</small><b>' + (cobrado ? 'Cobrado' : c.proximo_cobro ? 'Pendiente · ' + fecha(c.proximo_cobro) : 'Sin fecha de cobro') + '</b></div>' +
        '<div><small>Ánimo</small><b>' + (c.sin_animo ? 'Apagado' : ph ? ph.nombre + ' ' + cuando(ph.dia - diasCon(c)) : 'Sin más hitos') + '</b></div>' +
      '</div>' +
      (c.tener_en_cuenta ? '<div class="salud"><small>A tener en cuenta</small>' + esc(c.tener_en_cuenta) + '</div>' : '') +
      '<label for="nota-txt">Apuntar algo</label><textarea id="nota-txt" maxlength="1000" placeholder="Ej.: baja 0,8 kg de media, subimos carga en sentadilla"></textarea>' +
      '<div class="pie-hoja"><button class="btn btn-main" type="button" data-nota="' + esc(c.id) + '">Guardar nota</button></div>' +
      '<label>Historial</label><ul class="historial">' + (notas ? (notas.length ? notas.map(function(n){ return '<li><small>' + fecha(n.fecha) + '</small>' + esc(n.texto) + '</li>'; }).join('') : '<li>Aún no hay notas.</li>') : '<li>Cargando…</li>') + '</ul>' +
      '<details class="editar"><summary>Cambiar sus datos</summary><form id="f-cliente" data-id="' + esc(c.id) + '" novalidate>' + camposCliente(c) +
        '<p class="ayuda mal" id="n-error" role="alert"></p><div class="pie-hoja"><button class="btn btn-main" type="submit">Guardar cambios</button></div></form>' +
        '<div class="pie-hoja"><button class="btn btn-peligro" type="button" data-borrar-cli="' + esc(c.id) + '">Borrar cliente</button></div>' +
        '<p class="ayuda">Si te pide que borres sus datos, usa este botón: borra la ficha y sus notas. Sus cobros se quedan, con su nombre, para que las cuentas cuadren.</p></details>';
    if(!hoja.open) hoja.showModal();
    if(!notas) cargaNotas(c).then(function(){ if(hoja.open && fichaAbierta === id) abreFicha(id); }).catch(function(){});
  }
  function abreNuevo(pre){
    fichaAbierta = null; pre = pre || {};
    hojaCuerpo.innerHTML = '<div class="hoja-cab"><h2>Nuevo cliente</h2><button class="btn-icono" type="button" data-cerrar aria-label="Cerrar"><svg><use href="#i-x"/></svg></button></div>' +
      '<form id="f-cliente" data-sol="' + esc(pre.solicitud_id || '') + '" data-nota="' + esc(pre.nota || '') + '" novalidate>' + camposCliente(null, pre) +
      '<p class="ayuda mal" id="n-error" role="alert"></p><div class="pie-hoja"><button class="btn btn-main" type="submit">Guardar cliente</button></div>' +
      '<p class="ayuda">Solo son obligatorios el nombre y el WhatsApp. Lo demás se completa cuando quieras.</p></form>';
    if(!hoja.open) hoja.showModal();
    setTimeout(function(){ var n = $('#n-nombre'); if(n && !n.value) n.focus(); }, 60);
  }
  /* «Crear su ficha de cliente» desde una solicitud marcada como cliente (lo pide panel-web.js) */
  window.AC.clientesPanel = {
    tieneFicha: function(s){ return S.clientes.some(function(c){ return String(c.solicitud_id) === String(s.id); }); },
    desdeSolicitud: function(s){
      var c = S.clientes.filter(function(x){ return String(x.solicitud_id) === String(s.id); })[0];
      if(c) return abreFicha(c.id);
      abreNuevo({nombre: s.nombre, telefono: s.telefono, solicitud_id: s.id, etiqueta: s.modalidad === 'madrid' ? 'TEAM MADRID' : s.modalidad === 'sevilla' ? 'TEAM SEVILLA' : s.objetivo === 'oposicion' ? 'TEAM OPOS' : 'TEAM ONLINE',
        nota: 'Viene de la web' + (s.situacion ? ': ' + String(s.situacion).slice(0, 900) : '.')});
    },
    hayCambios: function(){ return false; },
    descartar: function(){}
  };

  /* ============================================================ COBROS */
  function pintaCobros(){
    var mes = mesVisto || mesActual(), esEste = mes === mesActual();
    var nom = new Date(mes + '-15T12:00:00').toLocaleDateString('es-ES', {month: 'long', year: esEste ? undefined : 'numeric'});
    var movs = S.movimientos.filter(function(m){ return m.fecha.slice(0, 7) === mes; }).sort(function(a, b){ return a.fecha < b.fecha ? 1 : -1; });
    var hecho = movs.filter(function(m){ return !m.anulado_fecha; }).reduce(function(a, m){ return a + (+m.importe || 0); }, 0);
    var pend = esEste ? S.clientes.filter(function(c){ return !estaCobrado(c) && c.proximo_cobro && c.proximo_cobro.slice(0, 7) <= mes; }).sort(function(a, b){ return a.proximo_cobro < b.proximo_cobro ? -1 : 1; }) : [];
    var falta = pend.reduce(function(a, c){ return a + (+c.cuota || 0); }, 0), total = hecho + falta;
    $('#cobros').innerHTML = '<div class="tm-cabeza"><h1>Cobros de ' + nom + '</h1><p>Solo para saber quién ha pagado. No hace facturas ni mueve dinero.</p></div>' +
      '<div class="tm-chips"><button class="tm-chip" type="button" data-mes="-1">‹ Mes anterior</button>' + (esEste ? '' : '<button class="tm-chip" type="button" data-mes="0">Este mes</button><button class="tm-chip" type="button" data-mes="1">Mes siguiente ›</button>') + '</div>' +
      '<div class="cifras"><div><b>' + euros(hecho) + '</b><small>Cobrado</small></div><div><b>' + euros(falta) + '</b><small>' + (esEste ? 'Falta por cobrar' : 'Pendiente (solo en el mes actual)') + '</small></div>' +
      '<div class="barra-cobro"><i style="width:' + (total ? Math.round(hecho / total * 100) : 0) + '%"></i></div></div>' +
      (esEste ? '<section class="bloque"><h2>Pendientes <small>' + pend.length + '</small></h2>' + (pend.length ? '<ul class="lista">' + pend.map(function(c){
        var p = dias(c.proximo_cobro);
        return '<li class="fila' + (p < 0 ? ' urgente' : '') + '"><span class="sem ' + (p < 0 ? 'rojo' : p <= 3 ? 'naranja' : 'gris') + '"></span>' +
          '<button class="quien" type="button" data-ficha="' + esc(c.id) + '"><b>' + esc(c.nombre) + '</b><small>' + (c.cuota ? euros(c.cuota) + ' · ' : 'Sin cuota · ') + (p < 0 ? 'venció ' : 'toca ') + cuando(p) + '</small></button>' +
          '<span class="acc"><a class="btn btn-main btn-redondo" href="' + wa(c.telefono, plantilla('cobro', c.nombre, c, fecha(c.proximo_cobro))) + '" target="_blank" rel="noopener" aria-label="Recordar el pago por WhatsApp" data-contacto="' + esc(c.id) + '"><svg><use href="#i-wa"/></svg></a>' +
          '<button class="btn" type="button" data-hecho="cob:' + esc(c.id) + '">Cobrado</button></span></li>';
      }).join('') + '</ul>' : '<p class="nada">Nadie pendiente este mes.</p>') + '</section>' : '') +
      '<section class="bloque"><h2>Movimientos <small>' + movs.length + '</small></h2><p>Un cobro mal apuntado no se borra: se anula con su motivo y queda aquí, para que las cuentas siempre cuadren.</p>' +
      (movs.length ? '<div class="lista">' + movs.map(function(m){
        return '<div class="mov' + (m.anulado_fecha ? ' anulado' : '') + '"><b>' + esc(m.nombre) + '</b><span class="imp">' + (m.anulado_fecha ? '' : '+') + euros(m.importe) + '</span>' +
          '<small>Cobrado el ' + fecha(m.fecha) + (m.anulado_fecha ? ' · anulado el ' + fecha(m.anulado_fecha) : '') + '</small>' +
          (m.anulado_fecha ? '<span></span><span class="motivo">Motivo: ' + esc(m.anulado_motivo) + '</span>' : '<button class="btn-texto" type="button" data-anular="' + esc(m.id) + '" style="justify-self:end;padding:0">Anular</button>') + '</div>';
      }).join('') + '</div>' : '<p class="nada">Sin movimientos este mes.</p>') + '</section>' +
      (S.movimientos.length ? '<div class="pie-hoja"><button class="btn" type="button" data-csv="cobros">Descargar todos los cobros (Excel)</button></div>' : '');
  }
  function abreAnular(id){
    var m = S.movimientos.filter(function(x){ return x.id === id; })[0]; if(!m) return;
    hojaCuerpo.innerHTML = '<div class="hoja-cab"><h2>Anular cobro</h2><button class="btn-icono" type="button" data-cerrar aria-label="Cerrar"><svg><use href="#i-x"/></svg></button></div>' +
      '<p>' + esc(m.nombre) + ' · ' + euros(m.importe) + ' · ' + fecha(m.fecha) + '</p>' +
      '<label for="an-mot">Motivo *</label><select id="an-mot"><option>Lo marqué por error</option><option>Me lo ha devuelto el banco</option><option>Le he devuelto el dinero</option><option value="otro">Otro</option></select>' +
      '<input id="an-otro" type="text" maxlength="200" placeholder="Escribe el motivo" hidden style="margin-top:8px"><p class="ayuda mal" id="an-error" role="alert"></p>' +
      '<div class="pie-hoja"><button class="btn btn-main" type="button" data-confirmar-anular="' + esc(m.id) + '">Anular cobro</button></div>' +
      '<p class="ayuda">No se borra: queda tachado con la fecha y el motivo, y vuelve a salir como pendiente.</p>';
    fichaAbierta = null; hoja.showModal();
  }

  /* ============================================================ MENSAJES */
  function pintaMensajes(){
    var hs = hitos();
    $('#mensajes').innerHTML = '<div class="tm-cabeza"><h1>Mensajes</h1><p>Los textos que salen ya escritos al tocar el botón de WhatsApp. Siempre los mandas tú: La Tarima no envía nada sola.</p></div>' +
      '<div class="lista">' + plantillas().map(function(p){
        return '<article class="plantilla"><h3>' + esc(p.nombre) + '</h3><p>' + esc(p.texto).replace(/\{(\w+)\}/g, '<span class="var">{$1}</span>') + '</p>' +
          '<button class="btn" type="button" data-editar="' + p.id + '">Cambiar texto</button></article>';
      }).join('') + '</div><p class="ayuda" style="margin-top:12px"><span class="var">{nombre}</span> pone su nombre, <span class="var">{cuota}</span> lo que paga y <span class="var">{dia}</span> la fecha.</p>' +
      '<section class="bloque" style="margin-top:28px"><h2>Ánimo por días</h2><p>Salen en «Hoy» cuando alguien llega a ese día desde que empezó. Nunca más de un aviso por persona y día. Toca un hito para encenderlo o apagarlo.</p>' +
      '<div class="tm-chips" style="flex-wrap:wrap">' + hs.map(function(h){ return '<button class="tm-chip" type="button" data-hito-on="' + h.id + '" aria-pressed="' + h.on + '">' + esc(h.nombre) + '</button>'; }).join('') + '</div>' +
      '<div class="lista">' + hs.map(function(h){
        return '<article class="plantilla"' + (h.on ? '' : ' style="opacity:.5"') + '><h3>' + esc(h.nombre) + ' <span class="etq">día ' + h.dia + '</span></h3><p>' + esc(h.texto).replace(/\{(\w+)\}/g, '<span class="var">{$1}</span>') + '</p>' +
          '<button class="btn" type="button" data-editar-hito="' + h.id + '">Cambiar texto o día</button></article>';
      }).join('') + '</div><p class="ayuda" style="margin-top:12px">Las tarjetas y diplomas se hacen con el botón de medalla de cada persona en «Hoy».</p></section>';
  }
  function editaPlantilla(id){
    var p = plantillas().filter(function(x){ return x.id === id; })[0];
    hojaCuerpo.innerHTML = '<div class="hoja-cab"><h2>' + esc(p.nombre) + '</h2><button class="btn-icono" type="button" data-cerrar aria-label="Cerrar"><svg><use href="#i-x"/></svg></button></div>' +
      '<label for="p-txt">Texto</label><textarea id="p-txt" rows="6" maxlength="1000">' + esc(p.texto) + '</textarea>' +
      '<div class="pie-hoja"><button class="btn btn-main" type="button" data-guardap="' + p.id + '">Guardar</button>' + (p.cambiado ? '<button class="btn" type="button" data-originalp="' + p.id + '">Volver al original</button>' : '') + '</div>';
    fichaAbierta = null; hoja.showModal();
  }
  function editaHito(id){
    var h = hitos().filter(function(x){ return x.id === id; })[0];
    hojaCuerpo.innerHTML = '<div class="hoja-cab"><h2>' + esc(h.nombre) + '</h2><button class="btn-icono" type="button" data-cerrar aria-label="Cerrar"><svg><use href="#i-x"/></svg></button></div>' +
      '<label for="h-dia">Día desde que empezó</label><input id="h-dia" type="number" min="1" max="365" value="' + h.dia + '">' +
      '<label for="p-txt">Texto</label><textarea id="p-txt" rows="5" maxlength="1000">' + esc(h.texto) + '</textarea>' +
      '<p class="ayuda mal" id="h-error" role="alert"></p><div class="pie-hoja"><button class="btn btn-main" type="button" data-guardah="' + h.id + '">Guardar</button></div>';
    fichaAbierta = null; hoja.showModal();
  }
  function guardaAjuste(clave, valor){ S.ajustes[clave] = valor; pinta(); return T.guardaAjuste(clave, valor).catch(fallo); }

  /* ============================================================ MI WEB: avisos */
  function estadoAviso(a){ var H = hoyISO(); return a.hasta < H ? 'fin' : a.desde > H ? 'prog' : 'ahora'; }
  var RAPIDOS = [
    ['Vacaciones', 'Estoy de vacaciones hasta el {hasta}. Te respondo a la vuelta.'],
    ['Plazas completas', 'Plazas de este mes completas. Escríbeme y te guardo sitio para el próximo.'],
    ['Plazas abiertas', 'Quedan pocas plazas este mes. Si lo estabas pensando, es el momento.']
  ];
  function pintaAvisos(){
    var orden = {ahora: 0, prog: 1, fin: 2}, H = hoyISO();
    var l = S.avisos.slice().sort(function(a, b){ return orden[estadoAviso(a)] - orden[estadoAviso(b)] || (a.desde < b.desde ? 1 : -1); }).slice(0, 12);
    var ahora = S.avisos.filter(function(a){ return estadoAviso(a) === 'ahora'; }).sort(function(a, b){ return a.creado < b.creado ? 1 : -1; })[0];
    $('#web-avisos').innerHTML = (T.real ? '' : '<p class="demo-nota">Aún sin conectar: lo que pongas aquí no sale en tu web.</p>') +
      '<section class="bloque"><h2>Así se ve hoy</h2><div class="vista-web">' + (ahora ? '<div class="franja">' + esc(ahora.texto) + '</div>' : '') +
        '<div class="falsa"><i></i><i></i><i></i></div></div><p class="ayuda">' + (ahora ? 'Se quita solo después del ' + fecha(ahora.hasta) + '.' : 'Ahora mismo no hay ningún aviso en la web.') + '</p></section>' +
      '<section class="bloque"><h2>Nuevo aviso</h2>' +
        '<div class="tm-chips" style="flex-wrap:wrap">' + RAPIDOS.map(function(r, i){ return '<button class="tm-chip" type="button" data-rapido="' + i + '">' + r[0] + '</button>'; }).join('') + '</div>' +
        '<label for="av-txt">Texto * <small id="av-cuenta" style="font-weight:600">0/140</small></label><textarea id="av-txt" maxlength="140" rows="3" placeholder="Ej.: Esta semana respondo más tarde de lo normal."></textarea>' +
        '<div class="dos"><div><label for="av-desde">Desde *</label><input id="av-desde" type="date" value="' + H + '"></div><div><label for="av-hasta">Hasta *</label><input id="av-hasta" type="date" value="' + suma(H, 7) + '"></div></div>' +
        '<label>Vista previa</label><div class="vista-web"><div class="franja" id="av-prev">Escribe el texto y aquí verás cómo queda.</div><div class="falsa"><i></i><i></i></div></div>' +
        '<p class="ayuda mal" id="av-error" role="alert"></p><div class="pie-hoja"><button class="btn btn-main" type="button" data-guardar-aviso>Programar aviso</button></div></section>' +
      '<section class="bloque"><h2>Tus avisos <small>' + S.avisos.length + '</small></h2><div class="lista">' + (l.length ? l.map(function(a){
        var e = estadoAviso(a);
        return '<article class="aviso-card"' + (e === 'fin' ? ' style="opacity:.55"' : '') + '><span class="pill ' + e + '">' + (e === 'ahora' ? 'En la web ahora' : e === 'prog' ? 'Programado' : 'Terminado') + '</span>' +
          '<p>' + esc(a.texto) + '</p><p class="ayuda" style="margin:-4px 0 10px">Del ' + fecha(a.desde) + ' al ' + fecha(a.hasta) + '</p>' +
          (e === 'fin' ? '' : '<div class="acc"><button class="btn" type="button" data-quitar-aviso="' + esc(a.id) + '">' + (e === 'ahora' ? 'Quitar ya' : 'Cancelar') + '</button></div>') + '</article>';
      }).join('') : '<p class="nada">Aún no has puesto ninguno.</p>') + '</div></section>';
    var n = S.avisos.filter(function(a){ return estadoAviso(a) === 'ahora'; }).length, g = $('#g-web'); g.textContent = n; g.hidden = !n;
  }
  function prevAviso(){
    var t = $('#av-txt'); if(!t) return;
    var txt = t.value.replace(/\{hasta\}/g, fecha($('#av-hasta').value || hoyISO()));
    $('#av-prev').textContent = txt.trim() || 'Escribe el texto y aquí verás cómo queda.';
    $('#av-cuenta').textContent = t.value.length + '/140';
  }
  /* subpartes de Mi web */
  $('#web-sub').addEventListener('click', function(e){
    var b = e.target.closest('[data-sub]'); if(!b) return;
    document.querySelectorAll('#web-sub [data-sub]').forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    document.querySelectorAll('.web-parte').forEach(function(p){ p.hidden = p.id !== 'web-' + b.dataset.sub; });
  });

  /* ============================================================ BUSCADOR */
  function abreBuscar(){ txtBus.value = ''; resBuscar(); dlgBus.showModal(); txtBus.focus(); }
  function resBuscar(){
    var q = txtBus.value.trim().toLowerCase();
    var a = S.clientes.filter(function(c){ return !q || [c.nombre, c.etiqueta, c.telefono].join(' ').toLowerCase().indexOf(q) > -1; }).slice(0, 8);
    var b = sols().filter(function(s){ return q && [s.nombre, s.telefono, s.email].join(' ').toLowerCase().indexOf(q) > -1; }).slice(0, 6);
    $('#buscar-res').innerHTML = a.map(function(c){ return '<li class="fila" data-ficha="' + esc(c.id) + '"><span class="quien"><b>' + esc(c.nombre) + '</b><small>Cliente · ' + esc(c.etiqueta || '') + '</small></span><svg><use href="#i-fl"/></svg></li>'; }).join('') +
      b.map(function(s){ return '<li class="fila" data-ir-sol="' + esc(s.id) + '"><span class="quien"><b>' + esc(s.nombre) + '</b><small>Solicitud · ' + esc(s.estado) + '</small></span><svg><use href="#i-fl"/></svg></li>'; }).join('') ||
      '<li class="nada">' + (q ? 'Nada con ese nombre.' : 'Aún no hay clientes.') + '</li>';
  }
  txtBus.addEventListener('input', resBuscar);
  $('#abrir-buscar').addEventListener('click', abreBuscar);
  document.addEventListener('keydown', function(e){ if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !$('#vista-panel').hidden){ e.preventDefault(); abreBuscar(); } });

  /* copia en Excel (CSV): el plan gratis de la base de datos no guarda copias solo */
  function csv(nombre, cab, filas){
    var q = function(v){ v = v == null ? '' : String(v); return /[";\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var txt = '\ufeff' + [cab].concat(filas).map(function(f){ return f.map(q).join(';'); }).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], {type: 'text/csv;charset=utf-8'}));
    a.download = nombre + '-' + hoyISO() + '.csv'; document.body.appendChild(a); a.click(); a.remove();
  }
  function descarga(que){
    if(que === 'clientes') csv('clientes-la-tarima', ['Nombre', 'WhatsApp', 'Etiqueta', 'Plan', 'Cuota', 'Empezó', 'Revisar cada (días)', 'Última revisión', 'Último contacto', 'Próximo cobro', 'Cumpleaños', 'A tener en cuenta'],
      S.clientes.map(function(c){ return [c.nombre, c.telefono, c.etiqueta, c.plan, c.cuota, c.inicio, c.cada_dias, c.ultima_revision, c.ultimo_contacto, c.proximo_cobro, cumpleTxt(c), c.tener_en_cuenta]; }));
    else csv('cobros-la-tarima', ['Fecha', 'Nombre', 'Importe', 'Anulado el', 'Motivo'],
      S.movimientos.slice().sort(function(a, b){ return a.fecha < b.fecha ? -1 : 1; }).map(function(m){ return [m.fecha, m.nombre, String(m.importe).replace('.', ','), m.anulado_fecha, m.anulado_motivo]; }));
  }

  /* ============================================================ PINTAR Y EVENTOS */
  function pinta(){
    if(!cargado) return;
    pintaHoy(); pintaClientes(); pintaCobros(); pintaMensajes(); pintaAvisos();
    if(hoja.open && fichaAbierta) abreFicha(fichaAbierta);
  }

  document.addEventListener('click', function(e){
    if(e.target.id === 'deshacer' && deshacer){ var f = deshacer; deshacer = null; $('#toast').classList.remove('ver'); f(); return; }
    var t = e.target.closest('[data-hecho],[data-tras],[data-contacto],[data-ficha],[data-ir-sol],[data-reabrir],[data-fcli],[data-nuevo],[data-nota],[data-borrar-cli],[data-anular],[data-confirmar-anular],[data-mes],[data-editar],[data-guardap],[data-originalp],[data-hito-on],[data-editar-hito],[data-guardah],[data-rapido],[data-guardar-aviso],[data-quitar-aviso],[data-csv],[data-cerrar]');
    if(!t || !t.closest('.tm')) return;
    var d = t.dataset;
    if(d.tras){ var k = d.tras; setTimeout(function(){ marcaHecho(k, true); }, 300); return; }
    if(d.contacto){ var cc = cli(d.contacto); if(cc){ cambiaCli(cc, {ultimo_contacto: hoyISO()}).p.catch(fallo); setTimeout(pinta, 300); } return; }
    if(d.hecho){ marcaHecho(d.hecho, false); return; }
    if(d.csv){ descarga(d.csv); return; }
    if(d.cerrar !== undefined){ t.closest('dialog').close(); return; }
    if(d.ficha){ if(dlgBus.open) dlgBus.close(); abreFicha(d.ficha); return; }
    if(d.irSol){ if(dlgBus.open) dlgBus.close(); var s = sol(d.irSol); P().irA('solicitudes'); if(s){ var ch = document.querySelector('#chips-estado [data-e="' + s.estado + '"]'); if(ch) ch.click(); } return; }
    if(d.reabrir){ quitaHecho(d.reabrir).catch(fallo); pinta(); return; }
    if(d.fcli){ filtroCli = d.fcli; pintaClientes(); return; }
    if(d.nuevo !== undefined){ abreNuevo(); return; }
    if(d.nota){
      var txt = $('#nota-txt').value.trim(), c = cli(d.nota); if(!txt){ $('#nota-txt').focus(); return; }
      T.crea('notas_clientes', {cliente_id: c.id, fecha: hoyISO(), texto: txt}).then(function(n){ (S.notas[c.id] = S.notas[c.id] || []).unshift(n); abreFicha(c.id); avisa('Nota guardada'); }).catch(fallo);
      return;
    }
    if(d.borrarCli){
      var cb = cli(d.borrarCli);
      if(!confirm('¿Borrar a ' + cb.nombre + ' y todas sus notas? No se puede deshacer. Sus cobros se quedan para que las cuentas cuadren.')) return;
      T.borra('clientes', cb.id).then(function(){ S.clientes = S.clientes.filter(function(x){ return x !== cb; }); delete S.notas[cb.id]; hoja.close(); fichaAbierta = null; pinta(); avisa('Cliente borrado'); }).catch(fallo);
      return;
    }
    if(d.anular){ abreAnular(d.anular); return; }
    if(d.confirmarAnular){
      var mot = $('#an-mot').value === 'otro' ? $('#an-otro').value.trim() : $('#an-mot').value;
      if(!mot){ $('#an-error').textContent = 'Escribe el motivo: es lo que verás luego en los movimientos.'; $('#an-otro').focus(); return; }
      var mv = S.movimientos.filter(function(x){ return x.id === d.confirmarAnular; })[0];
      hoja.close(); anular(mv, mot).then(function(){ avisa('Cobro anulado. Queda en movimientos'); }); return;
    }
    if(d.mes){ var base = mesVisto || mesActual(); mesVisto = d.mes === '0' ? null : sumaMes(base + '-01', +d.mes).slice(0, 7); if(mesVisto === mesActual()) mesVisto = null; pintaCobros(); return; }
    if(d.editar){ editaPlantilla(d.editar); return; }
    if(d.guardap){ var o = Object.assign({}, S.ajustes.plantillas || {}); o[d.guardap] = $('#p-txt').value.trim(); hoja.close(); guardaAjuste('plantillas', o); avisa('Texto guardado'); return; }
    if(d.originalp){ var o2 = Object.assign({}, S.ajustes.plantillas || {}); delete o2[d.originalp]; hoja.close(); guardaAjuste('plantillas', o2); avisa('Vuelve el texto original'); return; }
    if(d.hitoOn){ var oh = JSON.parse(JSON.stringify(S.ajustes.hitos || {})), hx = hitos().filter(function(x){ return x.id === d.hitoOn; })[0];
      oh[hx.id] = Object.assign(oh[hx.id] || {}, {on: !hx.on}); guardaAjuste('hitos', oh); avisa(hx.nombre + (hx.on ? ' apagado' : ' encendido')); return; }
    if(d.editarHito){ editaHito(d.editarHito); return; }
    if(d.guardah){
      var hd = +$('#h-dia').value; if(!(hd >= 1 && hd <= 365)){ $('#h-error').textContent = 'Pon un día entre 1 y 365.'; $('#h-dia').focus(); return; }
      var oh2 = JSON.parse(JSON.stringify(S.ajustes.hitos || {})); oh2[d.guardah] = Object.assign(oh2[d.guardah] || {}, {dia: hd, texto: $('#p-txt').value.trim()});
      hoja.close(); guardaAjuste('hitos', oh2); avisa('Guardado'); return;
    }
    if(d.rapido){ $('#av-txt').value = RAPIDOS[+d.rapido][1].replace('{hasta}', fecha($('#av-hasta').value)); prevAviso(); $('#av-txt').focus(); return; }
    if(d.guardarAviso !== undefined){
      var tx = $('#av-txt').value.trim(), de = $('#av-desde').value, ha = $('#av-hasta').value, er = $('#av-error');
      if(!tx){ er.textContent = 'Falta el texto del aviso.'; $('#av-txt').focus(); return; }
      if(!de || !ha){ er.textContent = 'Pon desde y hasta qué día se ve.'; return; }
      if(ha < de){ er.textContent = 'La fecha «hasta» va antes que «desde». Cámbiala.'; $('#av-hasta').focus(); return; }
      if(ha < hoyISO()){ er.textContent = 'Esa fecha ya ha pasado: el aviso no se vería.'; $('#av-hasta').focus(); return; }
      var cruza = S.avisos.some(function(a){ return estadoAviso(a) !== 'fin' && a.desde <= ha && a.hasta >= de; });
      T.crea('avisos_web', {texto: tx, desde: de, hasta: ha}).then(function(a){
        S.avisos.push(a); pinta();
        avisa(cruza ? 'Programado. Coincide con otro: se verá el más nuevo' : de <= hoyISO() ? (T.real ? 'Aviso puesto en la web' : 'Aviso guardado (sin conectar, no sale en la web)') : 'Aviso programado', function(){
          T.borra('avisos_web', a.id).then(function(){ S.avisos = S.avisos.filter(function(x){ return x !== a; }); pinta(); }).catch(fallo);
        });
      }).catch(fallo);
      return;
    }
    if(d.quitarAviso){
      var av = S.avisos.filter(function(a){ return a.id === d.quitarAviso; })[0], hasta = av.hasta;
      var op = estadoAviso(av) === 'prog' ? T.borra('avisos_web', av.id).then(function(){ S.avisos = S.avisos.filter(function(a){ return a !== av; }); })
        : T.cambia('avisos_web', av.id, {hasta: suma(hoyISO(), -1)}).then(function(){ av.hasta = suma(hoyISO(), -1); });
      op.then(function(){ pinta(); avisa('Aviso quitado'); }).catch(fallo);
      return;
    }
  });
  document.addEventListener('change', function(e){
    if(e.target.id === 'an-mot'){ $('#an-otro').hidden = e.target.value !== 'otro'; if(e.target.value === 'otro') $('#an-otro').focus(); }
    if(e.target.id === 'av-hasta' || e.target.id === 'av-desde') prevAviso();
  });
  document.addEventListener('input', function(e){
    if(e.target.id === 'cli-txt'){ textoCli = e.target.value; pintaListaCli(); }
    if(e.target.id === 'av-txt') prevAviso();
  });
  document.addEventListener('submit', function(e){
    if(e.target.id !== 'f-cliente') return; e.preventDefault();
    var f = e.target, r = leeForm(f), err = $('#n-error');
    if(r.err){ err.textContent = r.err[1]; f.elements[r.err[0]].focus(); return; }
    var btn = f.querySelector('[type=submit]'); btn.disabled = true;
    if(f.dataset.id){
      var c = cli(f.dataset.id);
      cambiaCli(c, r.d).p.then(function(){ avisa('Datos guardados'); pinta(); }).catch(fallo).then(function(){ btn.disabled = false; });
      return;
    }
    var H = hoyISO(), fila = Object.assign({ultima_revision: r.d.inicio, ultimo_contacto: H, solicitud_id: f.dataset.sol || null}, r.d);
    T.crea('clientes', fila).then(function(c){
      S.clientes.push(c);
      var nota = f.dataset.nota; if(nota) T.crea('notas_clientes', {cliente_id: c.id, fecha: H, texto: nota}).catch(function(){});
      var s = f.dataset.sol && sol(f.dataset.sol); if(s && s.estado !== 'clienta'){ s.estado = 'clienta'; D.actualizarSolicitud(s.id, {estado: 'clienta'}).catch(function(){}); }
      if(P()) P().repintaSolicitudes();
      pinta(); abreFicha(c.id); avisa(c.nombre + ' ya está en Clientes');
    }).catch(function(x){ btn.disabled = false; err.textContent = 'No se ha guardado' + (x && x.message ? ': ' + x.message : '') + '.'; });
  });
  [hoja, dlgBus].forEach(function(dl){ dl.addEventListener('click', function(e){ if(e.target === dl) dl.close(); }); });
  hoja.addEventListener('close', function(){ fichaAbierta = null; });
})();
