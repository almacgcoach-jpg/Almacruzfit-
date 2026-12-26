/* Alma Cruz — el logo en 3D de verdad: metal iridiscente que gira y sigue al puntero.
   Se carga solo cuando la sección final está a punto de verse. */
import * as THREE from './vendor/three/three.module.min.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

/* triángulo hueco: el contorno y un agujero hacia dentro del grosor indicado */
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

export function monta(caja){
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lienzo = document.createElement('canvas');
  var render;
  try {
    render = new THREE.WebGLRenderer({canvas: lienzo, antialias: true, alpha: true, powerPreference: 'low-power'});
  } catch(e){ return; }
  render.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  render.toneMapping = THREE.ACESFilmicToneMapping;
  render.toneMappingExposure = 1.05;

  var escena = new THREE.Scene();
  var pmrem = new THREE.PMREMGenerator(render);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  var camara = new THREE.PerspectiveCamera(32, 1, 1, 1000);
  camara.position.set(0, 0, 230);

  var metal = new THREE.MeshPhysicalMaterial({
    color: 0xff3f95, metalness: 0.85, roughness: 0.2,
    clearcoat: 1, clearcoatRoughness: 0.08,
    iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 620]
  });
  var metal2 = metal.clone(); metal2.color = new THREE.Color(0x9b3fe6);
  var bisel = {depth: 9, bevelEnabled: true, bevelThickness: 2.4, bevelSize: 1.6, bevelSegments: 6, curveSegments: 1};

  var logo = new THREE.Group();
  var fuera = new THREE.Mesh(new THREE.ExtrudeGeometry(aro([v(50, 6), v(94, 84), v(6, 84)], 9), bisel), metal);
  var dentro = new THREE.Mesh(new THREE.ExtrudeGeometry(aro([v(50, 30), v(78, 78), v(22, 78)], 6.5), Object.assign({}, bisel, {depth: 7})), metal2);
  dentro.position.z = 16;
  var barra = new THREE.Mesh(new THREE.BoxGeometry(26, 6, 8), metal);
  barra.position.set(0, 0, 22);
  logo.add(fuera, dentro, barra);
  [fuera, dentro].forEach(function(m){ m.geometry.translate(0, 0, -m.geometry.parameters.options.depth / 2); });
  logo.position.y = -4;
  escena.add(logo);

  /* luces de color de la marca: violeta por un lado, coral por el otro */
  var l1 = new THREE.PointLight(0x8b2fd6, 9000, 0, 2); l1.position.set(-120, 60, 90); escena.add(l1);
  var l2 = new THREE.PointLight(0xff5a5f, 7000, 0, 2); l2.position.set(120, -50, 80); escena.add(l2);

  caja.appendChild(lienzo);
  function mide(){
    var w = caja.clientWidth || 300, h = caja.clientHeight || w;
    render.setSize(w, h, false); camara.aspect = w / h; camara.updateProjectionMatrix();
  }
  mide(); window.addEventListener('resize', mide);

  var obj = {x: 0, y: 0}, act = {x: 0, y: 0};
  if(window.matchMedia('(hover: hover) and (pointer: fine)').matches){
    window.addEventListener('pointermove', function(e){
      obj.x = (e.clientX / window.innerWidth - .5) * .9;
      obj.y = (e.clientY / window.innerHeight - .5) * .6;
    }, {passive: true});
  }

  var visible = true, reloj = new THREE.Clock();
  function cuadro(){
    var t = reloj.getElapsedTime();
    act.x += (obj.x - act.x) * .06; act.y += (obj.y - act.y) * .06;
    logo.rotation.y = Math.sin(t * .45) * .55 + act.x;
    logo.rotation.x = Math.sin(t * .3) * .12 + act.y;
    logo.position.y = -4 + Math.sin(t * .9) * 2.5;
    render.render(escena, camara);
    if(visible && !quieto) requestAnimationFrame(cuadro);
  }
  new IntersectionObserver(function(ent){
    var antes = visible; visible = ent[0].isIntersecting;
    if(visible && !antes && !quieto) requestAnimationFrame(cuadro);
  }).observe(caja);
  cuadro();
  requestAnimationFrame(function(){ caja.classList.add('listo'); });
}
