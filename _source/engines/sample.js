/* SAMPLE ENGINE 001 — échantillon persistant et opérations de laboratoire (calcul pur, sans affichage).
   Modèle : un sel soluble et de l'eau, à température fixe. Les données (solubilité, masse volumique des solutions) sont fournies par l'appelant,
   avec leurs sources ; aucune valeur n'est extrapolée hors de la table : la fonction le signale au lieu d'inventer. */

// interpolation linéaire dans une table croissante [[x, y], …] ; null hors des bornes
export function interp(table, x) {
  if (!table.length || x < table[0][0] - 1e-12 || x > table[table.length - 1][0] + 1e-12) return null;
  for (let i = 1; i < table.length; i++) { const [x0, y0] = table[i - 1], [x1, y1] = table[i]; if (x <= x1 + 1e-12) return x1 === x0 ? y0 : y0 + (y1 - y0) * (x - x0) / (x1 - x0); }
  return table[table.length - 1][1];
}
/* État d'un mélange sel + eau : d = { M (g/mol), sol (g de sel pour 100 g d'eau), rho: [[% en masse, g/cm³]] }.
   Renvoie la masse dissoute, l'excès solide, la fraction massique, la molalité, et — seulement si la table le permet — la masse volumique,
   le volume de la solution et les concentrations. Les volumes ne sont jamais supposés additifs. */
export function brine(mSalt, mWater, d) {
  const cap = mWater > 0 ? d.sol * mWater / 100 : 0, dis = Math.min(mSalt, cap), excess = mSalt - dis, mSol = dis + mWater;
  const r = { cap, dissolved: dis, excess, saturated: mWater > 0 && mSalt >= cap - 1e-9, mSolution: mSol, w: mSol > 0 ? dis / mSol : 0, n: dis / d.M, b: mWater > 0 ? dis / d.M / (mWater / 1000) : null, rho: null, V: null, c: null, cm: null, why: null };
  if (mWater <= 0) { r.why = "nowater"; return r; }
  const rho = interp(d.rho, r.w * 100);
  if (rho === null) { r.why = "rho"; return r; }
  r.rho = rho; r.V = mSol / rho; r.c = r.n / (r.V / 1000); r.cm = dis / (r.V / 1000); return r;
}
/* Échantillon : { id, name, salt (g, total), water (g, présente), evaporated (g d'eau partie), history: [{ op, salt, water, … }] }.
   Chaque opération renvoie un nouvel échantillon (l'ancien n'est pas modifié) et ajoute une ligne d'historique. */
export function sampleNew(id, name, salt, origin) { return { id, name, salt, water: 0, evaporated: 0, origin: origin || null, history: [{ op: "take", salt, water: 0 }] }; }
export function sampleAddWater(s, mWater) { const t = { ...s, water: s.water + mWater }; t.history = s.history.concat([{ op: "water", add: mWater, salt: t.salt, water: t.water }]); return t; }
// évapore une fraction f (0…1) de l'eau présente ; le sel ne s'évapore pas : il recristallise dès que la solution est saturée
export function sampleEvaporate(s, f) { const k = Math.max(0, Math.min(1, f)), gone = s.water * k, t = { ...s, water: s.water - gone, evaporated: s.evaporated + gone };
  t.history = s.history.concat([{ op: "evap", gone, salt: t.salt, water: t.water }]); return t; }
// bilan de matière : ce qui est entré (sel prélevé + eau ajoutée) = ce qui est présent + eau évaporée
export function sampleBalance(s) {
  const saltIn = s.history.filter((h) => h.op === "take").reduce((a, h) => a + h.salt, 0), waterIn = s.history.filter((h) => h.op === "water").reduce((a, h) => a + h.add, 0);
  const out = s.salt + s.water + s.evaporated; return { saltIn, waterIn, present: s.salt + s.water, evaporated: s.evaporated, gap: saltIn + waterIn - out };
}
// balance : lecture arrondie à la résolution, après tare
export const balanceRead = (load, tare, res) => Math.round((load - tare) / res) * res;
