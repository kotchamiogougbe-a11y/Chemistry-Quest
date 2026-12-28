// GEOMETRY ENGINE 001 — logique pure (sans interface) de la campagne 15 « Géométrie des molécules ».
// Tout le calcul VSEPR vient du moteur de molécules existant (molGeometry, SHAPE, ANGLE de engines/molecule.js) :
// aucune forme ni aucun angle n'est écrit à la main ici.
import { molGeometry, SHAPE, ANGLE, molNb, molHimp } from "./molecule.js";

// molécules de la campagne, au format du moteur (hydrogènes implicites) ; l'atome central est l'atome 0
export const GEO_MOL = {
  ch4: { atoms: [{ el: "C" }], bonds: [] },
  nh3: { atoms: [{ el: "N" }], bonds: [] },
  h2o: { atoms: [{ el: "O" }], bonds: [] },
  co2: { atoms: [{ el: "C" }, { el: "O" }, { el: "O" }], bonds: [{ a: 0, b: 1, o: 2 }, { a: 0, b: 2, o: 2 }] },
  ch2o: { atoms: [{ el: "C" }, { el: "O" }], bonds: [{ a: 0, b: 1, o: 2 }] },
};
export const central = (k) => molGeometry(GEO_MOL[k])[0];          // { deg, lp, sn }
export const lonePairs = (k) => central(k).lp;
export const stericNumber = (k) => central(k).sn;
export const shapeOf = (k) => { const g = central(k); return SHAPE(g.sn, g.lp); };
export const angleOf = (k) => ANGLE[shapeOf(k)];
// somme des ordres de liaison de l'atome central (erreur typique : nombre stérique compté en liaisons)
export const bondOrderSum = (k) => { const m = GEO_MOL[k]; return molNb(m, 0).reduce((s, b) => s + b.o, 0) + molHimp(m, 0); };
// polarité : une molécule est apolaire si sa forme est symétrique (tétraédrique, trigonale plane, linéaire)
// ET si tous les atomes liés à l'atome central sont identiques ; sinon les moments des liaisons ne se compensent pas.
export function isPolar(k) {
  const m = GEO_MOL[k], sh = shapeOf(k);
  const ligands = [...molNb(m, 0).map((b) => m.atoms[b.j].el + b.o), ...Array(molHimp(m, 0)).fill("H1")];
  const same = ligands.every((x) => x === ligands[0]);
  return !(["tetra", "trig", "linear"].includes(sh) && same);
}
