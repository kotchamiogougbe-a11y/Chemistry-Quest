/* SEPARATION ENGINE 001 — séparer les constituants d'un mélange (calcul pur, sans affichage).
   Chaque opération agit grâce à UNE propriété (aimantation, solubilité, taille des grains, densité, volatilité) et rend compte de ce qui se passe,
   y compris quand elle ne sert à rien : elle renvoie alors un code « why » et laisse les récipients inchangés.
   Modèle idéal, déclaré à l'écran : aucune perte, résidu rincé et séché, une seule température pour la solubilité (20 °C).
   Sources : solubilité de NaCl, eau, quartz, fer : CRC Handbook ; limites sable / argile : ISO 14688-1 ; rétention 11 µm : papier filtre Whatman n° 1 (fabricant) ;
   densité de l'huile d'arachide 0,914 à 0,917 : Règlement sur les aliments et drogues du Canada, B.09.007. */
export const SEP_FILTER_UM = 11;      // taille des particules retenues par le papier filtre pris comme modèle (µm)
export const SEP_NACL_SOL = 35.89;    // g de NaCl pour 100 g d'eau à 20 °C (même valeur que la paillasse du sel, vérifiée par test)
// size : [min, max] en µm ; null = pas de grains (liquide) ; le sel dissous n'a pas de grains
export const SEP_SUB = {
  salt:  { state: "solid", size: [63, 2000], soluble: true, density: [2.17, 2.17] },
  sand:  { state: "solid", size: [63, 2000], density: [2.65, 2.65] },
  clay:  { state: "solid", size: [0, 2], density: null },
  iron:  { state: "solid", size: [63, 2000], magnetic: true, density: [7.87, 7.87] },
  water: { state: "liquid", size: null, density: [0.998, 0.998], bp: 100 },
  oil:   { state: "liquid", size: null, density: [0.914, 0.917] },
};
export const SEP_OPS = ["magnet", "water", "filter", "settle", "evap", "distill"];
export const SEP_PROP = { magnet: "magnetism", water: "solubility", filter: "size", settle: "density", evap: "volatility", distill: "volatility" };
export const SEP_WATER = 50;          // eau versée à chaque ajout (g)
/* missions : mélange de départ (g), corps à obtenir purs, et question de prédiction posée avant l'opération « ask.op » au sujet de « ask.sub » */
export const SEP_MISSIONS = [
  { id: "salt",  mix: { salt: 15, sand: 40 }, goal: ["salt", "sand"], ask: { op: "filter", sub: "salt" } },
  { id: "oil",   mix: { water: 100, oil: 50 }, goal: ["water", "oil"], ask: { op: "settle", sub: "oil" } },
  { id: "sea",   mix: { water: 150, salt: 5 }, goal: ["water", "salt"], ask: { op: "distill", sub: "salt" } },
  { id: "iron",  mix: { iron: 20, sand: 30, salt: 25 }, goal: ["iron", "sand", "salt"], ask: { op: "filter", sub: "salt" } },
  { id: "mud",   mix: { water: 150, sand: 25, clay: 10 }, goal: ["water", "sand"], ask: { op: "filter", sub: "clay" } },
  { id: "all",   mix: { iron: 15, sand: 30, salt: 20, water: 100, oil: 40 }, goal: ["iron", "sand", "salt", "water", "oil"], ask: { op: "distill", sub: "salt" } },
];
export const SEP_IDS = SEP_MISSIONS.map((m) => m.id);
export const sepMission = (id) => SEP_MISSIONS.find((m) => m.id === id) || null;

const EPS = 1e-9;
const has = (c, k) => (c[k] || 0) > EPS;
const clean = (c) => Object.fromEntries(Object.entries(c).filter(([, v]) => v > EPS));
// sel dissous et sel resté solide dans un récipient
export function sepSalt(c) { const s = c.salt || 0, cap = (c.water || 0) * SEP_NACL_SOL / 100, dis = Math.min(s, cap); return { dissolved: dis, solid: s - dis }; }
export const sepMass = (c) => Object.values(c).reduce((a, b) => a + b, 0);
export const sepPure = (c) => { const k = Object.keys(clean(c)); return k.length === 1 ? k[0] : null; };
const retained = (k) => { const z = SEP_SUB[k].size; return !!z && z[0] >= SEP_FILTER_UM; };

/* applique une opération au contenu c d'un récipient.
   Renvoie { ok:false, why } ou { ok:true, out:[{ role, c }], lost (g d'eau partie dans l'air), added (g d'eau versée), notes:[codes] } */
export function sepApply(op, c) {
  c = clean(c);
  const no = (why) => ({ ok: false, why }), yes = (out, o = {}) => ({ ok: true, out: out.map((x) => ({ role: x.role, c: clean(x.c) })).filter((x) => sepMass(x.c) > EPS), lost: 0, added: 0, notes: [], ...o });
  const { salt, water = 0, ...rest } = c, sl = sepSalt(c);
  if (op === "magnet") {
    if (!has(c, "iron")) return no("noiron");
    if (sepPure(c)) return no("pure");
    const { iron, ...r } = c; return yes([{ role: "magnet", c: { iron } }, { role: "rest", c: r }]);
  }
  if (op === "water") {
    if (sepPure(c) === "water") return no("pure");
    const n = { ...c, water: water + SEP_WATER }, s2 = sepSalt(n), notes = [];
    if (salt) notes.push(s2.solid > EPS ? "undissolved" : "dissolved"); else notes.push("insoluble");
    return yes([{ role: "mix", c: n }], { added: SEP_WATER, notes });
  }
  if (op === "filter") {
    if (!has(c, "water")) return no("noliquid");
    if (has(c, "oil")) return no("oilfilter");
    const res = {}, fil = { water };
    for (const k of Object.keys(rest)) (retained(k) ? res : fil)[k] = rest[k];
    if (sl.solid > EPS) res.salt = sl.solid;
    if (sl.dissolved > EPS) fil.salt = sl.dissolved;
    if (!Object.keys(res).length) return no(has(c, "clay") ? "clayonly" : salt ? "saltonly" : "pure");
    const notes = []; if (has(c, "clay")) notes.push("claypass"); if (sl.solid > EPS) notes.push("saltstuck");
    return yes([{ role: "residue", c: res }, { role: "filtrate", c: fil }], { notes });
  }
  if (op === "settle") {
    if (!has(c, "oil") || !has(c, "water")) return no("nolayers");
    const { oil, ...r } = c; return yes([{ role: "top", c: { oil } }, { role: "bottom", c: r }]);
  }
  if (op === "evap" || op === "distill") {
    if (!has(c, "water")) return no("nowater");
    if (has(c, "oil")) return no("oilheat");
    const { water: w, ...r } = c;
    if (op === "distill") return sepPure(c) ? no("pure") : yes([{ role: "flask", c: r }, { role: "distillate", c: { water: w } }]);
    return yes([{ role: "dish", c: r }], { lost: w });
  }
  return no("unknown");
}

/* État d'une mission : { id, pots:[{ n, role, c }], next, lost, added, log:[{ op, n, … }] } — jamais modifié sur place. */
export function sepStart(id) { const m = sepMission(id); return m ? { id, pots: [{ n: 1, role: "mix", c: { ...m.mix } }], next: 2, lost: 0, added: 0, log: [] } : null; }
export function sepStep(st, n, op) {
  const i = st.pots.findIndex((p) => p.n === n); if (i < 0) return { st, r: { ok: false, why: "unknown" } };
  const r = sepApply(op, st.pots[i].c); if (!r.ok) return { st, r };
  let next = st.next; const made = r.out.map((o, j) => ({ n: j === 0 ? n : next++, role: o.role, c: o.c }));   // le premier produit garde le numéro du récipient
  const pots = [...st.pots.slice(0, i), ...made, ...st.pots.slice(i + 1)];
  return { st: { ...st, pots, next, lost: st.lost + r.lost, added: st.added + r.added, log: st.log.concat([{ op, n, prop: SEP_PROP[op], out: made.map((p) => p.n) }]) }, r };
}
/* Bilan : pour chaque corps demandé, la masse obtenue pure et la masse attendue (l'eau versée compte ; l'eau évaporée est perdue). */
export function sepGoals(st) {
  const m = sepMission(st.id);
  return m.goal.map((k) => { const want = (m.mix[k] || 0) + (k === "water" ? st.added : 0), got = st.pots.reduce((a, p) => a + (sepPure(p.c) === k ? p.c[k] : 0), 0);
    return { k, want, got, ok: Math.abs(want - got) < 1e-6 * want + 1e-9, lost: k === "water" && st.lost > EPS }; });
}
export const sepDone = (st) => sepGoals(st).every((g) => g.ok);
// l'eau demandée est partie dans l'air : la mission ne peut plus réussir sans recommencer
export const sepStuck = (st) => sepGoals(st).some((g) => g.lost);
// où se trouve un corps après une opération : rôle du récipient, ou « both » s'il est partagé
export function sepWhere(r, sub) { const w = r.out.filter((o) => has(o.c, sub)).map((o) => o.role); return w.length === 1 ? w[0] : w.length ? "both" : null; }
// nombre minimal d'opérations (parcours en largeur) — sert aux tests, jamais affiché comme un score
export function sepMin(id, max = 7) {
  const key = (s) => s.lost + "|" + s.pots.map((p) => Object.entries(p.c).sort().map(([k, v]) => k + v.toFixed(3)).join()).sort().join(";");
  let front = [sepStart(id)]; const seen = new Set(front.map(key));
  for (let d = 0; d <= max; d++) { if (front.some(sepDone)) return d; const nx = [];
    for (const s of front) if (!sepStuck(s) && s.added <= 150) for (const p of s.pots) for (const op of SEP_OPS) { const t = sepStep(s, p.n, op); if (t.r.ok) { const k = key(t.st); if (!seen.has(k)) { seen.add(k); nx.push(t.st); } } }
    front = nx; }
  return null;
}
// missions réussies gardées sur l'appareil (clé cq:sep) : seulement des identifiants connus
export const SEP_KEY = "cq:sep";
export const sepLoad = (raw) => { const d = raw && Array.isArray(raw.done) ? raw.done : []; return SEP_IDS.filter((id) => d.includes(id)); };
