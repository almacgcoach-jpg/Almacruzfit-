/* Alma Cruz — capa de datos común a la web y al panel.
   Con Supabase configurado en config.js usa la base de datos real;
   si no, funciona en modo demo y guarda todo en este navegador. */
(function(){
  var cfg = window.AC_CONFIG || {};
  var real = !!(cfg.supabaseUrl && cfg.supabaseKey);
  var aqui = document.currentScript ? document.currentScript.src : location.href;

  /* ---- cliente de Supabase, cargado solo si hace falta ---- */
  var listo = !real ? Promise.resolve(null) : new Promise(function(ok, mal){
    if(window.supabase) return ok();
    var s = document.createElement('script');
    s.src = new URL('vendor/supabase.js', aqui).href;
    s.onload = function(){ ok(); };
    s.onerror = function(){ mal(new Error('No se pudo cargar la conexión')); };
    document.head.appendChild(s);
  }).then(function(){ return window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey); });

  function sb(fn){ return listo.then(fn); }
  function comprueba(r){ if(r.error) throw r.error; return r.data; }

  /* ---- almacén del modo demo ---- */
  function lee(k, def){ try { var v = localStorage.getItem('ac-demo-' + k); return v ? JSON.parse(v) : def; } catch(e){ return def; } }
  function guarda(k, v){ try { localStorage.setItem('ac-demo-' + k, JSON.stringify(v)); } catch(e){ throw new Error('No cabe en el navegador. Prueba con una foto más pequeña.'); } }
  function nuevoId(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function nada(){ return Promise.resolve(); }

  var CAMPOS = ['tipo', 'nombre', 'email', 'telefono', 'objetivo', 'modalidad', 'situacion', 'rgpd', 'como', 'origen', 'campana', 'pagina'];

  var api = {
    real: real,
    /* La Tarima usa la misma conexión (y la misma sesión) */
    cliente: function(){ return listo; },
    /* aviso con fecha de La Tarima: la base de datos solo devuelve el que está en fecha */
    avisoWeb: function(){
      if(!real) return Promise.resolve(null);
      return sb(function(c){ return c.from('avisos_web').select('texto,creado').order('creado', {ascending: false}).limit(1).then(comprueba).then(function(l){ return l[0] || null; }); });
    },

    /* contenido editable: { clave: valor } */
    contenido: function(){
      if(!real) return Promise.resolve(lee('contenido', {}));
      return sb(function(c){
        return c.from('contenido').select('clave,valor').then(comprueba).then(function(filas){
          var o = {}; filas.forEach(function(f){ o[f.clave] = f.valor; }); return o;
        });
      });
    },
    guardarContenido: function(clave, valor){
      var vacio = valor === null || valor === '' || (Array.isArray(valor) && !valor.length);
      if(!real){
        var c = lee('contenido', {});
        if(vacio) delete c[clave]; else c[clave] = valor;
        guarda('contenido', c); return nada();
      }
      return sb(function(c){
        if(vacio) return c.from('contenido').delete().eq('clave', clave).then(comprueba);
        return c.from('contenido').upsert({clave: clave, valor: valor, actualizado: new Date().toISOString()}).then(comprueba);
      });
    },

    /* solicitudes de los formularios */
    enviarSolicitud: function(datos){
      var fila = {};
      CAMPOS.forEach(function(k){ if(datos[k] !== undefined && datos[k] !== '') fila[k] = datos[k]; });
      if(!real){
        fila.id = nuevoId(); fila.creado = new Date().toISOString(); fila.estado = 'nueva'; fila.notas = '';
        var l = lee('solicitudes', []); l.unshift(fila); guarda('solicitudes', l); return nada();
      }
      return sb(function(c){ return c.from('solicitudes').insert(fila).then(comprueba); });
    },
    solicitudes: function(){
      if(!real) return Promise.resolve(lee('solicitudes', []));
      return sb(function(c){ return c.from('solicitudes').select('*').order('creado', {ascending: false}).then(comprueba); });
    },
    actualizarSolicitud: function(id, cambios){
      if(!real){
        var l = lee('solicitudes', []);
        l.forEach(function(s){ if(s.id === id) Object.assign(s, cambios); });
        guarda('solicitudes', l); return nada();
      }
      return sb(function(c){ return c.from('solicitudes').update(cambios).eq('id', id).then(comprueba); });
    },
    borrarSolicitud: function(id){
      if(!real){ guarda('solicitudes', lee('solicitudes', []).filter(function(s){ return s.id !== id; })); return nada(); }
      return sb(function(c){ return c.from('solicitudes').delete().eq('id', id).then(comprueba); });
    },

    /* estadísticas: totales por día desde una fecha (AAAA-MM-DD) */
    visitas: function(desde){
      if(!real) return Promise.resolve(lee('visitas', []).filter(function(f){ return f.dia >= desde; }));
      return sb(function(c){ return c.from('visitas_dia').select('*').gte('dia', desde).limit(20000).then(comprueba); });
    },

    /* fotos y PDF: devuelve la dirección pública del archivo */
    subirArchivo: function(archivo){
      if(!real){
        if(archivo.size > 1.5 * 1024 * 1024) return Promise.reject(new Error('En modo demo solo caben archivos de hasta 1,5 MB.'));
        return new Promise(function(ok, mal){
          var r = new FileReader();
          r.onload = function(){ ok(r.result); };
          r.onerror = function(){ mal(new Error('No se pudo leer el archivo')); };
          r.readAsDataURL(archivo);
        });
      }
      var limpio = archivo.name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9.]+/g, '-');
      var ruta = Date.now() + '-' + limpio;
      return sb(function(c){
        return c.storage.from('web').upload(ruta, archivo, {cacheControl: '31536000', upsert: false}).then(comprueba).then(function(){
          return c.storage.from('web').getPublicUrl(ruta).data.publicUrl;
        });
      });
    },

    /* sesión de Alma */
    sesion: function(){
      if(!real) return Promise.resolve(lee('sesion', null));
      return sb(function(c){ return c.auth.getSession().then(function(r){ return r.data.session ? {email: r.data.session.user.email} : null; }); });
    },
    entrar: function(email, clave){
      if(!real){ guarda('sesion', {email: email}); return nada(); }
      return sb(function(c){ return c.auth.signInWithPassword({email: email, password: clave}).then(comprueba); });
    },
    /* entrar sin contraseña: código de 6 cifras al correo */
    pedirCodigo: function(email){
      if(!real) return nada();
      return sb(function(c){ return c.auth.signInWithOtp({email: email, options: {shouldCreateUser: false}}).then(comprueba); });
    },
    verificarCodigo: function(email, codigo){
      if(!real){
        if(!/^\d{6}$/.test(codigo)) return Promise.reject(new Error('Código incorrecto'));
        guarda('sesion', {email: email}); return nada();
      }
      return sb(function(c){ return c.auth.verifyOtp({email: email, token: codigo, type: 'email'}).then(comprueba); });
    },
    salir: function(){
      if(!real){ try { localStorage.removeItem('ac-demo-sesion'); } catch(e){} return nada(); }
      return sb(function(c){ return c.auth.signOut(); });
    },
    recuperar: function(email){
      if(!real) return nada();
      return sb(function(c){ return c.auth.resetPasswordForEmail(email, {redirectTo: location.href.split('#')[0]}).then(comprueba); });
    },
    cambiarClave: function(clave){
      if(!real) return nada();
      return sb(function(c){ return c.auth.updateUser({password: clave}).then(comprueba); });
    },
    alCambiarSesion: function(fn){
      if(!real) return;
      sb(function(c){ c.auth.onAuthStateChange(function(evento){ fn(evento); }); });
    }
  };

  window.AC = window.AC || {};
  window.AC.datos = api;

  /* ---- contador de visitas sin cookies ----
     Suma 1 a la página vista en el total del día. No guarda nada en el navegador,
     ni IP, ni ningún identificador: no se puede saber quién es quién ni seguir a nadie.
     Solo anota de dónde llega quien entra desde fuera (Instagram, Google, un enlace con ?de=...). */
  var visita = (function(){
    var q = new URLSearchParams(location.search), casa = location.hostname.replace(/^www\./, '');
    var ref = ''; try { ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch(e){}
    var entrada = !ref || ref !== casa;
    var de = (q.get('de') || q.get('utm_source') || '').toLowerCase().trim();
    var campana = (q.get('utm_campaign') || '').toLowerCase().trim();
    if(de && !campana && de.indexOf('-') > 0){ campana = de.slice(de.indexOf('-') + 1); de = de.slice(0, de.indexOf('-')); }
    var origen = de || (function(h){
      if(!h) return 'directo';
      var reglas = [[/(^|\.)instagram\.com$/, 'instagram'], [/(^|\.)(facebook\.com|fb\.me)$/, 'facebook'], [/(^|\.)tiktok\.com$/, 'tiktok'],
        [/(^|\.)google\./, 'google'], [/(^|\.)bing\.com$/, 'bing'], [/(^|\.)duckduckgo\.com$/, 'duckduckgo'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'],
        [/(^|\.)(t\.co|x\.com|twitter\.com)$/, 'x'], [/(^|\.)(whatsapp\.com|wa\.me)$/, 'whatsapp'], [/(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|gemini\.google\.com|claude\.ai)$/, 'ia']];
      for(var i = 0; i < reglas.length; i++){ if(reglas[i][0].test(h)) return reglas[i][1]; }
      return h;
    })(entrada ? ref : '');
    /* el enlace se limpia para que, si alguien lo comparte, no cuente como la campaña original */
    if(q.has('de') || q.has('utm_source') || q.has('utm_campaign') || q.has('utm_medium')){
      ['de', 'utm_source', 'utm_campaign', 'utm_medium', 'utm_content', 'utm_term'].forEach(function(k){ q.delete(k); });
      try { history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); } catch(e){}
    }
    var pagina = location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '') || '/';
    return {pagina: pagina.slice(0, 120), entrada: entrada, origen: entrada ? origen.slice(0, 60) : '', campana: entrada ? campana.slice(0, 60) : '',
            dispositivo: window.matchMedia && matchMedia('(max-width: 899px)').matches ? 'movil' : 'ordenador'};
  })();
  api.visita = visita;  /* las solicitudes enviadas desde esta misma página llevan su origen */

  (function cuenta(){
    var nav = navigator;
    if(/\/admin\//.test(location.pathname)) return;                      /* las visitas de Alma al panel no cuentan */
    if(nav.webdriver || nav.globalPrivacyControl || nav.doNotTrack === '1') return;  /* robots y quien pide no ser medido */
    if(!/^https?:$/.test(location.protocol)) return;
    if(!real) return;  /* en modo demo no se cuenta nada: el panel enseña datos de ejemplo */
    try {
      fetch(cfg.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/cuenta_visita', {
        method: 'POST', keepalive: true, credentials: 'omit',
        headers: {'Content-Type': 'application/json', apikey: cfg.supabaseKey, Authorization: 'Bearer ' + cfg.supabaseKey},
        body: JSON.stringify({p_pagina: visita.pagina, p_origen: visita.origen, p_campana: visita.campana, p_dispositivo: visita.dispositivo, p_entrada: visita.entrada})
      }).catch(function(){});
    } catch(e){}
  })();
})();
