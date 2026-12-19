// AR Strike — camada 3D: AK-47 em primeira pessoa (estilo CoD) + capacete e colete 3D sobre os inimigos.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/* ---------- texturas procedurais ---------- */
function tex(w, h, paint, repeat = [1, 1]){
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 4;
  return t;
}
function speckle(x, w, h, n, cols, size = 1.5){ for(let i=0;i<n;i++){ x.fillStyle = cols[i % cols.length]; x.fillRect(Math.random()*w, Math.random()*h, Math.random()*size + .5, Math.random()*size + .5); } }
const woodTex = tex(512, 128, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8a4219'); g.addColorStop(.5, '#6d3010'); g.addColorStop(1, '#4f200a');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  for(let i=0;i<70;i++){
    const y0 = Math.random()*h, amp = 2 + Math.random()*6, fr = .006 + Math.random()*.02, ph = Math.random()*6;
    x.strokeStyle = Math.random() < .7 ? `rgba(40,15,3,${.15 + Math.random()*.3})` : `rgba(190,110,50,${.08 + Math.random()*.15})`;
    x.lineWidth = .6 + Math.random()*1.8; x.beginPath();
    for(let X=0; X<=w; X+=6) x.lineTo(X, y0 + Math.sin(X*fr + ph)*amp + Math.sin(X*fr*3.1)*amp*.3);
    x.stroke();
  }
  speckle(x, w, h, 1500, ['rgba(30,10,0,.25)', 'rgba(255,200,140,.06)']);
});
const metalTex = tex(256, 256, (x, w, h) => { x.fillStyle = '#3a3c3f'; x.fillRect(0, 0, w, h); speckle(x, w, h, 6000, ['rgba(0,0,0,.25)', 'rgba(255,255,255,.07)', 'rgba(90,80,70,.15)']); });
const fabricTex = tex(256, 256, (x, w, h) => {
  x.fillStyle = '#4a4e3a'; x.fillRect(0, 0, w, h);
  const cam = ['#5c5a40', '#3a3d2c', '#6b6449', '#2f3226', '#55583f'];
  for(let i=0;i<60;i++){ x.fillStyle = cam[i % cam.length]; x.beginPath(); const cx = Math.random()*w, cy = Math.random()*h, r = 8 + Math.random()*26;
    for(let a=0;a<6.28;a+=.6) x.lineTo(cx + Math.cos(a)*r*(.6 + Math.random()*.6), cy + Math.sin(a)*r*(.6 + Math.random()*.6)); x.fill(); }
  for(let y=0;y<h;y+=2){ x.fillStyle = `rgba(0,0,0,${y % 4 ? .05 : .1})`; x.fillRect(0, y, w, 1); }
  speckle(x, w, h, 3000, ['rgba(0,0,0,.18)', 'rgba(255,255,255,.04)']);
}, [2, 2]);
const gearTex = tex(256, 256, (x, w, h) => {
  x.fillStyle = '#4d5239'; x.fillRect(0, 0, w, h);
  for(let y=0;y<h;y+=2) for(let X=(y/2)%2*2; X<w; X+=4){ x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(X, y, 2, 1); }
  speckle(x, w, h, 4000, ['rgba(0,0,0,.2)', 'rgba(255,255,230,.05)']);
});
const gloveTex = tex(128, 128, (x, w, h) => { x.fillStyle = '#1d1e1f'; x.fillRect(0, 0, w, h); speckle(x, w, h, 2500, ['rgba(255,255,255,.05)', 'rgba(0,0,0,.4)']); });
function flameTex(){
  return tex(128, 128, (x, w, h) => {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,235,1)'); g.addColorStop(.18, 'rgba(255,225,140,.95)'); g.addColorStop(.45, 'rgba(255,140,30,.55)'); g.addColorStop(1, 'rgba(255,80,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'lighter';
    for(let i=0;i<7;i++){ const a = i/7*6.28 + Math.random()*.3; x.strokeStyle = 'rgba(255,220,150,.55)'; x.lineWidth = 3 + Math.random()*4;
      x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.cos(a)*(40 + Math.random()*22), 64 + Math.sin(a)*(40 + Math.random()*22)); x.stroke(); }
  });
}

/* ---------- materiais ---------- */
const M = {
  steel: new THREE.MeshStandardMaterial({ color: 0x2e3033, map: metalTex, metalness: .85, roughness: .42 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x1a1b1d, map: metalTex, metalness: .8, roughness: .5 }),
  wood: new THREE.MeshStandardMaterial({ map: woodTex, roughness: .5, metalness: 0 }),
  bakelite: new THREE.MeshStandardMaterial({ color: 0x7a3216, roughness: .38, metalness: .05 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xd2a64e, metalness: .95, roughness: .28 }),
  glove: new THREE.MeshStandardMaterial({ map: gloveTex, roughness: .85, metalness: 0 }),
  knuckle: new THREE.MeshStandardMaterial({ color: 0x2a2b2c, roughness: .6, metalness: .1 }),
  sleeve: new THREE.MeshStandardMaterial({ map: fabricTex, roughness: .95, metalness: 0 }),
  gear: new THREE.MeshStandardMaterial({ map: gearTex, roughness: .92, metalness: 0 }),
  gearDark: new THREE.MeshStandardMaterial({ color: 0x2c2f22, roughness: .9 }),
  helmet: new THREE.MeshStandardMaterial({ map: gearTex, color: 0xb8bc98, roughness: .75, metalness: .05 }),
  tan: new THREE.MeshStandardMaterial({ color: 0x9c8a62, roughness: .9 }),
};

/* ---------- helpers de geometria ---------- */
const box = (w, h, d, mat, r = .004, seg = 2) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w/2 - 1e-4, h/2 - 1e-4, d/2 - 1e-4)), mat);
const cyl = (r, len, mat, seg = 20) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat); return m; };
function extr(build, depth, mat, bevel = .004){
  const s = new THREE.Shape(); build(s);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 16 });
  g.translate(0, 0, -depth/2); g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
const poly = pts => s => pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
function at(m, x, y, z = 0, rx = 0, ry = 0, rz = 0){ m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; }
function limb(from, to, r0, r1, mat){
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), d = b.clone().sub(a), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 18), mat);
  m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}

/* ---------- AK-47 (comprimento ao longo de +X, cano em +X) ---------- */
function buildAK(){
  const g = new THREE.Group();
  // receptor e tampa
  g.add(at(box(.28, .062, .044, M.steel, .006), .02, 0));
  g.add(at(box(.25, .026, .042, M.dark, .012), .025, .036));
  g.add(at(box(.012, .03, .046, M.dark, .004), .155, .036));                       // trava da tampa
  g.add(at(box(.05, .028, .03, M.dark, .004), .17, .042));                          // alça de mira
  g.add(at(box(.035, .006, .026, M.steel, .002), .18, .059, 0, 0, 0, -.12));       // folha da mira
  // lado direito: alavanca seletora, janela de ejeção, manete
  g.add(at(box(.15, .012, .004, M.steel, .002), .02, .012, .0245, 0, 0, -.06));
  g.add(at(box(.075, .018, .002, new THREE.MeshStandardMaterial({ color: 0x050505, roughness: .9 })), .075, .022, .0228));
  const charge = new THREE.Group(); charge.add(at(cyl(.0045, .03, M.steel), 0, 0, .015, Math.PI/2)); charge.add(at(new THREE.Mesh(new THREE.SphereGeometry(.0065, 16, 12), M.steel), 0, 0, .031));
  charge.position.set(.12, .026, .02); g.add(charge);
  // rebites
  for(const [x, y] of [[-.08, -.02], [.1, -.02], [-.04, .015], [.06, .015]]) g.add(at(cyl(.003, .002, M.dark, 10), x, y, .0232, Math.PI/2));
  // guarda-mão inferior e superior (madeira)
  g.add(at(box(.2, .052, .056, M.wood, .018, 4), .27, -.006));
  for(const x of [.2, .24, .28]) g.add(at(box(.012, .03, .058, M.wood, .004), x, -.03));
  g.add(at(box(.16, .028, .04, M.wood, .012, 3), .265, .045));
  g.add(at(box(.012, .056, .06, M.steel, .003), .372, .002));                       // retentor do guarda-mão
  // bloco de gás, tubo, cano, massa e freio de boca
  g.add(at(cyl(.011, .06, M.steel), .4, .045, 0, 0, 0, Math.PI/2));
  g.add(at(box(.03, .055, .03, M.dark, .006), .43, .022));
  g.add(at(cyl(.0095, .2, M.steel), .47, 0, 0, 0, 0, Math.PI/2));
  g.add(at(cyl(.0035, .17, M.dark, 8), .455, -.018, 0, 0, 0, Math.PI/2));          // vareta
  g.add(at(box(.022, .03, .024, M.dark, .005), .525, .012));
  g.add(at(box(.004, .03, .004, M.dark, .001), .526, .04));                          // massa de mira
  g.add(at(box(.016, .02, .003, M.dark, .001), .526, .038, .011)); g.add(at(box(.016, .02, .003, M.dark, .001), .526, .038, -.011));
  const brake = cyl(.0135, .045, M.dark); at(brake, .595, 0, 0, 0, 0, Math.PI/2); g.add(brake);
  g.add(at(box(.03, .006, .03, new THREE.MeshStandardMaterial({ color: 0x0a0a0a })), .6, .011));
  // coronha
  g.add(extr(poly([[-.12, .028], [-.39, -.005], [-.392, -.105], [-.33, -.11], [-.12, -.028]]), .036, M.wood, .007));
  g.add(at(box(.008, .1, .044, M.dark, .003), -.396, -.055, 0, 0, 0, .03));
  // empunhadura
  g.add(extr(poly([[-.06, -.03], [-.025, -.03], [-.052, -.135], [-.09, -.138]]), .03, M.bakelite, .007));
  // guarda-mato e gatilho
  const tg = new THREE.Mesh(new THREE.TorusGeometry(.024, .0028, 8, 24, Math.PI), M.steel); at(tg, .0, -.031, 0, 0, 0, Math.PI); g.add(tg);
  g.add(at(box(.004, .022, .006, M.steel, .001), -.002, -.04, 0, 0, 0, .25));
  // pente curvo
  const mag = new THREE.Group();
  mag.add(extr(s => { s.moveTo(.03, -.028); s.lineTo(.092, -.028); s.quadraticCurveTo(.1, -.15, .17, -.245); s.lineTo(.122, -.265); s.quadraticCurveTo(.052, -.16, .03, -.028); }, .026, M.bakelite, .003));
  for(let i=0;i<5;i++){ const k = .25 + i*.15; mag.add(at(box(.05, .006, .03, M.bakelite, .002), .07 + k*.07, -.06 - k*.17, 0, 0, 0, .25 + k*.5)); }
  g.add(mag);
  const muzzle = new THREE.Object3D(); muzzle.position.set(.625, 0, 0); g.add(muzzle);
  const port = new THREE.Object3D(); port.position.set(.075, .025, .03); g.add(port);
  return { g, mag, charge, muzzle, port };
}

/* ---------- mãos e braços (estilo CoD) ---------- */
function buildArms(){
  const g = new THREE.Group();
  // mão direita na empunhadura
  g.add(at(box(.07, .06, .052, M.glove, .02, 3), -.065, -.08, .004, 0, 0, -.35));
  g.add(at(box(.055, .022, .056, M.knuckle, .009), -.04, -.06, .006, 0, 0, -.3));
  g.add(at(box(.024, .05, .02, M.glove, .009), -.028, -.05, .03, 0, 0, .5));        // polegar
  g.add(at(box(.035, .012, .014, M.glove, .005), -.012, -.041, -.012, 0, 0, -.1));   // indicador no gatilho
  g.add(limb([-.09, -.11, .01], [-.42, -.36, .14], .034, .042, M.glove));
  g.add(limb([-.12, -.13, .02], [-.62, -.5, .22], .046, .06, M.sleeve));
  // mão esquerda no guarda-mão
  g.add(at(box(.085, .05, .075, M.glove, .022, 3), .27, -.045, 0));
  g.add(at(box(.07, .03, .012, M.knuckle, .005), .275, -.02, .032));
  for(let i=0;i<4;i++) g.add(at(box(.016, .045, .014, M.glove, .006), .245 + i*.018, -.012, .034, .3, 0, 0));
  g.add(at(box(.016, .04, .014, M.glove, .006), .29, -.012, -.035, -.3, 0, 0));
  g.add(limb([.25, -.06, -.02], [.0, -.36, -.3], .033, .04, M.glove));
  g.add(limb([.22, -.09, -.04], [-.2, -.55, -.42], .044, .058, M.sleeve));
  return g;
}

/* ---------- capacete (raio da cabeça = 1, frente em +Z) ---------- */
function buildHelmet(){
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(1.1, 36, 18, 0, Math.PI*2, 0, Math.PI*.5), M.helmet), 0, .25, 0, -.12));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1, .055, 10, 48), M.gearDark); at(rim, 0, .25, 0, Math.PI/2 - .12); g.add(rim);
  g.add(at(box(.42, .3, .14, M.dark, .05), 0, .75, .95, -.5));                    // suporte de visão noturna
  g.add(at(box(.2, .12, .1, M.steel, .03), 0, .65, 1.03, -.5));
  for(const s of [-1, 1]){ const r = box(.95, .14, .1, M.dark, .04); at(r, s*1.05, .42, -.05, 0, Math.PI/2, s*.12); g.add(r); }
  g.add(at(box(.55, .04, .5, M.tan, .02), 0, 1.22, -.05, -.12));                   // velcro
  g.add(at(box(.5, .03, .22, M.gearDark, .01), 0, 1.0, -.82, .85));                // contrapeso
  return g;
}
/* ---------- colete plate carrier (largura = ombros, topo nos ombros) ---------- */
function buildVest(){
  const g = new THREE.Group();
  g.add(at(box(.96, .74, .16, M.gear, .07, 4), 0, -.4, 0));
  for(const s of [-1, 1]){ g.add(at(box(.2, .26, .13, M.gear, .05), s*.33, -.03, -.01)); g.add(at(box(.17, .38, .15, M.gearDark, .05), s*.53, -.5, -.03)); }
  for(const y of [-.2, -.3, -.4]) g.add(at(box(.86, .014, .01, M.gearDark, .003), 0, y, .085));
  for(let i=-1;i<=1;i++){ g.add(at(box(.21, .25, .12, M.gear, .04), i*.25, -.6, .11)); g.add(at(box(.22, .08, .13, M.gearDark, .03), i*.25, -.5, .12)); }
  g.add(at(box(.3, .14, .06, M.gearDark, .03), -.12, -.27, .1));
  g.add(at(box(.15, .1, .02, M.tan, .01), .26, -.2, .095));
  g.add(at(box(.1, .05, .03, M.steel, .01), -.12, -.18, .135));
  return g;
}

/* ---------- cena ---------- */
export function createView(canvas, opts = {}){
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.autoClear = false;
  const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;

  // arma
  const scene = new THREE.Scene(); scene.environment = env;
  const cam = new THREE.PerspectiveCamera(52, 1, .01, 10);
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a2c20, .7));
  const key = new THREE.DirectionalLight(0xfff1dc, 2.2); key.position.set(-.6, 1.2, .8); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fc4ff, 1.2); rim.position.set(1, .4, -1); scene.add(rim);
  const rig = new THREE.Group(); scene.add(rig);
  const ak = buildAK(), arms = buildArms();
  const weapon = new THREE.Group(); weapon.add(ak.g, arms); weapon.rotation.set(0, Math.PI/2, 0);
  const holder = new THREE.Group(); holder.add(weapon); rig.add(holder);
  const BASE = Object.assign({ x: .14, y: -.165, z: -.23, yaw: .07, pitch: .03 }, opts);

  // clarão do disparo
  const flash = new THREE.Group(); ak.muzzle.add(flash);
  const fMat = new THREE.SpriteMaterial({ map: flameTex(), color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const fSprite = new THREE.Sprite(fMat); fSprite.scale.set(.16, .16, 1); flash.add(fSprite);
  const coneMat = new THREE.MeshBasicMaterial({ map: flameTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const cone = new THREE.Mesh(new THREE.PlaneGeometry(.26, .09), coneMat); cone.position.x = .11; flash.add(cone);
  const cone2 = cone.clone(); cone2.rotation.x = Math.PI/2; flash.add(cone2);
  const fLight = new THREE.PointLight(0xffa040, 0, 1.6, 1.5); ak.muzzle.add(fLight);
  flash.visible = false;

  // cápsulas
  const caseGeo = new THREE.CylinderGeometry(.0058, .0058, .039, 12), cases = [];
  for(let i=0;i<14;i++){ const m = new THREE.Mesh(caseGeo, M.brass); m.visible = false; scene.add(m); cases.push({ m, v: new THREE.Vector3(), w: new THREE.Vector3(), t: 0 }); }
  let caseIdx = 0;

  // armaduras (câmera ortográfica em pixels)
  const ascene = new THREE.Scene(); ascene.environment = env;
  const ocam = new THREE.OrthographicCamera(0, 1, 0, -1, -5000, 5000);
  ascene.add(new THREE.HemisphereLight(0xe8eeff, 0x302820, .9));
  const akey = new THREE.DirectionalLight(0xffffff, 2); akey.position.set(-.5, 1, 1); ascene.add(akey);
  const helmetProto = buildHelmet(), vestProto = buildVest();
  const gear = new Map();

  let W = 1, H = 1, recoil = 0, recoilRot = 0, recoilYaw = 0, flashUntil = 0, reloadStart = 0, reloadDur = 0;
  const v3 = new THREE.Vector3(), q = new THREE.Quaternion();

  function resize(w, h, dpr){
    W = w; H = h; renderer.setPixelRatio(Math.min(dpr, 2)); renderer.setSize(w, h, false);
    cam.aspect = w/h; cam.fov = w < h ? 62 : 50; cam.updateProjectionMatrix();
    ocam.left = 0; ocam.right = w; ocam.top = 0; ocam.bottom = -h; ocam.updateProjectionMatrix();
    rig.scale.setScalar(w < h ? .9 : 1);
  }
  function fire(now){
    recoil = Math.min(recoil + .028, .06); recoilRot = Math.min(recoilRot + .05, .14); recoilYaw += (Math.random() - .5) * .02;
    flashUntil = now + 45; flash.rotation.x = Math.random()*Math.PI; fSprite.scale.setScalar(.12 + Math.random()*.1); fMat.rotation = Math.random()*6.28;
    const c = cases[caseIdx++ % cases.length];
    scene.updateMatrixWorld(true); ak.port.getWorldPosition(c.m.position);
    c.v.set(1.1 + Math.random()*.5, .9 + Math.random()*.4, -.15 - Math.random()*.2);
    c.w.set(Math.random()*20, Math.random()*20, Math.random()*20); c.t = now; c.m.visible = true;
  }
  function reload(now, ms){ reloadStart = now; reloadDur = ms; }
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a)/(b - a))); return t*t*(3 - 2*t); };

  function syncGear(tracks, now){
    const seen = new Set();
    for(const t of tracks){
      seen.add(t.id);
      let e = gear.get(t.id);
      if(!e){ e = { h: helmetProto.clone(), v: vestProto.clone(), fly: null }; ascene.add(e.h, e.v); gear.set(t.id, e); }
      const P = t.P, dead = t.state === 'dead';
      // capacete
      if(e.fly){
        const dt = (now - e.fly.t)/1000; e.h.visible = dt < 1.2;
        e.h.position.set(e.fly.x + e.fly.vx*dt, -(e.fly.y + e.fly.vy*dt + 900*dt*dt), 0); e.h.rotation.z += .2; e.h.rotation.x += .15;
        if(t.helm > 0 && dt > 1.2) e.fly = null;
      } else if(t.helm > 0 && !dead && P){
        const le = P[7], re = P[8], nose = P[0];
        let a = Math.atan2(re.y - le.y, re.x - le.x); if(a > Math.PI/2) a -= Math.PI; if(a < -Math.PI/2) a += Math.PI;
        const mx = (le.x + re.x)/2, half = Math.max(8, Math.hypot(re.x - le.x, re.y - le.y)/2), yaw = Math.max(-1, Math.min(1, (nose.x - mx)/half)) * .9;
        const r = t.head.r * 1.12;
        e.h.visible = true; e.h.position.set(t.head.x, -(t.head.y), 0); e.h.scale.setScalar(r);
        e.h.rotation.set(0, yaw, -a);
      } else e.h.visible = false;
      // colete
      const ls = P && P[11], rs = P && P[12];
      if(t.armor > 0 && t.state === 'alive' && ls && rs && ls.v > .4 && rs.v > .4){
        let a = Math.atan2(rs.y - ls.y, rs.x - ls.x); if(a > Math.PI/2) a -= Math.PI; if(a < -Math.PI/2) a += Math.PI;
        const sw = Math.hypot(rs.x - ls.x, rs.y - ls.y), lh = P[23], rh = P[24];
        const torso = (lh.v > .4 && rh.v > .4) ? Math.hypot((lh.x + rh.x)/2 - (ls.x + rs.x)/2, (lh.y + rh.y)/2 - (ls.y + rs.y)/2) : sw*1.3;
        e.v.visible = true; e.v.position.set((ls.x + rs.x)/2, -((ls.y + rs.y)/2 - sw*.06), 0);
        e.v.scale.set(sw*1.28, torso*1.05, sw*.6); e.v.rotation.set(0, 0, -a);
      } else e.v.visible = false;
    }
    for(const [id, e] of gear) if(!seen.has(id)){ ascene.remove(e.h, e.v); gear.delete(id); }
  }
  function helmetOff(t, now){
    const e = gear.get(t.id); if(!e) return;
    e.fly = { t: now, x: t.head.x, y: t.head.y, vx: (Math.random() - .5)*500, vy: -650 };
  }

  function render(tracks, now, dt){
    syncGear(tracks, now);
    const s = dt/1000, k = Math.exp(-s*13);
    recoil *= k; recoilRot *= Math.exp(-s*10); recoilYaw *= Math.exp(-s*8);
    const tt = now/1000;
    let x = BASE.x + Math.sin(tt*1.1)*.003, y = BASE.y + Math.sin(tt*2.2)*.0022, z = BASE.z + recoil, pitch = BASE.pitch + recoilRot, yaw = BASE.yaw + recoilYaw, roll = 0;
    // animação de recarga
    ak.mag.position.set(0, 0, 0); ak.mag.rotation.set(0, 0, 0); ak.charge.position.x = .12;
    if(reloadDur){
      const p = (now - reloadStart)/reloadDur;
      if(p >= 1) reloadDur = 0;
      else {
        const tilt = ss(0, .18, p) * (1 - ss(.85, 1, p));
        roll = tilt*.55; pitch -= tilt*.18; y -= tilt*.05; x -= tilt*.02;
        const drop = ss(.18, .38, p) * (1 - ss(.48, .66, p));
        ak.mag.position.set(drop*.05, -drop*.32, 0); ak.mag.rotation.z = drop*.5;
        const pull = ss(.7, .78, p) * (1 - ss(.8, .86, p)); ak.charge.position.x = .12 - pull*.075;
      }
    }
    holder.position.set(x, y, z); holder.rotation.set(pitch, yaw, roll, 'YXZ');
    // clarão
    flash.visible = now < flashUntil; fLight.intensity = flash.visible ? 7 : 0;
    // cápsulas
    for(const c of cases){
      if(!c.m.visible) continue;
      if(now - c.t > 900){ c.m.visible = false; continue; }
      c.v.y -= 9.8*s*.6; c.m.position.addScaledVector(c.v, s*.35); c.m.rotation.x += c.w.x*s; c.m.rotation.y += c.w.y*s; c.m.rotation.z += c.w.z*s;
    }
    renderer.clear();
    renderer.render(ascene, ocam);
    renderer.clearDepth();
    renderer.render(scene, cam);
  }
  return { resize, fire, reload, render, helmetOff };
}
