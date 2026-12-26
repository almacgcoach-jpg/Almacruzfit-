/* Alma Cruz — reto de 7 días: marcar cada día como hecho. Se guarda solo en este navegador. */
(function(){
  var CLAVE = 'ac-reto-hechos';
  function lee(){ try { return JSON.parse(localStorage.getItem(CLAVE)) || []; } catch(e){ return []; } }
  function guarda(l){ try { localStorage.setItem(CLAVE, JSON.stringify(l)); } catch(e){} }
  function pinta(){
    var l = lee();
    document.querySelectorAll('.reto-puntos li').forEach(function(li){
      li.classList.toggle('hecho', l.indexOf(+li.dataset.dia) > -1);
    });
    document.querySelectorAll('[data-marcar]').forEach(function(b){
      var n = +b.dataset.marcar, ya = l.indexOf(n) > -1;
      b.closest('.reto-hecho').classList.toggle('ya', ya);
      b.querySelector('span').textContent = ya ? 'Día ' + n + ' hecho' : 'Marcar el día ' + n + ' como hecho';
      b.setAttribute('aria-pressed', ya ? 'true' : 'false');
    });
  }
  document.querySelectorAll('[data-marcar]').forEach(function(b){
    b.addEventListener('click', function(){
      var n = +b.dataset.marcar, l = lee(), i = l.indexOf(n);
      if(i > -1) l.splice(i, 1); else l.push(n);
      guarda(l); pinta();
    });
  });
  pinta();
})();
