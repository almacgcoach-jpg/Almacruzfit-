/* portada: constructor del mensaje de WhatsApp para solicitar plaza */
(function(){
  document.querySelectorAll('[data-wa-builder]').forEach(function(c){
    var txt = c.querySelector('[data-wa-text]'), env = c.querySelector('[data-wa-send]'), tocado = false;
    var OBJ = {
      'perder grasa': 'Quiero perder grasa y que esta vez dure.',
      'ganar músculo y fuerza': 'Quiero ganar músculo con un plan hecho para mí.',
      'preparar las pruebas físicas de una oposición': 'Estoy preparando una oposición y quiero llegar bien a las pruebas físicas.',
      'volver a empezar desde cero': 'Quiero empezar a entrenar desde cero y no sé por dónde.'
    };
    var MOD = {
      'online': 'Me gustaría hacerlo online.',
      'presencial en Madrid': 'Me gustaría entrenar en persona en Madrid.',
      'presencial en Sevilla': 'Me gustaría entrenar en persona en Sevilla.',
      'nose': 'Aún no sé si online o presencial.'
    };
    function elegido(attr){ var b = c.querySelector('[data-' + attr + '][aria-pressed="true"]'); return b ? b.getAttribute('data-' + attr) : ''; }
    function monta(){
      if(!tocado) txt.value = 'Hola, Alma. Vengo de tu web. ' + (OBJ[elegido('obj')] || '') + ' ' + (MOD[elegido('mod')] || '') + ' ¿Qué necesitas saber de mí para empezar?';
      env.href = 'https://wa.me/34658937953?text=' + encodeURIComponent(txt.value);
      txt.style.height = 'auto'; txt.style.height = (txt.scrollHeight + 2) + 'px';
    }
    c.querySelectorAll('.chip').forEach(function(b){
      b.addEventListener('click', function(){
        var attr = b.hasAttribute('data-obj') ? 'obj' : 'mod';
        c.querySelectorAll('[data-' + attr + ']').forEach(function(o){ o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        tocado = false; monta();
      });
    });
    txt.addEventListener('input', function(){ tocado = true; monta(); });
    monta();
  });
})();

/* opiniones: la frase que el cliente ya tenía subrayada, arriba y en grande (copiada tal cual) */
(function(){
  document.querySelectorAll('.resena').forEach(function(r){
    var s = r.querySelector('blockquote .subr');
    if(!s) return;
    var p = document.createElement('p');
    p.className = 'destacada';
    p.textContent = s.textContent.trim().replace(/[.,;:]+$/, '');
    r.querySelector('blockquote').before(p);
    r.classList.add('con-destacada');
  });
})();

/* movimiento: paralaje suave (solo transform, nada borroso; respeta «reducir movimiento») */
(function(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var capas = [].slice.call(document.querySelectorAll('.mi-cambio, .hero .escena'));
  var movil = document.querySelector('.pd-chat');
  if(!capas.length) return;
  var pendiente = false;
  function pinta(){
    pendiente = false;
    var vh = window.innerHeight;
    if(movil && movil.classList.contains('visto')){
      var m = movil.getBoundingClientRect(), k = Math.max(-1, Math.min(1, (m.top + m.height / 2 - vh / 2) / vh));
      movil.style.transform = 'rotateX(' + (k * 16).toFixed(2) + 'deg) rotateY(' + (k * -12).toFixed(2) + 'deg)';
    }
    capas.forEach(function(el){
      var r = el.getBoundingClientRect();
      if(r.bottom < -100 || r.top > vh + 100) return;
      var c = (r.top + r.height / 2 - vh / 2) / vh;          // -1 arriba … 1 abajo
      el.style.translate = '0 ' + (c * -22).toFixed(1) + 'px';
    });
  }
  addEventListener('scroll', function(){ if(!pendiente){ pendiente = true; requestAnimationFrame(pinta); } }, {passive: true});
  pinta();
})();

/* 27-dic-2026: línea que une los pasos del método y avanza al bajar */
(function(){
  var p = document.querySelector('.pasos'); if(!p) return;
  var pend = false;
  function mide(){
    var a = p.querySelector('.paso'); if(!a) return;
    var cs = getComputedStyle(a), nb = getComputedStyle(a, '::before');
    var x = a.getBoundingClientRect().left - p.getBoundingClientRect().left + parseFloat(cs.paddingLeft) + parseFloat(nb.fontSize) * .55;
    p.style.setProperty('--x', x.toFixed(1) + 'px');
  }
  mide(); addEventListener('resize', mide);
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function pinta(){
    pend = false;
    var r = p.getBoundingClientRect(), vh = window.innerHeight;
    var k = Math.max(0, Math.min(1, (vh * .75 - r.top) / r.height));
    p.style.setProperty('--avance', k.toFixed(3));
  }
  addEventListener('scroll', function(){ if(!pend){ pend = true; requestAnimationFrame(pinta); } }, {passive: true});
  pinta();
})();

/* 27-dic-2026: opiniones del mismo alto; las largas se leen enteras al tocar «Leer entera» (el texto completo sigue en la página) */
(function(){
  document.querySelectorAll('.resenas .resena').forEach(function(r){
    var q = r.querySelector('blockquote'); if(!q) return;
    r.classList.add('corta');
    if(q.scrollHeight <= q.clientHeight + 4){ r.classList.add('cabe'); return; }
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'leer-entera'; b.textContent = 'Leer entera'; b.setAttribute('aria-expanded', 'false');
    q.after(b);
    b.addEventListener('click', function(){
      var abre = !r.classList.contains('abierta');
      r.classList.toggle('abierta', abre);
      b.textContent = abre ? 'Leer menos' : 'Leer entera'; b.setAttribute('aria-expanded', abre ? 'true' : 'false');
    });
  });
})();

/* 27-dic-2026: los iconos de «En los tres planes» se dibujan con su trazo (misma longitud para todos) */
(function(){
  document.querySelectorAll('.incluye-grid svg *').forEach(function(e){ e.setAttribute('pathLength', '100'); });
})();

/* ¿Qué quieres conseguir?: abre ejemplo, opinión y artículo de lo tuyo; «Cuéntame tu caso» deja el mensaje escrito con tu objetivo */
(function(){
  var m = document.querySelector('[data-metas]'); if(!m) return;
  var bs = [].slice.call(m.querySelectorAll('.accesos button'));
  bs.forEach(function(b){
    b.addEventListener('click', function(){
      var abre = b.getAttribute('aria-expanded') !== 'true';
      bs.forEach(function(o){ o.setAttribute('aria-expanded', 'false'); document.getElementById(o.getAttribute('aria-controls')).hidden = true; });
      if(abre){ b.setAttribute('aria-expanded', 'true'); document.getElementById(b.getAttribute('aria-controls')).hidden = false; }
    });
  });
  document.addEventListener('click', function(e){
    var a = e.target.closest('[data-acceso]'); if(!a) return;
    var chip = document.querySelector('[data-wa-builder] [data-obj="' + a.getAttribute('data-acceso') + '"]');
    if(chip) chip.click();
  });
})();

/* 28-dic-2026: líneas del punto de la foto a su etiqueta (calculadas, para que casen en cualquier tamaño)
   y encendido una a una cuando la foto entra en pantalla, una sola vez */
(function(){
  var c = document.querySelector('[data-info]'); if(!c) return;
  var svg = c.querySelector('.info-lineas');
  function traza(){
    var r = c.getBoundingClientRect(); if(!r.width) return;
    svg.setAttribute('viewBox', '0 0 ' + r.width.toFixed(1) + ' ' + r.height.toFixed(1));
    [1, 2, 3].forEach(function(n){
      var p = c.querySelector('.info-p-' + n).getBoundingClientRect(), e = c.querySelector('.info-et-' + n).getBoundingClientRect();
      var px = p.left + p.width / 2 - r.left, py = p.top + p.height / 2 - r.top;
      var l = e.left - r.left, t = e.top - r.top, rr = l + e.width, b = t + e.height;
      var ex = Math.max(l, Math.min(rr, px)), ey = Math.max(t, Math.min(b, py));
      /* codo: primero en vertical, luego a la etiqueta */
      var pts = px.toFixed(1) + ',' + py.toFixed(1) + ' ' + px.toFixed(1) + ',' + ((ey === py) ? py : (ey > py ? t : b)).toFixed(1);
      if(ey === py) pts = px.toFixed(1) + ',' + py.toFixed(1) + ' ' + ex.toFixed(1) + ',' + ey.toFixed(1);
      else pts = px.toFixed(1) + ',' + py.toFixed(1) + ' ' + px.toFixed(1) + ',' + (ey > py ? t : b).toFixed(1);
      if(px < l || px > rr){ /* el punto no cae encima ni debajo: va en diagonal al borde más cercano */
        pts = px.toFixed(1) + ',' + py.toFixed(1) + ' ' + ex.toFixed(1) + ',' + ey.toFixed(1);
      }
      c.querySelector('.info-l-' + n).setAttribute('points', pts);
    });
  }
  traza();
  window.addEventListener('resize', traza);
  window.addEventListener('load', traza);
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  c.querySelectorAll('.info-l').forEach(function(l){ l.setAttribute('pathLength', '100'); });
  c.classList.add('prep');
  var io = new IntersectionObserver(function(e){
    if(!e[0].isIntersecting) return;
    io.disconnect();
    [1, 2, 3].forEach(function(n, i){ setTimeout(function(){ c.classList.add('on-' + n); }, 250 + i * 900); });
  }, {threshold: .45});
  io.observe(c);
})();
