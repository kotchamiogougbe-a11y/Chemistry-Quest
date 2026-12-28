/* NUCLEAR TRANSFORMATION ENGINE 001 — bilans de fusion à partir de masses mesurées (calcul pur, sans affichage).
   Source des énergies de liaison des noyaux légers : AME2020 (Wang, Huang, Kondev, Audi, Naimi, Chinese Physics C 45, 030003, 2021),
   fichier mass_1.mas20, colonne « énergie de liaison par nucléon » (keV), arrondie ici à 0,1 keV. Cadre pédagogique, non opérationnel. */
// [Z, N, B/A en keV]
// toutes les valeurs mesurées de A = 2 à 20 (les valeurs estimées, marquées « # » dans la table, sont exclues)
const AME_BA = [[1, 1, 1112.2831], [1, 2, 2827.2654], [2, 1, 2572.6804], [1, 3, 1720.4491], [2, 2, 7073.9156], [3, 1, 1153.7603], [1, 4, 1336.3592], [2, 3, 5512.1325], [3, 2, 5266.1325], [1, 5, 961.6395], [2, 4, 4878.5199], [3, 3, 5332.3312], [4, 2, 4487.2478], [2, 5, 4123.0578], [3, 4, 5606.4401], [4, 3, 5371.5487], [5, 2, 3558.7055], [2, 6, 3924.521], [3, 5, 5159.7124], [4, 4, 7062.4356], [5, 3, 4717.1551], [6, 2, 3101.5242], [2, 7, 3349.038], [3, 6, 5037.7685], [4, 5, 6462.6693], [5, 4, 6257.0713], [6, 3, 4337.4233], [2, 8, 2995.134], [3, 7, 4531.3512], [4, 6, 6497.6306], [5, 5, 6475.0835], [6, 4, 6032.0426], [7, 3, 3643.6724], [3, 8, 4155.3817], [4, 7, 5952.5402], [5, 6, 6927.7323], [6, 5, 6676.4563], [7, 4, 5358.4023], [8, 3, 3162.4372], [3, 9, 3791.5999], [4, 8, 5720.7223], [5, 7, 6631.2237], [6, 6, 7680.1446], [7, 5, 6170.11], [8, 4, 4881.9755], [3, 10, 3507.6307], [4, 9, 5241.4359], [5, 8, 6496.4194], [6, 7, 7469.8495], [7, 6, 7238.8634], [8, 5, 5811.7636], [4, 10, 4993.8973], [5, 9, 6101.6451], [6, 8, 7520.3198], [7, 7, 7475.6148], [8, 6, 7052.2783], [9, 5, 5285.2091], [4, 11, 4540.9708], [5, 10, 5880.0438], [6, 9, 7100.1696], [7, 8, 7699.4603], [8, 7, 7463.6915], [9, 6, 6497.4597], [10, 5, 4868.7285], [4, 12, 4285.2851], [5, 11, 5507.3535], [6, 10, 6922.0546], [7, 9, 7373.7971], [8, 8, 7976.2072], [9, 7, 6964.049], [10, 6, 6083.1777], [5, 12, 5269.6677], [6, 11, 6558.0262], [7, 10, 7286.2294], [8, 9, 7750.7291], [9, 8, 7542.3284], [10, 7, 6640.4991], [11, 6, 5522.7653], [5, 13, 4976.6306], [6, 12, 6426.1321], [7, 11, 7038.5627], [8, 10, 7767.0981], [9, 9, 7631.6383], [10, 8, 7341.2577], [11, 7, 6202.2176], [5, 14, 4719.6346], [6, 13, 6118.274], [7, 12, 6948.5452], [8, 11, 7566.4952], [9, 10, 7779.0192], [10, 9, 7567.3431], [11, 8, 6937.8864], [12, 7, 5901.4992], [5, 15, 4405.6529], [6, 14, 5961.4356], [7, 13, 6709.1717], [8, 12, 7568.5707], [9, 11, 7720.1351], [10, 10, 8032.2412], [11, 9, 7298.5028], [12, 8, 6728.0252]];
export const AME_SOURCE = "AME2020 — M. Wang, W.J. Huang, F.G. Kondev, G. Audi, S. Naimi, Chinese Physics C 45, 030003 (2021)";
export const AME_MAX_A = 20;
const key = (z, n) => z + "-" + n;
export const AME_B = Object.fromEntries([[key(1, 0), 0], [key(0, 1), 0], ...AME_BA.map(([z, n, ba]) => [key(z, n), (ba * (z + n)) / 1000])]);   // MeV
export const ameB = (z, n) => (AME_B[key(z, n)] !== undefined ? AME_B[key(z, n)] : null);
export const ameList = () => AME_BA.map(([z, n, ba]) => ({ z, n, A: z + n, BA: ba / 1000 }));
/* Le noyau (z, n) se brise-t-il spontanément en deux fragments répertoriés ? Renvoie le canal de cassure le plus favorable (Q > 0), ou null. */
export function breakup(z, n) {
  const B = ameB(z, n); if (B === null) return null; let best = null;
  for (const k of Object.keys(AME_B)) { const [z1, n1] = k.split("-").map(Number), z2 = z - z1, n2 = n - n1;
    if (z2 < 0 || n2 < 0 || z1 + n1 === 0 || z2 + n2 === 0 || z1 * 1000 + n1 > z2 * 1000 + n2) continue;
    const B2 = ameB(z2, n2); if (B2 === null) continue; const Q = AME_B[k] + B2 - B;
    if (Q > 1e-9 && (!best || Q > best.Q)) best = { a: [z1, n1], b: [z2, n2], Q }; }
  return best;
}
/* Réactions documentées (chaîne proton-proton, cycle CNO, combustion du lithium, réactions de laboratoire). Q en MeV calculé ici à partir des masses
   (sauf p + p, où un proton devient un neutron par interaction faible : Q de la littérature, 0,42 MeV, partagé entre e⁺ et ν). */
export const DOC_REACTIONS = [
  { in: [[1, 0], [1, 0]], out: [[1, 1]], extra: ["e+", "nu"], Q: 0.42, key: "pp", weak: true },
  { in: [[1, 0], [0, 1]], out: [[1, 1]], extra: ["g"], key: "np" },
  { in: [[1, 1], [1, 0]], out: [[2, 1]], extra: ["g"], key: "dp" },
  { in: [[2, 1], [2, 1]], out: [[2, 2], [1, 0], [1, 0]], key: "he3he3" },
  { in: [[2, 1], [2, 2]], out: [[4, 3]], extra: ["g"], key: "he3he4" },
  { in: [[1, 1], [1, 2]], out: [[2, 2], [0, 1]], key: "dt" },
  { in: [[1, 1], [1, 1]], out: [[2, 1], [0, 1]], key: "dd" },
  { in: [[1, 1], [2, 1]], out: [[2, 2], [1, 0]], key: "dhe3" },
  { in: [[1, 2], [1, 2]], out: [[2, 2], [0, 1], [0, 1]], key: "tt" },
  { in: [[2, 2], [2, 2], [2, 2]], out: [[6, 6]], extra: ["g"], key: "3a" },
  { in: [[6, 6], [2, 2]], out: [[8, 8]], extra: ["g"], key: "ca" },
  { in: [[3, 4], [1, 0]], out: [[2, 2], [2, 2]], key: "li7p" },
  { in: [[3, 3], [0, 1]], out: [[1, 2], [2, 2]], key: "li6n" },
  { in: [[3, 3], [1, 0]], out: [[2, 1], [2, 2]], key: "li6p" },
  { in: [[3, 3], [1, 1]], out: [[2, 2], [2, 2]], key: "li6d" },
  { in: [[5, 6], [1, 0]], out: [[2, 2], [2, 2], [2, 2]], key: "b11p" },
  { in: [[6, 6], [1, 0]], out: [[7, 6]], extra: ["g"], key: "c12p" },
  { in: [[7, 7], [1, 0]], out: [[8, 7]], extra: ["g"], key: "n14p" },
  { in: [[7, 8], [1, 0]], out: [[6, 6], [2, 2]], key: "n15p" },
];
const sig = (list) => list.map(([z, n]) => key(z, n)).sort().join("|");
const sumB = (list) => list.reduce((s, [z, n]) => s + (ameB(z, n) ?? NaN), 0);
export const reactionQ = (r) => (r.Q !== undefined ? r.Q : sumB(r.out) - sumB(r.in));
// conservation des nucléons (protons et neutrons séparément, sauf interaction faible)
export const conserves = (r) => { const t = (l) => l.reduce((a, [z, n]) => [a[0] + z, a[1] + n], [0, 0]), a = t(r.in), b = t(r.out); return r.weak ? a[0] + a[1] === b[0] + b[1] : a[0] === b[0] && a[1] === b[1]; };
/* Analyse d'une combinaison choisie par l'utilisateur ; heavyB(z, n) facultatif : énergie de liaison pour A > 20 (mesurée ou estimée par l'appelant).
   kind : "doc" (réaction documentée) | "unbound" (le noyau composé se brise aussitôt) | "nodata" (noyau non répertorié dans les données utilisées)
          | "nonuc" (aucun proton : aucun noyau lié de neutrons seuls n'est connu) | "compound" (noyau composé lié, réaction non répertoriée ici). */
export function analyseFusion(picks, heavyB) {
  const doc = DOC_REACTIONS.find((r) => sig(r.in) === sig(picks));
  if (doc) return { kind: "doc", r: doc, Q: reactionQ(doc) };
  const z = picks.reduce((s, p) => s + p[0], 0), n = picks.reduce((s, p) => s + p[1], 0), A = z + n;
  if (z === 0) return { kind: "nonuc", z, n };
  const Bin = picks.reduce((s, [a, b]) => s + (a + b > 20 ? (heavyB ? heavyB(a, b).B : NaN) : ameB(a, b)), 0);
  if (A <= AME_MAX_A) { const B = ameB(z, n); if (B === null) return { kind: "nodata", z, n };
    const br = breakup(z, n); if (br) return { kind: "unbound", z, n, br, Qform: B - Bin };
    return { kind: "compound", z, n, Q: B - Bin, measured: true }; }
  if (!heavyB) return { kind: "nodata", z, n };
  const h = heavyB(z, n); return { kind: "compound", z, n, Q: h.B - Bin, measured: !!h.measured };
}
