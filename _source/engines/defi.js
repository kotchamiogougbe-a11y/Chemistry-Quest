/* Défi moléculaire entre élèves — calcul pur, sans affichage ni réseau. Même principe que les défis de Mathematics Quest :
   l'auteur construit une molécule et choisit des indices ; l'ami doit construire une molécule qui les vérifie tous.
   Les indices sont calculés par le moteur moléculaire (formule, groupes, cycles…) : aucun texte libre, aucun énoncé faux possible.
   Toute molécule valide qui vérifie les indices est acceptée, même différente de celle de l'auteur. */
import { molFormula, molMass, molAnalyze, molRings, molFind, molNorm, molOver, molFreeV, molKey, molKey2 } from "./molecule.js";
import { molComponents } from "./molgraph.js";

export const DEFI_ATOMS = 40, DEFI_MOST = 3;   // atomes lourds au plus (le lien reste court et le QR code lisible) ; indices au plus
const ATOM = /^(Cl|Br|[CHONSFIP])([pm]?)(-?\d{1,4})_(-?\d{1,4})$/, BOND = /^(\d{1,2})-(\d{1,2})-([123])$/;

// état d'un dessin : seule une espèce unique, finie et sans valence dépassée peut être jugée
export function defiState(m) {
  if (!m || !m.atoms || !m.atoms.length) return "empty";
  if (m.atoms.some((_, i) => molOver(m, i))) return "over";
  if (m.free && m.atoms.some((_, i) => molFreeV(m, i) > 0)) return "open";
  return molComponents(m).length > 1 ? "many" : "ok";
}
const base = (m) => molNorm(m) || m;
// molécule <-> texte court pour une adresse : atomes lourds (élément, charge, place) puis liaisons
export function defiWrite(m) {
  const n = base(m); if (defiState(m) !== "ok" || n.atoms.length > DEFI_ATOMS || n.atoms.some((a) => a.q && Math.abs(a.q) > 1)) return null;
  const x0 = Math.min(...n.atoms.map((a) => a.x)), y0 = Math.min(...n.atoms.map((a) => a.y));
  return n.atoms.map((a) => a.el + (a.q ? (a.q > 0 ? "p" : "m") : "") + Math.round((a.x - x0) * 10) + "_" + Math.round((a.y - y0) * 10)).join(".") + (n.bonds.length ? "__" + n.bonds.map((b) => b.a + "-" + b.b + "-" + b.o).join(".") : "");
}
export function defiRead(text) {
  if (typeof text !== "string" || text.length > 1500) return null; const [A, B] = text.split("__"), atoms = [], bonds = [], seen = new Set();
  for (const t of A.split(".")) { const m = ATOM.exec(t); if (!m || atoms.length >= DEFI_ATOMS) return null; const a = { el: m[1], x: +m[3] / 10, y: +m[4] / 10 }; if (m[2]) a.q = m[2] === "p" ? 1 : -1; atoms.push(a); }
  for (const t of B ? B.split(".") : []) { const m = BOND.exec(t); if (!m) return null; const a = +m[1], b = +m[2], k = Math.min(a, b) + "-" + Math.max(a, b); if (a === b || a >= atoms.length || b >= atoms.length || seen.has(k)) return null; seen.add(k); bonds.push({ a, b, o: +m[3] }); }
  const m = { atoms, bonds }; return defiState(m) === "ok" ? m : null;
}
/* Indices d'une molécule : { clé: valeur }. Une clé absente n'a pas de sens pour elle (pas de nom connu, pas de groupe…).
   f formule ; n nom (identifiant de la bibliothèque) ; g groupes ; r nombre de cycles ; b liaisons [doubles, triples] ; w masse molaire (0,1 g/mol) */
export const DEFI_KEYS = ["f", "n", "g", "r", "b", "w"];
export function defiClues(m) {
  const n = base(m), heavy = n.atoms.length, lib = molFind(m), g = molAnalyze(n).groups.slice().sort(), out = { f: molFormula(m) };
  if (lib) out.n = lib.id; if (g.length) out.g = g.join(",");
  if (heavy >= 3) out.r = molRings(n).length; if (heavy >= 2) out.b = [2, 3].map((o) => n.bonds.filter((b) => b.o === o).length).join(",");
  out.w = molMass(m).toFixed(1); return out;
}
export const defiSame = (a, b) => molKey(a) === molKey(b) && molKey2(a) === molKey2(b);
// jugement d'un dessin : { state, ok: [par indice], done }
export function defiCheck(target, keys, m) {
  const state = defiState(m); if (state !== "ok") return { state, ok: keys.map(() => false), done: false };
  const a = defiClues(target), b = defiClues(m), ok = keys.map((k) => a[k] !== undefined && a[k] === b[k]); return { state, ok, done: ok.length > 0 && ok.every(Boolean), now: b };
}
// lien complet : « atomes__liaisons__clés », en lettres, chiffres, points et tirets seulement (toute messagerie garde l'adresse entière), lu sans jamais faire confiance à son contenu ; null = ce n'est pas un défi
export const defiCode = (m, keys) => { const t = defiWrite(m); return t && keys.length ? (t.includes("__") ? t : t + "__") + "__" + keys.join("") : null; };
export function defiParse(text) {
  const [a, b, k, more] = String(text || "").split("__"); if (more !== undefined || !k) return null; const target = defiRead(a + (b ? "__" + b : "")); if (!target) return null;
  const has = defiClues(target), keys = [...new Set(k)].filter((x) => DEFI_KEYS.includes(x) && has[x] !== undefined).slice(0, DEFI_MOST); return keys.length ? { target, keys } : null;
}
