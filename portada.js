/* portada: constructor del mensaje de WhatsApp para solicitar plaza */
(function(){
  document.querySelectorAll('[data-wa-builder]').forEach(function(c){
    var txt = c.querySelector('[data-wa-text]'), env = c.querySelector('[data-wa-send]'), tocado = false;
    function elegido(attr){ var b = c.querySelector('[data-' + attr + '][aria-pressed="true"]'); return b ? b.getAttribute('data-' + attr) : ''; }
    function monta(){
      if(!tocado) txt.value = 'Hola Alma, quiero solicitar plaza. Busco ' + elegido('obj') + ' y ' + (elegido('mod') === 'nose' ? 'todavía no sé si online o presencial' : 'me interesa hacerlo ' + elegido('mod')) + '. ¿Tienes hueco este mes?';
      env.href = 'https://wa.me/34658937953?text=' + encodeURIComponent(txt.value);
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
