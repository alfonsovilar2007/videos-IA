
// =================== TONI EN 3D (dibujo animado: sombreado toon + contorno azul marino) ===================
const INK3 = '#1F2A44';
const rampa = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 1; const g = c.getContext('2d'); ['#7c7c7c', '#b4b4b4', '#e6e6e6', '#ffffff'].forEach((x, i) => { g.fillStyle = x; g.fillRect(i, 0, 1, 1); }); const t = new THREE.CanvasTexture(c); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; })();
let LUZ_TOON = .5;   // compensa la luz fuerte del sol del escenario
const toon = (color, extra = {}) => { const m = new THREE.MeshToonMaterial({ color, gradientMap: rampa, ...extra }); m.color.multiplyScalar(LUZ_TOON); return m; };
function conContorno(m, grosor = .012) { const o = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: INK3, side: THREE.BackSide })); o.material.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${grosor.toFixed(4)};`); }; o.material.customProgramCacheKey = () => 'tinta' + grosor; o.userData.contorno = true; m.add(o); m.castShadow = true; return m; }
// textura equirectangular de la cabeza: pelo con flequillo en M + cara (en grados: 2048 px = 360°)
function texCabeza(expr = 'neutral') {
  return canvasTex(2048, 1024, (g, w, h) => {
    const D = w / 360, cx = w * .25, cy = h / 2, X = a => cx + a * D, Y = b => cy - b * D;
    g.fillStyle = '#FFEFDA'; g.fillRect(0, 0, w, h);
    // pelo: arriba y por detrás; delante baja en M
    g.fillStyle = '#3E2A20'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0);
    for (let i = 360; i >= 0; i -= 2) { const a = i - 90; const d = Math.abs(((a + 180) % 360 + 360) % 360 - 180); // d = distancia angular al frente
      let lat = d < 70 ? 30 - 6 * Math.exp(-Math.pow(a / 8, 2)) + 5 * Math.exp(-Math.pow((Math.abs(a) - 22) / 14, 2)) : lerp(30, -6, suave((d - 70) / 60)); g.lineTo(X(a), Y(lat)); }
    g.closePath(); g.fill();
    g.strokeStyle = INK3; g.fillStyle = INK3; g.lineCap = 'round'; g.lineJoin = 'round';
    // mejillas
    g.fillStyle = 'rgba(246,160,150,.55)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(X(s * 30), Y(-9), 6 * D, 3 * D, 0, 0, 7); g.fill(); }
    g.fillStyle = INK3;
    // gafas con los ojos dentro
    g.lineWidth = 2 * D; for (const s of [-1, 1]) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X(s * 19), Y(0), 11 * D, 0, 7); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(X(-8), Y(0)); g.lineTo(X(8), Y(0)); g.stroke();
    g.fillStyle = INK3;
    for (const s of [-1, 1]) {
      if (expr === 'eureka') { g.lineWidth = 2 * D; g.beginPath(); g.arc(X(s * 19), Y(-2), 4.5 * D, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      else { const ry = expr === 'sorprendido' ? 6 : 5; g.lineWidth = 1.1 * D; g.beginPath(); g.ellipse(X(s * 19), Y(0), 5 * D, ry * 1.25 * D, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(X(s * 19), Y(0), 3 * D, 3.3 * D, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X(s * 19 + 1), Y(1.2), .8 * D, 0, 7); g.fill(); g.fillStyle = INK3; }
    }
    // cejas
    g.lineWidth = 2 * D; for (const s of [-1, 1]) { const sube = expr === 'sorprendido' ? 3 : expr === 'preocupado' ? 0 : 1; g.beginPath(); if (expr === 'preocupado') { g.moveTo(X(s * 10), Y(15)); g.lineTo(X(s * 24), Y(12)); } else { g.moveTo(X(s * 11), Y(12 + sube)); g.quadraticCurveTo(X(s * 19), Y(16 + sube), X(s * 23), Y(12 + sube)); } g.stroke(); }
    // boca
    if (expr === 'sorprendido') { g.beginPath(); g.ellipse(X(0), Y(-16), 3 * D, 4.4 * D, 0, 0, 7); g.fill(); }
    else if (expr === 'eureka') { g.beginPath(); g.moveTo(X(-9), Y(-12)); g.quadraticCurveTo(X(0), Y(-26), X(9), Y(-12)); g.closePath(); g.fill(); g.fillStyle = '#E8636B'; g.beginPath(); g.ellipse(X(0), Y(-19), 4 * D, 2 * D, 0, 0, 7); g.fill(); }
    else { g.lineWidth = 1.8 * D; g.beginPath(); g.moveTo(X(-5), Y(-14)); g.quadraticCurveTo(X(0), Y(-17), X(5), Y(-14)); g.stroke(); }
  });
}
function crearToni3D() {
  const raiz = new THREE.Group(), cuerpo = new THREE.Group(); raiz.add(cuerpo);
  const PIEL = '#FFEFDA', CAMISA = '#F7F7F2', PANT = '#3C4A63';
  const mPant = toon(PANT), mZap = toon('#2B2B2B'), mCam = toon(CAMISA), mPiel = toon(PIEL);
  // piernas largas y finas, zapatos ovalados
  for (const s of [-1, 1]) {
    const curva = new THREE.CatmullRomCurve3([v3(s * .06, .42, 0), v3(s * .065, .22, 0), v3(s * .085, .05, 0)]);
    cuerpo.add(conContorno(new THREE.Mesh(new THREE.TubeGeometry(curva, 12, .03, 12), mPant), .009));
    const z = conContorno(new THREE.Mesh(new THREE.SphereGeometry(.06, 20, 12), mZap), .009); z.scale.set(1, .42, 1.35); z.position.set(s * .095, .028, .025); cuerpo.add(z);
  }
  // torso trapecio (más ancho abajo), camisa blanca
  const torso = conContorno(new THREE.Mesh(new THREE.LatheGeometry([v3(0, -.18, 0), v3(.15, -.18, 0), v3(.163, -.17, 0), v3(.166, -.15, 0), v3(.135, .15, 0), v3(.125, .175, 0), v3(.1, .185, 0), v3(0, .19, 0)].map(p => new THREE.Vector2(p.x, p.y)), 48), mCam), .011); torso.scale.z = .68; torso.position.y = .56; cuerpo.add(torso);
  const corbata = conContorno(new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), toon('#5B8BD9')), .25); corbata.scale.set(.032, .14, .01); corbata.position.set(0, .6, .1); corbata.rotation.x = -.06; cuerpo.add(corbata);
  const bolsillo = conContorno(new THREE.Mesh(new THREE.BoxGeometry(.05, .055, .012), toon('#E6E1D8')), .005); bolsillo.position.set(.08, .63, .095); bolsillo.rotation.y = .25; cuerpo.add(bolsillo);
  for (const dx of [-.01, .01]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.0055, .0055, .05, 6), toon('#D9534F')); b.position.set(.08 + dx, .67, .1); cuerpo.add(b); }
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(.035, .04, .1, 12), mPiel); cuello.position.y = .74; cuerpo.add(cuello);
  // cabeza de judía, grande (pelo y cara pintados en la textura)
  const cabeza = new THREE.Group(); cabeza.position.y = .99; cuerpo.add(cabeza);
  const texs = {}; for (const ex of ['neutral', 'sorprendido', 'eureka', 'preocupado']) texs[ex] = texCabeza(ex);
  const mCab = toon('#ffffff', { map: texs.neutral }); mCab.color.setScalar(LUZ_TOON * 1.15);
  const craneo = conContorno(new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), mCab), .065); craneo.scale.set(.2, .245, .17); cabeza.add(craneo);
  // volumen de pelo por encima (un poco de relieve)
  // brazos de fideo y manos redondas
  const brazos = [-1, 1].map(s => { const mano = conContorno(new THREE.Mesh(new THREE.SphereGeometry(.042, 18, 12), mPiel), .009); cuerpo.add(mano); return { s, malla: null, mano }; });
  function ponerBrazo(b, pts) { if (b.malla) { cuerpo.remove(b.malla); b.malla.geometry.dispose(); } b.malla = conContorno(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .024, 10), mCam), .009); cuerpo.add(b.malla); b.mano.position.copy(pts[pts.length - 1]); }
  const POSES = {
    reposo: s => [v3(s * .12, .7, 0), v3(s * .19, .55, .01), v3(s * .2, .4, .03)],
    sujeta: s => [v3(s * .12, .7, 0), v3(s * .17, .56, .08), v3(s * .045, .5, .15)],
    arriba: s => [v3(s * .12, .7, 0), v3(s * .22, .86, .02), v3(s * .2, 1.12, .04)],
  };
  let poseAct = '';
  raiz.userData = {
    pose(nombre, expr = 'neutral', t = 0) { if (nombre !== poseAct) { brazos.forEach(b => ponerBrazo(b, POSES[nombre](b.s))); poseAct = nombre; } mCab.map = texs[expr]; cuerpo.position.y = Math.abs(Math.sin(t * 6)) * .01; cabeza.rotation.z = Math.sin(t * 1.3) * .05; cabeza.rotation.x = Math.sin(t * .9) * .03; },
    manos: nombre => nombre === 'arriba' ? v3(0, 1.29, .06) : v3(0, .53, .2),
  };
  raiz.userData.pose('reposo');
  return raiz;
}
