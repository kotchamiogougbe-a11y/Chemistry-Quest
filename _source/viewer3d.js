// Chemistry Quest — visionneuse 3D (couche de visualisation), chargée seulement quand une vue 3D est ouverte.
// Utilise Three.js (licence MIT, © 2010-2024 three.js authors). Voir THIRD-PARTY-NOTICES.txt et REGISTRE-LICENCES.md.
// Elle ne contient aucune règle chimique : elle affiche le modèle que l'application lui transmet
// (atomes, liaisons, couleurs, rayons), signale les sélections, et anime des mouvements géométriques
// (vibrations, déplacement d'un atome avec liaisons élastiques, rotation autour d'une liaison).
import {
  WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, AmbientLight, Group, Mesh,
  SphereGeometry, CylinderGeometry, MeshStandardMaterial, MeshBasicMaterial, BackSide, Vector3, Vector2, Quaternion,
  Raycaster, BufferGeometry, Float32BufferAttribute, LineSegments, LineBasicMaterial, LineDashedMaterial, Color, Plane, ConeGeometry,
  CatmullRomCurve3, DoubleSide, Points, PointsMaterial, AdditiveBlending,
  MeshPhysicalMaterial, ACESFilmicToneMapping, Sprite, SpriteMaterial, CanvasTexture,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { TrackballControls } from "three/examples/jsm/controls/TrackballControls.js";

function supported() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
  } catch (e) { return false; }
}

function create(container, opts) {
  opts = opts || {};
  const low = !!opts.lowPower;
  const renderer = new WebGLRenderer({ antialias: !low, alpha: true, powerPreference: low ? "low-power" : "default" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 2));
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);
  renderer.domElement.style.touchAction = "none";
  renderer.domElement.style.display = "block";

  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.05, 500);
  scene.add(new HemisphereLight(0xdfe8ff, 0x1a2036, 0.9));
  scene.add(new AmbientLight(0xffffff, 0.25));
  const key = new DirectionalLight(0xffffff, 1.6); key.position.set(3, 5, 6); camera.add(key);
  scene.add(camera);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.12;
  controls.screenSpacePanning = true;
  controls.rotateSpeed = 0.9; controls.zoomSpeed = 0.9;
  controls.autoRotateSpeed = 1.6;

  const root = new Group(); scene.add(root);
  const segs = low ? [14, 10] : [28, 20];
  const sphereGeo = new SphereGeometry(1, segs[0], segs[1]);
  const cylGeo = new CylinderGeometry(1, 1, 1, low ? 8 : 16, 1);
  const mats = {};
  const mat = (col, op) => { const k = col + "|" + (op || 1); return mats[k] || (mats[k] = new MeshStandardMaterial({ color: new Color(col), roughness: 0.42, metalness: 0.05,
    transparent: (op || 1) < 1, opacity: op || 1, depthWrite: (op || 1) >= 1 })); };
  const selMat = new MeshBasicMaterial({ color: 0xffd76a, side: BackSide, transparent: true, opacity: 0.85 });
  const markMat = new MeshBasicMaterial({ color: 0x9fe6f5, side: BackSide, transparent: true, opacity: 0.9 });
  const brkMat = new MeshStandardMaterial({ color: 0xff5a48, emissive: 0x8a1a10, roughness: 0.4, transparent: true, opacity: 0.85 });
  const frmMat = new MeshStandardMaterial({ color: 0x5fd39b, emissive: 0x145a34, roughness: 0.4 });
  let bondModes = null;   // par liaison : "n" normale, "hide" cachée, "brk" en train de se rompre, "frm" en train de se former
  const up = new Vector3(0, 1, 0);

  let model = null, style = opts.style || "ballstick", dirty = true, visible = true, raf = 0, dead = false;
  let cur = [], disp = [];                   // positions courantes (modèle) et affichées (avec vibrations)
  let atomMeshes = [], bondParts = [], wire = null, pickables = [];
  let sel = null, halo = null, markEl = null, marks = [];
  let cons = [];                             // contraintes de distance [i, j, longueur]
  let vib = { on: false, amp: 0, modes: [] }, t0 = performance.now();
  let drag = null, relax = 0, manip = false, twistSt = null;
  let jit = { on: false, amp: 0, ph: [] }, fitDist = 10;
  // options d'affichage : hydrogènes masqués, surface de potentiel électrostatique, étiquettes, repères (mesures, dipôle)
  let hideH = false, charges = null, espScale = 30, labels = null, guides = null, guideObjs = [], applyingView = false;
  const espMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.0 });
  const measMat = new LineDashedMaterial({ color: 0xffd76a, dashSize: 0.12, gapSize: 0.08 });
  const dipMat = new MeshStandardMaterial({ color: 0xff9b4a, emissive: 0x5a2a08, roughness: 0.4 });
  const coneGeo = new ConeGeometry(1, 1, low ? 10 : 18);
  const hidden = (i) => hideH && style !== "esp" && model.atoms[i].el === "H";
  // couleur du potentiel : rouge (négatif, riche en électrons) → jaune → vert → bleu (positif, pauvre en électrons)
  const espColor = (v, c) => {
    const t = Math.max(-1, Math.min(1, v / espScale)), stops = [[-1, 0.86, 0.12, 0.1], [-0.5, 0.98, 0.62, 0.12], [0, 0.35, 0.82, 0.42], [0.5, 0.2, 0.7, 0.92], [1, 0.16, 0.3, 0.95]];
    for (let k = 1; k < stops.length; k++) if (t <= stops[k][0]) { const a = stops[k - 1], b = stops[k], f = (t - a[0]) / (b[0] - a[0]); c.setRGB(a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f); return c; }
    return c.setRGB(0.16, 0.3, 0.95);
  };
  function espGeometry(i) {
    const g = new SphereGeometry(1, segs[0], segs[1]), pos = g.attributes.position, n = pos.count, col = new Float32Array(n * 3), c = new Color(), P = new Vector3();
    const R = model.atoms[i].vdw;
    for (let v = 0; v < n; v++) {
      P.set(pos.getX(v), pos.getY(v), pos.getZ(v)).multiplyScalar(R).add(cur[i]);
      let V = 0; for (let j = 0; j < cur.length; j++) V += (332.06 * (charges[j] || 0)) / Math.max(0.5, P.distanceTo(cur[j]));
      espColor(V, c); col[v * 3] = c.r; col[v * 3 + 1] = c.g; col[v * 3 + 2] = c.b;
    }
    g.setAttribute("color", new Float32BufferAttribute(col, 3)); return g;
  }
  // étiquettes HTML posées sur les atomes (symboles, charges partielles, mesures)
  let labLayer = null, labEls = [];
  function ensureLabLayer() {
    if (labLayer) return;
    try { if (getComputedStyle(container).position === "static") container.style.position = "relative"; } catch (e) {}
    labLayer = document.createElement("div"); labLayer.className = "cq3d-labels";
    labLayer.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden;";
    container.appendChild(labLayer);
  }
  function setLabelEls() {
    labEls.forEach((e) => e && e.remove()); labEls = [];
    if (!labels || !model) return; ensureLabLayer();
    labels.forEach((t, i) => { if (t === null || t === undefined || t === "") { labEls.push(null); return; }
      const d = document.createElement("span"); d.textContent = t; d.className = "cq3d-lab" + (typeof t === "string" && t.indexOf("δ") === 0 ? " q" : "");
      labLayer.appendChild(d); labEls.push(d); });
  }
  const prj = new Vector3();
  function placeLabels() {
    if (!labLayer || !labEls.length) return;
    const w = container.clientWidth || 300, h = container.clientHeight || 260, ts = [];
    labEls.forEach((d, i) => { if (!d) return; const idx = i < cur.length ? i : -1;
      if (idx < 0 || hidden(idx)) { d.style.display = "none"; return; }
      prj.copy(disp[idx]).project(camera); ts.push(prj.z);
      d.style.display = ""; d.style.transform = `translate(${((prj.x + 1) / 2) * w}px, ${((1 - prj.y) / 2) * h}px) translate(-50%, -50%)`;
      d.dataset.z = prj.z; });
    if (ts.length) { const zs = ts.slice().sort((a, b) => a - b), mid = zs[Math.floor(zs.length / 2)];
      labEls.forEach((d) => { if (d && d.style.display !== "none") d.style.opacity = +d.dataset.z > mid + 1e-4 && zs.length > 2 ? "0.5" : "1"; }); }
    // pas d'étiquettes empilées : on place d'abord les plus proches ; une étiquette qui en chevaucherait une plus proche est masquée
    // (elle réapparaît dès qu'une rotation la dégage)
    const vis = labEls.filter((d) => d && d.style.display !== "none").sort((a, b) => +a.dataset.z - +b.dataset.z), boxes = [];
    vis.forEach((d) => { const m = /translate\(([-\d.e]+)px, ([-\d.e]+)px\)/.exec(d.style.transform); if (!m) return;
      if (!d._w) { d._w = d.offsetWidth; d._h = d.offsetHeight; } const bw = (d._w || 12) / 2 + 1, bh = (d._h || 12) / 2 + 1, x = +m[1], y = +m[2];
      const hit = boxes.some((b) => Math.abs(b[0] - x) < b[2] + bw && Math.abs(b[1] - y) < b[3] + bh);
      d.style.visibility = hit ? "hidden" : ""; if (!hit) boxes.push([x, y, bw, bh]); });
  }
  // repères : lignes de mesure entre atomes, flèche du moment dipolaire
  function buildGuides() {
    guideObjs.forEach((o) => { root.remove(o); if (o.geometry && o.geometry !== cylGeo && o.geometry !== coneGeo) o.geometry.dispose(); }); guideObjs = [];
    if (!guides || !model) return;
    (guides.lines || []).forEach(([a, b]) => { if (!cur[a] || !cur[b]) return; const g = new BufferGeometry().setFromPoints([disp[a].clone(), disp[b].clone()]); const l = new LineSegments(g, measMat); l.computeLineDistances(); l.renderOrder = 3; root.add(l); guideObjs.push(l); });
    if (guides.arrow) {
      const A = new Vector3(...guides.arrow.from), B = new Vector3(...guides.arrow.to), D = new Vector3().subVectors(B, A), L = D.length();
      if (L > 0.05) { const dir = D.clone().normalize(), head = Math.min(0.45, L * 0.4);
        const body = new Mesh(cylGeo, dipMat); body.position.copy(A).addScaledVector(dir, (L - head) / 2); body.quaternion.setFromUnitVectors(up, dir); body.scale.set(0.07, L - head, 0.07);
        const tip = new Mesh(coneGeo, dipMat); tip.position.copy(A).addScaledVector(dir, L - head / 2); tip.quaternion.setFromUnitVectors(up, dir); tip.scale.set(0.18, head, 0.18);
        const tail = new Mesh(cylGeo, dipMat); tail.position.copy(A).addScaledVector(dir, 0.12); tail.quaternion.setFromUnitVectors(up, new Vector3().crossVectors(dir, zAx0).lengthSq() > 1e-6 ? new Vector3().crossVectors(dir, zAx0).normalize() : new Vector3(1, 0, 0)); tail.scale.set(0.045, 0.36, 0.045);
        [body, tip, tail].forEach((o) => { root.add(o); guideObjs.push(o); }); }
    }
    dirty = true;
  }
  const zAx0 = new Vector3(0, 0, 1);

  const atomR = (a) => (style === "spacefill" || style === "esp" ? a.vdw : style === "sticks" ? 0.16 : style === "wire" ? 0.07 : a.ball);

  function clearRoot() {
    while (root.children.length) { const o = root.children.pop(); if (o.geometry && o.geometry !== sphereGeo && o.geometry !== cylGeo && o.geometry !== coneGeo) o.geometry.dispose(); }
    atomMeshes = []; bondParts = []; wire = null; pickables = []; halo = null; marks = []; guideObjs = [];
  }
  // ---- protéines : rubans (hélices, feuillets, boucles) calculés à partir des carbones alpha et des oxygènes du squelette ----
  let prot = null;
  const ribMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.05, side: DoubleSide });
  const ssMat = new MeshStandardMaterial({ color: 0xffd23f, emissive: 0x4a3a00, roughness: 0.4 });
  function stick(A, B, r, material, ud) { const D = new Vector3().subVectors(B, A), L = D.length() || 1e-4, m = new Mesh(cylGeo, material);
    m.position.copy(A).addScaledVector(D, 0.5); m.quaternion.setFromUnitVectors(up, D.multiplyScalar(1 / L)); m.scale.set(r, L, r); if (ud) { m.userData = ud; pickables.push(m); } root.add(m); return m; }
  function buildRibbon() {
    const trace = style === "trace", S = low ? 5 : 8, K = low ? 6 : 8, byChain = {};
    prot.res.forEach((r, k) => { if (r.ca >= 0) (byChain[r.c] = byChain[r.c] || []).push(k); });
    const cA = new Color();
    Object.values(byChain).forEach((ks) => {
      const n = ks.length; if (n < 2) return;
      const P0 = ks.map((k) => cur[prot.res[k].ca].clone());
      // dans les brins β, les carbones α zigzaguent (feuillet plissé) : on lisse la ligne pour une flèche droite
      const P = P0.map((p, j) => { const r = prot.res[ks[j]]; if (r.ss !== "E" || j === 0 || j === P0.length - 1) return p; return p.clone().multiplyScalar(2).add(P0[j - 1]).add(P0[j + 1]).multiplyScalar(0.25); });
      const G = ks.map((k) => { const r = prot.res[k]; return r.o >= 0 ? cur[r.o].clone().sub(cur[r.ca]) : new Vector3(0, 1, 0); });
      for (let j = 1; j < n; j++) if (G[j].dot(G[j - 1]) < 0) G[j].negate();   // orientation continue du ruban
      const curve = new CatmullRomCurve3(P, false, "centripetal"), M = (n - 1) * S + 1, W = [], TH = [];
      for (let q = 0; q < M; q++) {
        const u = q / S, k = Math.min(n - 1, Math.round(u)), r = prot.res[ks[k]]; let w, th;
        if (trace) { w = 0.34; th = 0.34; }
        else if (r.ss === "H") { w = 1.3; th = 0.22; }
        else if (r.ss === "E") { w = 1.4; th = 0.24; const last = k === n - 1 || prot.res[ks[k + 1]].ss !== "E"; if (last && u >= k - 0.5) { const f = Math.min(1, u - (k - 0.5)); w = 2.2 * (1 - f) + 0.34 * f; } }
        else { w = 0.34; th = 0.34; }
        W.push(w); TH.push(th);
      }
      const Ws = W.map((w, q) => { let a = 0, c = 0; for (let d = -2; d <= 2; d++) { const t = q + d; if (t >= 0 && t < M) { a += W[t]; c++; } } return a / c; });
      const pos = new Float32Array(M * K * 3), col = new Float32Array(M * K * 3), rmap = new Int32Array(M * K), idx = [];
      const T = new Vector3(), g = new Vector3(), nr = new Vector3(), bn = new Vector3(), pt = new Vector3();
      for (let q = 0; q < M; q++) {
        const t = q / (M - 1), u = q / S, j = Math.min(n - 2, Math.floor(u)), f = u - j, k = Math.min(n - 1, Math.round(u));
        curve.getPoint(t, pt); curve.getTangent(t, T);
        g.copy(G[j]).lerp(G[j + 1], f); nr.copy(g).addScaledVector(T, -g.dot(T)); if (nr.lengthSq() < 1e-6) nr.set(0, 1, 0).addScaledVector(T, -T.y); nr.normalize(); bn.crossVectors(T, nr).normalize();
        cA.set(prot.colors[ks[k]] || "#cccccc");
        for (let c = 0; c < K; c++) {
          const th = (2 * Math.PI * c) / K, v = (q * K + c) * 3, cw = Math.cos(th) * Ws[q] / 2, sw = Math.sin(th) * TH[q] / 2;
          pos[v] = pt.x + nr.x * cw + bn.x * sw; pos[v + 1] = pt.y + nr.y * cw + bn.y * sw; pos[v + 2] = pt.z + nr.z * cw + bn.z * sw;
          col[v] = cA.r; col[v + 1] = cA.g; col[v + 2] = cA.b; rmap[q * K + c] = ks[k];
        }
        if (q < M - 1) for (let c = 0; c < K; c++) { const a = q * K + c, b = q * K + ((c + 1) % K), d = (q + 1) * K + c, e = (q + 1) * K + ((c + 1) % K); idx.push(a, d, b, b, d, e); }
      }
      const geo = new BufferGeometry(); geo.setAttribute("position", new Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const mesh = new Mesh(geo, ribMat); mesh.userData = { kind: "rib", res: rmap }; pickables.push(mesh); root.add(mesh);
    });
    // ponts disulfure : Cα → S → S → Cα, en jaune
    (prot.ssbAtoms || []).forEach(([ca1, s1, s2, ca2]) => { [[ca1, s1], [s1, s2], [s2, ca2]].forEach(([a, b]) => stick(cur[a], cur[b], 0.17, ssMat)); });
    // chaînes latérales mises en évidence (résidus choisis), en boules et bâtons aux couleurs des éléments
    const hiSet = new Set(prot.hiAtoms || []);
    (prot.hiAtoms || []).forEach((i) => { const a = model.atoms[i], m = new Mesh(sphereGeo, mat(a.color)); m.position.copy(cur[i]); m.scale.setScalar(0.34); m.userData = { kind: "atom", id: i }; pickables.push(m); root.add(m); });
    model.bonds.forEach((b) => { if (hiSet.has(b.a) && hiSet.has(b.b)) { stick(cur[b.a], cur[b.b], 0.12, mat(model.atoms[b.a].color)); } });
  }
  function build() {
    clearRoot();
    if (!model) return;
    if (prot && (style === "ribbon" || style === "trace")) { buildRibbon(); halo = new Mesh(sphereGeo, selMat); halo.visible = false; root.add(halo); setLabelEls(); buildGuides(); sync(); return; }
    if (style === "wire") {
      const g = new BufferGeometry();
      g.setAttribute("position", new Float32BufferAttribute(new Array(model.bonds.length * 12).fill(0), 3));
      const cols = [];
      model.bonds.forEach((b) => { const ca = new Color(model.atoms[b.a].color), cb = new Color(model.atoms[b.b].color); cols.push(ca.r, ca.g, ca.b, ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cb.r, cb.g, cb.b); });
      g.setAttribute("color", new Float32BufferAttribute(cols, 3));
      wire = new LineSegments(g, new LineBasicMaterial({ vertexColors: true })); root.add(wire);
    }
    model.atoms.forEach((a, i) => {
      const m = style === "esp" && charges ? new Mesh(espGeometry(i), espMat) : new Mesh(sphereGeo, mat(a.color, a.op)); m.scale.setScalar(atomR(a));
      m.visible = !hidden(i);
      if (a.op && a.op < 1) m.renderOrder = 2;
      m.userData = { kind: "atom", id: i }; pickables.push(m); root.add(m); atomMeshes.push(m);
    });
    if (style === "ballstick" || style === "sticks") {
      model.bonds.forEach((b, k) => {
        const o = style === "sticks" ? 1 : b.o, r = style === "sticks" ? 0.16 : o === 1 ? 0.13 : 0.075;
        const offs = o === 1 ? [0] : o === 2 ? [-0.5, 0.5] : [-1, 0, 1];
        offs.forEach((f) => [0, 1].forEach((side) => {
          const m = new Mesh(cylGeo, mat(model.atoms[side ? b.b : b.a].color));
          m.userData = { kind: "bond", id: k }; pickables.push(m); root.add(m);
          bondParts.push({ k, f, side, r, m });
        }));
      });
    }
    halo = new Mesh(sphereGeo, selMat); halo.visible = false; root.add(halo);
    applyBondModes(); setLabelEls(); buildGuides();
    setMarksMeshes();
    sync();
  }
  function applyBondModes() {
    if (!model) return;
    bondParts.forEach((bp) => {
      const md = bondModes ? bondModes[bp.k] || "n" : "n";
      bp.m.visible = md !== "hide" && !hidden(model.bonds[bp.k].a) && !hidden(model.bonds[bp.k].b);
      bp.m.material = md === "brk" ? brkMat : md === "frm" ? frmMat : mat(model.atoms[bp.side ? model.bonds[bp.k].b : model.bonds[bp.k].a].color);
    });
    dirty = true;
  }
  function setMarksMeshes() {
    marks.forEach((h) => root.remove(h)); marks = [];
    if (!markEl || !model) return;
    model.atoms.forEach((a, i) => { if (a.el !== markEl) return; const h = new Mesh(sphereGeo, markMat); h.userData.i = i; h.scale.setScalar(atomR(a) * 1.3 + 0.08); root.add(h); marks.push(h); });
  }
  // ---- positions affichées = positions courantes + vibrations ----
  const tmpA = new Vector3(), tmpB = new Vector3(), tmpM = new Vector3(), tmpD = new Vector3(), tmpP = new Vector3(), zAx = new Vector3(0, 0, 1);
  const jOff = [];
  function computeDisp() {
    for (let i = 0; i < cur.length; i++) disp[i].copy(cur[i]);
    if (jit.on && jit.amp > 0) {   // frémissement : chaque particule oscille autour de sa place ; les particules « suiveuses » (quarks) suivent la leur
      const t = (performance.now() - t0) / 1000;
      for (let i = 0; i < cur.length; i++) {
        const ph = jit.ph[i], a = model.atoms[i], s = jit.amp * (a.jit || 1);
        jOff[i] = jOff[i] || new Vector3();
        jOff[i].set(Math.sin(t * ph[3] + ph[0]) * s, Math.sin(t * ph[4] + ph[1]) * s, Math.sin(t * ph[5] + ph[2]) * s);
      }
      for (let i = 0; i < cur.length; i++) { const f = model.atoms[i].follow; disp[i].add(jOff[i]); if (f !== undefined) disp[i].add(jOff[f]); }
    }
    if (!vib.on || vib.amp <= 0) return;
    const t = (performance.now() - t0) / 1000;
    vib.modes.forEach((md) => {   // élongation de chaque liaison (les deux atomes en opposition) + petite flexion
      const A = cur[md.a], B = cur[md.b];
      tmpD.subVectors(B, A); const L = tmpD.length() || 1; tmpD.multiplyScalar(1 / L);
      const s = Math.sin(t * md.w + md.p) * vib.amp * md.s;
      disp[md.a].addScaledVector(tmpD, -s * md.wa); disp[md.b].addScaledVector(tmpD, s * md.wb);
      const q = Math.sin(t * md.w * 0.55 + md.p * 1.7) * vib.amp * 0.6 * md.s;
      disp[md.b].addScaledVector(md.perp, q * md.wb); disp[md.a].addScaledVector(md.perp, -q * md.wa);
    });
  }
  function sync() {
    if (!model) return;
    computeDisp();
    atomMeshes.forEach((m, i) => m.position.copy(disp[i]));
    bondParts.forEach((bp) => {
      const b = model.bonds[bp.k];
      tmpA.copy(disp[b.a]); tmpB.copy(disp[b.b]); tmpD.subVectors(tmpB, tmpA);
      tmpP.crossVectors(tmpD, zAx); if (tmpP.lengthSq() < 1e-6) tmpP.crossVectors(tmpD, up); tmpP.normalize().multiplyScalar(0.17 * bp.f);
      tmpA.add(tmpP); tmpB.add(tmpP); tmpM.copy(tmpA).lerp(tmpB, 0.5);
      const s = bp.side ? tmpM : tmpA, e = bp.side ? tmpB : tmpM;
      tmpD.subVectors(e, s); const len = tmpD.length() || 1e-4;
      bp.m.position.copy(s).addScaledVector(tmpD, 0.5);
      bp.m.quaternion.setFromUnitVectors(up, tmpD.multiplyScalar(1 / len));
      bp.m.scale.set(bp.r, len, bp.r);
    });
    if (wire) {
      const arr = wire.geometry.attributes.position.array;
      model.bonds.forEach((b, k) => { const A = disp[b.a], B = hidden(b.a) || hidden(b.b) ? disp[b.a] : disp[b.b]; tmpM.copy(A).lerp(B, 0.5); const o = k * 12;
        arr[o] = A.x; arr[o + 1] = A.y; arr[o + 2] = A.z; arr[o + 3] = tmpM.x; arr[o + 4] = tmpM.y; arr[o + 5] = tmpM.z;
        arr[o + 6] = tmpM.x; arr[o + 7] = tmpM.y; arr[o + 8] = tmpM.z; arr[o + 9] = B.x; arr[o + 10] = B.y; arr[o + 11] = B.z; });
      wire.geometry.attributes.position.needsUpdate = true; wire.geometry.computeBoundingSphere();
    }
    if (halo) {
      halo.visible = !!sel;
      if (sel && sel.kind === "res" && prot && prot.res[sel.id] && prot.res[sel.id].ca >= 0) { halo.geometry = sphereGeo; halo.position.copy(disp[prot.res[sel.id].ca]); halo.quaternion.identity(); halo.scale.setScalar(1.25); }
      else if (sel && sel.kind === "atom" && atomMeshes[sel.id]) { halo.geometry = sphereGeo; halo.position.copy(disp[sel.id]); halo.quaternion.identity(); halo.scale.setScalar(atomR(model.atoms[sel.id]) * 1.35 + 0.06); }
      else if (sel && sel.kind === "atom" && cur[sel.id]) { halo.geometry = sphereGeo; halo.position.copy(disp[sel.id]); halo.quaternion.identity(); halo.scale.setScalar(0.55); }
      else if (sel && sel.kind === "bond" && model.bonds[sel.id]) {
        const b = model.bonds[sel.id]; tmpD.subVectors(disp[b.b], disp[b.a]); const len = tmpD.length();
        halo.geometry = cylGeo; halo.position.copy(disp[b.a]).addScaledVector(tmpD, 0.5); halo.quaternion.setFromUnitVectors(up, tmpD.normalize()); halo.scale.set(0.3, len * 0.6, 0.3);
      }
    }
    marks.forEach((h) => h.position.copy(disp[h.userData.i]));
    dirty = true;
  }
  // ---- contraintes : longueurs de liaison (1-2), angles (1-3), planéité des doubles liaisons ----
  function makeConstraints() {
    const n = model.atoms.length, nb = Array.from({ length: n }, () => []), seen = new Set();
    cons = [];
    const add = (i, j) => { const k = i < j ? i + "," + j : j + "," + i; if (i === j || seen.has(k)) return; seen.add(k); cons.push([i, j, cur[i].distanceTo(cur[j])]); };
    model.bonds.forEach((b) => { nb[b.a].push(b.b); nb[b.b].push(b.a); add(b.a, b.b); });
    nb.forEach((l) => { for (let x = 0; x < l.length; x++) for (let y = x + 1; y < l.length; y++) add(l[x], l[y]); });
    model.bonds.forEach((b) => { if (b.o >= 2) nb[b.a].forEach((x) => nb[b.b].forEach((y) => add(x, y))); });
    // modes de vibration : un par liaison ; les atomes légers (H) bougent plus et plus vite
    vib.modes = model.bonds.map((b) => {
      const ha = model.atoms[b.a].el === "H", hb = model.atoms[b.b].el === "H";
      const perp = new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
      return { a: b.a, b: b.b, w: (ha || hb ? 7.5 : 4.2) * (0.9 + Math.random() * 0.2), p: Math.random() * 6.28, s: 1,
               wa: ha ? 1 : hb ? 0.15 : 0.5, wb: hb ? 1 : ha ? 0.15 : 0.5, perp };
    });
    return nb;
  }
  let nbList = [];
  function physStep() {
    const k = drag ? 0.22 : 0.9, n = drag ? 3 : 8;   // pendant le geste, liaisons souples (ressorts visibles) ; ensuite, retour rapide
    for (let it = 0; it < n; it++) {
      for (const [i, j, L0] of cons) {
        const wi = drag && drag.i === i ? 0 : 1, wj = drag && drag.i === j ? 0 : 1;
        if (!wi && !wj) continue;
        tmpD.subVectors(cur[j], cur[i]); const L = tmpD.length() || 1e-6;
        const c = ((L - L0) / L) / (wi + wj) * k;
        cur[i].addScaledVector(tmpD, c * wi); cur[j].addScaledVector(tmpD, -c * wj);
      }
      if (drag) cur[drag.i].copy(drag.target);
    }
  }
  let fitPts = null;   // points à garder dans le cadre (par exemple toutes les étapes d'une animation)
  function fit(keepDir) {
    if (!model) return;
    const pts = fitPts || cur, c = new Vector3(); pts.forEach((p) => c.add(p)); c.multiplyScalar(1 / Math.max(1, pts.length));
    let R = 0.8; pts.forEach((p, i) => { R = Math.max(R, p.distanceTo(c) + ((style === "spacefill" || style === "esp") && !fitPts ? model.atoms[i].vdw || 1.5 : 0.55)); });
    const asp = Math.min(1, camera.aspect || 1);
    const dist = R / Math.sin((camera.fov * Math.PI) / 360) / asp * 0.95 * (opts.margin || 1);
    fitDist = dist;
    const dir = keepDir ? camera.position.clone().sub(controls.target).normalize() : new Vector3(0.35, 0.25, 1).normalize();
    controls.target.copy(c); camera.position.copy(c).addScaledVector(dir, dist);
    controls.minDistance = Math.max(0.6, R * 0.35); controls.maxDistance = dist * 4;
    camera.far = dist * 10; camera.updateProjectionMatrix(); controls.update(); dirty = true;
  }
  function loadPositions() {
    cur = model.atoms.map((a) => new Vector3(a.x, a.y, a.z)); disp = cur.map((p) => p.clone());
    jit.ph = model.atoms.map(() => [Math.random() * 6.3, Math.random() * 6.3, Math.random() * 6.3, 2 + Math.random() * 2.5, 2 + Math.random() * 2.5, 2 + Math.random() * 2.5]);
    nbList = makeConstraints(); twistSt = null; drag = null; relax = 0;
  }

  // ---- pointeur : sélection (appui bref) et, en mode manipulation, déplacement d'un atome ----
  const ray = new Raycaster(), ptr = new Vector2(), plane = new Plane();
  const el = renderer.domElement;
  const toPtr = (e) => { const r = el.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera); };
  let down = null;
  // atome le plus proche du doigt (à l'écran) : les petites sphères (H, filaire) restent faciles à toucher
  const nearAtom = (e, px) => {
    if (!model) return -1;
    const r = el.getBoundingClientRect(), v = new Vector3(); let best = -1, bd = px;
    atomMeshes.forEach((m, i) => { if ((model.atoms[i].op || 1) < 1 || !m.visible) return; m.getWorldPosition(v); v.project(camera);
      const d = Math.hypot(((v.x + 1) / 2) * r.width + r.left - e.clientX, ((1 - v.y) / 2) * r.height + r.top - e.clientY); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  container.addEventListener("pointerdown", (e) => {   // phase de capture : avant les contrôles de caméra
    down = { x: e.clientX, y: e.clientY, t: performance.now() };
    if (!manip || !model || e.button > 0) return;
    toPtr(e);
    const hit = ray.intersectObjects(atomMeshes.filter((o) => o.visible), false)[0], near = hit ? -1 : nearAtom(e, 34);
    if (hit || near >= 0) {
      const i = hit ? hit.object.userData.id : near;
      controls.enabled = false;
      plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(new Vector3()).negate(), cur[i]);
      drag = { i, target: cur[i].clone(), pid: e.pointerId }; twistSt = null;
      try { el.setPointerCapture(e.pointerId); } catch (er) {}
      if (opts.onSelect) { sel = { kind: "atom", id: i }; opts.onSelect(sel); }
    }
  }, true);
  el.addEventListener("pointermove", (e) => {
    if (!drag) return;
    toPtr(e); const p = new Vector3();
    if (ray.ray.intersectPlane(plane, p)) { drag.target.copy(p); relax = 240; }
  });
  const endDrag = () => { if (drag) { drag = null; controls.enabled = true; relax = 240; } };
  el.addEventListener("pointerup", (e) => {
    const wasDrag = !!drag; endDrag();
    if (!down || wasDrag) { down = null; return; }
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t;
    down = null;
    if (moved > 7 || dt > 500 || opts.noSelect) return;
    toPtr(e);
    const hits = ray.intersectObjects(pickables.filter((o) => o.visible), false);
    // un objet translucide (nucléon quand les quarks sont affichés) laisse passer la sélection vers ce qu'il contient
    const solid = hits.find((h) => !(h.object.userData.kind === "atom" && (model.atoms[h.object.userData.id].op || 1) < 1));
    const hit = solid && hits[0] && solid.distance - hits[0].distance < 1.2 ? solid : hits[0];
    const near = !hit || hit.object.userData.kind !== "atom" ? nearAtom(e, hit ? 14 : 30) : -1;   // un atome tout proche l'emporte sur une liaison
    sel = near >= 0 ? { kind: "atom", id: near } : hit ? (hit.object.userData.kind === "rib" ? { kind: "res", id: hit.object.userData.res[hit.face.a] } : { kind: hit.object.userData.kind, id: hit.object.userData.id }) : null;
    twistSt = null; sync();
    if (opts.onSelect) opts.onSelect(sel);
    // double toucher (ou double clic) : centrer la vue sur l'atome touché, ou tout recentrer si on touche le vide
    const now = performance.now();
    if (lastTap && now - lastTap.t < 340 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 26) {
      lastTap = null;
      if (sel && sel.kind === "atom") focusOn(sel.id); else if (!sel) fit(true);
    } else lastTap = { t: now, x: e.clientX, y: e.clientY };
  });
  let lastTap = null, fa = null;
  // animation douce de la caméra vers un atome (la cible des rotations devient cet atome)
  function focusOn(i) {
    if (!cur[i]) return;
    const off = camera.position.clone().sub(controls.target), L = Math.min(off.length(), Math.max(fitDist * 0.55, 2.2));
    fa = { t0: performance.now(), tF: controls.target.clone(), tT: cur[i].clone(), pF: camera.position.clone(), pT: cur[i].clone().add(off.normalize().multiplyScalar(L)) };
    dirty = true;
  }
  // clavier (la vue 3D se sélectionne avec Tab) : flèches pour tourner, + et − pour zoomer, 0 pour recentrer
  el.tabIndex = 0;
  el.addEventListener("keydown", (e) => {
    const k = e.key, off = camera.position.clone().sub(controls.target);
    if (k === "ArrowLeft" || k === "ArrowRight") off.applyAxisAngle(camera.up, (k === "ArrowLeft" ? -1 : 1) * 0.17);
    else if (k === "ArrowUp" || k === "ArrowDown") { const right = new Vector3().crossVectors(camera.up, off).normalize(), t = off.clone().applyAxisAngle(right, (k === "ArrowUp" ? -1 : 1) * 0.17);
      if (Math.abs(t.clone().normalize().dot(camera.up)) < 0.97) off.copy(t); }
    else if (k === "+" || k === "=") off.multiplyScalar(0.85);
    else if (k === "-" || k === "_") off.multiplyScalar(1.18);
    else if (k === "0" || k === "Home") { e.preventDefault(); fit(true); return; }
    else return;
    e.preventDefault(); camera.position.copy(controls.target).add(off); controls.update(); dirty = true;
  });
  el.addEventListener("pointercancel", endDrag);
  controls.addEventListener("change", () => { dirty = true; if (!applyingView && opts.onView) opts.onView(getView()); });
  function getView() { const d = camera.position.clone().sub(controls.target); const L = d.length(); return { dir: [d.x / L, d.y / L, d.z / L], L }; }

  function resize() {
    const w = container.clientWidth || 300, h = container.clientHeight || 260;
    renderer.setSize(w, h, false); renderer.domElement.style.width = "100%"; renderer.domElement.style.height = "100%";
    const oldAsp = camera.aspect;
    camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true;
    // la forme du cadre change (vue partagée en deux, rotation de l'écran) : on garde le zoom relatif et l'orientation
    if (model && Math.abs(Math.min(1, oldAsp) - Math.min(1, camera.aspect)) > 0.02) {
      const k = camera.position.distanceTo(controls.target) / (fitDist || 1);
      fit(true); camera.position.sub(controls.target).multiplyScalar(k).add(controls.target); controls.update();
    }
  }
  let ro = null, io = null;
  try { ro = new ResizeObserver(resize); ro.observe(container); } catch (e) { window.addEventListener("resize", resize); }
  try { io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; }); io.observe(container); } catch (e) {}
  resize();

  // boucle : on ne redessine que si quelque chose bouge (économie de batterie)
  const loop = () => {
    if (dead) return;
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    if (drag || relax > 0) { physStep(); relax = drag ? relax : relax - 1; sync(); }
    else if ((vib.on && vib.amp > 0) || (jit.on && jit.amp > 0)) sync();
    if (fa) { const q = Math.min(1, (performance.now() - fa.t0) / 450), k = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
      controls.target.lerpVectors(fa.tF, fa.tT, k); camera.position.lerpVectors(fa.pF, fa.pT, k); dirty = true; if (q >= 1) fa = null; }
    const moved = controls.update();
    if (moved || dirty) { renderer.render(scene, camera); placeLabels(); dirty = false; }
  };
  raf = requestAnimationFrame(loop);
  el.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (opts.onLost) opts.onLost(); });

  // côté de la molécule qui tourne avec l'atome b quand on tourne autour de la liaison a–b (null : cycle)
  function sideOf(a, b) {
    const seen = new Set([b]), st = [b];
    while (st.length) { const x = st.pop(); for (const y of nbList[x]) { if (x === b && y === a) continue; if (y === a) return null; if (!seen.has(y)) { seen.add(y); st.push(y); } } }
    return [...seen];
  }

  const api = {
    dbg() { return { pos: camera.position.toArray(), tgt: controls.target.toArray(), fitDist, aspect: camera.aspect, n: atomMeshes.length, na: model ? model.atoms.length : 0 }; },
    setProtein(m, P, st, keepView) { const first = !model; prot = P; model = m; if (st) style = st; markEl = null; sel = null; loadPositions(); build(); if (first || !keepView) fit(!first); },
    protUpdate(P2) { if (!prot) return; prot = Object.assign({}, prot, P2); build(); },
    setModel(m, st, keepView) { prot = null; const first = !model; model = m; if (st) style = st; markEl = null; sel = null; loadPositions(); build(); if (first) fit(false); else if (!keepView) fit(true); },
    setStyle(st) { style = st; build(); fit(true); },
    setHideH(on) { hideH = !!on; if (model) { build(); } },
    setCharges(q, scale) { charges = q || null; if (scale) espScale = scale; if (model && style === "esp") build(); },
    setLabels(arr) { labels = arr || null; setLabelEls(); dirty = true; },
    setGuides(g) { guides = g || null; buildGuides(); },
    getView,
    getFitDist() { return fitDist; },
    setView(v) { if (!v || !model) return; applyingView = true; const t = controls.target; const L = v.L || fitDist; camera.position.set(t.x + v.dir[0] * L, t.y + v.dir[1] * L, t.z + v.dir[2] * L); if (L * 4 > controls.maxDistance) controls.maxDistance = L * 4; controls.update(); applyingView = false; dirty = true; },
    fitTo(list) { fitPts = list ? list.map((q) => new Vector3(q[0], q[1], q[2])) : null; fit(false); },
    setBondModes(mds) { bondModes = mds; applyBondModes(); },
    reset() { fit(false); sel = null; sync(); if (opts.onSelect) opts.onSelect(null); },
    restoreGeometry() { loadPositions(); sync(); },
    recenter() { fit(true); },
    select(s) { sel = s; twistSt = null; sync(); },
    highlight(e) { markEl = e; setMarksMeshes(); sync(); },
    setAutoRotate(on) { controls.autoRotate = !!on; dirty = true; },
    setVibration(on, amp) { vib.on = !!on; vib.amp = amp || 0; if (!vib.on) sync(); },
    setJitter(on, amp) { jit.on = !!on; jit.amp = amp || 0; if (!jit.on) sync(); },
    setZoomLevel(z) { const t = controls.target, p = camera.position; p.sub(t).normalize().multiplyScalar(fitDist / (z || 1)).add(t); controls.update(); dirty = true; },
    updatePositions(m) { model = m; if (cur.length !== m.atoms.length) { this.setModel(m); return; } m.atoms.forEach((a, i) => cur[i].set(a.x, a.y, a.z)); sync(); },
    setManipulate(on) { manip = !!on; if (!manip) endDrag(); },
    canTwist(k) { const b = model && model.bonds[k]; if (!b) return "none"; return sideOf(b.a, b.b) ? "ok" : "ring"; },
    twist(k, deg) {   // rotation de la partie « b » autour de l'axe a→b, à partir de la position au début du geste
      const b = model && model.bonds[k]; if (!b) return false;
      if (!twistSt || twistSt.k !== k) { const side = sideOf(b.a, b.b); if (!side) return false; twistSt = { k, side, base: cur.map((p) => p.clone()) }; }
      const A = twistSt.base[b.a], axis = new Vector3().subVectors(twistSt.base[b.b], A).normalize(), q = new Quaternion().setFromAxisAngle(axis, (deg * Math.PI) / 180);
      twistSt.side.forEach((i) => { cur[i].copy(twistSt.base[i]).sub(A).applyQuaternion(q).add(A); });
      sync(); return true;
    },
    focus(i) { focusOn(i); },
    positions() { return cur.map((p) => [p.x, p.y, p.z]); },
    screenPos(i) { if (!atomMeshes[i]) return null; const v = new Vector3(), r = el.getBoundingClientRect(); atomMeshes[i].getWorldPosition(v); v.project(camera); return [((v.x + 1) / 2) * r.width + r.left, ((1 - v.y) / 2) * r.height + r.top]; },
    target() { return controls.target.toArray(); },
    zoom(f) { const t = controls.target, p = camera.position; p.sub(t).multiplyScalar(f).add(t); controls.update(); dirty = true; },
    dispose() {
      dead = true; cancelAnimationFrame(raf); try { ro && ro.disconnect(); io && io.disconnect(); } catch (e) {}
      clearRoot(); labEls.forEach((e) => e && e.remove()); if (labLayer) labLayer.remove(); sphereGeo.dispose(); cylGeo.dispose(); coneGeo.dispose(); espMat.dispose(); measMat.dispose(); dipMat.dispose(); ribMat.dispose(); ssMat.dispose(); Object.values(mats).forEach((m) => m.dispose()); selMat.dispose(); markMat.dispose(); brkMat.dispose(); frmMat.dispose();
      controls.dispose(); renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {}
      if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
    },
  };
  try { if (window.__cqViews) window.__cqViews.push(api); } catch (e) {}
  return api;
}

// Nuage de points (orbitales) : chaque point est une position tirée au sort selon la densité de probabilité calculée par l'application.
function cloud(container, opts) {
  opts = opts || {};
  const low = !!opts.lowPower;
  const renderer = new WebGLRenderer({ antialias: !low, alpha: true, powerPreference: low ? "low-power" : "default" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 2)); renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement); renderer.domElement.style.touchAction = "none"; renderer.domElement.style.display = "block";
  const scene = new Scene(), camera = new PerspectiveCamera(40, 1, 0.05, 50); camera.position.set(2.2, 1.4, 2.6);
  const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.dampingFactor = 0.12; controls.autoRotate = true; controls.autoRotateSpeed = 1.2;
  controls.minDistance = 0.8; controls.maxDistance = 8;
  // axes x (rouge), y (vert), z (bleu) ; dans la scène, l'axe z de la physique est vertical
  const ax = new BufferGeometry(); ax.setAttribute("position", new Float32BufferAttribute([-1.15, 0, 0, 1.15, 0, 0, 0, 0, -1.15, 0, 0, 1.15, 0, -1.15, 0, 0, 1.15, 0], 3));
  ax.setAttribute("color", new Float32BufferAttribute([0.9, 0.35, 0.35, 0.9, 0.35, 0.35, 0.4, 0.85, 0.45, 0.4, 0.85, 0.45, 0.45, 0.6, 1, 0.45, 0.6, 1], 3));
  const axes = new LineSegments(ax, new LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55 })); scene.add(axes);
  const mat = new PointsMaterial({ size: low ? 0.02 : 0.016, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, blending: AdditiveBlending, sizeAttenuation: true });
  let pts = null, dirty = true, dead = false, raf = 0, visible = true;
  function resize() { const w = container.clientWidth || 300, h = container.clientHeight || 260; renderer.setSize(w, h, false); renderer.domElement.style.width = "100%"; renderer.domElement.style.height = "100%"; camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; }
  let ro = null, io = null; try { ro = new ResizeObserver(resize); ro.observe(container); } catch (e) {}
  try { io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; }); io.observe(container); } catch (e) {}
  resize();
  controls.addEventListener("change", () => { dirty = true; });
  const loop = () => { if (dead) return; raf = requestAnimationFrame(loop); if (!visible || document.hidden) return; const m = controls.update(); if (m || dirty) { renderer.render(scene, camera); dirty = false; } };
  raf = requestAnimationFrame(loop);
  return {
    setPoints(pos, col) { if (pts) { scene.remove(pts); pts.geometry.dispose(); } const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setAttribute("color", new Float32BufferAttribute(col, 3)); pts = new Points(g, mat); scene.add(pts); dirty = true; },
    setAutoRotate(on) { controls.autoRotate = !!on; dirty = true; },
    reset() { camera.position.set(2.2, 1.4, 2.6); controls.target.set(0, 0, 0); controls.update(); dirty = true; },
    dispose() { dead = true; cancelAnimationFrame(raf); try { ro && ro.disconnect(); io && io.disconnect(); } catch (e) {} if (pts) pts.geometry.dispose(); ax.dispose(); mat.dispose(); controls.dispose(); renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {} if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement); },
  };
}

/* Réseau cristallin : le modèle (positions, couleurs, rayons) est calculé par l'application (engines/crystal.js) ;
   ici on l'affiche et on le manipule. Rotation libre dans toutes les directions (TrackballControls : quaternions, pas de blocage aux pôles),
   coupes, transparence, parts de sphères dans la maille, coordinence, entrée à l'intérieur. */
function lattice(container, opts) {
  opts = opts || {};
  const low = !!opts.lowPower;
  const renderer = new WebGLRenderer({ antialias: !low, alpha: true, powerPreference: low ? "low-power" : "default" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1.5 : 3)); renderer.setClearColor(0x000000, 0); renderer.localClippingEnabled = true;
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement); const el = renderer.domElement; el.style.touchAction = "none"; el.style.display = "block";
  const scene = new Scene(), camera = new PerspectiveCamera(40, 1, 0.01, 400);
  // éclairage en trois points (principal, débouchage, contre-jour) attaché à la caméra : le relief reste lisible quelle que soit l'orientation
  scene.add(new HemisphereLight(0xeef3ff, 0x20263a, 0.55)); scene.add(new AmbientLight(0xffffff, 0.18));
  const key = new DirectionalLight(0xffffff, 2.3); key.position.set(3, 5, 6); camera.add(key);
  const fill = new DirectionalLight(0xcfdcff, 0.55); fill.position.set(-6, -1, 3); camera.add(fill);
  const rim = new DirectionalLight(0xffffff, 0.9); rim.position.set(-2, 4, -6); camera.add(rim); scene.add(camera);
  const controls = new TrackballControls(camera, el); controls.rotateSpeed = 3.2; controls.zoomSpeed = 1.1; controls.panSpeed = 0.6; controls.staticMoving = false; controls.dynamicDampingFactor = 0.18;
  const root = new Group(); scene.add(root);
  const sphereGeo = new SphereGeometry(1, low ? 22 : 48, low ? 16 : 32), cylGeo = new CylinderGeometry(1, 1, 1, low ? 8 : 16, 1);
  const selMat = new MeshBasicMaterial({ color: 0xffd76a, side: BackSide, transparent: true, opacity: 0.9 });
  const cellMat = new LineBasicMaterial({ color: 0xe8c778 }), outMat = new MeshBasicMaterial({ color: 0x0b1020, side: BackSide }), bondM = new MeshStandardMaterial({ color: 0xc9d1de, roughness: 0.5 }), polyMat = new LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }), bondMat = new LineBasicMaterial({ color: 0xff9b4a });
  let M = null, meshes = [], outs = [], labs = [], extra = [], light = false, center = new Vector3(), radius = 5, sel = null, hi = null, op = 1, cut = null, parts = false, dirty = true, dead = false, raf = 0;
  const clipPlanes = () => { if (!parts || !M) return null; const a = M.a; return [new Plane(new Vector3(1, 0, 0), 0), new Plane(new Vector3(-1, 0, 0), a), new Plane(new Vector3(0, 1, 0), 0), new Plane(new Vector3(0, -1, 0), a), new Plane(new Vector3(0, 0, 1), 0), new Plane(new Vector3(0, 0, -1), a)]; };
  const texCache = {};
  function labTex(t, dark) { const k = t + (dark ? "d" : ""); if (texCache[k]) return texCache[k]; const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d");
    g.font = "700 46px 'Space Grotesk', system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 6; g.strokeStyle = dark ? "rgba(255,255,255,.85)" : "rgba(10,14,30,.85)"; g.fillStyle = dark ? "#0b1020" : "#ffffff";
    g.strokeText(t, 64, 34); g.fillText(t, 64, 34); const tx = new CanvasTexture(c); tx.anisotropy = 4; texCache[k] = tx; return tx; }
  function placeLabels() { if (!labs.length) return; const cp = camera.position; labs.forEach((sp, i) => { if (!sp) return; const s = M.sites[i], P = new Vector3(s.p[0], s.p[1], s.p[2]), d = cp.clone().sub(P).normalize(); sp.position.copy(P).addScaledVector(d, s.r * 1.02); }); }
  function clear() { meshes.forEach((m) => { root.remove(m); m.material.dispose(); }); outs.forEach((m) => root.remove(m)); labs.forEach((m) => { root.remove(m); m.material.dispose(); }); outs = []; labs = []; extra.forEach((o) => { root.remove(o); if (o.geometry !== sphereGeo) o.geometry.dispose(); }); meshes = []; extra = []; }
  function lines(pairs, mat) { if (!pairs.length) return; const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(pairs.flat(2), 3)); const l = new LineSegments(g, mat); l.renderOrder = 4; root.add(l); extra.push(l); }
  function build() {
    clear(); if (!M) return; const cp = clipPlanes();
    M.sites.forEach((s, i) => {
      const mp = { color: s.color, roughness: 0.3, metalness: 0, side: cp ? DoubleSide : 0, clippingPlanes: cp };
      const m = new Mesh(sphereGeo, low ? new MeshStandardMaterial(mp) : new MeshPhysicalMaterial({ ...mp, clearcoat: 0.55, clearcoatRoughness: 0.25 }));
      m.position.set(s.p[0], s.p[1], s.p[2]); m.scale.setScalar(s.r); m.userData = { id: i }; root.add(m); meshes.push(m);
      if (!low && !cp) { const o = new Mesh(sphereGeo, outMat); o.position.copy(m.position); o.scale.setScalar(s.r * 1.04 + 0.012); o.userData.out = i; root.add(o); outs[i] = o; }
      if (M.labels && s.label && !cp) { const sp = new Sprite(new SpriteMaterial({ map: labTex(s.label, s.labelDark), depthTest: true, transparent: true, toneMapped: false })); const ls = Math.max(s.r, 0.55) * 1.35; sp.scale.set(ls, ls / 2, 1); sp.userData.lab = i; sp.renderOrder = 5; root.add(sp); labs[i] = sp; } });
    (M.bonds || []).forEach(([a, b]) => { const A = new Vector3(...a), B = new Vector3(...b), D = new Vector3().subVectors(B, A), c = new Mesh(cylGeo, bondM);
      c.position.copy(A).addScaledVector(D, 0.5); c.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), D.clone().normalize()); c.scale.set(0.1, D.length(), 0.1); root.add(c); extra.push(c); });
    if (M.edges) lines(M.edges, cellMat);
    if (hi) { const c = M.sites[hi.c].p; lines(hi.ids.map((j) => [c, M.sites[j].p]), bondMat);
      const pe = []; hi.ids.forEach((a, x) => hi.ids.forEach((b, y) => { if (y <= x) return; const pa = M.sites[a].p, pb = M.sites[b].p, d = Math.hypot(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]); if (d < hi.d * 1.5) pe.push([pa, pb]); })); lines(pe, polyMat); }
    const h = new Mesh(sphereGeo, selMat); h.visible = false; h.userData.halo = 1; root.add(h); extra.push(h); apply(); }
  function apply() {
    if (!M) return; const halo = extra.find((o) => o.userData && o.userData.halo);
    meshes.forEach((m, i) => { const s = M.sites[i], inCut = cut ? s.p[cut.axis] <= cut.v + 1e-6 : true, focus = !hi || i === hi.c || hi.ids.includes(i);
      m.visible = inCut; const o = focus ? op : Math.min(op, 0.12); m.material.transparent = o < 1; m.material.opacity = o; m.material.depthWrite = o >= 1; m.renderOrder = o < 1 ? 2 : 0;
      if (outs[i]) outs[i].visible = inCut && o >= 1; if (labs[i]) labs[i].visible = inCut && o >= 0.5; });
    if (halo) { if (sel !== null && M.sites[sel] && meshes[sel].visible) { const s = M.sites[sel]; halo.visible = true; halo.position.set(s.p[0], s.p[1], s.p[2]); halo.scale.setScalar(s.r * 1.18 + 0.05); } else halo.visible = false; }
    dirty = true; }
  function fit() { if (!M) return; const b = M.sites.reduce((acc, s) => { for (let k = 0; k < 3; k++) { acc[0][k] = Math.min(acc[0][k], s.p[k]); acc[1][k] = Math.max(acc[1][k], s.p[k]); } return acc; }, [[Infinity, Infinity, Infinity], [-Infinity, -Infinity, -Infinity]]);
    center.set((b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2, (b[0][2] + b[1][2]) / 2); const rmax = M.sites.reduce((x, s) => Math.max(x, s.r), 0); radius = Math.max(1.5, Math.hypot(b[1][0] - b[0][0], b[1][1] - b[0][1], b[1][2] - b[0][2]) / 2 + rmax * 0.6);
    const dist = radius / Math.sin((camera.fov * Math.PI) / 360); controls.target.copy(center); camera.up.set(0, 1, 0);
    camera.position.copy(center).add(new Vector3(0.5, 0.38, 0.78).normalize().multiplyScalar(dist)); /* vue oblique : trois faces visibles, la face avant dominante */ controls.minDistance = 0.05; controls.maxDistance = dist * 4; camera.lookAt(center); controls.update(); dirty = true; }
  function resize() { const w = container.clientWidth || 300, h = container.clientHeight || 300; renderer.setSize(w, h, false); el.style.width = "100%"; el.style.height = "100%"; camera.aspect = w / h; camera.updateProjectionMatrix(); controls.handleResize(); dirty = true; }
  const ray = new Raycaster(), v2 = new Vector2(); let down = null;
  el.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
  el.addEventListener("pointerup", (e) => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) { down = null; return; } down = null;
    const r = el.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(v2, camera);
    const hit = ray.intersectObjects(meshes.filter((m) => m.visible && (m.material.opacity > 0.2)), false)[0]; sel = hit ? hit.object.userData.id : null;
    if (sel === null) { /* toucher tolérant : atome visible le plus proche du doigt, à moins de 22 px (les petites boules restent faciles à toucher) */
      let best = 22 * 22; const v = new Vector3(); meshes.forEach((m, i) => { if (!m.visible || m.material.opacity <= 0.2) return; v.copy(m.position).project(camera); if (v.z > 1) return;
        const x = (v.x + 1) / 2 * r.width, y = (1 - v.y) / 2 * r.height, d = (x - (e.clientX - r.left)) ** 2 + (y - (e.clientY - r.top)) ** 2; if (d < best) { best = d; sel = i; } }); }
    apply(); if (opts.onSelect) opts.onSelect(sel); });
  controls.addEventListener("change", () => { dirty = true; if (opts.onView) opts.onView(); });
  let ro; try { ro = new ResizeObserver(resize); ro.observe(container); } catch (e) { window.addEventListener("resize", resize); }
  resize();
  const loop = () => { if (dead) return; raf = requestAnimationFrame(loop); controls.update(); if (dirty) { placeLabels(); renderer.render(scene, camera); dirty = false; } };
  loop();
  return {
    setCrystal(m, keepView) { M = m; sel = null; if (hi && !(M.sites[hi.c])) hi = null; build(); if (!keepView) fit(); },
    setOpacity(o) { op = o; apply(); },
    setLight(on) { light = !!on; renderer.setClearColor(light ? 0xf3f5fa : 0x000000, light ? 1 : 0); cellMat.color.set(light ? 0xa87b12 : 0xe8c778); polyMat.color.set(light ? 0x1a2036 : 0xffffff); dirty = true; },
    setCut(c) { cut = c; apply(); },
    setParts(on) { parts = !!on; build(); },
    highlight(h) { hi = h; build(); },
    select(i) { sel = i; apply(); },
    reset() { fit(); },
    enterInside() { if (!M) return; controls.target.copy(center); const d = camera.position.clone().sub(center).normalize(); camera.position.copy(center).addScaledVector(d, Math.max(0.3, (M.a || 5) * 0.12)); controls.update(); dirty = true; },
    rotate(axis, deg) { const ax = axis === 0 ? new Vector3(1, 0, 0) : axis === 1 ? new Vector3(0, 1, 0) : new Vector3(0, 0, 1), q = new Quaternion().setFromAxisAngle(ax.applyQuaternion(camera.quaternion), (deg * Math.PI) / 180);
      camera.position.sub(controls.target).applyQuaternion(q).add(controls.target); camera.up.applyQuaternion(q); camera.lookAt(controls.target); controls.update(); dirty = true; },
    zoom(f) { camera.position.sub(controls.target).multiplyScalar(f).add(controls.target); controls.update(); dirty = true; },
    view() { const d = camera.position.clone().sub(controls.target); return { dist: d.length(), up: camera.up.toArray() }; },
    dispose() { dead = true; cancelAnimationFrame(raf); try { ro && ro.disconnect(); } catch (e) {} clear(); sphereGeo.dispose(); cylGeo.dispose(); Object.values(texCache).forEach((t) => t.dispose()); controls.dispose(); renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {} if (el.parentNode) el.parentNode.removeChild(el); },
  };
}

window.CQ3D = { supported, create, cloud, lattice, version: "4" };
