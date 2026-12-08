/* Géométrie de la scène atomique (étape 2.1) : calculs purs, sans affichage, repris tels quels de AtomView.
   Unités : coordonnées de la scène SVG (le noyau est au centre, l'anneau le plus grand mesure ≈ 212).
   Ces positions sont des CONVENTIONS DE DESSIN : rayons, inclinaisons et vitesses ne sont pas des grandeurs
   physiques. Seuls les nombres d'électrons par couche ou sous-couche et les nombres de nucléons sont réels.
   Les couleurs sont fournies par l'appelant (subColor(l)) : ce module ne choisit aucune couleur. */

// couleurs uniques des modèles de Bohr, de Rutherford et de Thomson (palette « classique » par défaut)
export const SCENE_COLORS = { shell: "#9AD8FF", ruth: "#BFE6FF", th: "#8FD0FF" };

// Rayon de dessin de chaque couche n (modèles de Bohr, de Sommerfeld et quantique)
export function shellRadii(subs) {
  const ns = [...new Set(subs.map((s) => s.n))].sort((a, b) => a - b);
  const map = {};
  ns.forEach((n, i) => { map[n] = ns.length > 1 ? 64 + (i * 148) / (ns.length - 1) : 110; });
  return map;
}

// Modèle de Thomson : sphère positive de rayon Rp, électrons rangés en anneaux, croix « + » réparties (spirale dorée)
export function thomsonLayout(totalE, Z) {
  const caps = [1, 6, 12, 18, 24, 30, 36, 42];
  const rings = [];
  let left = totalE;
  for (let k = 0; left > 0 && k < caps.length; k++) { const c = Math.min(caps[k], left); rings.push(c); left -= c; }
  const Rp = 95 + 70 * Math.min(1, Z / 60);
  const pts = [];
  rings.forEach((c, k) => {
    const rk = rings.length === 1 ? 0 : (Rp * 0.86 * k) / (rings.length - 0.5);
    for (let j = 0; j < c; j++) {
      const a = (2 * Math.PI * j) / c + k * 0.3;
      pts.push({ x: rk * Math.cos(a), y: rk * Math.sin(a) });
    }
  });
  let plus = "";
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let k = 0; k < 26; k++) {
    const r = Rp * 0.9 * Math.sqrt((k + 0.5) / 26), a = k * golden;
    const x = r * Math.cos(a), y = r * Math.sin(a);
    plus += `M${(x - 3).toFixed(1)} ${y.toFixed(1)}h6M${x.toFixed(1)} ${(y - 3).toFixed(1)}v6`;
  }
  return { Rp, pts, plus };
}

// Orbites dessinées selon le modèle (a = demi-grand axe, b = demi-petit axe, c = décalage du foyer).
// model : edu | bohr | sommerfeld | rutherford | thomson | quantum | orbital ; subs triées par (n, l), count > 0.
export function orbitsFor(model, subs, shellR, totalE, subColor, colors = SCENE_COLORS) {
  if (!subs.length) return [];
  if (model === "bohr") {
    const ns = [...new Set(subs.map((s) => s.n))].sort((a, b) => a - b);
    return ns.map((n, i) => {
      const R = shellR[n];
      return { count: subs.filter((s) => s.n === n).reduce((t, s) => t + s.count, 0), n, l: 0,
               a: R, b: R, c: 0, sinAx: 0, cosAx: 1, ay0: 0, ay: 0, flat: true,
               espeed: 0.7 / (1 + i * 0.45), color: colors.shell, path: true };
    });
  }
  if (model === "sommerfeld") {
    return subs.map((s, i) => {
      // excentricité de Sommerfeld : b/a = k/n avec k = l + 1 ; le point le plus éloigné reste près de la couche
      const kn = (s.l + 1) / s.n, e = Math.sqrt(Math.max(0, 1 - kn * kn));
      const a = shellR[s.n] / (1 + 0.85 * e), b = a * kn, ax = 1.18 - Math.min(i, 7) * 0.05;
      return { count: s.count, n: s.n, l: s.l, a, b, c: a * e,
               sinAx: Math.sin(ax), cosAx: Math.cos(ax), ay0: i * 0.9, ay: 0.05 + (i % 4) * 0.02,
               espeed: 0.6 / (1 + i * 0.16), color: subColor(s.l), path: true };
    });
  }
  if (model === "rutherford") {
    const arr = [];
    for (let e = 0; e < totalE; e++) {
      const a = 72 + 140 * ((e * 0.6180339887 + 0.1) % 1), ax = (e * 2.3999) % Math.PI;
      arr.push({ count: 1, n: 0, l: 0, a, b: a, c: 0, sinAx: Math.sin(ax), cosAx: Math.cos(ax),
                 ay0: e * 1.7, ay: 0.06, espeed: 0.45 + ((e * 0.37) % 1) * 0.5,
                 color: colors.ruth, path: totalE <= 40 });
    }
    return arr;
  }
  if (model !== "edu") return []; // Thomson, quantique et orbitales : pas d'orbites
  // Vue pédagogique : un anneau par SOUS-COUCHE (s, p, d, f), regroupés par couche et espacés
  const big = 26, small = 12;     // grand écart entre couches, petit entre sous-couches
  let raw = 0, prevN = subs[0].n;
  const r0 = subs.map((s, i) => {
    if (i > 0) raw += (s.n !== prevN ? big : small);
    prevN = s.n;
    return raw;
  });
  const inner = 64, budget = 212; // anneau interne toujours hors du noyau
  const spread = Math.max(1, r0[r0.length - 1]);
  const scale = Math.min(1, (budget - inner) / spread);
  return subs.map((s, i) => {
    const R = inner + r0[i] * scale;
    const ax = 1.18 - Math.min(i, 7) * 0.05; // inclinaison du plan
    return {
      count: s.count, n: s.n, l: s.l, a: R, b: R, c: 0,
      sinAx: Math.sin(ax), cosAx: Math.cos(ax),
      ay0: i * 0.7, ay: 0.14 + (i % 5) * 0.03,
      espeed: 0.6 / (1 + i * 0.16), color: subColor(s.l), path: true,
    };
  });
}

// Modèle quantique : les positions tirées vont jusqu'à 1,45 × le rayon de la couche. Ce facteur réduit tout le nuage
// dans la même proportion pour que la couche la plus externe tienne dans le cadre (rayon utile 235 sur 250).
export const quantumFit = (shellR) => Math.min(1, 235 / (1.45 * Math.max(1, ...Object.values(shellR))));

// Électrons à dessiner : sur une orbite (kind "o"), dans la sphère de Thomson ("th") ou en nuage ("q").
export function electronLayout(model, { orbits, thomson, subs, shellR, subColor, colors = SCENE_COLORS }) {
  const list = [];
  if (model === "orbital") return list;   // le nuage de l'orbitale remplace les électrons
  if (model === "thomson") {
    thomson.pts.forEach((p) => list.push({ kind: "th", n: 0, x0: p.x, y0: p.y, color: colors.th }));
    return list;
  }
  if (model === "quantum") {
    const k = quantumFit(shellR);
    subs.forEach((s) => {
      for (let j = 0; j < s.count; j++) list.push({ kind: "q", n: s.n, l: s.l, R: shellR[s.n] * k, color: subColor(s.l), qx: 0, qy: 0, qz: 0 });
    });
    return list;
  }
  orbits.forEach((o, oi) => {
    for (let j = 0; j < o.count; j++) {
      list.push({ kind: "o", oi, n: o.n, l: o.l, color: o.color,
                  base: (j / o.count) * Math.PI * 2 + (model === "rutherford" ? oi * 2.1 : 0), speed: o.espeed });
    }
  });
  return list;
}

// Nucléons remplissant le VOLUME d'une sphère (cœur compact, compacité ≈ 0,62), protons répartis régulièrement.
// Coordonnées x, y, z dans [-1, 1] ; sphereR et dotR en unités de scène ; focal = distance de perspective.
export function nucleusPacking(protons, neutrons, focal) {
  const total = protons + neutrons;
  const pk = Math.max(0.6, Math.cbrt(total / 0.62) - 0.55), target = Math.min(46, 12 + Math.cbrt(total) * 6.5);
  const dotR = Math.min(9, Math.max(2.2, target / pk)), sphereR = Math.max(dotR * 0.6, dotR * pk);
  const pts = [];
  let pc = 0;
  for (let k = 0; k < total; k++) {
    const rr = Math.cbrt((k + 0.5) / total);          // densité uniforme dans le volume
    // direction : suite R2 (faible écart), indépendante du rayon → boule pleine et régulière
    const y = 1 - 2 * ((0.5 + k * 0.7548776662) % 1);
    const s = Math.sqrt(Math.max(0, 1 - y * y));
    const phi = 2 * Math.PI * ((0.5 + k * 0.5698402910) % 1);
    const want = Math.round(((k + 1) * protons) / total);
    const isProton = want > pc;
    if (isProton) pc++;
    pts.push({ x: rr * s * Math.cos(phi), y: rr * y, z: rr * s * Math.sin(phi), p: isProton });
  }
  return { pts, sphereR, dotR, coreR: sphereR * (focal / (focal - sphereR)) + dotR * 1.6 + 3 };
}

/* ===== Étape 2.5 : images fixes pour comparer deux modèles, et transition dessinée entre elles =====
   staticScene reprend la géométrie de l'atome animé à un instant fixe (t = 0,6), vue de face, sans rotation.
   Pour le modèle quantique, les positions « tirées au hasard » sont remplacées par une suite fixe (même image à chaque fois).
   lerpScene mélange deux images : les électrons sont associés dans l'ordre du décompte (des plus proches du noyau aux
   plus éloignés) ; c'est une aide visuelle, pas un phénomène physique. */
const frac = (x) => x - Math.floor(x);
export function staticScene(model, { subs, totalE, Z, protons, neutrons, subColor, colors = SCENE_COLORS, focal = 440 }) {
  const shellR = shellRadii(subs), th = thomsonLayout(totalE, Z);
  const orbits = orbitsFor(model, subs, shellR, totalE, subColor, colors);
  const els = electronLayout(model, { orbits, thomson: th, subs, shellR, subColor, colors });
  const tE = 0.6, focalE = 520, N = 40;
  const onOrbit = (o, th2) => {
    const ang = o.ay0 + o.ay * tE, cA = Math.cos(ang), sA = Math.sin(ang);
    const px = o.a * Math.cos(th2) - o.c, py = o.b * Math.sin(th2);
    return [px * cA + py * o.sinAx * sA, py * o.cosAx, -px * sA + py * o.sinAx * cA];
  };
  const pr = ([x, y, z]) => { const pp = focalE / (focalE - z); return [x * pp, y * pp, z]; };
  const paths = orbits.filter((o) => o.path).map((o) => {
    let d = "";
    for (let k = 0; k <= N; k++) { const [x, y] = pr(onOrbit(o, (k / N) * Math.PI * 2)); d += (k ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }
    return { d: d + "Z", color: o.color, op: model === "rutherford" ? 0.3 : 0.5 };
  });
  // nuage quantique : dans l'animation, les positions les plus éloignées (jusqu'à 1,45 × le rayon de la couche) sortent
  // parfois du cadre ; pour l'image fixe, on réduit tout le nuage dans la même proportion afin qu'il tienne dans le cadre.
  const electrons = els.map((m, i) => {
    if (m.kind === "th") return { x: m.x0, y: m.y0, r: 4.2, color: m.color, n: 0 };
    if (m.kind === "q") {
      const r = m.R * (0.55 + 0.9 * frac(i * 0.6180339887 + 0.13)), u = 2 * frac(i * 0.7548776662 + 0.29) - 1, ph = 2 * Math.PI * frac(i * 0.5698402910 + 0.41);
      const sq = Math.sqrt(1 - u * u), [x, y, z] = pr([r * sq * Math.cos(ph), r * u, r * sq * Math.sin(ph)]);
      const depth = Math.min(1, Math.max(0, (z / (m.R * 1.45) + 1) / 2));
      return { x, y, r: 2.2 + depth * 1.6, color: m.color, n: m.n };
    }
    const o = orbits[m.oi], [x, y, z] = pr(onOrbit(o, m.base + m.speed * tE));
    const depth = Math.min(1, Math.max(0, (z / o.a + 1) / 2));
    return { x, y, r: 3 + depth * 2.8, color: m.color, n: m.n };
  });
  let qk = 1;
  if (model === "quantum" && electrons.length) {   // réduction unique, juste assez pour que le point le plus éloigné tienne (rayon 235)
    qk = Math.min(1, 235 / Math.max(...electrons.map((e) => Math.hypot(e.x, e.y) + e.r)));
    for (const e of electrons) { e.x *= qk; e.y *= qk; }
  }
  let nucleus = [];
  if (model !== "thomson" && model !== "orbital") {
    const { pts, sphereR, dotR } = nucleusPacking(protons, neutrons, focal);
    nucleus = pts.map((p) => { const persp = focal / (focal - p.z * sphereR), depth = (p.z + 1) / 2;
      return { x: p.x * sphereR * persp, y: p.y * sphereR * persp, r: dotR * persp * (0.85 + depth * 0.2), p: p.p, z: p.z }; })
      .sort((a, b) => a.z - b.z);
  }
  return { model, paths, electrons, nucleus, sphere: model === "thomson" ? { r: th.Rp, plus: th.plus } : null,
           clouds: model === "quantum" ? [...new Set(subs.map((s) => s.n))].sort((a, b) => a - b).map((n) => qk * shellR[n]) : [] };   // anneau au rayon le plus probable de chaque couche, même réduction que les électrons
}
// Mélange de deux images (t = 0 : A, t = 1 : B). Opacités : A s'efface pendant que B apparaît.
export function lerpScene(A, B, t) {
  const n = Math.max(A.electrons.length, B.electrons.length), L = (a, b) => a + (b - a) * t, electrons = [];
  for (let i = 0; i < n; i++) {
    const a = A.electrons[i], b = B.electrons[i];
    if (a && b) electrons.push({ x: L(a.x, b.x), y: L(a.y, b.y), r: L(a.r, b.r), color: t < 0.5 ? a.color : b.color, op: 1 });
    else if (a) electrons.push({ ...a, op: 1 - t }); else electrons.push({ ...b, op: t });
  }
  const nucOp = A.nucleus.length && B.nucleus.length ? [1, 0] : [1 - t, t];
  return { electrons, layers: [{ s: A, op: 1 - t, nucOp: nucOp[0] }, { s: B, op: t, nucOp: A.nucleus.length && B.nucleus.length ? 0 : nucOp[1] }] };
}
