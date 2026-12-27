/* La Tarima — datos de clientes, cobros, avisos y ajustes.
   Con Supabase configurado (config.js) usa la base de datos: solo Alma puede leer o cambiar nada (reglas en supabase/tarima.sql).
   Sin configurar, guarda en este navegador y empieza vacía: sirve para probar, no para trabajar. */
(function(){
  var D = window.AC && window.AC.datos;
  var real = !!(D && D.real);
  var cfg = window.AC_CONFIG || {};
  var cli = null;

  function cliente(){
    if(cli) return cli;
    /* datos.js ya carga la librería de Supabase; se reutiliza su cliente para compartir la sesión */
    cli = (D.cliente ? D.cliente() : D.sesion().then(function(){ return window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey); }));
    return cli;
  }
  function ok(r){ if(r.error) throw r.error; return r.data; }

  /* ---- modo prueba: localStorage ---- */
  function lee(t){ try { return JSON.parse(localStorage.getItem('tarima-' + t)) || []; } catch(e){ return []; } }
  function escribe(t, l){ try { localStorage.setItem('tarima-' + t, JSON.stringify(l)); } catch(e){ throw new Error('No cabe en el navegador'); } }
  function id(){ return (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)); }

  var T = {
    real: real,
    /* filtro: {campo: valor} de igualdad; orden: 'campo' */
    lista: function(tabla, filtro, orden){
      if(!real){
        var l = lee(tabla).filter(function(f){ return !filtro || Object.keys(filtro).every(function(k){ return f[k] === filtro[k]; }); });
        if(orden) l.sort(function(a, b){ return a[orden] < b[orden] ? -1 : 1; });
        return Promise.resolve(l);
      }
      return cliente().then(function(c){
        var q = c.from(tabla).select('*');
        if(filtro) Object.keys(filtro).forEach(function(k){ q = q.eq(k, filtro[k]); });
        if(orden) q = q.order(orden);
        return q.limit(5000).then(ok);
      });
    },
    crea: function(tabla, fila){
      if(!real){ var f = Object.assign({id: id(), creado: new Date().toISOString()}, fila); var l = lee(tabla); l.push(f); escribe(tabla, l); return Promise.resolve(f); }
      return cliente().then(function(c){ return c.from(tabla).insert(fila).select().single().then(ok); });
    },
    cambia: function(tabla, idf, cambios){
      if(!real){ var l = lee(tabla), f = null; l.forEach(function(x){ if(x.id === idf){ Object.assign(x, cambios); f = x; } }); escribe(tabla, l); return Promise.resolve(f); }
      return cliente().then(function(c){ return c.from(tabla).update(cambios).eq('id', idf).select().single().then(ok); });
    },
    borra: function(tabla, idf){
      if(!real){ escribe(tabla, lee(tabla).filter(function(x){ return x.id !== idf; })); return Promise.resolve(); }
      return cliente().then(function(c){ return c.from(tabla).delete().eq('id', idf).then(ok); });
    },
    /* ajustes del panel (textos de mensajes, hitos de ánimo): {clave: valor} */
    ajustes: function(){
      if(!real){ var o = {}; lee('ajustes').forEach(function(f){ o[f.clave] = f.valor; }); return Promise.resolve(o); }
      return cliente().then(function(c){ return c.from('ajustes_panel').select('clave,valor').then(ok).then(function(l){ var o = {}; l.forEach(function(f){ o[f.clave] = f.valor; }); return o; }); });
    },
    guardaAjuste: function(clave, valor){
      if(!real){ var l = lee('ajustes').filter(function(f){ return f.clave !== clave; }); l.push({clave: clave, valor: valor}); escribe('ajustes', l); return Promise.resolve(); }
      return cliente().then(function(c){ return c.from('ajustes_panel').upsert({clave: clave, valor: valor, actualizado: new Date().toISOString()}).then(ok); });
    }
  };
  window.AC = window.AC || {};
  window.AC.tarima = T;
})();
