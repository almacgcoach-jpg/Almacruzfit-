/* «Ver mejor» (27-dic-2026): letra más grande, más contraste y parar el movimiento.
   Se recuerda solo en este navegador (localStorage 'ac-ver'); no sale de él. Va lo primero para que
   los demás scripts, al preguntar por «reducir movimiento», ya vean la elección. */
(function(){
  var CL = 'ac-ver', est = {}, html = document.documentElement;
  try { est = JSON.parse(localStorage.getItem(CL) || '{}') || {}; } catch(e){ est = {}; }
  function aplica(){
    html.classList.toggle('acc-letra', !!est.letra);
    html.classList.toggle('acc-contraste', !!est.contraste);
    html.classList.toggle('acc-quieto', !!est.quieto);
  }
  aplica();
  if(est.quieto && window.matchMedia){
    var mm = window.matchMedia.bind(window);
    window.matchMedia = function(q){
      if(/prefers-reduced-motion:\s*reduce/.test(q)){
        var f = function(){};
        return {matches: true, media: q, onchange: null, addListener: f, removeListener: f, addEventListener: f, removeEventListener: f, dispatchEvent: function(){ return false; }};
      }
      return mm(q);
    };
  }
  function guarda(){ try { localStorage.setItem(CL, JSON.stringify(est)); } catch(e){} }
  var OP = [['letra', 'Letra más grande'], ['contraste', 'Más contraste'], ['quieto', 'Parar el movimiento']];
  var quietoAlAbrir = !!est.quieto, origen = null;
  var hoja = document.createElement('div');
  hoja.className = 'ver-hoja'; hoja.hidden = true;
  hoja.setAttribute('role', 'dialog'); hoja.setAttribute('aria-labelledby', 'ver-tit');
  hoja.innerHTML = '<p class="ver-tit" id="ver-tit">Ver mejor</p>' +
    OP.map(function(o){ return '<button type="button" class="ver-op" data-ver="' + o[0] + '" aria-pressed="' + (est[o[0]] ? 'true' : 'false') + '"><span>' + o[1] + '</span><i aria-hidden="true"></i></button>'; }).join('') +
    '<p class="ver-nota">Se recuerda en este móvil u ordenador.</p><button type="button" class="ver-listo">Listo</button>';
  function cierra(){
    if(hoja.hidden) return;
    hoja.hidden = true;
    if(!!est.quieto !== quietoAlAbrir){ location.reload(); return; }
    if(origen && origen.focus) origen.focus();
  }
  function abre(btn){
    origen = btn; quietoAlAbrir = !!est.quieto; hoja.hidden = false;
    hoja.querySelector('.ver-op').focus();
  }
  hoja.addEventListener('click', function(e){
    var b = e.target.closest('.ver-op');
    if(b){ var k = b.getAttribute('data-ver'); est[k] = !est[k]; b.setAttribute('aria-pressed', est[k] ? 'true' : 'false'); aplica(); guarda(); return; }
    if(e.target.closest('.ver-listo')) cierra();
  });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && !hoja.hidden){ e.stopPropagation(); cierra(); } }, true);
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-ver-abrir]');
    if(b){ e.preventDefault(); hoja.hidden ? abre(b) : cierra(); return; }
    if(!hoja.hidden && !hoja.contains(e.target)) cierra();
  });
  function boton(cls, texto){
    var b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.setAttribute('data-ver-abrir', '');
    b.setAttribute('aria-label', 'Ver mejor: letra, contraste y movimiento');
    b.innerHTML = texto;
    return b;
  }
  function monta(){
    document.body.appendChild(hoja);
    var top = document.querySelector('.panel-top');
    if(top) top.insertBefore(boton('ver-abrir ver-abrir-menu', '<span aria-hidden="true">Aa</span> Ver mejor'), top.firstChild);
    var legal = document.querySelector('.pie-legal');
    if(legal) legal.appendChild(boton('ver-abrir ver-abrir-pie', 'Ver mejor'));
    if(!top && !legal){ var pie = document.querySelector('footer') || document.querySelector('main') || document.body; var envol = document.createElement('p'); envol.className = 'ver-suelto'; envol.appendChild(boton('ver-abrir ver-abrir-pie', 'Ver mejor')); pie.appendChild(envol); }
  }
  if(document.body) monta(); else document.addEventListener('DOMContentLoaded', monta);
})();

/* Alma Cruz — comportamiento común a todas las páginas */
document.documentElement.classList.add('js');

/* menú desplegable */
(function(){
  var abrir = document.getElementById('abrir-menu');
  var cerrar = document.getElementById('cerrar-menu');
  var panel = document.getElementById('menu');
  if(!abrir || !panel) return;
  /* logo de Alma arriba del menú, copiado de la cabecera */
  var marca = document.querySelector('.marca'), pt = panel.querySelector('.panel-top');
  if(marca && pt && !pt.querySelector('.marca')){
    var m = marca.cloneNode(true); m.removeAttribute('id'); m.setAttribute('tabindex', '-1'); m.setAttribute('aria-hidden', 'true');
    pt.insertBefore(m, pt.firstChild);
  }
  function estado(v){
    panel.classList.toggle('abierto', v);
    abrir.setAttribute('aria-expanded', v ? 'true' : 'false');
    document.body.style.overflow = v ? 'hidden' : '';
    /* al cerrar, el botón de música vuelve cuando el menú ya se ha ido */
    clearTimeout(estado.t);
    if(v) document.body.classList.add('menu-abierto');
    else estado.t = setTimeout(function(){ document.body.classList.remove('menu-abierto'); }, 420);
    if(v && cerrar){
      /* la X aparece justo donde estaba el botón de abrir, para cerrar sin mover el dedo */
      cerrar.style.transform = '';
      var a = abrir.getBoundingClientRect(), c = cerrar.getBoundingClientRect();
      if(a.width && c.width) cerrar.style.transform = 'translate(' + Math.round(a.left - c.left) + 'px,' + Math.round(a.top - c.top) + 'px)';
    }
    if(v){ var p = panel.querySelector('a'); if(p) p.focus(); } else { abrir.focus(); }
  }
  abrir.addEventListener('click', function(){ estado(true); });
  if(cerrar) cerrar.addEventListener('click', function(){ estado(false); });
  panel.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ estado(false); }); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && panel.classList.contains('abierto')) estado(false); });
})();

/* revelado al hacer scroll, con red de seguridad */
(function(){
  var items = document.querySelectorAll('.rev');
  function todos(){ items.forEach(function(el){ el.classList.add('visto'); }); }
  if(!items.length) return;
  if(!('IntersectionObserver' in window)){ todos(); return; }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){ e.target.classList.add('visto'); io.unobserve(e.target); }
    });
  }, {rootMargin:'0px 0px -8% 0px', threshold:0.05});
  items.forEach(function(el){ io.observe(el); });
  /* red de seguridad: solo si el observador no llega a responder */
  var responde = false;
  new IntersectionObserver(function(){ responde = true; }).observe(document.body);
  setTimeout(function(){ if(!responde) todos(); }, 1500);
})();

/* copiar teléfono y correo */
(function(){
  function selecciona(b){
    var span = b.querySelector('span');
    if(!span) return;
    var r = document.createRange(); r.selectNodeContents(span);
    var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
  }
  document.querySelectorAll('.copiar').forEach(function(b){
    b.addEventListener('click', function(){
      var txt = b.dataset.copia, aviso = document.getElementById('copiado');
      function hecho(m){ if(!aviso) return; aviso.textContent = m; setTimeout(function(){ aviso.textContent = ''; }, 2600); }
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(txt).then(function(){ hecho('Copiado: ' + txt); })
          .catch(function(){ selecciona(b); hecho('Selecciónalo y cópialo'); });
      } else { selecciona(b); hecho('Selecciónalo y cópialo'); }
    });
  });
})();

/* aviso de cookies — solo guarda la preferencia.
   Cuando se añada Analytics u otro script de terceros, debe cargarse
   ÚNICAMENTE dentro de activarMedicion(), nunca antes del consentimiento. */
(function(){
  var barra = document.getElementById('cookies');
  if(!barra) return;
  var CLAVE = 'ac-cookies';
  function leer(){ try { return localStorage.getItem(CLAVE); } catch(e){ return null; } }
  function guardar(v){ try { localStorage.setItem(CLAVE, v); } catch(e){} }
  function activarMedicion(){ /* aquí irá el script de medición cuando lo haya */ }

  var elegido = leer();
  if(elegido === 'todas'){ activarMedicion(); }
  else if(elegido !== 'necesarias'){ setTimeout(function(){ barra.classList.add('visible'); }, 700); }

  function responder(v){
    guardar(v); barra.classList.remove('visible');
    if(v === 'todas') activarMedicion();
  }
  var si = document.getElementById('ck-si'), no = document.getElementById('ck-no');
  if(si) si.addEventListener('click', function(){ responder('todas'); });
  if(no) no.addEventListener('click', function(){ responder('necesarias'); });

  document.querySelectorAll('[data-abrir-cookies]').forEach(function(b){
    b.addEventListener('click', function(e){ e.preventDefault(); barra.classList.add('visible'); });
  });
})();

/* los formularios se envían como mensaje de WhatsApp ya redactado */
var WHATSAPP = '34658937953';

var ETIQUETAS = {
  grasa: 'perder grasa',
  musculo: 'ganar músculo',
  recomposicion: 'recomposición corporal',
  oposicion: 'preparar una oposición',
  empezar: 'empezar de cero',
  online: 'online',
  madrid: 'presencial en Madrid',
  sevilla: 'presencial en Sevilla',
  indiferente: 'aún no lo sé',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  google: 'buscando en Google',
  recomendacion: 'me lo han recomendado',
  academia: 'mi academia de oposiciones',
  'ya-conocia': 'ya te conocía',
  otro: 'otro'
};

function texto(v){ return ETIQUETAS[v] || v || ''; }

function abreWhatsapp(mensaje){
  var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(mensaje);
  /* con 'noopener' window.open siempre devuelve null y la página se iba también a WhatsApp:
     se abre sin él y se corta el vínculo a mano */
  var w = null;
  try { w = window.open(url, '_blank'); } catch(e){}
  if(w){ try { w.opener = null; } catch(e){} }
  return url;  /* si el navegador bloquea la ventana, el aviso enseña un botón para abrirlo a mano */
}

/* WhatsApp con mensaje según la página */
/* Los enlaces a WhatsApp sin texto (pie, cabecera, botones de contacto) o con el saludo genérico
   salen con un mensaje que dice desde dónde escribe la persona, para que Alma lo sepa sin preguntar. */
(function(){
  var GENERICO = 'Hola Alma, quiero información';
  var ruta = location.pathname.replace(/\/index\.html$/, '/');
  var h1 = document.querySelector('h1');
  var titulo = '';
  if(h1){ var c = h1.cloneNode(true); c.querySelectorAll('br').forEach(function(b){ b.replaceWith(' '); }); titulo = c.textContent.replace(/\s+/g, ' ').trim(); }
  var msg;
  if(/\/blog\/$/.test(ruta)) msg = 'Hola, Alma. Vengo de tu blog y me he visto en lo que cuentas. Te cuento mi caso: ';
  else if(/\/blog\/[^\/]+$/.test(ruta) && titulo) msg = 'Hola, Alma. He leído tu artículo «' + titulo + '» y me he visto en lo que cuentas. Te cuento mi caso: ';
  else if(/\/reto\/dia-(\d)/.test(ruta)) msg = 'Hola, Alma. Estoy con el reto de 7 días (día ' + ruta.match(/\/reto\/dia-(\d)/)[1] + ') y tengo una duda: ';
  else if(/\/reto\/$/.test(ruta)) msg = 'Hola, Alma. Tengo una pregunta sobre el reto gratis de 7 días: ';
  else if(/\/calculadora-baremos-oposiciones\//.test(ruta)) msg = 'Hola, Alma. Preparo oposiciones y vengo de tu calculadora de baremos. Te cuento mi caso: ';
  else if(/\/guia\//.test(ruta)) msg = 'Hola, Alma. He leído tu guía de la proteína y me he visto en lo que cuentas. Te cuento mi caso: ';
  else if(/recursos-gratis/.test(ruta)) msg = 'Hola, Alma. Vengo de tus recursos gratis. Te cuento mi caso: ';
  else if(/quien-soy/.test(ruta)) msg = 'Hola, Alma. He leído tu historia y me he visto en ella. Te cuento mi caso: ';
  else if(/empezar/.test(ruta)) msg = 'Hola, Alma. Esta vez quiero empezar en serio. Te cuento mi caso: ';
  else if(/(aviso-legal|privacidad|cookies)/.test(ruta)) msg = 'Hola, Alma. Tengo una consulta: ';
  else msg = 'Hola, Alma. He estado mirando tu web y me he visto en lo que cuentas. Te cuento mi caso: ';
  document.querySelectorAll('a[href^="https://wa.me/' + WHATSAPP + '"]').forEach(function(a){
    if(a.hasAttribute('data-wa-test')) return;   /* el test pone su propio mensaje con el resultado */
    var t = '';
    try { t = new URL(a.href).searchParams.get('text') || ''; } catch(e){ return; }
    if(t && t !== GENERICO) return;               /* ya tiene un mensaje propio */
    a.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
  });
})();

/* sin base de datos (modo demo) nadie recibe el correo de la guía: no se pide ni se ofrecen correos */
(function(){
  if(!window.AC || !AC.datos || AC.datos.real) return;
  var f = document.getElementById('f-iman');
  if(!f) return;
  ['email', 'promo'].forEach(function(n){
    var c = f.elements[n];
    if(!c) return;
    c.required = false;
    var caja = c.closest('label.consent') || c.parentElement;
    if(caja){ caja.hidden = true; caja.style.display = "none"; }
  });
  /* el texto de privacidad no puede hablar de una casilla que no se ve */
  f.querySelectorAll('label.consent span').forEach(function(sp){
    sp.childNodes.forEach(function(n){
      if(n.nodeType === 3 && n.nodeValue.indexOf('casilla de abajo') > -1)
        n.nodeValue = n.nodeValue.replace(/\s*Solo te mando correos con consejos si marcas la casilla de abajo;/, ' No te mando correos;');
    });
  });
})();

document.querySelectorAll('form[data-pendiente]').forEach(function(f){
  f.addEventListener('submit', function(e){
    e.preventDefault();

    var faltan = Array.prototype.slice.call(f.querySelectorAll('[required]'));
    for(var i = 0; i < faltan.length; i++){
      if(!faltan[i].checkValidity()){ faltan[i].reportValidity(); return; }
    }

    var d = new FormData(f);
    var m;

    if(f.id === 'f-reto'){
      m = 'Hola, Alma. Me apunto al reto gratis de 7 días.\n\n';
      m += 'Nombre: ' + (d.get('nombre') || '') + '\n';
      m += 'Lo que quiero conseguir: ' + texto(d.get('objetivo')) + '\n';
      m += 'Al terminar, ¿me cuentas cómo es la asesoría?: ' + (d.get('promo') ? 'sí' : 'no') + '\n';
      m += '\n(Enviado desde la web)';
    } else if(f.id === 'f-plaza'){
      m = 'Hola, Alma. Quiero preinscribirme para empezar contigo.\n\n';
      m += 'Nombre: ' + (d.get('nombre') || '') + '\n';
      m += 'Teléfono: ' + (d.get('telefono') || '') + '\n';
      m += 'Correo: ' + (d.get('email') || '') + '\n';
      m += 'Objetivo: ' + texto(d.get('objetivo')) + '\n';
      m += 'Modalidad: ' + texto(d.get('modalidad')) + '\n';
      var sit = (d.get('situacion') || '').toString().trim();
      var rec = (d.get('recomendado') || '').toString().trim();
      if(rec) m += 'Me recomienda: ' + rec + '\n';
      if(d.get('como')) m += 'Te he conocido por: ' + texto(d.get('como')) + '\n';
      if(sit) m += '\nMi situación:\n' + sit + '\n';
      m += '\n(Enviado desde la web)';
    } else {
      m = 'Hola, Alma. Quiero la guía «Los reyes de la proteína».\n\n';
      m += 'Nombre: ' + (d.get('nombre') || '') + '\n';
      m += 'WhatsApp: ' + (d.get('telefono') || '') + '\n';
      if(d.get('email')) m += 'Correo: ' + d.get('email') + '\n';
      m += '\n(Enviado desde la web)';
    }

    if(f.elements.web && f.elements.web.value) return;  /* campo trampa: solo lo rellenan los robots */
    guardaSolicitud(f, d);
    /* la guía se descarga sin WhatsApp; solo se abre si la persona ha dejado su número */
    /* la guía se descarga siempre y WhatsApp NO se abre solo (en Samsung se iba a WhatsApp y no bajaba el PDF):
       si la persona ha dejado su número, queda un botón para escribir a Alma si quiere */
    var conWa = f.id !== 'f-iman' || !!(d.get('telefono') || '').toString().trim();
    var urlWa = !conWa ? '' : f.id === 'f-iman' ? 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(m) : abreWhatsapp(m);

    var ok = f.querySelector('.ok');
    if(ok){
      ok.textContent = '';
      var pdf = f.id === 'f-iman' && ((window.AC && AC.contenido && AC.contenido.guia_pdf) || 'guia/los-reyes-de-la-proteina.pdf');
      var txt = document.createElement('p');
      txt.textContent = f.id === 'f-reto' ? '¡Dentro! Te he abierto WhatsApp con el mensaje escrito: dale a enviar y guarda mi número (658 93 79 53) en tus contactos, o no te llegarán los mensajes del reto.' : pdf ? '¡Listo! Tu guía se está descargando. Si no ves la descarga, pulsa «Descargar el PDF».' : 'Te he abierto WhatsApp con el mensaje escrito. Si no se ha abierto, pulsa el botón y dale a enviar.';
      ok.appendChild(txt);
      var botones = document.createElement('div'); botones.className = 'ok-botones';
      if(pdf){
        /* botón que descarga el PDF de verdad (antes llevaba a la página de la guía y no bajaba nada) */
        var propia = pdf === 'guia/los-reyes-de-la-proteina.pdf';
        var d = document.createElement('a');
        d.className = 'btn btn-grad'; d.href = pdf;
        if(propia) d.setAttribute('download', 'los-reyes-de-la-proteina-alma-cruz.pdf');
        else { d.target = '_blank'; d.rel = 'noopener'; }
        d.textContent = 'Descargar el PDF';
        botones.appendChild(d);
        if(propia){
          var v = document.createElement('a');
          v.className = 'btn btn-line'; v.href = 'guia/index.html';
          v.textContent = 'Leerla aquí en la web';
          botones.appendChild(v);
        }
        /* la descarga empieza sola al enviar */
        if(propia){ try { d.click(); } catch(e){} }
      }
      if(urlWa){
        var wa = document.createElement('a');
        wa.className = 'btn btn-line'; wa.href = urlWa; wa.target = '_blank'; wa.rel = 'noopener';
        wa.textContent = f.id === 'f-iman' ? 'Escribir a Alma por WhatsApp' : 'Abrir WhatsApp';
        botones.appendChild(wa);
      }
      ok.appendChild(botones);
      if(pdf && /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview|Line\/|; wv\)/i.test(navigator.userAgent)){
        /* dentro de Instagram, Facebook, TikTok... los PDF no se descargan: se explica cómo salir al navegador */
        var nota = document.createElement('p'); nota.style.cssText = 'margin-top:10px;font-size:14px;opacity:.85';
        nota.textContent = '¿No se descarga? Estás dentro de otra app: toca ⋮ arriba a la derecha, elige «Abrir en el navegador» y vuelve a pedirla. O léela aquí en la web.';
        ok.appendChild(nota);
      }
      ok.style.display = 'block';
    }
  });
});

/* además del WhatsApp, cada solicitud queda guardada en el panel de Alma */
function guardaSolicitud(f, d){
  if(!window.AC || !AC.datos || !AC.datos.real) return;  /* sin base de datos no se guarda nada */
  function v(k){ return (d.get(k) || '').toString().trim(); }
  AC.datos.enviarSolicitud({
    tipo: f.id === 'f-plaza' ? 'plaza' : f.id === 'f-reto' ? 'reto' : 'guia',
    nombre: v('nombre').slice(0, 120),
    email: v('email').slice(0, 200),
    telefono: v('telefono').slice(0, 40),
    objetivo: v('objetivo'),
    modalidad: v('modalidad'),
    situacion: ((f.id === 'f-reto' ? (d.get('promo') ? 'Al terminar quiere que le cuente la asesoría: SÍ\n' : 'Al terminar quiere que le cuente la asesoría: NO\n') : '') + (f.id === 'f-iman' ? (d.get('promo') ? 'Acepta correos con consejos y propuestas: SÍ\n' : 'Acepta correos con consejos y propuestas: NO\n') : '') + (v('recomendado') ? 'Recomendado por: ' + v('recomendado').slice(0, 120) + '\n' : '') + v('situacion')).slice(0, 4000),
    rgpd: !!d.get('rgpd'),
    como: v('como').slice(0, 40),
    /* el enlace por el que entró, si ha rellenado el formulario en la misma página a la que llegó */
    origen: (AC.datos.visita && AC.datos.visita.origen) || '',
    campana: (AC.datos.visita && AC.datos.visita.campana) || '',
    pagina: (AC.datos.visita && AC.datos.visita.pagina) || ''
  }).catch(function(){ /* si falla, el WhatsApp ya ha salido igual */ });
}

/* lo que Alma cambia desde su panel: precios, textos, fotos, testimonios y vídeo */
(function(){
  if(!window.AC || !AC.datos) return;
  AC.datos.contenido().then(function(c){
    AC.contenido = c;

    document.querySelectorAll('[data-c]').forEach(function(el){
      var v = c[el.dataset.c];
      if(typeof v === 'string' && v.trim()){ el.textContent = v; el.classList.remove('pendiente'); }
    });

    /* «desde X €/mes» en cada plan; si Alma escribe no, sale «Precio a tu medida» */
    document.querySelectorAll('[data-desde]').forEach(function(el){
      var v = String(c[el.dataset.desde] || '').trim();
      if(!v) return;
      if(/^no$/i.test(v)){ el.textContent = 'Precio a tu medida'; el.classList.remove('precio-desde'); return; }
      el.querySelector('b').textContent = v.replace(/\s*€.*$/, '');
    });

    document.querySelectorAll('[data-img]').forEach(function(el){
      var v = c[el.dataset.img];
      if(typeof v !== 'string' || !v) return;
      if(el.tagName === 'IMG'){ el.src = v; el.removeAttribute('srcset'); return; }
      var img = document.createElement('img');
      img.src = v; img.alt = el.dataset.alt || ''; img.loading = 'lazy'; img.decoding = 'async';
      el.textContent = ''; el.appendChild(img); el.classList.add('con-foto');
    });

    var lista = c.testimonios, caja = document.querySelector('[data-testimonios]');
    if(caja && Array.isArray(lista) && lista.length){
      caja.textContent = '';
      lista.forEach(function(t, i){
        var art = document.createElement('figure');
        art.className = 'testi rev visto'; art.style.margin = '0';
        if(t.foto){
          var f = document.createElement('img');
          f.className = 't-foto'; f.src = t.foto; f.alt = 'Cambio de ' + (t.nombre || 'una persona'); f.loading = 'lazy';
          art.appendChild(f);
        }
        var q = document.createElement('blockquote'); q.textContent = t.texto || ''; art.appendChild(q);
        var cab = document.createElement('figcaption'); cab.className = 't-cabeza';
        var nom = document.createElement('div');
        var b = document.createElement('b'); b.textContent = t.nombre || ''; nom.appendChild(b);
        if(t.detalle){ var sm = document.createElement('small'); sm.textContent = t.detalle; nom.appendChild(sm); }
        cab.appendChild(nom); art.appendChild(cab);
        caja.appendChild(art);
      });
      carrusel(caja);
    } else if(caja && caja.querySelector('.t-foto')){
      carrusel(caja);  /* las transformaciones que vienen puestas de serie */
    }

    var vid = typeof c.video_url === 'string' && c.video_url.trim();
    var marco = document.querySelector('[data-video]'), sec = document.querySelector('[data-video-seccion]');
    if(vid && marco && sec){
      var yt = vid.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/), vm = vid.match(/vimeo\.com\/(\d+)/);
      var el;
      if(yt || vm){
        el = document.createElement('iframe');
        el.src = yt ? 'https://www.youtube-nocookie.com/embed/' + yt[1] + '?rel=0' : 'https://player.vimeo.com/video/' + vm[1];
        el.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen';
        el.title = 'Vídeo de Alma Cruz'; el.loading = 'lazy';
      } else if(/^https:\/\/|^data:video/.test(vid)){
        el = document.createElement('video');
        el.src = vid; el.controls = true; el.playsInline = true; el.preload = 'metadata';
      }
      if(el){ marco.appendChild(el); sec.hidden = false; }
    }
  }).catch(function(){ /* sin conexión se queda el texto de la página */ });
})();

/* formulario por pasos */
(function(){
  var form = document.getElementById('f-plaza');
  if(!form) return;
  var pasos = Array.prototype.slice.call(form.querySelectorAll('.paso-form'));
  var bolitas = Array.prototype.slice.call(form.querySelectorAll('.progreso .bolita'));
  var barritas = Array.prototype.slice.call(form.querySelectorAll('.progreso .barrita'));
  var actual = 0;

  function pinta(){
    pasos.forEach(function(p, i){ p.hidden = (i !== actual); });
    bolitas.forEach(function(b, i){
      b.classList.toggle('activa', i === actual);
      b.classList.toggle('hecha', i < actual);
    });
    barritas.forEach(function(b, i){ b.classList.toggle('hecha', i < actual); });
  }

  function valido(){
    var p = pasos[actual];
    var campos = Array.prototype.slice.call(p.querySelectorAll('input, select, textarea'));
    for(var i = 0; i < campos.length; i++){
      if(!campos[i].checkValidity()){ campos[i].reportValidity(); return false; }
    }
    return true;
  }

  form.addEventListener('click', function(e){
    var ir = e.target.closest('[data-ir]');
    if(!ir) return;
    e.preventDefault();
    var dir = parseInt(ir.dataset.ir, 10);
    if(dir > 0 && !valido()) return;
    actual = Math.max(0, Math.min(pasos.length - 1, actual + dir));
    pinta();
    var caja = form.closest('.iman') || form;
    var arriba = caja.getBoundingClientRect().top + window.pageYOffset - 90;
    window.scrollTo({top: arriba, behavior: 'smooth'});
  });

  pinta();
})();

/* ============================================================
   CAPA DE MOVIMIENTO
   ============================================================ */
(function(){
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finoPuntero = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* --- campo de partículas del hero --- */
  (function(){
    var lienzo = document.getElementById('campo');
    if(!lienzo || quieto) return;
    var ctx = lienzo.getContext('2d');
    var ancho = 0, alto = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var puntos = [], raton = {x: -999, y: -999}, animando = true;

    function medir(){
      var caja = lienzo.getBoundingClientRect();
      ancho = caja.width; alto = caja.height;
      lienzo.width = Math.floor(ancho * dpr);
      lienzo.height = Math.floor(alto * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var cuantos = Math.round(Math.min(72, Math.max(26, ancho * alto / 13000)));
      puntos = [];
      for(var i = 0; i < cuantos; i++){
        puntos.push({
          x: Math.random() * ancho, y: Math.random() * alto,
          vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
          r: Math.random() * 1.7 + .5, t: Math.random()
        });
      }
    }

    function pinta(){
      if(!animando) return;
      ctx.clearRect(0, 0, ancho, alto);
      for(var i = 0; i < puntos.length; i++){
        var p = puntos[i];
        p.x += p.vx; p.y += p.vy;
        if(p.x < -20) p.x = ancho + 20; if(p.x > ancho + 20) p.x = -20;
        if(p.y < -20) p.y = alto + 20;  if(p.y > alto + 20) p.y = -20;

        var dx = p.x - raton.x, dy = p.y - raton.y;
        var d2 = dx * dx + dy * dy;
        if(d2 < 18000){
          var f = (18000 - d2) / 18000 * .9;
          p.x += dx / Math.sqrt(d2 + 1) * f;
          p.y += dy / Math.sqrt(d2 + 1) * f;
        }
        var mezcla = (p.x / (ancho || 1) + p.t) % 1;
        var rr = Math.round(139 + (255 - 139) * mezcla);
        var gg = Math.round(47 + (46 - 47) * mezcla);
        var bb = Math.round(214 + (138 - 214) * mezcla);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(' + rr + ',' + gg + ',' + bb + ',' + (.3 + p.t * .4) + ')';
        ctx.fill();
      }
      /* hilos entre puntos cercanos */
      for(var a = 0; a < puntos.length; a++){
        for(var b = a + 1; b < puntos.length; b++){
          var ex = puntos[a].x - puntos[b].x, ey = puntos[a].y - puntos[b].y;
          var dd = ex * ex + ey * ey;
          if(dd < 11000){
            ctx.beginPath();
            ctx.moveTo(puntos[a].x, puntos[a].y);
            ctx.lineTo(puntos[b].x, puntos[b].y);
            ctx.strokeStyle = 'rgba(255,46,138,' + (1 - dd / 11000) * .1 + ')';
            ctx.lineWidth = .6;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(pinta);
    }

    medir();
    requestAnimationFrame(pinta);
    window.addEventListener('resize', medir);
    if(finoPuntero){
      lienzo.parentElement.addEventListener('pointermove', function(e){
        var caja = lienzo.getBoundingClientRect();
        raton.x = e.clientX - caja.left; raton.y = e.clientY - caja.top;
      });
      lienzo.parentElement.addEventListener('pointerleave', function(){ raton.x = raton.y = -999; });
    }
    /* para de dibujar cuando el hero no se ve */
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(ent){
        ent.forEach(function(e){
          if(e.isIntersecting && !animando){ animando = true; requestAnimationFrame(pinta); }
          else if(!e.isIntersecting){ animando = false; }
        });
      }, {threshold: 0}).observe(lienzo);
    }
  })();

  /* --- logo 3D que sigue al puntero --- */
  (function(){
    var escena = document.querySelector('.escena');
    var marco = escena && escena.querySelector('.marco');
    if(!marco || quieto || !finoPuntero) return;
    var objetivoX = 0, objetivoY = 0, x = 0, y = 0, corriendo = false;

    function bucle(){
      x += (objetivoX - x) * .08;
      y += (objetivoY - y) * .08;
      marco.style.transform = 'rotateY(' + x + 'deg) rotateX(' + y + 'deg)';
      if(Math.abs(objetivoX - x) > .05 || Math.abs(objetivoY - y) > .05) requestAnimationFrame(bucle);
      else corriendo = false;
    }
    function arranca(){ if(!corriendo){ corriendo = true; requestAnimationFrame(bucle); } }

    escena.addEventListener('pointermove', function(e){
      var c = escena.getBoundingClientRect();
      objetivoX = ((e.clientX - c.left) / c.width - .5) * 22;
      objetivoY = -((e.clientY - c.top) / c.height - .5) * 16;
      arranca();
    });
    escena.addEventListener('pointerleave', function(){ objetivoX = 0; objetivoY = 0; arranca(); });
  })();

  /* --- inclinación de tarjetas + brillo que sigue al puntero --- */
  (function(){
    if(quieto || !finoPuntero) return;
    document.querySelectorAll('.puerta, .plan').forEach(function(t){
      t.classList.add('luz');
      t.addEventListener('pointermove', function(e){
        var c = t.getBoundingClientRect();
        var px = (e.clientX - c.left) / c.width, py = (e.clientY - c.top) / c.height;
        t.style.setProperty('--mx', (px * 100) + '%');
        t.style.setProperty('--my', (py * 100) + '%');
        t.style.transform = 'perspective(900px) rotateY(' + ((px - .5) * 4) + 'deg) rotateX(' + (-(py - .5) * 4) + 'deg) translateY(-3px)';
      });
      t.addEventListener('pointerleave', function(){ t.style.transform = ''; });
    });
    document.querySelectorAll('.col-c, .iman, .verdad').forEach(function(t){
      t.classList.add('luz');
      t.addEventListener('pointermove', function(e){
        var c = t.getBoundingClientRect();
        t.style.setProperty('--mx', ((e.clientX - c.left) / c.width * 100) + '%');
        t.style.setProperty('--my', ((e.clientY - c.top) / c.height * 100) + '%');
      });
    });
  })();

  /* --- revelado escalonado --- */
  (function(){
    if(!('IntersectionObserver' in window)) return;
    document.querySelectorAll('.puertas, .planes, .contraste, .testis, .pasos, .incluye-grid, .despues-grid')
      .forEach(function(grupo){
        Array.prototype.slice.call(grupo.children).forEach(function(hijo, i){
          if(hijo.classList.contains('rev')) hijo.style.transitionDelay = (i * 90) + 'ms';
        });
      });
  })();

  /* --- cifras: valor final desde el principio, con aparición suave (sin cuenta que enseñe cifras intermedias) --- */
  (function(){
    if(!('IntersectionObserver' in window) || quieto) return;
    var celdas = document.querySelectorAll('.tira b[data-fin]');
    if(!celdas.length) return;
    var io = new IntersectionObserver(function(ent){
      ent.forEach(function(e){
        if(!e.isIntersecting) return;
        e.target.classList.add('visto');
        io.unobserve(e.target);
      });
    }, {threshold: .3});
    celdas.forEach(function(c){ c.classList.add('aparece'); });
    celdas.forEach(function(c){ io.observe(c); });
  })();
})();

/* el logo gira con el scroll en pantallas táctiles */
(function(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if(window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var escena = document.querySelector('.escena');
  var pila = escena && escena.querySelector('.pila');
  if(!pila) return;
  var pendiente = false;
  function ajusta(){
    pendiente = false;
    var c = escena.getBoundingClientRect();
    var centro = (c.top + c.height / 2) / window.innerHeight;  /* 0 arriba, 1 abajo */
    var giro = (centro - .5) * -18;
    pila.style.transform = 'rotateX(' + giro.toFixed(2) + 'deg) rotateY(' + (giro * -.4).toFixed(2) + 'deg)';
  }
  window.addEventListener('scroll', function(){
    if(!pendiente){ pendiente = true; requestAnimationFrame(ajusta); }
  }, {passive: true});
  ajusta();
})();

/* botón magnético + vibración al enviar */
(function(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if(window.matchMedia('(hover: hover) and (pointer: fine)').matches){
    document.querySelectorAll('.btn-grad').forEach(function(b){
      b.addEventListener('pointermove', function(e){
        var c = b.getBoundingClientRect();
        var dx = (e.clientX - (c.left + c.width / 2)) * .22;
        var dy = (e.clientY - (c.top + c.height / 2)) * .3;
        b.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + (dy - 2).toFixed(1) + 'px) scale(1.015)';
      });
      b.addEventListener('pointerleave', function(){ b.style.transform = ''; });
    });
  }
  document.querySelectorAll('form').forEach(function(f){
    f.addEventListener('submit', function(){
      if(navigator.vibrate) try { navigator.vibrate(12); } catch(e){}
    });
  });
})();

/* el retrato en 3D: ratón en escritorio, scroll en móvil */
(function(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var retrato = document.querySelector('.retrato');
  if(!retrato) return;
  var escena = retrato.closest('.escena') || retrato.parentElement;
  var fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if(fino){
    var oX = 0, oY = 0, x = 0, y = 0, vivo = false;
    function bucle(){
      x += (oX - x) * .09; y += (oY - y) * .09;
      retrato.style.transform = 'rotateY(' + x.toFixed(2) + 'deg) rotateX(' + y.toFixed(2) + 'deg)';
      if(Math.abs(oX - x) > .04 || Math.abs(oY - y) > .04) requestAnimationFrame(bucle);
      else vivo = false;
    }
    function arranca(){ if(!vivo){ vivo = true; requestAnimationFrame(bucle); } }
    escena.addEventListener('pointermove', function(e){
      var c = escena.getBoundingClientRect();
      oX = ((e.clientX - c.left) / c.width - .5) * 20;
      oY = -((e.clientY - c.top) / c.height - .5) * 15;
      arranca();
    });
    escena.addEventListener('pointerleave', function(){ oX = 0; oY = 0; arranca(); });
  } else {
    var pendiente = false;
    function ajusta(){
      pendiente = false;
      var c = retrato.getBoundingClientRect();
      var centro = (c.top + c.height / 2) / window.innerHeight;
      var giro = (centro - .5) * -16;
      retrato.style.transform = 'rotateX(' + giro.toFixed(2) + 'deg) rotateY(' + (giro * -.45).toFixed(2) + 'deg)';
    }
    window.addEventListener('scroll', function(){
      if(!pendiente){ pendiente = true; requestAnimationFrame(ajusta); }
    }, {passive: true});
    ajusta();
  }
})();

/* portada inmersiva: al bajar, la foto se aleja entre la niebla y el texto sube */
(function(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var hero = document.querySelector('.hero');
  if(!hero) return;
  var escena = hero.querySelector('.escena'), texto = hero.querySelector('.hero-grid > div:first-child');
  var niebla = hero.querySelector('.niebla');
  var pendiente = false, ancho = window.matchMedia('(min-width: 900px)').matches;
  if(escena) escena.style.transition = 'opacity .6s cubic-bezier(.23,1,.32,1)';
  function pinta(){
    pendiente = false;
    var alto = hero.offsetHeight || 1;
    var p = Math.min(1, Math.max(0, window.scrollY / alto));
    if(escena){
      escena.style.transform = 'translate3d(0,' + (p * 90).toFixed(1) + 'px,0) scale(' + (1 - p * .16).toFixed(3) + ')';
      escena.style.filter = p > .02 ? 'blur(' + (p * 5).toFixed(2) + 'px)' : '';
      escena.style.opacity = (1 - p * .75).toFixed(3);
    }
    /* el texto nunca se apaga: solo sube un poco en escritorio, donde va al lado de la foto */
    if(texto && ancho) texto.style.transform = 'translate3d(0,' + (-p * 40).toFixed(1) + 'px,0)';
    if(niebla) niebla.style.opacity = (.55 + p * .45).toFixed(3);
  }
  window.addEventListener('scroll', function(){
    if(!pendiente){ pendiente = true; requestAnimationFrame(pinta); }
  }, {passive: true});
  pinta();
})();

/* frase de cierre: se enciende palabra a palabra una sola vez al verla, siempre hasta el final.
   El texto de lectura (párrafos, guía, puentes) ya no se apaga: se lee al 100 % desde el principio. */
(function(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if(!('IntersectionObserver' in window)) return;
  var parrafos = Array.prototype.slice.call(document.querySelectorAll('.remate p'));
  if(!parrafos.length) return;
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(!e.isIntersecting) return;
      io.unobserve(e.target);
      var ps = e.target.querySelectorAll('.palabra');
      ps.forEach(function(s, i){ s.style.transitionDelay = Math.min(i * 0.06, 1.2) + 's'; s.classList.add('on'); });
    });
  }, {threshold: 0.35});
  parrafos.forEach(function(p){
    if(p.getBoundingClientRect().top < window.innerHeight * .9) return; /* ya a la vista: se queda encendida */
    (function trocea(nodo){
      Array.prototype.slice.call(nodo.childNodes).forEach(function(n){
        if(n.nodeType === 3){
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function(t){
            if(!t) return;
            if(/^\s+$/.test(t)){ frag.appendChild(document.createTextNode(t)); return; }
            var s = document.createElement('span'); s.className = 'palabra'; s.textContent = t; frag.appendChild(s);
          });
          nodo.replaceChild(frag, n);
        } else if(n.nodeType === 1 && !n.hasAttribute('data-c')){ trocea(n); }
      });
    })(p);
    p.classList.add('leyendo');
    io.observe(p);
  });
})();

/* titulares: cada línea sube desde detrás de una máscara */
(function(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('h2.rev').forEach(function(h){
    var lineas = [[]];
    Array.prototype.slice.call(h.childNodes).forEach(function(n){
      if(n.nodeName === 'BR') lineas.push([]); else lineas[lineas.length - 1].push(n);
    });
    h.textContent = '';
    lineas.forEach(function(nodos, i){
      var l = document.createElement('span'); l.className = 'l2';
      var d = document.createElement('span'); d.style.transitionDelay = (i * .09) + 's';
      nodos.forEach(function(n){ d.appendChild(n); });
      l.appendChild(d); h.appendChild(l);
    });
    h.classList.add('por-lineas');
  });
})();

/* subrayado de rotulador que se dibuja al llegar */
(function(){
  var marcas = document.querySelectorAll('.subr');
  if(!marcas.length) return;
  if(!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    marcas.forEach(function(m){ m.classList.add('pintado'); }); return;
  }
  var io = new IntersectionObserver(function(ent){
    ent.forEach(function(e){ if(e.isIntersecting){ setTimeout(function(){ e.target.classList.add('pintado'); }, 250); io.unobserve(e.target); } });
  }, {rootMargin: '0px 0px -22% 0px'});
  marcas.forEach(function(m){ io.observe(m); });
})();

/* test "¿cuántas te pasan?": engancha y lleva al formulario */
(function(){
  var caja = document.querySelector('.test-r');
  var res = document.querySelector('.resultado-t');
  if(!caja || !res) return;
  var botones = caja.querySelectorAll('.marca-t'), total = botones.length;
  var frases = ['', 'Una ya es motivo para cambiar de forma de hacerlo.', 'Ya sabes por qué no te ha funcionado hasta ahora.', 'Esto es exactamente lo que trabajo con cada cliente.'];
  botones.forEach(function(b){
    b.addEventListener('click', function(){
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      if(navigator.vibrate) try { navigator.vibrate(8); } catch(e){}
      var n = caja.querySelectorAll('.marca-t[aria-pressed="true"]').length;
      res.hidden = n === 0;
      res.querySelector('[data-cuenta]').textContent = n + ' de ' + total + '.';
      res.querySelector('[data-veredicto]').textContent = frases[Math.min(3, n)];
      res.classList.remove('salta'); void res.offsetWidth; res.classList.add('salta');
      var wa = res.querySelector('[data-wa-test]');
      if(wa){
        var marcadas = [].map.call(caja.querySelectorAll('.marca-t[aria-pressed="true"]'), function(m){ return '- ' + m.textContent.trim().split('. ')[0].replace(/\.$/, ''); });
        wa.href = 'https://wa.me/34658937953?text=' + encodeURIComponent('Hola, Alma. He hecho el test de tu web y me pasan ' + n + ' de ' + total + ':\n' + marcadas.join('\n') + '\n¿Lo vemos?');
      }
    });
  });
})();

/* plazas del mes: las pone Alma en su panel; si no hay datos, no se muestra nada */
(function(){
  if(!window.AC || !AC.datos) return;
  var MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  AC.datos.contenido().then(function(c){
    var total = parseInt(c && c.plazas_total, 10), ocupadas = parseInt(c && c.plazas_ocupadas, 10);
    if(!(total > 0) || isNaN(ocupadas)) return;
    ocupadas = Math.max(0, Math.min(total, ocupadas));
    var libres = total - ocupadas, mes = MESES[new Date().getMonth()];
    var barra = document.querySelector('.barra-plazas');
    if(barra){
      barra.querySelector('[data-plazas-texto]').textContent = libres > 0
        ? 'Plazas de ' + mes + ': quedan ' + libres + ' de ' + total
        : 'Plazas de ' + mes + ' completas. Apúntate a la lista del mes que viene';
      barra.hidden = false;
    }
    var completo = document.querySelector('.aviso-completo');
    if(completo && libres === 0){
      completo.textContent = 'Las plazas de ' + mes + ' están completas. Si te pre-inscribes ahora, entras de las primeras en ' + MESES[(new Date().getMonth() + 1) % 12] + '.';
      completo.hidden = false;
    }
    var med = document.querySelector('.medidor');
    if(med){
      med.querySelector('[data-medidor-mes]').textContent = 'Plazas de ' + mes;
      med.querySelector('[data-medidor-num]').textContent = ocupadas + ' de ' + total + ' ocupadas';
      med.hidden = false;
      var io = new IntersectionObserver(function(e){
        if(!e[0].isIntersecting) return;
        med.querySelector('.medidor-barra i').style.transform = 'scaleX(' + (ocupadas / total).toFixed(3) + ')';
        io.disconnect();
      });
      io.observe(med);
    }
  }).catch(function(){});
})();

/* barra de lectura y pasos del método que se apilan */
(function(){
  var barra = document.querySelector('.lectura i');
  var pasos = Array.prototype.slice.call(document.querySelectorAll('#metodo .paso'));
  pasos.forEach(function(p, i){ p.style.setProperty('--i', i); });
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pendiente = false;
  function pinta(){
    pendiente = false;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if(barra) barra.style.transform = 'scaleX(' + (h > 0 ? window.scrollY / h : 0).toFixed(4) + ')';
    if(quieto) return;
    pasos.forEach(function(p, i){
      var sig = pasos[i + 1];
      if(!sig){ p.style.transform = ''; return; }
      var a = p.getBoundingClientRect(), b = sig.getBoundingClientRect();
      /* cuanto más tapa la siguiente tarjeta, más se encoge y se apaga esta */
      var tapa = Math.min(1, Math.max(0, (a.bottom - b.top) / a.height));
      p.style.transform = 'scale(' + (1 - tapa * .05).toFixed(3) + ')';
      p.style.filter = tapa > .02 ? 'brightness(' + (1 - tapa * .35).toFixed(2) + ')' : '';
    });
  }
  window.addEventListener('scroll', function(){ if(!pendiente){ pendiente = true; requestAnimationFrame(pinta); } }, {passive: true});
  window.addEventListener('resize', pinta);
  pinta();
})();

/* el logo 3D se carga solo cuando el final de la página está cerca */
(function(){
  var caja = document.querySelector('.logo3d');
  if(!caja || !('IntersectionObserver' in window)) return;
  var carga;
  carga = function(u){ return import(u); };
  var io = new IntersectionObserver(function(e){
    if(!e[0].isIntersecting) return;
    io.disconnect();
    carga(new URL('logo3d.js', document.baseURI).href).then(function(m){ m.monta(caja); }).catch(function(){});
  }, {rootMargin: '500px 0px'});
  io.observe(caja);
})();

/* carrusel deslizable con flechas y contador (1 / N). Las transformaciones giran en 3D; las reseñas, planas */
function carrusel(caja, plano){
  caja.classList.add('carrusel');
  if(plano) caja.classList.add('carrusel-plano');
  var tarjetas = Array.prototype.slice.call(caja.children);
  var vieja = caja.nextElementSibling;
  if(vieja && vieja.classList.contains('carrusel-nav')) vieja.remove();
  var nav = document.createElement('div'); nav.className = 'carrusel-nav';
  /* las opiniones llevan puntos en vez de flechas, para no confundirlas con las flechas de las fotos de arriba */
  if(plano){
    nav.classList.add('carrusel-puntos');
    nav.setAttribute('aria-label', 'Opiniones');
    nav.innerHTML = tarjetas.map(function(_, i){ return '<button type="button" aria-label="Opinión ' + (i + 1) + ' de ' + tarjetas.length + '"></button>'; }).join('');
  } else {
    nav.innerHTML = '<button type="button" aria-label="Foto anterior" class="flecha-ant"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button><span class="carrusel-cuenta" aria-live="polite">Foto 1 de ' + tarjetas.length + '</span><button type="button" aria-label="Foto siguiente"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>';
  }
  caja.parentNode.insertBefore(nav, caja.nextSibling);
  var cuenta = nav.querySelector('.carrusel-cuenta');
  var puntos = plano ? Array.prototype.slice.call(nav.children) : [];
  function actual(){
    var c = caja.getBoundingClientRect(), centro = c.left + c.width / 2, mejor = 0, dist = 1e9;
    tarjetas.forEach(function(t, i){ var r = t.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - centro); if(d < dist){ dist = d; mejor = i; } });
    return mejor;
  }
  function paso(dir){
    var i = Math.max(0, Math.min(tarjetas.length - 1, actual() + dir));
    var t = tarjetas[i]; if(!t) return;
    caja.scrollTo({left: t.offsetLeft - (caja.clientWidth - t.offsetWidth) / 2, behavior: 'smooth'});
  }
  if(plano){
    puntos.forEach(function(b, i){ b.addEventListener('click', function(){ paso(i - actual()); }); });
  } else {
    nav.children[0].addEventListener('click', function(){ paso(-1); });
    nav.children[2].addEventListener('click', function(){ paso(1); });
  }
  var mueve = !plano && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pendiente = false;
  function pinta(){
    pendiente = false;
    var ya = actual();
    if(cuenta) cuenta.textContent = 'Foto ' + (ya + 1) + ' de ' + tarjetas.length;
    puntos.forEach(function(b, i){ if(i === ya) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    if(!mueve) return;
    var c = caja.getBoundingClientRect(), centro = c.left + c.width / 2;
    tarjetas.forEach(function(t){
      var r = t.getBoundingClientRect();
      var d = Math.max(-2, Math.min(2, (r.left + r.width / 2 - centro) / r.width));
      t.style.transform = 'perspective(1000px) rotateY(' + (-d * 22).toFixed(2) + 'deg) scale(' + (1 - Math.abs(d) * .08).toFixed(3) + ')';
      t.style.opacity = (1 - Math.min(1, Math.abs(d)) * .35).toFixed(2);
    });
  }
  caja.addEventListener('scroll', function(){ if(!pendiente){ pendiente = true; requestAnimationFrame(pinta); } }, {passive: true});
  window.addEventListener('resize', pinta);
  pinta();
}

/* reseñas: en móvil, carrusel en vez de un muro vertical */
(function(){
  var r = document.querySelector('.resenas');
  if(r && window.matchMedia('(max-width: 879px)').matches) carrusel(r, true);
})();

/* redes sociales: iconos en el menú, el cierre y el pie; los enlaces los pone Alma en su panel */
(function(){
  var ICONOS = {
    instagram: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none"/></svg>',
    tiktok: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 3c.4 2.3 1.9 3.9 4.2 4.1v3.1c-1.6 0-3-.5-4.2-1.3v6.4a5.7 5.7 0 1 1-5.7-5.7c.3 0 .6 0 .9.1v3.2a2.6 2.6 0 1 0 1.8 2.5V3h3Z"/></svg>',
    facebook: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.6 21v-7.5h2.5l.4-3h-2.9V8.7c0-.9.3-1.5 1.5-1.5h1.6V4.6c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.1H8v3h2.5V21h3.1Z"/></svg>'
  };
  var NOMBRES = {instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook'};
  var enlaces = {instagram: 'https://www.instagram.com/almacruz.fit/', tiktok: '', facebook: ''};
  var sitios = [];
  [['.panel-pie', 'redes-menu'], ['.pie-min nav', 'redes-cierre'], ['footer.pie .pie-col', 'redes-pie']].forEach(function(d){
    var ancla = document.querySelector(d[0]);
    if(!ancla) return;
    var caja = document.createElement('div');
    caja.className = 'redes ' + d[1];
    caja.setAttribute('aria-label', 'Redes sociales');
    /* en el pie va dentro de la primera columna; en el resto, justo después */
    if(d[1] === 'redes-pie' || d[1] === 'redes-menu') ancla.appendChild(caja);
    else ancla.parentNode.insertBefore(caja, ancla.nextSibling);
    sitios.push(caja);
  });
  function pinta(){
    sitios.forEach(function(caja){
      caja.innerHTML = '';
      Object.keys(ICONOS).forEach(function(red){
        var url = enlaces[red];
        if(!url || !/^https:\/\//.test(url)) return;
        var a = document.createElement('a');
        a.href = url; a.target = '_blank'; a.rel = 'noopener';
        a.className = 'red red-' + red;
        a.setAttribute('aria-label', 'Alma Cruz en ' + NOMBRES[red]);
        a.innerHTML = ICONOS[red];
        caja.appendChild(a);
      });
    });
  }
  pinta();
  if(window.AC && AC.datos) AC.datos.contenido().then(function(c){
    c = c || {};
    ['instagram', 'tiktok', 'facebook'].forEach(function(red){ if(c['red_' + red]) enlaces[red] = String(c['red_' + red]).trim(); });
    pinta();
  }).catch(function(){});
})();

/* cabecera de cristal: al bajar se vuelve más fina y translúcida */
(function(){
  var top = document.querySelector('.top');
  if(!top) return;
  var bajado = false;
  function mira(){
    var b = window.scrollY > 16;
    if(b !== bajado){ bajado = b; top.classList.toggle('cristal', b); }
  }
  window.addEventListener('scroll', mira, {passive: true});
  mira();
})();

/* botón magnético: en ordenador, el botón principal se acerca un poco al ratón */
(function(){
  if(!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.hero-cta .btn-grad, .cierre .hero-cta .btn-grad').forEach(function(btn){
    var zona = 60;
    function mueve(e){
      var r = btn.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      if(Math.abs(dx) > r.width / 2 + zona || Math.abs(dy) > r.height / 2 + zona){ suelta(); return; }
      btn.classList.add('iman-on');
      btn.style.translate = (dx * .28).toFixed(1) + 'px ' + (dy * .38).toFixed(1) + 'px';
    }
    function suelta(){ if(btn.style.translate){ btn.classList.remove('iman-on'); btn.style.translate = ''; } }
    window.addEventListener('pointermove', mueve, {passive: true});
    document.addEventListener('pointerleave', suelta);
  });
})();

/* un solo botón fijo: en móvil la barra de abajo (Solicitar plaza + WhatsApp), que se esconde
   cuando ya hay un botón principal o un formulario a la vista. Sin burbuja flotante. */
(function(){
  var barra = document.querySelector('.movil');
  if(!barra) return;
  document.body.classList.add('con-movil');
  if(!('IntersectionObserver' in window)) return;
  var vistos = new Set();
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target); });
    barra.classList.toggle('oculta', vistos.size > 0);
  }, {threshold: 0.01, rootMargin: '0px 0px -70px 0px'});
  document.querySelectorAll('main .btn-grad, main .franja-btn, .hero-cta, form, footer, .cta-botones, [data-wa-builder]').forEach(function(el){
    if(!el.closest('.movil') && !el.closest('.top') && !el.closest('.panel')) io.observe(el);
  });
})();

/* calculadora de proteína: resultado al momento y, si quiere, a WhatsApp con el dato escrito */
(function(){
  document.querySelectorAll('[data-calc-proteina]').forEach(function(c){
    var f = c.querySelector('form'), vacio = c.querySelector('.calc-vacio'), lleno = c.querySelector('.calc-lleno');
    var wa = c.querySelector('.calc-wa');
    function r(k){ return c.querySelector('[data-r="' + k + '"]'); }
    var NOMBRES = {nada:'no entreno todavía', fuerza:'entreno fuerza', grasa:'entreno y quiero perder grasa', musculo:'quiero ganar músculo o preparo oposiciones'};
    function pinta(){
      var escrito = String(f.peso.value).trim() !== '';
      var peso = escrito ? parseFloat(String(f.peso.value).replace(',', '.')) : 70;
      var obj = (f.querySelector('input[name="obj"]:checked') || {}).value || 'fuerza';
      var comidas = parseInt(f.comidas.value, 10) || 4;
      if(!(peso >= 35 && peso <= 250)){ vacio.hidden = false; lleno.hidden = true; return; }
      var gkg = obj === 'nada' ? [0.8, 0.8] : obj === 'grasa' ? [2, 2.2] : obj === 'musculo' ? [1.6, 2.2] : [1.6, 2];
      var a = Math.round(peso * gkg[0] / 5) * 5, b = Math.round(peso * gkg[1] / 5) * 5;
      var texto = a === b ? String(a) : a + '–' + b;
      r('total').textContent = texto;
      if(r('total2')) r('total2').textContent = texto;
      if(r('titulo')) r('titulo').textContent = escrito ? 'Tu proteína al día' : 'Ejemplo · 70 kg';
      wa.hidden = !escrito;
      if(r('wanota')) r('wanota').hidden = !escrito;
      r('toma').textContent = Math.round(a / comidas) === Math.round(b / comidas) ? Math.round(a / comidas) : Math.round(a / comidas) + '–' + Math.round(b / comidas);
      r('comidas').textContent = comidas;
      r('ejemplo').textContent = obj === 'nada'
        ? 'Es el mínimo para estar bien. En cuanto empieces a entrenar fuerza, te conviene el doble.'
        : obj === 'musculo'
          ? 'Para ganar músculo o con mucho volumen de entreno, como al preparar unas pruebas físicas: cuanto más entrenas o más te cuesta subir, más cerca de la parte alta.'
        : (obj === 'grasa'
          ? 'Al perder grasa voy a la parte alta: es cuando más fácil es perder músculo. Si tienes bastante grasa que perder, calcula con un peso intermedio entre el actual y tu objetivo.'
          : 'Para que te hagas una idea, 150 g de pechuga de pollo (pesada en crudo) son unos 33 g y dos huevos unos 13 g.');
      var msg = 'Hola, Alma. He usado tu calculadora de proteína: peso ' + peso + ' kg, ' + NOMBRES[obj] + ', y me salen unos ' + texto + ' g al día. ¿Me ayudas a montarlo con mi caso?';
      var num = (typeof WHATSAPP !== 'undefined') ? WHATSAPP : '34658937953';
      wa.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg);
      vacio.hidden = true; lleno.hidden = false;
    }
    f.addEventListener('input', pinta);
    f.addEventListener('change', pinta);
    pinta();
  });
})();

/* calculadora de calorías y déficit (artículo calcular-calorias-deficit-calorico): Mifflin-St Jeor x actividad */
(function(){
  document.querySelectorAll('[data-calc-calorias]').forEach(function(c){
    var f = c.querySelector('form'), vacio = c.querySelector('.calc-vacio'), lleno = c.querySelector('.calc-lleno');
    var wa = c.querySelector('.calc-wa');
    function r(k){ return c.querySelector('[data-r="' + k + '"]'); }
    function num(v){ return parseFloat(String(v).replace(',', '.')); }
    function red(x){ return Math.round(x / 10) * 10; }
    function pinta(){
      var escrito = ['edad', 'peso', 'altura'].every(function(k){ return String(f[k].value).trim() !== ''; });
      var sexo = (f.querySelector('input[name="sexo"]:checked') || {}).value || 'm';
      var edad = escrito ? num(f.edad.value) : 35, peso = escrito ? num(f.peso.value) : (sexo === 'h' ? 80 : 65);
      var alt = escrito ? num(f.altura.value) : (sexo === 'h' ? 178 : 165), act = num(f.act.value) || 1.375;
      if(!(edad >= 16 && edad <= 90 && peso >= 35 && peso <= 250 && alt >= 130 && alt <= 220)){
        vacio.textContent = 'Revisa los datos: edad entre 16 y 90, peso entre 35 y 250 kg y altura entre 130 y 220 cm.';
        vacio.hidden = false; lleno.hidden = true; return;
      }
      var basal = 10 * peso + 6.25 * alt - 5 * edad + (sexo === 'h' ? 5 : -161);
      var mant = basal * act, a = red(mant * 0.8), b = red(mant * 0.9);
      r('deficit').textContent = a.toLocaleString('es-ES') + '–' + b.toLocaleString('es-ES');
      r('mant').textContent = red(mant).toLocaleString('es-ES');
      r('titulo').textContent = escrito ? 'Para perder grasa, al día' : 'Ejemplo · ' + (sexo === 'h' ? 'hombre' : 'mujer') + ', 35 años, ' + peso + ' kg';
      var semana = (peso * 0.005).toFixed(1).replace('.', ',') + '–' + (peso * 0.01).toFixed(1).replace('.', ',');
      r('ejemplo').textContent = 'Empieza por la cifra alta. Un buen ritmo es perder ' + semana + ' kg a la semana (media de varias mañanas). Si en tres semanas no baja, quita 100-200 kcal o suma pasos.';
      wa.hidden = !escrito;
      var msg = 'Hola, Alma. He usado tu calculadora de calorías: ' + edad + ' años, ' + peso + ' kg, ' + alt + ' cm. Me sale un mantenimiento de unas ' + red(mant) + ' kcal y un déficit de ' + a + '-' + b + ' kcal. ¿Me ayudas a montarlo con mi caso?';
      var n = (typeof WHATSAPP !== 'undefined') ? WHATSAPP : '34658937953';
      wa.href = 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg);
      vacio.hidden = true; lleno.hidden = false;
    }
    f.addEventListener('input', pinta);
    f.addEventListener('change', pinta);
    pinta();
  });
})();

/* ¿serías apto? Policía Local Andalucía, Decreto 8/2026 (marcas únicas por sexo, categoría Policía) */
(function(){
  var MARCAS = {
    h: {v50: 8.5, tren: 8, salto: 44, agil: 11.6, r1000: 230, nat: 29},
    m: {v50: 9.5, tren: 5.25, salto: 33, agil: 12.7, r1000: 280, nat: 35}
  };
  var NOMBRE = {v50: '50 m', tren: '', salto: 'Salto vertical', agil: 'Agilidad', r1000: '1.000 m', nat: 'Natación 25 m'};
  var MENOS = {v50: true, agil: true, r1000: true, nat: true};   // menos es mejor
  function seg(t){
    t = String(t).trim().replace(',', '.');
    if(!t) return NaN;
    if(t.indexOf(':') > -1){ var p = t.split(':'); return parseInt(p[0], 10) * 60 + parseFloat(p[1] || 0); }
    if(t.indexOf("'") > -1){ var q = t.split("'"); return parseInt(q[0], 10) * 60 + parseFloat(q[1] || 0); }
    var x = parseFloat(t); return x < 10 ? x * 60 : x;      // «3.5» se lee como minutos; «215» como segundos
  }
  var sexoAct = 'h';
  function mmss(s){ s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function fmt(k, v){
    if(k === 'r1000') return mmss(v);
    if(k === 'salto') return Math.round(v) + ' cm';
    if(k === 'tren') return sexoAct === 'm' ? String(v).replace('.', ',') + ' m' : String(v);
    return String(Math.round(v * 100) / 100).replace('.', ',') + ' s';
  }
  document.querySelectorAll('[data-calc-apto-pl]').forEach(function(c){
    var f = c.querySelector('form'), lista = c.querySelector('[data-r="lista"]'), res = c.querySelector('[data-r="resumen"]');
    var wa = c.querySelector('.calc-wa'), tl = c.querySelector('[data-r="tren-label"]');
    function pinta(){
      var sexo = (f.querySelector('input[name="sexo"]:checked') || {}).value || 'h', M = MARCAS[sexo]; sexoAct = sexo;
      tl.textContent = sexo === 'h' ? 'Dominadas' : 'Balón 3 kg (m)';
      NOMBRE.tren = sexo === 'h' ? 'Dominadas' : 'Lanzamiento de balón';
      var filas = [], no = [], si = 0, total = 0;
      Object.keys(M).forEach(function(k){
        var raw = f[k].value;
        if(String(raw).trim() === '') return;
        var v = k === 'r1000' ? seg(raw) : parseFloat(String(raw).replace(',', '.'));
        if(isNaN(v)) return;
        total++;
        var ok = MENOS[k] ? v <= M[k] : v >= M[k];
        var dif = Math.abs(v - M[k]);
        var txt = ok ? 'apto' : 'te falta ' + (k === 'r1000' ? Math.round(dif) + ' s' : k === 'salto' ? Math.round(dif) + ' cm' : k === 'tren' ? (sexo === 'h' ? Math.ceil(dif) + ' rep.' : (Math.round(dif * 100) / 100).toString().replace('.', ',') + ' m') : (Math.round(dif * 100) / 100).toString().replace('.', ',') + ' s');
        if(ok) si++; else no.push(NOMBRE[k] + ' (' + txt + ')');
        filas.push('<li class="' + (ok ? 'si' : 'no') + '"><span>' + NOMBRE[k] + '</span><b>' + fmt(k, v) + '</b><em>' + (ok ? '✓ apto' : '✗ ' + txt) + '</em><small>mín. ' + fmt(k, M[k]) + '</small></li>');
      });
      lista.innerHTML = filas.join('');
      if(!total){ res.textContent = 'Escribe tus marcas de hoy y te digo en cuáles llegas y cuánto te falta en el resto.'; wa.hidden = true; return; }
      res.textContent = no.length ? 'Llegas en ' + si + ' de ' + total + '. Lo primero que trabajaría: ' + no[0].split(' (')[0].toLowerCase() + '.' : 'Llegas en las ' + total + ' que has puesto. Ahora toca tener margen para el día del examen.';
      wa.hidden = false;
      var msg = 'Hola, Alma. Preparo Policía Local en Andalucía. He usado tu comprobación: llego en ' + si + ' de ' + total + ' pruebas' + (no.length ? '. Me falta: ' + no.join(', ') : '') + '. ¿Me ayudas a prepararlo?';
      var n = (typeof WHATSAPP !== 'undefined') ? WHATSAPP : '34658937953';
      wa.href = 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg);
    }
    f.addEventListener('input', pinta);
    f.addEventListener('change', pinta);
    pinta();
  });
})();

/* 27-dic-2026: el botón se aclara desde donde pones el dedo; brillo una sola vez en el botón principal de la portada */
(function(){
  function suelta(b){ setTimeout(function(){ b.classList.remove('toque'); }, 380); }
  document.addEventListener('pointerdown', function(e){
    var b = e.target.closest && e.target.closest('.btn'); if(!b) return;
    var r = b.getBoundingClientRect();
    b.style.setProperty('--tx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    b.style.setProperty('--ty', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    b.classList.add('toque');
  }, {passive: true});
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function(t){
    document.addEventListener(t, function(e){ var b = e.target.closest && e.target.closest('.btn.toque'); if(b) suelta(b); }, {passive: true});
  });
  var h = document.querySelector('.hero .btn-grad.btn-xl');
  if(h) h.classList.add('brillo');
  if(h) h.addEventListener('animationend', function(){ h.classList.remove('brillo'); });
})();

/* 27-dic-2026: el menú cabe entero en el móvil también en páginas con más enlaces (blog, reto, calculadora).
   «Inicio» sobra en el menú porque el logo de arriba ya lleva a la portada; si aun así no cabe, se aprieta. */
(function(){
  var pn = document.querySelector('.panel'); if(!pn) return;
  [].forEach.call(pn.querySelectorAll('nav a'), function(a){ if(a.textContent.trim() === 'Inicio' && pn.querySelector('.panel-top a.marca')) a.hidden = true; });
  function ajusta(){
    pn.classList.remove('apretado');
    if(pn.scrollHeight > pn.clientHeight + 2) pn.classList.add('apretado');
  }
  var b = document.getElementById('abrir-menu');
  if(b) b.addEventListener('click', function(){ requestAnimationFrame(ajusta); });
  window.addEventListener('resize', function(){ if(document.body.classList.contains('menu-abierto')) ajusta(); });
})();

/* ¿pasarías? genérico por cuerpo (data-calc-apto data-cuerpo="tropa"). Tropa y Marinería: BOE-A-2026-436, apéndice 4 */
(function(){
  var CUERPOS = {
    tropa: {
      nombre: 'Tropa y Marinería',
      pruebas: [
        {k: 'flex', n: 'Flexiones', menos: false, u: 'rep', h: 9, m: 5},
        {k: 'plancha', n: 'Plancha', menos: false, u: 's', h: 40, m: 40},
        {k: 'circ', n: 'Circuito', menos: true, u: 's', h: 15.4, m: 17.1},
        {k: 'r2000', n: '2.000 m', menos: true, u: 'mmss', h: 714, m: 778}
      ]
    }
  };
  function seg(t){
    t = String(t).trim().replace(',', '.').replace("'", ':');
    if(!t) return NaN;
    if(t.indexOf(':') > -1){ var p = t.split(':'); return parseInt(p[0], 10) * 60 + parseFloat(p[1] || 0); }
    var x = parseFloat(t); return x < 30 ? x * 60 : x;
  }
  function mmss(s){ s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function fmt(p, v){
    if(p.u === 'mmss') return mmss(v);
    if(p.u === 'rep') return String(Math.round(v));
    return String(Math.round(v * 10) / 10).replace('.', ',') + ' s';
  }
  document.querySelectorAll('[data-calc-apto]').forEach(function(c){
    var C = CUERPOS[c.dataset.cuerpo]; if(!C) return;
    var f = c.querySelector('form'), lista = c.querySelector('[data-r="lista"]'), res = c.querySelector('[data-r="resumen"]'), wa = c.querySelector('.calc-wa');
    function pinta(){
      var sexo = (f.querySelector('input[name="sexo"]:checked') || {}).value || 'h';
      var filas = [], no = [], si = 0, total = 0;
      C.pruebas.forEach(function(p){
        var raw = f[p.k] && f[p.k].value; if(!raw || String(raw).trim() === '') return;
        var v = p.u === 'mmss' ? seg(raw) : parseFloat(String(raw).replace(',', '.'));
        if(isNaN(v)) return;
        total++;
        var M = p[sexo], ok = p.menos ? v <= M : v >= M, d = Math.abs(v - M);
        var falta = p.u === 'rep' ? Math.ceil(d) + ' rep.' : p.u === 'mmss' ? Math.round(d) + ' s' : String(Math.round(d * 10) / 10).replace('.', ',') + ' s';
        if(ok) si++; else no.push(p.n + ' (te falta ' + falta + ')');
        filas.push('<li class="' + (ok ? 'si' : 'no') + '"><span>' + p.n + '</span><b>' + fmt(p, v) + '</b><em>' + (ok ? '✓ apto' : '✗ te falta ' + falta) + '</em><small>' + (p.menos ? 'máx. ' : 'mín. ') + fmt(p, M) + '</small></li>');
      });
      lista.innerHTML = filas.join('');
      if(!total){ res.textContent = 'Escribe tus marcas de hoy y te digo en cuáles llegas y cuánto te falta en el resto.'; wa.hidden = true; return; }
      res.textContent = no.length ? 'Llegas en ' + si + ' de ' + total + '. Lo primero que trabajaría: ' + no[0].split(' (')[0].toLowerCase() + '.' : 'Llegas en las ' + total + ' que has puesto. Ahora toca tener margen para el día del examen.';
      wa.hidden = false;
      var msg = 'Hola Alma, preparo ' + C.nombre + '. He usado tu comprobación: llego en ' + si + ' de ' + total + ' pruebas' + (no.length ? '. Me falta: ' + no.join(', ') : '') + '. ¿Me ayudas a prepararlo?';
      var n = (typeof WHATSAPP !== 'undefined') ? WHATSAPP : '34658937953';
      wa.href = 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg);
    }
    f.addEventListener('input', pinta); f.addEventListener('change', pinta); pinta();
  });
})();

/* calculadora de ritmo por vuelta para el 1.000 y el 2.000 (artículo como-bajar-tiempo-1000-2000-metros) */
(function(){
  function seg(t){
    t = String(t).trim().replace(',', '.').replace("'", ':');
    if(!t) return NaN;
    if(t.indexOf(':') > -1){ var p = t.split(':'); return parseInt(p[0], 10) * 60 + parseFloat(p[1] || 0); }
    var x = parseFloat(t); return x < 30 ? x * 60 : x;
  }
  function mmss(s){ s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  document.querySelectorAll('[data-calc-ritmo]').forEach(function(c){
    var f = c.querySelector('form'), vacio = c.querySelector('.calc-vacio'), lleno = c.querySelector('.calc-lleno'), wa = c.querySelector('.calc-wa');
    function r(k){ return c.querySelector('[data-r="' + k + '"]'); }
    function pinta(){
      var dist = parseInt((f.querySelector('input[name="dist"]:checked') || {}).value || '1000', 10);
      var escrito = String(f.obj.value).trim() !== '';
      var obj = escrito ? seg(f.obj.value) : (dist === 1000 ? 220 : 480);
      if(!(obj > dist / 10 && obj < dist * 0.6)){ vacio.textContent = 'Escribe la marca en minutos y segundos, por ejemplo 3:40.'; vacio.hidden = false; lleno.hidden = true; return; }
      var v = obj / dist * 400;
      r('vuelta').textContent = mmss(v);
      r('cien').textContent = (Math.round(obj / dist * 1000) / 10).toString().replace('.', ',') + ' s';
      r('km').textContent = mmss(obj / dist * 1000);
      r('titulo').textContent = escrito ? 'Ritmo por vuelta de 400 m' : 'Ejemplo · ' + (dist === 1000 ? '1.000 m en 3:40' : '2.000 m en 8:00');
      var hoy = seg(f.hoy.value), txt = 'Son ' + String(dist / 400).replace('.', ',') + ' vueltas de pista' + (dist === 1000 ? ' (dos y media).' : '.');
      if(!isNaN(hoy) && hoy > obj){ var d = hoy - obj; txt += ' Te faltan ' + Math.round(d) + ' s: unos ' + (Math.round(d / dist * 4000) / 10).toString().replace('.', ',') + ' s por vuelta.'; }
      else if(!isNaN(hoy) && hoy <= obj) txt += ' Ya estás en esa marca: busca margen.';
      r('ejemplo').textContent = txt;
      wa.hidden = !escrito;
      var msg = 'Hola Alma, quiero hacer el ' + (dist === 1000 ? '1.000' : '2.000') + ' en ' + mmss(obj) + (isNaN(hoy) ? '' : ' y ahora lo hago en ' + mmss(hoy)) + '. ¿Me ayudas a planificarlo?';
      var n = (typeof WHATSAPP !== 'undefined') ? WHATSAPP : '34658937953';
      wa.href = 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg);
      vacio.hidden = true; lleno.hidden = false;
    }
    f.addEventListener('input', pinta); f.addEventListener('change', pinta); pinta();
  });
})();

/* aviso con fecha que Alma pone desde La Tarima (Mi web > Avisos). La base de datos solo deja ver el que está en fecha. */
(function(){
  if(!window.AC || !AC.datos || !AC.datos.real || !AC.datos.avisoWeb) return;
  AC.datos.avisoWeb().then(function(a){
    if(!a || !a.texto) return;
    var d = document.createElement('div');
    d.className = 'aviso-web'; d.setAttribute('role', 'status'); d.textContent = a.texto;
    d.style.cssText = 'background:#D92B7B;color:#fff;font:700 14px/1.35 Manrope,system-ui,sans-serif;text-align:center;padding:9px 16px;position:relative;z-index:60';
    document.body.insertBefore(d, document.body.firstChild);
  }).catch(function(){});
})();

/* 1-ene-2027: avisa con una línea cuando una tabla o galería se desliza de lado (no todo el mundo lo adivina) */
(function(){
  function marca(){
    document.querySelectorAll('.articulo table,.tabla-scroll,.galeria-tarima').forEach(function(e){
      var sobra = e.scrollWidth > e.clientWidth + 4;
      var p = e.previousElementSibling, tiene = p && p.classList && p.classList.contains('desliza');
      if(sobra && !tiene){ var d = document.createElement('p'); d.className = 'desliza'; d.textContent = 'Desliza de lado para ver más →'; e.parentNode.insertBefore(d, e); }
      else if(!sobra && tiene){ p.remove(); }
    });
  }
  addEventListener('load', marca); addEventListener('resize', marca);
})();
