/* Géométrie de la scène atomique (étape 2.1) : calculs purs, sans affichage, repris tels quels de AtomView.
   Unités : coordonnées de la scène SVG (le noyau est au centre, l'anneau le plus grand mesure ≈ 212).
   Ces positions sont des CONVENTIONS DE DESSIN : rayons, inclinaisons et vitesses ne sont pas des grandeurs
   physiques. Seuls les nombres d'électrons par couche ou sous-couche et les nombres de nucléons sont réels.
   Les couleurs sont fournies par l'appelant (subColor(l)) : ce module ne choisit aucune couleur. */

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
export function orbitsFor(model, subs, shellR, totalE, subColor) {
  if (!subs.length) return [];
  if (model === "bohr") {
    const ns = [...new Set(subs.map((s) => s.n))].sort((a, b) => a - b);
    return ns.map((n, i) => {
      const R = shellR[n];
      return { count: subs.filter((s) => s.n === n).reduce((t, s) => t + s.count, 0), n, l: 0,
               a: R, b: R, c: 0, sinAx: 0, cosAx: 1, ay0: 0, ay: 0, flat: true,
               espeed: 0.7 / (1 + i * 0.45), color: "#9AD8FF", path: true };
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
                 color: "#BFE6FF", path: totalE <= 40 });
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

// Électrons à dessiner : sur une orbite (kind "o"), dans la sphère de Thomson ("th") ou en nuage ("q").
export function electronLayout(model, { orbits, thomson, subs, shellR, subColor }) {
  const list = [];
  if (model === "orbital") return list;   // le nuage de l'orbitale remplace les électrons
  if (model === "thomson") {
    thomson.pts.forEach((p) => list.push({ kind: "th", n: 0, x0: p.x, y0: p.y, color: "#8FD0FF" }));
    return list;
  }
  if (model === "quantum") {
    subs.forEach((s) => {
      for (let j = 0; j < s.count; j++) list.push({ kind: "q", n: s.n, R: shellR[s.n], color: subColor(s.l), qx: 0, qy: 0, qz: 0 });
    });
    return list;
  }
  orbits.forEach((o, oi) => {
    for (let j = 0; j < o.count; j++) {
      list.push({ kind: "o", oi, n: o.n, color: o.color,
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
