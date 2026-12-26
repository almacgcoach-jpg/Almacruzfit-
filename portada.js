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
