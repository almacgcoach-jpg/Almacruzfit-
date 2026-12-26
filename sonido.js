/* Botón de música de la web de Alma Cruz.
   La música NUNCA suena sola: solo cuando la persona pulsa el botón.
   Para quitarlo basta con borrar la línea <script src="sonido.js"> de index.html. */
(function(){
  var SRC = 'audio/musica-alma.mp3', VOL = 0.35;
  var css = document.createElement('style');
  css.textContent =
    '.sonido{position:fixed;left:max(18px,env(safe-area-inset-left,0px));bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:46;' +
    'display:flex;align-items:center;gap:10px;height:44px;padding:0 16px 0 14px;border-radius:999px;cursor:pointer;' +
    'background:rgba(20,16,26,.88);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid var(--border-subtle,#2A2236);' +
    'color:var(--text-secondary,#A9A0B5);font:600 13px/1 var(--body,system-ui,sans-serif);letter-spacing:.04em;text-transform:uppercase;' +
    'transition:color .2s,border-color .2s}' +
    '.sonido:hover,.sonido:focus-visible{color:var(--text-primary,#F4F2F7);border-color:var(--accent-main,#D92B7B)}' +
    '.sonido .barras{display:flex;align-items:flex-end;gap:2px;height:14px}' +
    '.sonido .barras i{display:block;width:3px;height:4px;border-radius:1px;background:currentColor;transition:height .3s}' +
    '.sonido.on{color:var(--text-primary,#F4F2F7)}' +
    '.sonido.on .barras i{background:var(--accent-main,#D92B7B);animation:sonBarra .9s ease-in-out infinite alternate}' +
    '.sonido.on .barras i:nth-child(2){animation-delay:-.3s}.sonido.on .barras i:nth-child(3){animation-delay:-.6s}.sonido.on .barras i:nth-child(4){animation-delay:-.15s}' +
    '@keyframes sonBarra{from{height:3px}to{height:14px}}' +
    /* en móvil va arriba, en la cabecera junto al menú: así no tapa texto ni la barra fija de abajo */
    '@media(max-width:899px){.sonido{bottom:auto;left:auto;top:calc(7px + env(safe-area-inset-top,0px));right:calc(66px + env(safe-area-inset-right,0px));height:40px;padding:0 13px;z-index:55}.sonido .txt{display:none}}' +
    /* icono de altavoz: tachado si está en silencio; las barras solo se ven sonando */
    '.sonido .altavoz{flex:none}.sonido .ondas{display:none}.sonido.on .ondas{display:inline}.sonido.on .mudo{display:none}' +
    '.sonido:not(.on) .barras{display:none}' +
    /* con el menú abierto no se ve (no compite con la X) */
    '.menu-abierto .sonido{display:none}' +
    '@media(prefers-reduced-motion:reduce){.sonido.on .barras i{animation:none;height:10px}}';
  document.head.appendChild(css);

  var b = document.createElement('button');
  b.type = 'button'; b.className = 'sonido';
  b.setAttribute('aria-pressed', 'false');
  b.setAttribute('aria-label', 'Activar música');
  b.title = 'Música';
  b.innerHTML = '<svg class="altavoz" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path class="ondas" d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/><path class="mudo" d="m16 9 6 6m0-6-6 6"/></svg><span class="barras" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="txt">Música</span>';
  document.body.appendChild(b);

  /* en móvil se alinea con el botón del menú, que cambia de altura al bajar */
  var mq = window.matchMedia('(max-width:899px)');
  function alinea(){
    if(!mq.matches){ b.style.top = ''; return; }
    var m = document.querySelector('.top .menu-btn, .top button[aria-controls], .top button');
    if(!m) return;
    var r = m.getBoundingClientRect();
    b.style.top = Math.round(r.top + (r.height - 40) / 2) + 'px';
  }
  addEventListener('scroll', alinea, {passive: true});
  addEventListener('resize', alinea);
  setTimeout(alinea, 0); setTimeout(alinea, 600);

  var a = null, ramp = null, quiere = false;
  function fundido(to, done){
    clearInterval(ramp);
    ramp = setInterval(function(){
      var v = a.volume + (to > a.volume ? 0.03 : -0.04);
      if((to > a.volume && v >= to) || (to <= a.volume && v <= to)){ a.volume = to; clearInterval(ramp); if(done) done(); }
      else a.volume = Math.max(0, Math.min(1, v));
    }, 40);
  }
  function pinta(on){
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', on ? 'Silenciar música' : 'Activar música');
  }
  function play(){
    if(!a){ a = new Audio(SRC); a.loop = true; a.preload = 'auto'; }
    a.volume = 0;
    var p = a.play();
    pinta(true);
    if(p && p.catch) p.catch(function(){ quiere = false; pinta(false); });
    fundido(VOL);
  }
  function stop(){ pinta(false); if(a) fundido(0, function(){ a.pause(); }); }

  b.addEventListener('click', function(){ quiere = !quiere; quiere ? play() : stop(); });
  /* si cambia de pestaña, se pausa; al volver, sigue si la tenía puesta */
  document.addEventListener('visibilitychange', function(){
    if(!a || !quiere) return;
    if(document.hidden){ a.pause(); } else { a.play().catch(function(){}); }
  });
})();
