/* Alma Cruz — triángulo de los tres pilares: la única pieza 3D de la web.
   Grafito mate con un canto fino en magenta. Se gira arrastrando en horizontal (el scroll vertical sigue libre)
   y se orienta hacia el pilar elegido. Sin giroscopio. Si WebGL falla, se queda el SVG de respaldo. */
import * as THREE from './vendor/three/three.module.min.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

function aro(puntos, grosor){
  var a = puntos[0], b = puntos[1], c = puntos[2];
  var la = Math.hypot(b.x - c.x, b.y - c.y), lb = Math.hypot(a.x - c.x, a.y - c.y), lc = Math.hypot(a.x - b.x, a.y - b.y);
  var p = la + lb + lc;
  var centro = new THREE.Vector2((la * a.x + lb * b.x + lc * c.x) / p, (la * a.y + lb * b.y + lc * c.y) / p);
  var s = p / 2, area = Math.sqrt(s * (s - la) * (s - lb) * (s - lc)), radio = area / s;
  var k = (radio - grosor) / radio;
  var forma = new THREE.Shape(puntos);
  forma.holes.push(new THREE.Path(puntos.map(function(q){ return centro.clone().add(q.clone().sub(centro).multiplyScalar(k)); }).reverse()));
  return forma;
}
function v(x, y){ return new THREE.Vector2(x - 50, 50 - y); }

/* hacia dónde mira el triángulo con cada pilar: arriba, abajo a la derecha, abajo a la izquierda */
var POSES = [{x: .32, y: 0}, {x: -.16, y: -.5}, {x: -.16, y: .5}];
var VERTICES = [v(50, 6), v(94, 84), v(6, 84)];

export function monta(caja, op){
  op = op || {};
  var lienzo = document.createElement('canvas');
  var render;
  try {
    render = new THREE.WebGLRenderer({canvas: lienzo, antialias: true, alpha: true, powerPreference: 'low-power'});
  } catch(e){ return null; }
  render.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  render.toneMapping = THREE.ACESFilmicToneMapping;
  render.toneMappingExposure = 1.15;

  var escena = new THREE.Scene();
  var pmrem = new THREE.PMREMGenerator(render);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  var camara = new THREE.PerspectiveCamera(30, 1, 1, 1000);
  camara.position.set(0, 0, 250);

  /* grafito mate, como metal oscuro cepillado */
  var grafito = new THREE.MeshStandardMaterial({color: 0x4a4258, metalness: .5, roughness: .55});
  var grafito2 = new THREE.MeshStandardMaterial({color: 0x3a3347, metalness: .45, roughness: .62});
  var canto = new THREE.LineBasicMaterial({color: 0xd92b7b, transparent: true, opacity: .9});
  var bisel = {depth: 9, bevelEnabled: true, bevelThickness: 1.4, bevelSize: 1, bevelSegments: 3, curveSegments: 1};

  var logo = new THREE.Group();
  var gFuera = new THREE.ExtrudeGeometry(aro(VERTICES, 9), bisel);
  var gDentro = new THREE.ExtrudeGeometry(aro([v(50, 30), v(78, 78), v(22, 78)], 6.5), Object.assign({}, bisel, {depth: 7}));
  [gFuera, gDentro].forEach(function(g){ g.translate(0, 0, -g.parameters.options.depth / 2); });
  var fuera = new THREE.Mesh(gFuera, grafito);
  var dentro = new THREE.Mesh(gDentro, grafito2); dentro.position.z = 16;
  var barra = new THREE.Mesh(new THREE.BoxGeometry(26, 6, 8), grafito); barra.position.set(0, 0, 22);
  /* el canto fino: solo las aristas marcadas del triángulo exterior */
  var aristas = new THREE.LineSegments(new THREE.EdgesGeometry(gFuera, 30), canto);
  logo.add(fuera, dentro, barra, aristas);

  /* marca discreta en el vértice del pilar elegido */
  var marca = new THREE.Mesh(new THREE.SphereGeometry(3.4, 24, 16), new THREE.MeshBasicMaterial({color: 0xe85d5a}));
  logo.add(marca);
  logo.position.y = -4;
  escena.add(logo);

  var luz = new THREE.DirectionalLight(0xffffff, 1.8); luz.position.set(-60, 90, 140); escena.add(luz);
  /* luz de contorno fría desde atrás: separa el canto del fondo negro en móviles con poco brillo */
  var contorno = new THREE.DirectionalLight(0xcfc4e6, .9); contorno.position.set(-110, 60, -120); escena.add(contorno);
  var rim = new THREE.DirectionalLight(0xe85d5a, .6); rim.position.set(120, -40, -60); escena.add(rim);

  caja.appendChild(lienzo);
  function mide(){
    var w = caja.clientWidth || 300, h = caja.clientHeight || w;
    render.setSize(w, h, false); camara.aspect = w / h; camara.updateProjectionMatrix();
    pide();
  }

  var obj = {x: POSES[0].x, y: POSES[0].y}, act = {x: obj.x, y: obj.y};
  var pilar = 0, arrastre = null, visible = true, corriendo = false, reloj = new THREE.Clock();
  function colocaMarca(){
    var q = VERTICES[pilar];
    marca.position.set(q.x * .86, q.y * .86 + (pilar === 0 ? -3 : 2), 6);
  }
  colocaMarca();

  /* arrastre horizontal: gira; el vertical se deja al scroll (touch-action: pan-y en el CSS) */
  lienzo.addEventListener('pointerdown', function(e){
    arrastre = {x: e.clientX, y: e.clientY, ry: obj.y, rx: obj.x};
    lienzo.setPointerCapture(e.pointerId); pide();
  });
  lienzo.addEventListener('pointermove', function(e){
    if(!arrastre) return;
    obj.y = Math.max(-1.1, Math.min(1.1, arrastre.ry + (e.clientX - arrastre.x) / 140));
    obj.x = Math.max(-.5, Math.min(.6, arrastre.rx + (e.clientY - arrastre.y) / 260));
    pide();
  });
  function suelta(){
    if(!arrastre) return;
    arrastre = null;
    /* al soltar, se queda mirando al pilar más cercano a donde lo dejaste */
    var mejor = 0, dist = 1e9;
    POSES.forEach(function(p, i){ var d = Math.abs(p.y - obj.y) * 2 + Math.abs(p.x - obj.x); if(d < dist){ dist = d; mejor = i; } });
    if(op.alSoltar) op.alSoltar(mejor); else api.mira(mejor);
  }
  lienzo.addEventListener('pointerup', suelta);
  lienzo.addEventListener('pointercancel', suelta);

  function cuadro(){
    var t = reloj.getElapsedTime();
    var k = op.quieto ? 1 : .08;
    act.x += (obj.x - act.x) * k; act.y += (obj.y - act.y) * k;
    var vaiven = (op.quieto || arrastre) ? 0 : Math.sin(t * .5) * .05;
    giro += (giroObj - giro) * .1;
    logo.rotation.x = act.x + giro * .25; logo.rotation.y = act.y + vaiven + giro;
    render.render(escena, camara);
    var falta = Math.abs(obj.x - act.x) + Math.abs(obj.y - act.y) + Math.abs(giroObj - giro) > .001;
    if(visible && (falta || (!op.quieto && !document.hidden))){ requestAnimationFrame(cuadro); }
    else corriendo = false;
  }
  function pide(){ if(!corriendo && visible){ corriendo = true; requestAnimationFrame(cuadro); } }

  new IntersectionObserver(function(ent){ visible = ent[0].isIntersecting; if(visible) pide(); }).observe(caja);
  /* vivo al bajar: gira un poco según pasa por la pantalla (sin sensor ni permisos) */
  var giro = 0, giroObj = 0;
  if(!op.quieto && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    window.addEventListener('scroll', function(){
      if(!visible || arrastre) return;
      var r = caja.getBoundingClientRect(), vh = window.innerHeight;
      giroObj = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh)) * -.45;
      pide();
    }, {passive: true});
  }
  window.addEventListener('resize', mide);
  mide();
  requestAnimationFrame(function(){ caja.classList.add('listo'); });

  var api = {
    mira: function(i){
      pilar = i; obj.x = POSES[i].x; obj.y = POSES[i].y; colocaMarca(); pide();
    }
  };
  return api;
}
