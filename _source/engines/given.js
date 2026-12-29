/* Ligne « Données » des missions du jeu (calcul pur, sans texte).
   Les campagnes 1 à 8 sont antérieures à cette ligne. Plutôt que de recopier des nombres, elle est lue dans les tables déjà sourcées des moteurs :
   électrons de valence (molecule.js), mailles publiées (crystal.js), espèces de l'équation (reaction.js), produit ionique de l'eau (acidbase.js).
   Règle : une donnée aide à raisonner, elle ne donne jamais la réponse ni un indice. */
import { MVE } from "./molecule.js";
import { STRUCTS } from "./game.js";
import { RX } from "./reaction.js";
import { KE25 } from "./acidbase.js";
export const GIVEN_Z = { cu2p: ["Cu", 29], al3p: ["Al", 13] };   // numéro atomique (définition de l'élément), vérifié par test contre la table périodique
const MOL = ["build", "repair", "isomer", "family"], CRY = ["assign", "count", "coord", "packing", "denser"];
const cell = (id, z) => { const s = STRUCTS[id], o = { id, hex: !!s.cell.hex, a: s.cell.a, c: s.cell.hex ? s.cell.c : null }; return z ? { ...o, z: s.basis.length } : o; };
/* Renvoie null quand la mission affiche déjà ses données (tableau calculé ou ligne rédigée), sinon { k, … }. */
export function givenFor(ms) {
  const g = ms.goal;
  if (MOL.includes(g.type)) return { k: "valence", v: ms.atoms.map((e) => [e, MVE[e]]) };
  if (CRY.includes(g.type)) {
    if (g.type !== "denser") return { k: "cell", v: [cell(g.struct, g.type === "packing")] };
    const dens = !g.metric;   // masse volumique : il faut aussi le contenu de la maille et la masse molaire
    return { k: "cell", v: g.options.map((id) => cell(id, g.metric !== "coord")), ...(dens ? { M: Object.entries(STRUCTS[g.options[0]].el) } : {}) };
  }
  if (g.type === "balance") return { k: "species", v: [...new Set([...RX[g.rx].l, ...RX[g.rx].r])] };
  if (g.type === "electrons") return GIVEN_Z[g.ion] ? { k: "neutral", el: GIVEN_Z[g.ion][0], Z: GIVEN_Z[g.ion][1] } : null;
  if (g.type === "classify") return { k: "ke", t: 25, exp: Math.round(Math.log10(KE25)) };
  return null;
}
