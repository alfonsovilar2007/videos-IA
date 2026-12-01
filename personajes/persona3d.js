
// =================== PERSONAJES EN 3D (dibujo animado: sombreado toon + contorno azul marino) ===================
const INK3 = '#1F2A44';
const rampa = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 1; const g = c.getContext('2d'); ['#7c7c7c', '#b4b4b4', '#e6e6e6', '#ffffff'].forEach((x, i) => { g.fillStyle = x; g.fillRect(i, 0, 1, 1); }); const t = new THREE.CanvasTexture(c); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; })();
function conContorno(m, grosor = .012) { const o = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: INK3, side: THREE.BackSide })); o.material.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${grosor.toFixed(4)};`); }; o.material.customProgramCacheKey = () => 'tinta' + grosor; o.userData.contorno = true; m.add(o); m.castShadow = true; return m; }
// textura equirectangular de la cabeza (2048 px = 360°): pelo + cara
function texCabeza(expr, o) {
  return canvasTex(2048, 1024, (g, w, h) => {
    const D = w / 360, cx = w * .25, cy = h / 2, X = a => cx + a * D, Y = b => cy - b * D;
    g.fillStyle = o.piel; g.fillRect(0, 0, w, h);
    g.fillStyle = o.pelo; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0);
    for (let i = 360; i >= 0; i -= 2) { const a = i - 90; const d = Math.abs(((a + 180) % 360 + 360) % 360 - 180);
      let lat = d < 70 ? 30 - 6 * Math.exp(-Math.pow(a / 8, 2)) + 5 * Math.exp(-Math.pow((Math.abs(a) - 22) / 14, 2)) : lerp(30, o.peloLargo ? -40 : -6, suave((d - 70) / 60));
      if (o.gorro && d < 70) lat = 34; g.lineTo(X(a), Y(lat)); }
    g.closePath(); g.fill();
    g.strokeStyle = INK3; g.fillStyle = INK3; g.lineCap = 'round'; g.lineJoin = 'round';
    g.fillStyle = o.resfriado ? 'rgba(240,120,110,.6)' : 'rgba(246,160,150,.55)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(X(s * 30), Y(-9), 6 * D, 3 * D, 0, 0, 7); g.fill(); }
    const ex = o.gafas ? 19 : 15;
    if (o.gafas) { g.lineWidth = 2 * D; for (const s of [-1, 1]) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X(s * ex), Y(0), 11 * D, 0, 7); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(X(-8), Y(0)); g.lineTo(X(8), Y(0)); g.stroke(); }
    g.fillStyle = INK3;
    for (const s of [-1, 1]) {
      if (expr === 'eureka') { g.lineWidth = 2 * D; g.beginPath(); g.arc(X(s * ex), Y(-2), 4.5 * D, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      else { const ry = expr === 'sorprendido' ? 6 : 5; if (o.gafas || expr === 'sorprendido') { g.lineWidth = 1.1 * D; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(X(s * ex), Y(0), 5 * D, ry * 1.25 * D, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK3; }
        g.beginPath(); g.ellipse(X(s * ex), Y(0), 3 * D, 3.3 * D, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X(s * ex + 1), Y(1.2), .8 * D, 0, 7); g.fill(); g.fillStyle = INK3;
        if (expr === 'cansado') { g.fillStyle = o.piel; g.fillRect(X(s * ex) - 7 * D, Y(9), 14 * D, 9 * D); g.lineWidth = 1.6 * D; g.beginPath(); g.moveTo(X(s * ex - 5.5), Y(0.2)); g.lineTo(X(s * ex + 5.5), Y(0.2)); g.stroke(); g.fillStyle = INK3; } }
    }
    g.lineWidth = 2 * D; for (const s of [-1, 1]) { const sube = expr === 'sorprendido' ? 3 : expr === 'preocupado' || expr === 'cansado' ? 0 : 1; g.beginPath(); if (expr === 'preocupado' || expr === 'cansado') { g.moveTo(X(s * (ex - 9)), Y(15)); g.lineTo(X(s * (ex + 5)), Y(11)); } else { g.moveTo(X(s * (ex - 7)), Y(14 + sube)); g.quadraticCurveTo(X(s * ex), Y(18 + sube), X(s * (ex + 7)), Y(14 + sube)); } g.stroke(); }
    if (o.resfriado) { g.fillStyle = '#E86A5E'; g.beginPath(); g.ellipse(X(0), Y(-6), 4.5 * D, 3.6 * D, 0, 0, 7); g.fill(); g.lineWidth = 1 * D; g.stroke(); g.fillStyle = INK3; }
    if (o.bigote) { g.fillStyle = o.pelo; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X(0), Y(-11)); g.quadraticCurveTo(X(s * 7), Y(-8), X(s * 12), Y(-13)); g.quadraticCurveTo(X(s * 7), Y(-12.5), X(0), Y(-13)); g.fill(); } g.fillStyle = INK3; }
    const mb = o.bigote ? -4 : 0;
    if (expr === 'sorprendido') { g.beginPath(); g.ellipse(X(0), Y(-16 + mb), 3 * D, 4.4 * D, 0, 0, 7); g.fill(); }
    else if (expr === 'eureka') { g.beginPath(); g.moveTo(X(-9), Y(-12 + mb)); g.quadraticCurveTo(X(0), Y(-26 + mb), X(9), Y(-12 + mb)); g.closePath(); g.fill(); g.fillStyle = '#E8636B'; g.beginPath(); g.ellipse(X(0), Y(-19 + mb), 4 * D, 2 * D, 0, 0, 7); g.fill(); }
    else if (expr === 'cansado' || expr === 'preocupado') { g.lineWidth = 1.8 * D; g.beginPath(); g.moveTo(X(-5), Y(-16 + mb)); g.quadraticCurveTo(X(0), Y(-13 + mb), X(5), Y(-16 + mb)); g.stroke(); }
    else { g.lineWidth = 1.8 * D; g.beginPath(); g.moveTo(X(-5), Y(-14 + mb)); g.quadraticCurveTo(X(0), Y(-17 + mb), X(5), Y(-14 + mb)); g.stroke(); }
  });
}
function crearPersona3D(op = {}) {
  const o = Object.assign({ piel: '#FFEFDA', pelo: '#3E2A20', camisa: '#F7F7F2', pant: '#3C4A63', gafas: true, corbata: '#5B8BD9', bolsillo: true, piernas: true, peloLargo: false, gorro: null, bigote: false, resfriado: false, rizos: false }, op);
  const raiz = new THREE.Group(), cuerpo = new THREE.Group(); raiz.add(cuerpo);
  const mats = []; const toon = (color, extra = {}) => { const m = new THREE.MeshToonMaterial({ color, gradientMap: rampa, ...extra }); m.userData.base = m.color.clone(); mats.push(m); return m; };
  const mCam = toon(o.camisa), mPiel = toon(o.piel);
  if (o.piernas) { const mPant = toon(o.pant), mZap = toon('#2B2B2B');
    for (const s of [-1, 1]) { const curva = new THREE.CatmullRomCurve3([v3(s * .06, .42, 0), v3(s * .065, .22, 0), v3(s * .085, .05, 0)]); cuerpo.add(conContorno(new THREE.Mesh(new THREE.TubeGeometry(curva, 12, .03, 12), mPant), .009)); const z = conContorno(new THREE.Mesh(new THREE.SphereGeometry(.06, 20, 12), mZap), .009); z.scale.set(1, .42, 1.35); z.position.set(s * .095, .028, .025); cuerpo.add(z); } }
  const torso = conContorno(new THREE.Mesh(new THREE.LatheGeometry([[0, -.18], [.15, -.18], [.163, -.17], [.166, -.15], [.135, .15], [.125, .175], [.1, .185], [0, .19]].map(p => new THREE.Vector2(p[0], p[1])), 48), mCam), .011); torso.scale.z = .68; torso.position.y = .56; cuerpo.add(torso);
  if (o.corbata) { const c = conContorno(new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), toon(o.corbata)), .25); c.scale.set(.032, .14, .01); c.position.set(0, .6, .1); c.rotation.x = -.06; cuerpo.add(c); }
  else { for (let i = 0; i < 3; i++) { const b = conContorno(new THREE.Mesh(new THREE.SphereGeometry(.012, 10, 8), toon('#d8d0c0')), .004); b.position.set(0, .68 - i * .08, .1 + i * .004); cuerpo.add(b); } const cue = conContorno(new THREE.Mesh(new THREE.TorusGeometry(.07, .02, 8, 24), mCam), .006); cue.rotation.x = Math.PI / 2; cue.position.y = .74; cuerpo.add(cue); }
  if (o.bolsillo) { const b = conContorno(new THREE.Mesh(new THREE.BoxGeometry(.05, .055, .012), toon('#E6E1D8')), .005); b.position.set(.08, .63, .095); b.rotation.y = .25; cuerpo.add(b); for (const dx of [-.01, .01]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.0055, .0055, .05, 6), toon('#D9534F')); p.position.set(.08 + dx, .67, .1); cuerpo.add(p); } }
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(.035, .04, .1, 12), mPiel); cuello.position.y = .74; cuerpo.add(cuello);
  const cabeza = new THREE.Group(); cabeza.position.y = .99; cuerpo.add(cabeza);
  const texs = {}; for (const ex of ['neutral', 'sorprendido', 'eureka', 'preocupado', 'cansado']) texs[ex] = texCabeza(ex, o);
  const mCab = toon('#ffffff', { map: texs.neutral }); mCab.userData.base.setScalar(1.15);
  const craneo = conContorno(new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), mCab), .065); craneo.scale.set(.2, .245, .17); cabeza.add(craneo);
  if (o.rizos) { const mPelo = toon(o.pelo); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const r = conContorno(new THREE.Mesh(new THREE.SphereGeometry(.055, 14, 10), mPelo), .01); r.position.set(s * (.185 + (i % 2) * .02), -.02 - i * .07, -.04 - (i % 2) * .03); cabeza.add(r); } for (let i = 0; i < 5; i++) { const r = conContorno(new THREE.Mesh(new THREE.SphereGeometry(.06, 14, 10), mPelo), .01); r.position.set((i - 2) * .07, -.1 - Math.abs(i - 2) * .02, -.16); cabeza.add(r); } }
  if (o.gorro) { const gm = toon(o.gorro); const gor = new THREE.Group(); gor.position.set(0, .17, -.01); gor.rotation.set(-.25, 0, -.35); cabeza.add(gor); const cono = conContorno(new THREE.Mesh(new THREE.ConeGeometry(.19, .4, 32, 1, true), gm), .01); cono.position.y = .16; cono.material.side = THREE.DoubleSide; gor.add(cono); const borde = conContorno(new THREE.Mesh(new THREE.TorusGeometry(.18, .035, 10, 32), toon('#f4efe6')), .008); borde.rotation.x = Math.PI / 2; borde.position.y = -.03; gor.add(borde); const bola = conContorno(new THREE.Mesh(new THREE.SphereGeometry(.045, 14, 10), toon('#f4efe6')), .008); bola.position.y = .37; gor.add(bola); }
  const brazos = [-1, 1].map(s => { const mano = conContorno(new THREE.Mesh(new THREE.SphereGeometry(.042, 18, 12), mPiel), .009); cuerpo.add(mano); return { s, malla: null, mano }; });
  function ponerBrazo(b, pts) { if (b.malla) { cuerpo.remove(b.malla); b.malla.geometry.dispose(); } b.malla = conContorno(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .024, 10), mCam), .009); cuerpo.add(b.malla); b.mano.position.copy(pts[pts.length - 1]); }
  const H0 = s => v3(s * .12, .7, 0);
  const POSES = {
    reposo: s => [H0(s), v3(s * .19, .55, .01), v3(s * .2, .4, .03)],
    sujeta: s => [H0(s), v3(s * .17, .56, .08), v3(s * .045, .5, .15)],
    arriba: s => [H0(s), v3(s * .22, .86, .02), v3(s * .2, 1.12, .04)],
    manosCara: s => [H0(s), v3(s * .2, .7, .1), v3(s * .2, .95, .12)],
    corazon: s => s > 0 ? [H0(s), v3(s * .19, .55, .01), v3(s * .2, .4, .03)] : [H0(s), v3(-.17, .56, .12), v3(-.04, .64, .14)],
    cama: s => [H0(s), v3(s * .18, .55, .08), v3(s * .1, .48, .22)],
    senala: s => s > 0 ? [H0(s), v3(.2, .72, .15), v3(.22, .8, .36)] : [H0(s), v3(-.18, .55, .08), v3(-.1, .48, .22)],
  };
  let poseAct = '';
  raiz.userData = {
    pose(nombre, expr = 'neutral', t = 0, bote = true) { if (nombre !== poseAct) { brazos.forEach(b => ponerBrazo(b, POSES[nombre](b.s))); poseAct = nombre; } mCab.map = texs[expr]; cuerpo.position.y = bote ? Math.abs(Math.sin(t * 6)) * .01 : 0; cabeza.rotation.z = Math.sin(t * 1.3) * .05; cabeza.rotation.x = Math.sin(t * .9) * .03; },
    luz(k) { mats.forEach(m => m.color.copy(m.userData.base).multiplyScalar(k)); },
    cabeza, cuerpo,
  };
  raiz.userData.pose('reposo'); raiz.userData.luz(.5);
  return raiz;
}
const crearToni3D = () => crearPersona3D({});
const crearHuygens3D = () => crearPersona3D({ camisa: '#F3EEE2', corbata: null, bolsillo: false, gafas: false, piernas: false, pelo: '#4a3222', peloLargo: true, rizos: true, gorro: '#C8473E', bigote: true, resfriado: true });
