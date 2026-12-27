/* Efectos 26-dic-2026: luz que revela a Alma, frase gigante, subrayado que se dibuja, y magenta solo en los botones principales. Hecho a mano, sin librerías. */
(function(){
  'use strict';
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finoPuntero = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function limita(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function suave(t){ t = limita(t, 0, 1); return t * t * (3 - 2 * t); }

  /* ---------- magenta solo en la acción principal ---------- */
  var principal = /solicitar|enviar|descargar|siguiente|empiezo|me toca|cu[eé]ntame tu caso|aprobar las f[ií]sicas/i;
  document.querySelectorAll('.btn-grad').forEach(function(b){
    var meta = /#candidatura$|#solicitar$|empezar\.html$/.test(b.getAttribute('href') || '') || b.hasAttribute('data-wa-send');
    if(!meta && !principal.test(b.textContent) && !b.closest('.plan.destacado')) b.classList.add('btn-sec');
  });

  /* ---------- subrayado que se dibuja ---------- */
  var trazos = document.querySelectorAll('h2 .grad');
  trazos.forEach(function(s, i){
    s.classList.add('trazo');
    // cada trazo un poco distinto, como hecho a mano
    var d = [
      'M2 13 C40 6 90 5 130 9 S182 15 198 8',
      'M2 9 C46 14 98 12 140 8 S186 6 198 11',
      'M2 12 C52 5 104 8 150 11 S190 9 198 6'
    ][i % 3];
    s.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="' + d + '"/></svg>');
  });
  if('IntersectionObserver' in window && !quieto){
    var io = new IntersectionObserver(function(ent){
      ent.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('dibujado'); io.unobserve(e.target); } });
    }, {rootMargin: '0px 0px -18% 0px'});
    trazos.forEach(function(s){ io.observe(s); });
  } else trazos.forEach(function(s){ s.classList.add('dibujado'); });

  /* ---------- Alma en magenta y negro: la luz la descubre ---------- */
  var foco = document.getElementById('foco');
  if(!foco) return;
  var escena = foco.querySelector('.foco-escena');
  var ref = foco.querySelector('.foco-alma img');      // todas las capas miden lo mismo
  var f1 = foco.querySelector('.f1'), f2 = foco.querySelector('.f2');
  if(quieto){ foco.style.setProperty('--pie', 1); return; }

  var dedo = null, dedoHasta = 0;   // posición tocada (en % de la foto) y hasta cuándo manda sobre el scroll
  var lx = 50, ly = 14, lr = 0;      // estado actual, se suaviza hacia el objetivo
  var progreso = 0, vivo = false;

  function calcula(){
    var r = foco.getBoundingClientRect();
    var recorrido = r.height - window.innerHeight;
    progreso = limita(-r.top / recorrido, 0, 1);
  }
  function apunta(e){
    var r = ref.getBoundingClientRect();
    dedo = { x: limita((e.clientX - r.left) / r.width * 100, 0, 100), y: limita((e.clientY - r.top) / r.height * 100, 0, 100) };
    dedoHasta = performance.now() + (e.pointerType === 'mouse' ? 900 : 2600);
    arranca();
  }
  escena.addEventListener('pointerdown', apunta);
  escena.addEventListener('pointermove', function(e){ if(e.pointerType === 'mouse' || e.pressure > 0) apunta(e); });

  function pinta(ahora){
    vivo = false;
    var p = progreso;
    var alto = ref.getBoundingClientRect().height || window.innerHeight;
    // camino de la luz al bajar: cara → medalla → piernas, con un vaivén suave
    var tx = 50 + Math.sin(p * 7) * 9, ty = 13 + suave(p / .5) * 50;
    var tr = alto * (.13 + suave(p / .15) * .1);           // de un punto a un foco
    if(p > .5) tr += alto * 1.4 * suave((p - .5) / .25);   // al final se enciende entera
    if(dedo && ahora < dedoHasta && p <= .6){ tx = dedo.x; ty = dedo.y; tr = Math.max(tr, alto * .17); }
    var k = .16;
    lx += (tx - lx) * k; ly += (ty - ly) * k; lr += (tr - lr) * k;
    foco.style.setProperty('--lx', lx.toFixed(2) + '%');
    foco.style.setProperty('--ly', ly.toFixed(2) + '%');
    foco.style.setProperty('--lr', lr.toFixed(1) + 'px');
    // la frase cruza: una línea hacia la izquierda y la otra hacia la derecha
    var w = window.innerWidth;
    var a = f1.offsetWidth, b = f2.offsetWidth;
    if(a < w && b < w){
      // si la frase cabe (móvil), se desliza de un borde al otro sin cortarse nunca
      foco.style.setProperty('--f1', ((w - a) * (1 - p)).toFixed(1) + 'px');
      foco.style.setProperty('--f2', ((w - b) * p).toFixed(1) + 'px');
    } else {
      foco.style.setProperty('--f1', (w * .9 - p * (a + w * 1.1)).toFixed(1) + 'px');
      foco.style.setProperty('--f2', (-b - w * .1 + p * (b + w * 1.1)).toFixed(1) + 'px');
    }
    foco.style.setProperty('--pie', suave((p - .6) / .16).toFixed(3));
    foco.style.setProperty('--pista', (1 - suave((p - .45) / .2)).toFixed(3));
    var quieta = Math.abs(tx - lx) < .1 && Math.abs(ty - ly) < .1 && Math.abs(tr - lr) < .5;
    if(!quieta || (dedo && ahora < dedoHasta)) arranca();
  }
  function arranca(){ if(!vivo){ vivo = true; requestAnimationFrame(pinta); } }

  var visible = false;
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(ent){ visible = ent[0].isIntersecting; if(visible){ calcula(); arranca(); } }).observe(foco);
  } else visible = true;
  window.addEventListener('scroll', function(){ if(visible){ calcula(); arranca(); } }, {passive: true});
  window.addEventListener('resize', function(){ calcula(); arranca(); });
  calcula(); arranca();
})();
