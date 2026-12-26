/* Panel de Alma — estadísticas sin cookies.
   Lee los totales por día (visitas_dia) y las solicitudes, y enseña de dónde llega la gente.
   También prepara enlaces con ?de=... para saber qué funciona en Instagram, TikTok, tarjetas, etc. */
(function(){
  var D = window.AC.datos;
  var $ = function(s, r){ return (r || document).querySelector(s); };
  function esc(t){
    return String(t == null ? '' : t).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  var caja = $('#estadisticas'); if(!caja) return;

  var ORIGENES = {
    directo: 'Directo (WhatsApp, QR o escribiendo la web)', instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook',
    google: 'Google', bing: 'Bing', duckduckgo: 'DuckDuckGo', youtube: 'YouTube', x: 'X (Twitter)', whatsapp: 'WhatsApp',
    ia: 'Asistentes de IA (ChatGPT, Gemini…)', tarjeta: 'Tarjeta de visita', academia: 'Academias', reto: 'Reto de 7 días'
  };
  var COMO = {
    instagram: 'Instagram', tiktok: 'TikTok', google: 'Buscando en Google', recomendacion: 'Recomendación',
    academia: 'Academia de oposiciones', 'ya-conocia': 'Ya la conocía', otro: 'Otro', '': 'Sin contestar'
  };
  var PAGINAS = {
    '/': 'Portada', '/blog/': 'Blog (índice)', '/quien-soy': 'Quién soy', '/empezar': 'Empezar (formulario)',
    '/calculadora-baremos-oposiciones/': 'Calculadora de baremos', '/guia/': 'Guía de proteína (abierta)',
    '/reto/': 'Reto de 7 días (inscripción)', '/privacidad': 'Privacidad', '/cookies': 'Cookies', '/aviso-legal': 'Aviso legal'
  };
  function nombreOrigen(o){
    if(!o) return 'Desconocido';
    var p = o.split('-'); if(ORIGENES[o]) return ORIGENES[o];
    if(ORIGENES[p[0]] && p.length > 1) return ORIGENES[p[0]] + ' · ' + p.slice(1).join(' ');
    return o;
  }
  function nombrePagina(p){
    var limpia = p.replace(/^\/[^/]*\/(?=blog\/|guia\/|calculadora)/, '/');   /* por si la web vive en una subcarpeta */
    if(PAGINAS[limpia]) return PAGINAS[limpia];
    var m = limpia.match(/^\/blog\/(.+)$/);
    var r = limpia.match(/^\/reto\/dia-(\d)$/); if(r) return 'Reto: día ' + r[1];
    if(m){ var t = m[1].replace(/-/g, ' '); return 'Blog: ' + t.charAt(0).toUpperCase() + t.slice(1); }
    return limpia;
  }
  function fechaISO(d){ return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
  function num(n){ return Number(n).toLocaleString('es-ES'); }

  /* ---- datos de ejemplo para el modo demo ---- */
  function ejemplo(){
    var filas = [], hoy = new Date(), semilla = 7;
    function azar(){ semilla = (semilla * 9301 + 49297) % 233280; return semilla / 233280; }
    var orig = [['instagram', 'bio', 9], ['instagram', 'historia', 4], ['google', '', 6], ['directo', '', 5], ['tiktok', 'bio', 2], ['tarjeta', 'qr', 1], ['academia', 'opofit', 1]];
    var pags = [['/', 1], ['/blog/pruebas-fisicas-policia-nacional', .35], ['/calculadora-baremos-oposiciones/', .3], ['/blog/', .25], ['/quien-soy', .2], ['/blog/cuanta-proteina-necesito-al-dia', .15]];
    for(var i = 89; i >= 0; i--){
      var d = new Date(hoy); d.setDate(d.getDate() - i); var dia = fechaISO(d), sube = 1 + (89 - i) / 60;
      orig.forEach(function(o){
        var n = Math.round(o[2] * sube * (0.5 + azar()));
        if(!n) return;
        var mov = Math.round(n * 0.78);
        [['movil', mov], ['ordenador', n - mov]].forEach(function(x){
          if(x[1]) filas.push({dia: dia, pagina: o[0] === 'google' ? '/blog/pruebas-fisicas-policia-nacional' : '/', origen: o[0], campana: o[1], dispositivo: x[0], vistas: x[1], entradas: x[1]});
        });
      });
      pags.forEach(function(p){
        var n = Math.round(20 * sube * p[1] * (0.4 + azar()));
        if(n) filas.push({dia: dia, pagina: p[0], origen: '', campana: '', dispositivo: azar() < .75 ? 'movil' : 'ordenador', vistas: n, entradas: 0});
      });
    }
    return filas;
  }

  var dias = 30, cargado = false;

  caja.innerHTML =
    '<div class="chips" id="est-periodo" role="group" aria-label="Periodo">' +
      [7, 30, 90].map(function(n){ return '<button class="chip" data-d="' + n + '" aria-pressed="' + (n === dias) + '">Últimos ' + n + ' días</button>'; }).join('') +
    '</div>' +
    (D.real ? '' : '<p class="est-nota">Modo demo: estos números son <b>de ejemplo</b> para que veas cómo queda. Con la base de datos conectada salen los de verdad.</p>') +
    '<div id="est-cuerpo" aria-live="polite"><div class="vacio">Cargando…</div></div>' +
    '<div class="grupo est-enlaces">' +
      '<h3>Enlaces para compartir</h3>' +
      '<p class="ayuda">Usa un enlace distinto en cada sitio y aquí verás cuál te trae más gente. Funcionan igual que el normal: solo le añaden una etiqueta.</p>' +
      '<div id="est-lista-enlaces"></div>' +
      '<label for="est-nuevo">Crear otro enlace (por ejemplo: el nombre de una academia o de una publicación)</label>' +
      '<div class="est-crear"><input id="est-nuevo" type="text" placeholder="academia opofit" maxlength="40"><button class="btn btn-grad btn-peq" id="est-crear" type="button">Crear</button></div>' +
      '<div id="est-creado"></div>' +
    '</div>';

  /* ---- enlaces ---- */
  var base = new URL('../', location.href).href;
  if(/claude\.ai|claudeusercontent|localhost|127\.0\.0\.1/.test(base)) base = 'https://almacruzfit.es/';
  var PRESETS = [
    ['Bio de Instagram', 'instagram-bio'], ['Historias de Instagram', 'instagram-historia'], ['Bio de TikTok', 'tiktok-bio'],
    ['Estado de WhatsApp', 'whatsapp-estado'], ['QR de la tarjeta de visita', 'tarjeta-qr'], ['Reto de 7 días', 'reto-7dias']
  ];
  function filaEnlace(titulo, de){
    var url = base + '?de=' + de;
    return '<div class="est-enlace"><div><b>' + esc(titulo) + '</b><code>' + esc(url) + '</code></div>' +
      '<button class="btn btn-linea btn-peq" type="button" data-copiar="' + esc(url) + '">Copiar</button></div>';
  }
  $('#est-lista-enlaces').innerHTML = PRESETS.map(function(p){ return filaEnlace(p[0], p[1]); }).join('');
  function crear(){
    var t = $('#est-nuevo').value.trim(); if(!t) return;
    var de = t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);
    if(!de) return;
    $('#est-creado').innerHTML = filaEnlace(t, de);
  }
  $('#est-crear').addEventListener('click', crear);
  $('#est-nuevo').addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); crear(); } });
  caja.addEventListener('click', function(e){
    var b = e.target.closest('[data-copiar]'); if(!b) return;
    var hecho = function(){ var t = b.textContent; b.textContent = 'Copiado'; setTimeout(function(){ b.textContent = t; }, 1600); };
    if(navigator.clipboard) navigator.clipboard.writeText(b.dataset.copiar).then(hecho, function(){ prompt('Copia el enlace:', b.dataset.copiar); });
    else prompt('Copia el enlace:', b.dataset.copiar);
  });

  $('#est-periodo').addEventListener('click', function(e){
    var b = e.target.closest('[data-d]'); if(!b) return;
    dias = +b.dataset.d;
    caja.querySelectorAll('#est-periodo .chip').forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    carga();
  });

  /* ---- pintar ---- */
  function barras(titulo, pares, unidad, vacio){
    var total = pares.reduce(function(a, p){ return a + p[1]; }, 0);
    if(!total) return '<div class="grupo"><h3>' + titulo + '</h3><p class="ayuda">' + vacio + '</p></div>';
    var max = pares[0][1];
    return '<div class="grupo"><h3>' + titulo + '</h3><table class="est-barras"><tbody>' +
      pares.slice(0, 10).map(function(p){
        var pct = Math.round(p[1] / total * 100);
        return '<tr><th scope="row">' + esc(p[0]) + '</th>' +
          '<td class="est-b"><span style="width:' + Math.max(2, p[1] / max * 100).toFixed(1) + '%"></span></td>' +
          '<td class="est-n">' + num(p[1]) + ' <small>' + pct + ' %</small></td></tr>';
      }).join('') +
      '</tbody></table>' + (pares.length > 10 ? '<p class="ayuda">Y ' + (pares.length - 10) + ' más con menos ' + unidad + '.</p>' : '') + '</div>';
  }
  function agrupa(filas, clave, valor, filtro){
    var o = {};
    filas.forEach(function(f){ if(filtro && !filtro(f)) return; var k = clave(f); o[k] = (o[k] || 0) + valor(f); });
    return Object.keys(o).map(function(k){ return [k, o[k]]; }).filter(function(p){ return p[1] > 0; }).sort(function(a, b){ return b[1] - a[1]; });
  }

  function pinta(filas, sols, desde){
    var vistas = 0, entradas = 0, movil = 0;
    filas.forEach(function(f){ vistas += f.vistas; entradas += f.entradas; if(f.dispositivo === 'movil') movil += f.vistas; });
    var enPeriodo = sols.filter(function(s){ return fechaISO(new Date(s.creado)) >= desde && !/\(ejemplo\)/.test(s.nombre || ''); });
    var plazas = enPeriodo.filter(function(s){ return s.tipo === 'plaza'; }).length;
    var guias = enPeriodo.filter(function(s){ return s.tipo === 'guia'; }).length;
    var retos = enPeriodo.filter(function(s){ return s.tipo === 'reto'; }).length;
    if(!D.real){ plazas = Math.round(entradas * 0.012); guias = Math.round(entradas * 0.03); retos = Math.round(entradas * 0.02); }

    /* entradas por día */
    var porDia = {}; filas.forEach(function(f){ porDia[f.dia] = (porDia[f.dia] || 0) + f.entradas; });
    var serie = [], d0 = new Date(desde + 'T12:00:00');
    for(var i = 0; i < dias; i++){ var d = new Date(d0); d.setDate(d.getDate() + i); var k = fechaISO(d); serie.push([k, porDia[k] || 0]); }
    var maxDia = Math.max.apply(null, serie.map(function(s){ return s[1]; }).concat([1]));

    var html =
      '<div class="est-tiles">' +
        '<div class="est-tile"><b>' + num(entradas) + '</b><span>entradas a la web</span></div>' +

        '<div class="est-tile"><b>' + num(plazas) + '</b><span>solicitudes de plaza</span></div>' +
        '<div class="est-tile"><b>' + num(guias) + '</b><span>guías descargadas</span></div>' +
        '<div class="est-tile"><b>' + num(retos) + '</b><span>apuntados al reto</span></div>' +
      '</div>' +
      (entradas ? '<p class="est-frase">De cada 100 entradas, <b>' + (plazas / entradas * 100).toLocaleString('es-ES', {maximumFractionDigits: 1}) + '</b> acaban en solicitud de plaza. En total se han visto ' + num(vistas) + ' páginas y el ' +
        Math.round(movil / Math.max(vistas, 1) * 100) + ' % desde el móvil.</p>' : '') +
      '<div class="grupo"><h3>Entradas por día</h3>' +
        '<div class="est-dias" role="img" aria-label="Entradas por día en los últimos ' + dias + ' días">' +
          serie.map(function(s){
            var f = new Date(s[0] + 'T12:00:00').toLocaleDateString('es-ES', {weekday: 'short', day: 'numeric', month: 'short'});
            return '<span class="est-col" data-t="' + esc(f + ': ' + num(s[1]) + (s[1] === 1 ? ' entrada' : ' entradas')) + '"><i style="height:' + (s[1] / maxDia * 100).toFixed(1) + '%"></i></span>';
          }).join('') +
          '<div class="est-tip" hidden></div>' +
        '</div>' +
        '<div class="est-eje"><span>' + new Date(serie[0][0] + 'T12:00:00').toLocaleDateString('es-ES', {day: 'numeric', month: 'short'}) + '</span><span>máx. ' + num(maxDia) + ' al día</span><span>hoy</span></div>' +
      '</div>' +
      '<div class="est-dos">' +
        barras('De dónde llega la gente', agrupa(filas, function(f){ return nombreOrigen(f.origen + (f.campana ? '-' + f.campana : '')); }, function(f){ return f.entradas; }), 'entradas', 'Todavía no ha entrado nadie en este periodo.') +
        barras('Páginas más vistas', agrupa(filas, function(f){ return nombrePagina(f.pagina); }, function(f){ return f.vistas; }), 'visitas', 'Todavía no hay visitas en este periodo.') +
      '</div>' +
      '<div class="est-dos">' +
        barras('Cómo te conocieron (lo que contestan en la solicitud)', D.real ?
          agrupa(enPeriodo.filter(function(s){ return s.tipo === 'plaza'; }), function(s){ return COMO[s.como || ''] || s.como; }, function(){ return 1; }) :
          [['Instagram', 9], ['Recomendación', 4], ['Buscando en Google', 3], ['Sin contestar', 2], ['Academia de oposiciones', 1]], 'solicitudes',
          'Aún no hay solicitudes de plaza en este periodo.') +
        barras('Enlace por el que entraron los que piden plaza', D.real ?
          agrupa(enPeriodo.filter(function(s){ return s.tipo === 'plaza'; }), function(s){ return s.origen ? nombreOrigen(s.origen + (s.campana ? '-' + s.campana : '')) : 'No se sabe (pasaron por otras páginas antes)'; }, function(){ return 1; }) :
          [['Instagram · bio', 8], ['No se sabe (pasaron por otras páginas antes)', 6], ['Google', 3], ['Tarjeta de visita · qr', 1]], 'solicitudes',
          'Aún no hay solicitudes de plaza en este periodo.') +
      '</div>' +
      '<p class="ayuda est-pie">Sin cookies y sin guardar nada en el móvil de nadie: solo se suman totales por día. Una «entrada» es cada vez que alguien llega a la web desde fuera, así que una misma persona que vuelve otro día cuenta otra vez.</p>';
    $('#est-cuerpo').innerHTML = html;

    var graf = $('.est-dias'), tip = $('.est-tip');
    graf.addEventListener('pointermove', function(e){
      var c = e.target.closest('.est-col'); if(!c){ tip.hidden = true; return; }
      tip.textContent = c.dataset.t; tip.hidden = false;
      var r = graf.getBoundingClientRect(), x = c.getBoundingClientRect().left - r.left + c.offsetWidth / 2;
      tip.style.left = Math.min(Math.max(x, 70), r.width - 70) + 'px';
    });
    graf.addEventListener('pointerleave', function(){ tip.hidden = true; });
  }

  function carga(){
    var d = new Date(); d.setDate(d.getDate() - (dias - 1)); var desde = fechaISO(d);
    var visitas = D.real ? D.visitas(desde) : Promise.resolve(ejemplo().filter(function(f){ return f.dia >= desde; }));
    Promise.all([visitas, D.solicitudes().catch(function(){ return []; })]).then(function(r){
      pinta(r[0] || [], r[1] || [], desde);
    }).catch(function(e){
      $('#est-cuerpo').innerHTML = '<div class="vacio">No se han podido cargar las estadísticas' + (e && e.message ? ': ' + esc(e.message) : '') + '.</div>';
    });
  }

  /* se carga la primera vez que Alma abre la pestaña */
  document.addEventListener('click', function(e){
    var b = e.target.closest('.pestanas button[data-tab="estadisticas"]');
    if(b && !cargado){ cargado = true; setTimeout(carga, 0); }
  });
})();
