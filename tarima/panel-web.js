/* La Tarima — entrada, solicitudes, textos y fotos de la web y testimonios.
   Es el panel de admin/ de octubre adaptado: Hoy, clientes, cobros, mensajes y avisos van en tarima.js. */
(function(){
  var D = window.AC.datos;
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(t){
    return String(t == null ? '' : t).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  var temporizador;
  function aviso(texto, mal){
    var t = $('#tostada');
    t.textContent = texto; t.classList.toggle('mal', !!mal); t.classList.add('ver');
    clearTimeout(temporizador);
    temporizador = setTimeout(function(){ t.classList.remove('ver'); }, mal ? 4200 : 2200);
  }
  function fallo(e){ aviso((e && e.message) ? 'No se ha podido: ' + e.message : 'Algo ha fallado. Prueba otra vez.', true); }

  /* ============================================================
     ENTRAR
     ============================================================ */
  if(!D.real) $('#aviso-demo').hidden = false;

  function muestraEntrar(){ $('#vista-entrar').hidden = false; $('#vista-panel').hidden = true; }
  function muestraPanel(){ $('#vista-entrar').hidden = true; $('#vista-panel').hidden = false; arranca(); requestAnimationFrame(function(){ mueveLuz(false); }); }

  if(!D.real){
    $('#entrar-sub').textContent = 'Modo demo: escribe cualquier correo y luego cualquier código de 6 cifras.';
  }

  function verForm(id){
    ['f-correo', 'f-codigo', 'f-entrar', 'f-nueva'].forEach(function(f){ $('#' + f).hidden = f !== id; });
    var primero = $('#' + id + ' input:not([type=hidden])'); if(primero) setTimeout(function(){ primero.focus(); }, 30);
  }
  $$('[data-ir]').forEach(function(b){
    b.addEventListener('click', function(){
      var c = $('#e-correo').value || $('#c-correo').value;
      $('#e-correo').value = $('#c-correo').value = c;
      verForm(b.dataset.ir);
    });
  });

  /* paso 1: correo */
  var correoOtp = '';
  $('#f-correo').addEventListener('submit', function(e){
    e.preventDefault();
    var correo = $('#e-correo').value.trim(), msg = $('#correo-msg');
    if(!/^\S+@\S+\.\S+$/.test(correo)){ msg.textContent = 'Revisa el correo.'; msg.className = 'msg mal'; return; }
    msg.textContent = 'Enviando…'; msg.className = 'msg';
    D.pedirCodigo(correo).then(function(){
      correoOtp = correo; msg.textContent = '';
      $('#codigo-a').textContent = correo;
      limpiaOtp(); verForm('f-codigo');
    }).catch(function(err){
      msg.textContent = /rate|seconds/i.test(err && err.message) ? 'Espera un minuto antes de pedir otro código.' : 'No he podido mandar el código. ¿Es el correo de Alma?';
      msg.className = 'msg mal';
    });
  });

  /* paso 2: código, casilla a casilla */
  var otp = $('#otp'), real = $('#otp-real'), casillas = $$('.otp-casillas span');
  function pintaOtp(){
    var v = real.value;
    casillas.forEach(function(c, i){
      var antes = c.textContent;
      c.textContent = v[i] || '';
      if(v[i] && !antes){ c.classList.remove('lleno'); void c.offsetWidth; c.classList.add('lleno'); }
      if(!v[i]) c.classList.remove('lleno');
      c.classList.toggle('activa', i === Math.min(v.length, 5) && (v.length < 6 || i === 5));
    });
  }
  function limpiaOtp(){ real.value = ''; otp.classList.remove('mal', 'bien'); pintaOtp(); }
  real.addEventListener('input', function(){
    real.value = real.value.replace(/\D/g, '').slice(0, 6);
    otp.classList.remove('mal');
    pintaOtp();
    if(real.value.length === 6) $('#f-codigo').requestSubmit ? $('#f-codigo').requestSubmit() : $('#f-codigo').dispatchEvent(new Event('submit'));
  });
  real.addEventListener('focus', function(){ otp.classList.add('foco'); pintaOtp(); });
  real.addEventListener('blur', function(){ otp.classList.remove('foco'); });
  $('#f-codigo').addEventListener('submit', function(e){
    e.preventDefault();
    var msg = $('#codigo-msg');
    if(real.value.length < 6){ msg.textContent = 'Faltan cifras.'; msg.className = 'msg mal'; return; }
    msg.textContent = 'Comprobando…'; msg.className = 'msg';
    D.verificarCodigo(correoOtp, real.value).then(function(){
      otp.classList.add('bien'); msg.textContent = '';
      setTimeout(muestraPanel, 350);
    }).catch(function(){
      otp.classList.remove('mal'); void otp.offsetWidth; otp.classList.add('mal');
      msg.textContent = 'Ese código no vale o ha caducado.'; msg.className = 'msg mal';
      setTimeout(function(){ real.value = ''; pintaOtp(); real.focus(); }, 500);
    });
  });

  $('#f-entrar').addEventListener('submit', function(e){
    e.preventDefault();
    var correo = $('#c-correo').value.trim(), clave = $('#e-clave').value;
    var msg = $('#entrar-msg');
    if(!correo || (!clave && D.real)){ msg.textContent = 'Escribe tu correo y tu contraseña.'; msg.className = 'msg mal'; return; }
    msg.textContent = 'Entrando…'; msg.className = 'msg';
    D.entrar(correo, clave).then(function(){
      muestraPanel();
    }).catch(function(){
      msg.textContent = 'El correo o la contraseña no son correctos.'; msg.className = 'msg mal';
    });
  });

  $('#b-olvide').addEventListener('click', function(){
    var correo = $('#c-correo').value.trim(), msg = $('#entrar-msg');
    if(!correo){ msg.textContent = 'Escribe primero tu correo y vuelve a pulsar.'; msg.className = 'msg mal'; $('#c-correo').focus(); return; }
    D.recuperar(correo).then(function(){
      msg.textContent = 'Te he mandado un correo para cambiar la contraseña.'; msg.className = 'msg';
    }).catch(fallo);
  });

  $('#f-nueva').addEventListener('submit', function(e){
    e.preventDefault();
    var c = $('#n-clave').value, msg = $('#nueva-msg');
    if(c.length < 8){ msg.textContent = 'Tiene que tener al menos 8 caracteres.'; msg.className = 'msg mal'; return; }
    D.cambiarClave(c).then(function(){
      $('#f-nueva').hidden = true;
      aviso('Contraseña cambiada');
      muestraPanel();
    }).catch(fallo);
  });

  D.alCambiarSesion(function(evento){
    if(evento === 'PASSWORD_RECOVERY'){
      $('#vista-panel').hidden = true; $('#vista-entrar').hidden = false;
      verForm('f-nueva');
    }
  });

  $('#b-salir').addEventListener('click', function(){
    D.salir().then(function(){ location.reload(); });
  });

  D.sesion().then(function(s){ if(s) muestraPanel(); else muestraEntrar(); }).catch(muestraEntrar);

  /* ejemplos para que el modo demo no esté vacío */
  function sembrarDemo(){
    try { if(localStorage.getItem('ac-demo-sembrado')) return; localStorage.setItem('ac-demo-sembrado', '1'); } catch(e){ return; }
    var hace = function(h){ return new Date(Date.now() - h * 3600e3).toISOString(); };
    var ej = [
      {tipo:'plaza', nombre:'Laura (ejemplo)', email:'laura@ejemplo.com', telefono:'600 11 22 33', objetivo:'recomposicion', modalidad:'online',
       situacion:'He probado mil dietas y siempre lo dejo a los dos meses. Entreno en casa 3 días con mancuernas.', como:'instagram', origen:'instagram', campana:'bio', estado:'nueva', creado:hace(3)},
      {tipo:'plaza', nombre:'Javier (ejemplo)', email:'javi@ejemplo.com', telefono:'611 22 33 44', objetivo:'oposicion', modalidad:'madrid',
       situacion:'Preparo Policía Nacional, las pruebas son en marzo. Me cuesta la carrera.', estado:'contactada', creado:hace(30), notas:'Le escribí el lunes. Llamar el jueves.'},
      {tipo:'guia', nombre:'Marta (ejemplo)', email:'marta@ejemplo.com', estado:'nueva', creado:hace(50)}
    ];
    var chain = Promise.resolve();
    ej.forEach(function(s){ chain = chain.then(function(){ return D.enviarSolicitud(s); }); });
    chain.then(function(){
      return D.solicitudes();
    }).then(function(l){
      ej.forEach(function(s){
        var f = l.filter(function(x){ return x.nombre === s.nombre; })[0];
        if(f) D.actualizarSolicitud(f.id, {estado: s.estado, creado: s.creado, notas: s.notas || ''});
      });
      cargaSolicitudes();
    });
  }

  /* ============================================================
     PESTAÑAS
     ============================================================ */
  var arrancado = false;
  function arranca(){
    if(arrancado) return; arrancado = true;
    cargaSolicitudes();
    cargaContenido();
    document.dispatchEvent(new Event('ac-panel-arranca'));
  }
  function irA(tab){
    var b = $('.pestanas button[data-tab="' + tab + '"]'); if(b) b.click();
  }
  $$('.pestanas button').forEach(function(b){
    b.addEventListener('click', function(){
      if(b.getAttribute('aria-selected') === 'true') return;
      var otros = window.AC.clientesPanel && window.AC.clientesPanel.hayCambios();
      if((!$('#barra-guardar').hidden || otros) && !confirm('Tienes cambios sin guardar. ¿Salir sin guardarlos?')) return;
      if(otros) window.AC.clientesPanel.descartar();
      if(!$('#barra-guardar').hidden) descartar();
      $$('.pestanas button').forEach(function(x){ x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      $$('.tab').forEach(function(t){ t.hidden = t.id !== 'tab-' + b.dataset.tab; });
      mueveLuz(true);
      window.scrollTo(0, 0);
    });
  });

  /* luz de neón que se desliza hasta la pestaña elegida, con un muelle */
  var luz = $('.luz-tab'), muelle = {x: 0, w: 0, vx: 0, vw: 0, tx: 0, tw: 0, vivo: false};
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mueveLuz(animar){
    var b = $('.pestanas button[aria-selected="true"]'); if(!b || !luz) return;
    muelle.tx = b.offsetLeft; muelle.tw = b.offsetWidth;
    if(!animar || quieto || !muelle.w){ muelle.x = muelle.tx; muelle.w = muelle.tw; pintaLuz(); return; }
    if(!muelle.vivo){ muelle.vivo = true; var t0 = performance.now(); requestAnimationFrame(function paso(t){
      var dt = Math.min(.032, (t - t0) / 1000); t0 = t;
      ['x', 'w'].forEach(function(k){
        var v = 'v' + k, a = 260 * (muelle['t' + k] - muelle[k]) - 24 * muelle[v];
        muelle[v] += a * dt; muelle[k] += muelle[v] * dt;
      });
      pintaLuz();
      if(Math.abs(muelle.tx - muelle.x) + Math.abs(muelle.tw - muelle.w) > .3 || Math.abs(muelle.vx) > 2) requestAnimationFrame(paso);
      else { muelle.x = muelle.tx; muelle.w = muelle.tw; pintaLuz(); muelle.vivo = false; }
    }); }
  }
  function pintaLuz(){ luz.style.transform = 'translateX(' + muelle.x.toFixed(1) + 'px)'; luz.style.width = muelle.w.toFixed(1) + 'px'; }
  window.addEventListener('resize', function(){ mueveLuz(false); });

  /* ============================================================
     SOLICITUDES
     ============================================================ */
  var ESTADOS = [
    ['nueva', 'Nuevas', 'Nueva'], ['contactada', 'Contactadas', 'Contactada'],
    ['clienta', 'Clientes', 'Cliente'], ['descartada', 'Descartadas', 'Descartada']
  ];
  var ETQ = {
    grasa:'Perder grasa', musculo:'Ganar músculo', recomposicion:'Recomposición', oposicion:'Oposición', empezar:'Empezar de cero',
    online:'Online', madrid:'Presencial Madrid', sevilla:'Presencial Sevilla', indiferente:'Modalidad por decidir',
    instagram:'Instagram', tiktok:'TikTok', google:'Google', recomendacion:'Recomendación', academia:'Academia', 'ya-conocia':'Ya la conocía', otro:'Otro'
  };
  var todas = [], filtroEstado = 'nueva';

  function cargaSolicitudes(){
    return D.solicitudes().then(function(l){
      todas = (l || []).slice().sort(function(a, b){ return new Date(b.creado) - new Date(a.creado); });
      pintaSolicitudes();
      document.dispatchEvent(new Event('tarima-solicitudes'));
    }).catch(fallo);
  }

  function hace(fecha){
    var s = (Date.now() - new Date(fecha).getTime()) / 1000;
    if(s < 60) return 'ahora';
    if(s < 3600) return 'hace ' + Math.floor(s / 60) + ' min';
    if(s < 86400) return 'hace ' + Math.floor(s / 3600) + ' h';
    if(s < 86400 * 7) return 'hace ' + Math.floor(s / 86400) + ' d';
    return new Date(fecha).toLocaleDateString('es-ES', {day:'numeric', month:'short', year:'numeric'});
  }
  function telWa(t){
    var n = String(t || '').replace(/\D/g, '');
    if(n.length === 9) n = '34' + n;
    return n;
  }

  function pintaSolicitudes(){
    var cuenta = {todas: todas.length};
    ESTADOS.forEach(function(e){ cuenta[e[0]] = todas.filter(function(s){ return s.estado === e[0]; }).length; });
    var g = $('#n-nuevas'); g.textContent = cuenta.nueva; g.hidden = !cuenta.nueva;

    $('#chips-estado').innerHTML = ESTADOS.map(function(e){
      return '<button class="chip" data-e="' + e[0] + '" aria-pressed="' + (filtroEstado === e[0]) + '">' + e[1] + '<small>' + cuenta[e[0]] + '</small></button>';
    }).join('') + '<button class="chip" data-e="" aria-pressed="' + (filtroEstado === '') + '">Todas<small>' + cuenta.todas + '</small></button>';

    var tipo = $('#f-tipo').value, q = $('#f-buscar').value.trim().toLowerCase();
    var l = todas.filter(function(s){
      if(filtroEstado && s.estado !== filtroEstado) return false;
      if(tipo && s.tipo !== tipo) return false;
      if(q && [s.nombre, s.email, s.telefono].join(' ').toLowerCase().indexOf(q) < 0) return false;
      return true;
    });

    var caja = $('#lista-solicitudes');
    if(!l.length){
      caja.innerHTML = '<div class="vacio">' + (todas.length ? 'No hay solicitudes con este filtro.' : 'Todavía no ha llegado ninguna solicitud. Cuando alguien rellene un formulario de la web, aparecerá aquí.') + '</div>';
      return;
    }
    caja.innerHTML = l.map(function(s, i){
      var wa = telWa(s.telefono);
      var saludo = encodeURIComponent('Hola ' + String(s.nombre || '').split(' ')[0].replace(/\s*\(ejemplo\)/, '') + ', soy Alma. He visto tu solicitud en la web 😊');
      return '<article class="tarjeta' + (s.estado === 'nueva' ? ' nueva' : '') + '" data-id="' + esc(s.id) + '" style="animation-delay:' + Math.min(i, 8) * 40 + 'ms">' +
        '<div class="t-arriba"><h3>' + esc(s.nombre) + '</h3><span class="fecha" title="' + esc(new Date(s.creado).toLocaleString('es-ES')) + '">' + hace(s.creado) + '</span></div>' +
        '<div class="etiquetas">' +
          '<span class="etq ' + esc(s.tipo) + '">' + (s.tipo === 'guia' ? 'Guía de proteína' : s.tipo === 'reto' ? 'Reto 7 días' : 'Solicitud de plaza') + '</span>' +
          (s.objetivo ? '<span class="etq">' + esc(ETQ[s.objetivo] || s.objetivo) + '</span>' : '') +
          (s.modalidad ? '<span class="etq">' + esc(ETQ[s.modalidad] || s.modalidad) + '</span>' : '') +
          (s.como ? '<span class="etq">Te conoció por: ' + esc(ETQ[s.como] || s.como) + '</span>' : '') +
          (s.origen ? '<span class="etq">Entró desde: ' + esc(s.origen + (s.campana ? ' · ' + s.campana : '')) + '</span>' : '') +
        '</div>' +
        (s.situacion ? '<div class="situacion">' + esc(s.situacion) + '</div>' : '') +
        '<div class="contacto">' +
          (wa ? '<a class="btn btn-grad btn-peq" href="https://wa.me/' + wa + '?text=' + saludo + '" target="_blank" rel="noopener">WhatsApp</a>' : '') +
          (s.telefono ? '<a class="btn btn-linea btn-peq" href="tel:' + esc(String(s.telefono).replace(/\s/g, '')) + '">Llamar · ' + esc(s.telefono) + '</a>' : '') +
          (s.email ? '<a class="btn btn-linea btn-peq" href="mailto:' + esc(s.email) + '">' + esc(s.email) + '</a>' : '') +
        '</div>' +
        '<div class="estado" role="group" aria-label="Estado">' + ESTADOS.map(function(e){
          return '<button type="button" data-v="' + e[0] + '" aria-pressed="' + (s.estado === e[0]) + '">' + e[2] + '</button>';
        }).join('') + '</div>' +
        '<div class="notas"><label for="nota-' + esc(s.id) + '" style="margin-top:10px">Notas (solo las ves tú)</label>' +
          '<textarea id="nota-' + esc(s.id) + '" rows="2" placeholder="Ej: le escribí el lunes, llamar el jueves">' + esc(s.notas || '') + '</textarea></div>' +
        (s.estado === 'clienta' && window.AC.clientesPanel ? '<button class="btn btn-grad btn-peq" data-ficha type="button" style="margin-top:12px">' + (window.AC.clientesPanel.tieneFicha(s) ? 'Ver su ficha de cliente' : 'Crear su ficha de cliente') + '</button>' : '') +
        '<div class="pie-t"><span class="guardado" aria-live="polite"></span><button class="btn btn-peligro btn-peq" data-borrar type="button">Borrar</button></div>' +
      '</article>';
    }).join('');
  }

  $('#chips-estado').addEventListener('click', function(e){
    var c = e.target.closest('.chip'); if(!c) return;
    filtroEstado = c.dataset.e; pintaSolicitudes();
  });
  $('#f-tipo').addEventListener('change', pintaSolicitudes);
  $('#f-buscar').addEventListener('input', pintaSolicitudes);

  function solicitud(id){ return todas.filter(function(s){ return String(s.id) === String(id); })[0]; }

  $('#lista-solicitudes').addEventListener('click', function(e){
    var t = e.target.closest('.tarjeta'); if(!t) return;
    var s = solicitud(t.dataset.id);
    var b = e.target.closest('.estado button');
    if(b && s && s.estado !== b.dataset.v){
      var antes = s.estado; s.estado = b.dataset.v;
      $$('.estado button', t).forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      D.actualizarSolicitud(s.id, {estado: s.estado}).then(function(){
        aviso('Marcada como ' + b.textContent.toLowerCase());
        document.dispatchEvent(new Event('tarima-solicitudes'));
        setTimeout(pintaSolicitudes, 450);
      }).catch(function(err){ s.estado = antes; pintaSolicitudes(); fallo(err); });
    }
    if(e.target.closest('[data-ficha]') && s){ window.AC.clientesPanel.desdeSolicitud(s); return; }
    if(e.target.closest('[data-borrar]') && s){
      if(!confirm('¿Borrar la solicitud de ' + s.nombre + '? No se puede deshacer.')) return;
      D.borrarSolicitud(s.id).then(function(){
        todas = todas.filter(function(x){ return x !== s; }); pintaSolicitudes(); aviso('Solicitud borrada');
      }).catch(fallo);
    }
  });

  var esperaNotas = {};
  $('#lista-solicitudes').addEventListener('input', function(e){
    if(e.target.tagName !== 'TEXTAREA') return;
    var t = e.target.closest('.tarjeta'), s = solicitud(t.dataset.id), marca = $('.guardado', t);
    if(!s) return;
    marca.textContent = 'Escribiendo…';
    clearTimeout(esperaNotas[s.id]);
    esperaNotas[s.id] = setTimeout(function(){
      s.notas = e.target.value.slice(0, 4000);
      D.actualizarSolicitud(s.id, {notas: s.notas}).then(function(){ marca.textContent = 'Nota guardada ✓'; }).catch(function(err){ marca.textContent = ''; fallo(err); });
    }, 700);
  });

  $('#b-csv').addEventListener('click', function(){
    var cols = ['creado', 'tipo', 'estado', 'nombre', 'telefono', 'email', 'objetivo', 'modalidad', 'como', 'origen', 'campana', 'situacion', 'notas'];
    var cab = ['Fecha', 'Tipo', 'Estado', 'Nombre', 'Teléfono', 'Correo', 'Objetivo', 'Modalidad', 'Cómo la conoció', 'Entró desde', 'Campaña', 'Situación', 'Notas'];
    function celda(v){ v = String(v == null ? '' : v); if(/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
    var filas = [cab.map(celda).join(';')].concat(todas.map(function(s){
      return cols.map(function(c){
        var v = s[c];
        if(c === 'creado') v = new Date(v).toLocaleString('es-ES');
        if(c === 'objetivo' || c === 'modalidad' || c === 'como') v = ETQ[v] || v;
        return celda(v);
      }).join(';');
    }));
    var blob = new Blob(['﻿' + filas.join('\r\n')], {type: 'text/csv;charset=utf-8'});
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'solicitudes-alma-cruz.csv';
    document.body.appendChild(a); a.click(); a.remove();
  });

  /* ============================================================
     MI WEB
     ============================================================ */
  var CAMPOS = [
    {grupo: 'Portada', campos: [
      {k:'hero_foto', t:'imagen', redonda:true, def:'../img/alma-circulo.webp', l:'Foto redonda de la portada', a:'Sale grande en la portada y en la página de solicitud. Mejor cuadrada, con fondo oscuro.'},
      {k:'plazas_texto', t:'texto', l:'Nota de plazas bajo los botones', d:'Te sigo yo, persona a persona, así que cojo a pocas personas nuevas cada mes.', a:'Puedes poner, por ejemplo: «Este mes me quedan 2 plazas».'},
      {k:'plazas_corto', t:'linea', l:'Aviso de plazas en la página de solicitud', d:'Entro en pocas personas al mes'}
    ]},
    {grupo: 'Redes sociales', campos: [
      {k:'red_instagram', t:'linea', l:'Instagram', ph:'https://www.instagram.com/almacruz.fit/', a:'Pega el enlace completo de tu perfil. Si lo dejas vacío se usa @almacruz.fit.'},
      {k:'red_tiktok', t:'linea', l:'TikTok', ph:'https://www.tiktok.com/@tuusuario', a:'Si lo dejas vacío, el icono no sale.'},
      {k:'red_facebook', t:'linea', l:'Facebook', ph:'https://www.facebook.com/tupagina', a:'Si lo dejas vacío, el icono no sale.'}
    ]},
    {grupo: 'Plazas de este mes', campos: [
      {k:'plazas_total', t:'numero', l:'Cuántas personas nuevas coges este mes', ph:'Ej: 8', a:'Si lo rellenas, sale arriba en la web «Plazas de noviembre: quedan 3 de 8» y una barra junto al formulario. Pon siempre la verdad: es lo que hace que la gente confíe.'},
      {k:'plazas_ocupadas', t:'numero', l:'Cuántas tienes ya ocupadas', ph:'Ej: 5', a:'Actualízalo cuando entre alguien. Si lo dejas vacío, no sale nada.'}
    ]},
    {grupo: 'Eslogan', campos: [
      {k:'eslogan', t:'linea', l:'Eslogan (debajo del titular)', ph:'Come bien. Entrena con cabeza. Para siempre.', a:'Sale en cursiva debajo del titular de la portada.'}
    ]},
    {grupo: 'Planes', campos: [
      {k:'desde_entreno', t:'linea', l:'Entrenamiento: desde (€/mes)', ph:'69', a:'Sale como «desde 69 €/mes». Escribe no para ocultarlo y que salga «Precio a tu medida».'},
      {k:'desde_nutri', t:'linea', l:'Nutrición: desde (€/mes)', ph:'69', a:'Igual que el de arriba.'},
      {k:'desde_pack', t:'linea', l:'Pack completo: desde (€/mes)', ph:'89', a:'Igual que el de arriba.'},
      {k:'compromiso', t:'linea', l:'Compromiso inicial (una palabra)', ph:'trimestral', a:'Sale en «El compromiso inicial es trimestral». Si lo dejas vacío se queda así.'}
    ]},
    {grupo: 'Fotos', campos: [
      {k:'foto_inicio', t:'imagen', l:'Foto de «Quién está detrás» (inicio)', a:'Ideal: tu antes y después 2014 → 2021, o un retrato.'},
      {k:'foto_quien', t:'imagen', redonda:true, def:'../img/alma-circulo.webp', l:'Foto de la página «Quién soy»'}
    ]},
    {grupo: 'Vídeo de presentación', campos: [
      {k:'video_url', t:'video', l:'Vídeo', a:'Pega el enlace de YouTube o Vimeo, o sube el vídeo (máximo 50 MB). Si lo dejas vacío, la sección no sale en la web.'}
    ]},
    {grupo: 'Reto gratis de 7 días', campos: [
      {k:'reto_fecha', t:'linea', l:'Fechas del reto', ph:'Del lunes 11 al domingo 17 de enero', a:'Sale arriba en la página del reto. Cámbialo para cada edición.'},
      {k:'reto_cierre', t:'linea', l:'Hasta cuándo te puedes apuntar', ph:'Te puedes apuntar hasta el domingo 10.', a:'Sale junto al formulario del reto.'}
    ]},
    {grupo: 'Guía «Los reyes de la proteína»', campos: [
      {k:'guia_pdf', t:'pdf', l:'PDF de la guía', a:'Si la subes, quien la pida desde la web podrá descargarla al momento.'}
    ]}
  ];

  var guardado = {}, borrador = {};

  function cargaContenido(){
    return D.contenido().then(function(c){
      guardado = c || {}; borrador = JSON.parse(JSON.stringify(guardado));
      pintaWeb(); pintaTestis();
    }).catch(fallo);
  }

  function valor(k){ return borrador[k] == null ? '' : borrador[k]; }
  function norma(v){ return (v == null || v === '' || (Array.isArray(v) && !v.length)) ? '' : v; }
  function distinto(k){ return JSON.stringify(norma(guardado[k])) !== JSON.stringify(norma(borrador[k])); }

  function pintaWeb(){
    $('#campos-web').innerHTML = CAMPOS.map(function(g){
      return '<div class="grupo"><h3>' + esc(g.grupo) + '</h3>' + g.campos.map(function(c){
        var id = 'c-' + c.k, v = valor(c.k), h = '<div class="campo" data-k="' + c.k + '"><label for="' + id + '">' + esc(c.l) + '</label>';
        if(c.t === 'numero'){
          h += '<input id="' + id + '" type="number" inputmode="numeric" min="0" max="99" value="' + esc(v) + '" placeholder="' + esc(c.ph || '') + '" style="max-width:140px">';
        } else if(c.t === 'linea'){
          h += '<input id="' + id + '" type="text" maxlength="120" value="' + esc(v) + '" placeholder="' + esc(c.ph || c.d || '') + '">';
        } else if(c.t === 'texto'){
          h += '<textarea id="' + id + '" rows="2" maxlength="300" placeholder="' + esc(c.d) + '">' + esc(v) + '</textarea>';
        } else if(c.t === 'imagen'){
          h += '<div class="imagen"><div class="vista' + (c.redonda ? ' redonda' : '') + '"' + ((v || c.def) ? ' style="background-image:url(\'' + esc(v || c.def) + '\')"' : '') + '>' + ((v || c.def) ? '' : 'Sin foto') + '</div>' +
            '<div class="botones"><span class="btn btn-linea btn-peq subir">' + (v ? 'Cambiar foto' : 'Subir foto') + '<input id="' + id + '" type="file" accept="image/*" data-subir="imagen"></span>' +
            (v ? '<button class="btn btn-peligro btn-peq" type="button" data-quitar>Quitar</button>' : '') + '</div></div>';
        } else if(c.t === 'video'){
          h += '<input id="' + id + '" type="url" value="' + esc(String(v).indexOf('data:') === 0 ? '' : v) + '" placeholder="https://youtu.be/…">' +
            '<div class="botones" style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><span class="btn btn-linea btn-peq subir">Subir vídeo<input type="file" accept="video/mp4,video/webm,video/quicktime" data-subir="video"></span>' +
            (v ? '<button class="btn btn-peligro btn-peq" type="button" data-quitar>Quitar vídeo</button>' : '') + '</div>';
        } else if(c.t === 'pdf'){
          h += '<div class="botones" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
            (v ? '<a class="btn btn-linea btn-peq" href="' + esc(v) + '" target="_blank" rel="noopener">Ver PDF actual</a>' : '<span class="ayuda" style="margin:0">Aún no hay PDF.</span>') +
            '<span class="btn btn-linea btn-peq subir">' + (v ? 'Cambiar PDF' : 'Subir PDF') + '<input id="' + id + '" type="file" accept="application/pdf" data-subir="pdf"></span>' +
            (v ? '<button class="btn btn-peligro btn-peq" type="button" data-quitar>Quitar</button>' : '') + '</div>';
        }
        if(c.a) h += '<p class="ayuda">' + esc(c.a) + '</p>';
        return h + '</div>';
      }).join('') + '</div>';
    }).join('');
    marcaCambios();
  }

  function marcaCambios(){
    var hay = false;
    Object.keys(Object.assign({}, guardado, borrador)).forEach(function(k){
      if(distinto(k)){
        hay = true;
        var c = $('.campo[data-k="' + k + '"]'); if(c) c.classList.add('cambiado');
      }
    });
    $('#barra-guardar').hidden = !hay;
  }

  $('#campos-web').addEventListener('input', function(e){
    var c = e.target.closest('.campo'); if(!c || e.target.type === 'file') return;
    borrador[c.dataset.k] = e.target.value;
    c.classList.add('cambiado'); marcaCambios();
  });

  $('#campos-web').addEventListener('change', function(e){
    var inp = e.target; if(inp.type !== 'file' || !inp.files[0]) return;
    var c = inp.closest('.campo'), archivo = inp.files[0], tipo = inp.dataset.subir;
    var max = tipo === 'video' ? 50 : tipo === 'pdf' ? 20 : 8;
    if(archivo.size > max * 1024 * 1024){ aviso('El archivo pesa demasiado (máximo ' + max + ' MB).', true); inp.value = ''; return; }
    aviso('Subiendo…');
    (tipo === 'imagen' ? reduce(archivo) : Promise.resolve(archivo)).then(D.subirArchivo).then(function(url){
      borrador[c.dataset.k] = url; pintaWeb(); aviso('Subido. Pulsa «Guardar cambios» para publicarlo.');
    }).catch(fallo);
  });

  $('#campos-web').addEventListener('click', function(e){
    if(!e.target.closest('[data-quitar]')) return;
    var c = e.target.closest('.campo');
    borrador[c.dataset.k] = ''; pintaWeb();
  });

  /* las fotos del móvil pesan mucho: se reducen a 1600 px antes de subirlas */
  function reduce(archivo){
    if(!/^image\/(jpeg|png|webp)$/.test(archivo.type)) return Promise.resolve(archivo);
    return new Promise(function(ok){
      var img = new Image(), url = URL.createObjectURL(archivo);
      img.onload = function(){
        var lado = 1600, esc = Math.min(1, lado / Math.max(img.width, img.height));
        if(esc === 1 && archivo.size < 600 * 1024){ URL.revokeObjectURL(url); return ok(archivo); }
        var cv = document.createElement('canvas');
        cv.width = Math.round(img.width * esc); cv.height = Math.round(img.height * esc);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url);
        cv.toBlob(function(b){
          if(!b) return ok(archivo);
          ok(new File([b], archivo.name.replace(/\.\w+$/, '') + '.webp', {type: 'image/webp'}));
        }, 'image/webp', .85);
      };
      img.onerror = function(){ URL.revokeObjectURL(url); ok(archivo); };
      img.src = url;
    });
  }

  /* ============================================================
     TESTIMONIOS
     ============================================================ */
  function testis(){ if(!Array.isArray(borrador.testimonios)) borrador.testimonios = []; return borrador.testimonios; }

  function pintaTestis(){
    var l = testis(), caja = $('#lista-testis');
    if(!l.length){
      caja.innerHTML = '<div class="vacio">Aún no hay testimonios. Mientras no haya ninguno, en la web se ven los huecos de ejemplo.<br><br>Pídele a una clienta dos frases: de dónde venía y qué cambió.</div>';
      marcaCambios(); return;
    }
    caja.innerHTML = l.map(function(t, i){
      var p = 't' + i;
      return '<article class="tarjeta testi-ed" data-i="' + i + '">' +
        '<div class="t-arriba"><h3>Testimonio ' + (i + 1) + '</h3><div class="orden">' +
          '<button class="btn btn-linea btn-peq" type="button" data-mover="-1" aria-label="Subir"' + (i ? '' : ' disabled') + '>↑</button>' +
          '<button class="btn btn-linea btn-peq" type="button" data-mover="1" aria-label="Bajar"' + (i < l.length - 1 ? '' : ' disabled') + '>↓</button>' +
          '<button class="btn btn-peligro btn-peq" type="button" data-quitar-t>Quitar</button></div></div>' +
        '<div class="fila"><div><label for="' + p + 'n">Nombre</label><input id="' + p + 'n" data-f="nombre" maxlength="60" value="' + esc(t.nombre) + '" placeholder="Laura G."></div>' +
        '<div><label for="' + p + 'd">Detalle</label><input id="' + p + 'd" data-f="detalle" maxlength="80" value="' + esc(t.detalle) + '" placeholder="−9 kg en 6 meses · Aprobó Policía Nacional"></div></div>' +
        '<label for="' + p + 't">Lo que dice</label><textarea id="' + p + 't" data-f="texto" maxlength="600" rows="3" placeholder="De dónde venía y qué cambió">' + esc(t.texto) + '</textarea>' +
        '<label>Foto (opcional: antes y después)</label><div class="imagen"><div class="vista"' + (t.foto ? ' style="background-image:url(\'' + esc(t.foto) + '\')"' : '') + '>' + (t.foto ? '' : 'Sin foto') + '</div>' +
          '<div class="botones"><span class="btn btn-linea btn-peq subir">Subir foto<input type="file" accept="image/*"></span>' +
          (t.foto ? '<button class="btn btn-peligro btn-peq" type="button" data-quitar-foto>Quitar foto</button>' : '') + '</div></div>' +
      '</article>';
    }).join('');
    marcaCambios();
  }

  $('#b-anadir-testi').addEventListener('click', function(){
    testis().push({nombre: '', detalle: '', texto: '', foto: ''});
    pintaTestis();
    var ult = $$('#lista-testis .tarjeta').pop(); if(ult){ ult.scrollIntoView({behavior: 'smooth', block: 'center'}); $('input', ult).focus(); }
  });

  $('#lista-testis').addEventListener('input', function(e){
    var t = e.target.closest('.tarjeta'); if(!t || !e.target.dataset.f) return;
    testis()[t.dataset.i][e.target.dataset.f] = e.target.value; marcaCambios();
  });
  $('#lista-testis').addEventListener('click', function(e){
    var t = e.target.closest('.tarjeta'); if(!t) return;
    var l = testis(), i = +t.dataset.i, m = e.target.closest('[data-mover]');
    if(m){ var j = i + (+m.dataset.mover); var x = l[i]; l[i] = l[j]; l[j] = x; pintaTestis(); }
    if(e.target.closest('[data-quitar-t]') && confirm('¿Quitar este testimonio?')){ l.splice(i, 1); pintaTestis(); }
    if(e.target.closest('[data-quitar-foto]')){ l[i].foto = ''; pintaTestis(); }
  });
  $('#lista-testis').addEventListener('change', function(e){
    var inp = e.target; if(inp.type !== 'file' || !inp.files[0]) return;
    var i = +inp.closest('.tarjeta').dataset.i;
    aviso('Subiendo…');
    reduce(inp.files[0]).then(D.subirArchivo).then(function(url){ testis()[i].foto = url; pintaTestis(); aviso('Foto subida'); }).catch(fallo);
  });

  /* ============================================================
     GUARDAR
     ============================================================ */
  function descartar(){ borrador = JSON.parse(JSON.stringify(guardado)); pintaWeb(); pintaTestis(); }
  $('#b-descartar').addEventListener('click', descartar);

  $('#b-guardar').addEventListener('click', function(){
    var b = this; b.disabled = true;
    if(Array.isArray(borrador.testimonios)){
      borrador.testimonios = borrador.testimonios.filter(function(t){ return (t.texto || '').trim() || (t.nombre || '').trim(); });
    }
    var claves = Object.keys(Object.assign({}, guardado, borrador)).filter(distinto);
    var chain = Promise.resolve();
    claves.forEach(function(k){
      var v = borrador[k];
      if(typeof v === 'string') v = v.trim();
      chain = chain.then(function(){ return D.guardarContenido(k, v); });
    });
    chain.then(function(){
      aviso('Guardado. Ya está en la web ✓');
      return cargaContenido();
    }).catch(fallo).then(function(){ b.disabled = false; });
  });

  window.AC.panel = {esc: esc, aviso: aviso, fallo: fallo, hace: hace, telWa: telWa, irA: irA, reduce: reduce, repintaSolicitudes: function(){ pintaSolicitudes(); }, solicitudes: function(){ return todas; }};

  window.addEventListener('beforeunload', function(e){
    if(!$('#barra-guardar').hidden || (window.AC.clientesPanel && window.AC.clientesPanel.hayCambios())){ e.preventDefault(); e.returnValue = ''; }
  });
})();
