/* Alma Cruz — propuesta «Atlético Editorial»: piezas interactivas ligeras (SVG, CSS y JS).
   Cada pieza se monta solo si está en la página. El 3D se carga aparte (editorial3d.js) y solo cerca de verse. */
(function(){
  'use strict';
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- gráfica: resaltar una curva ---------- */
  document.querySelectorAll('[data-grafica]').forEach(function(g){
    var chips = g.querySelectorAll('[data-curva]');
    chips.forEach(function(b){
      b.addEventListener('click', function(){
        var activa = b.getAttribute('aria-pressed') === 'true';
        chips.forEach(function(c){ c.setAttribute('aria-pressed', 'false'); });
        if(activa){ g.removeAttribute('data-ver'); }
        else { b.setAttribute('aria-pressed', 'true'); g.setAttribute('data-ver', b.dataset.curva); }
      });
    });
  });

  /* ---------- deslizador de 12 semanas (textos pendientes de revisión de Alma) ---------- */
  var FASES = [
    {de: 1, a: 2, titulo: 'Arranque y ajuste',
      pasa: 'Aprendes la técnica y pones orden en horarios y comidas. Si la báscula baja rápido estas semanas, buena parte suele ser agua y glucógeno, no solo grasa.',
      ajusto: 'Reviso cómo llevas el cansancio de verdad y si las raciones te dejan con hambre.'},
    {de: 3, a: 5, titulo: 'La primera meseta',
      pasa: 'El cuerpo se adapta y puede parecer que la báscula se frena. Es justo cuando más gente lo deja, y es normal.',
      ajusto: 'Cargas, pasos diarios y cómo te organizas el fin de semana.'},
    {de: 6, a: 8, titulo: 'Fuerza y señales reales',
      pasa: 'Se nota en repeticiones, tiempos o sensaciones. La ropa y las medidas cuentan lo que el peso a veces no enseña.',
      ajusto: 'La progresión hacia tu objetivo o hacia tu prueba física.'},
    {de: 9, a: 12, titulo: 'Consolidación y autonomía',
      pasa: 'Cuesta menos esfuerzo mental y la rutina empieza a salir casi sola.',
      ajusto: 'Cerramos el ciclo con una hoja de ruta para mantener o dar el siguiente paso.'}
  ];
  document.querySelectorAll('[data-semanas]').forEach(function(caja){
    var rango = caja.querySelector('input[type=range]');
    var botones = caja.querySelectorAll('[data-ir]');
    var el = function(k){ return caja.querySelector('[data-s="' + k + '"]'); };
    function pinta(){
      var n = +rango.value, f = FASES.filter(function(x){ return n >= x.de && n <= x.a; })[0];
      el('n').textContent = n;
      el('titulo').textContent = f.titulo;
      el('pasa').textContent = f.pasa;
      el('ajusto').textContent = f.ajusto;
      rango.style.setProperty('--p', ((n - 1) / 11 * 100) + '%');
      rango.setAttribute('aria-valuetext', 'Semana ' + n + ' de 12: ' + f.titulo);
      botones.forEach(function(b){ b.setAttribute('aria-pressed', String(+b.dataset.ir === f.de)); });
    }
    rango.addEventListener('input', pinta);
    botones.forEach(function(b){ b.addEventListener('click', function(){ rango.value = b.dataset.ir; pinta(); }); });
    pinta();
  });

  /* ---------- pestañas genéricas (día real y vértices del triángulo) ---------- */
  function pestanas(lista, alCambiar){
    if(!lista) return function(){};   /* el reto también usa data-dia, sin pestañas */
    var tabs = Array.prototype.slice.call(lista.querySelectorAll('[role=tab]'));
    function elige(t, foco){
      tabs.forEach(function(x){
        var si = x === t;
        x.setAttribute('aria-selected', String(si)); x.tabIndex = si ? 0 : -1;
      });
      if(foco) t.focus();
      alCambiar(t, tabs.indexOf(t));
    }
    tabs.forEach(function(t, i){
      t.addEventListener('click', function(){ elige(t); });
      t.addEventListener('keydown', function(e){
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if(!d) return; e.preventDefault();
        elige(tabs[(i + d + tabs.length) % tabs.length], true);
      });
    });
    return function(i){ elige(tabs[i]); };
  }

  document.querySelectorAll('[data-dia]').forEach(function(caja){
    pestanas(caja.querySelector('[role=tablist]'), function(t){
      caja.querySelectorAll('[role=tabpanel]').forEach(function(p){ p.hidden = p.id !== t.getAttribute('aria-controls'); });
    });
  });

  /* ---------- triángulo de los tres pilares ---------- */
  var PILARES = [
    {n: '01 · Entrenamiento', txt: 'Fuerza con progresión real, o trabajo por marcas si preparas una oposición. Adaptado a tu material y a tus horarios, no a una plantilla de Instagram.'},
    {n: '02 · Nutrición', txt: 'Comida normal que puedes repetir un miércoles cualquiera, con raciones que llenan y sitio para una cena fuera. Sin botes innecesarios.'},
    {n: '03 · Hábitos', txt: 'Ajustes en cada revisión para que, cuando acabemos, sepas organizarte sin mí y no vuelvas a empezar cada lunes.'}
  ];
  document.querySelectorAll('[data-pilares]').forEach(function(caja){
    var tri = caja.querySelector('[data-tri]');
    var nEl = caja.querySelector('[data-p="n"]'), tEl = caja.querySelector('[data-p="txt"]');
    var modelo = null, actual = 0;
    var elige = pestanas(caja.querySelector('[role=tablist]'), function(t, i){
      actual = i;
      nEl.textContent = PILARES[i].n; tEl.textContent = PILARES[i].txt;
      if(modelo) modelo.mira(i);
      giro = GIROS[i]; pinta();
    });

    /* triángulo de reserva (sin WebGL o mientras carga): también gira al bajar y con el dedo, en CSS */
    var svg = caja.querySelector('.ed-tri-svg'), pista = caja.querySelector('.ed-pista');
    var GIROS = [0, -32, 32], giro = 0, sx = 0, sy = 0, arr = null;
    function pinta(){
      if(!svg || tri.classList.contains('listo')) return;
      svg.style.transform = 'perspective(700px) rotateX(' + sx.toFixed(1) + 'deg) rotateY(' + (giro + sy).toFixed(1) + 'deg)';
    }
    if(svg){
      svg.style.transition = 'transform .55s cubic-bezier(.23,1,.32,1), opacity .5s';
      if(quieto){ if(pista) pista.textContent = 'Toca un vértice para ver cada pilar.'; }
      else {
        var pend = false;
        window.addEventListener('scroll', function(){
          if(pend) return; pend = true;
          requestAnimationFrame(function(){
            pend = false;
            var r = tri.getBoundingClientRect(), vh = window.innerHeight;
            if(r.bottom < 0 || r.top > vh) return;
            var k = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
            sx = k * -16; sy = k * 20; pinta();
          });
        }, {passive: true});
        tri.addEventListener('pointerdown', function(e){
          if(tri.classList.contains('listo') || e.target.closest('[role=tab]')) return;
          arr = {x: e.clientX, b: giro}; svg.style.transition = 'opacity .5s';
        });
        tri.addEventListener('pointermove', function(e){
          if(!arr) return;
          giro = Math.max(-45, Math.min(45, arr.b + (e.clientX - arr.x) / 3)); pinta();
        });
        var suelta = function(){
          if(!arr) return; arr = null;
          svg.style.transition = 'transform .55s cubic-bezier(.23,1,.32,1), opacity .5s';
          var mejor = 0; GIROS.forEach(function(g, i){ if(Math.abs(g - giro) < Math.abs(GIROS[mejor] - giro)) mejor = i; });
          elige(mejor);
        };
        tri.addEventListener('pointerup', suelta); tri.addEventListener('pointercancel', suelta);
      }
    }

    /* el 3D solo si el móvil va sobrado: sin ahorro de datos ni conexión lenta */
    var con = navigator.connection || {};
    var justo = con.saveData || /(^|-)2g$/.test(con.effectiveType || '');   /* antes también 3g: en wifi lentas Android lo marca y el 3D no salía */
    if(justo || !('IntersectionObserver' in window)) return;
    var carga;
    carga = function(u){ return import(u); };
    var base = document.querySelector('script[src$="editorial.js"]');
    var url = new URL('editorial3d.js', base ? base.src : document.baseURI).href;
    var io = new IntersectionObserver(function(e){
      if(!e[0].isIntersecting) return;
      io.disconnect();
      carga(url).then(function(m){
        modelo = m.monta(tri, {quieto: quieto, alSoltar: function(i){ elige(i); }});
        if(modelo) modelo.mira(actual);
      }).catch(function(){});
    }, {rootMargin: '400px 0px'});
    io.observe(tri);
  });
})();
