/* SAUVEGARDES PRUDENTES — lecture qui ne détruit jamais rien (29 décembre 2026).
   Règle : une sauvegarde qu'on ne sait pas lire (abîmée, d'une version inconnue ou plus récente, de forme inattendue)
   n'est jamais traitée comme vide ni écrasée sans copie. On en garde d'abord une copie exacte, sur l'appareil,
   sous une clé « cq:quarantaine:… ». Cette copie n'est jamais effacée automatiquement ; elle fait partie du fichier
   « Mon laboratoire » (export), comme toutes les clés « cq: ».
   Si la copie est impossible (stockage plein, ou donnée de plus de 1 Mo), l'appelant doit s'abstenir d'écrire
   par-dessus l'original : le champ « safe » vaut alors false.
   Calcul pur : le stockage est passé en paramètre (localStorage dans l'application, un faux stockage dans les tests). */

export const QUAR_PREFIX = "cq:quarantaine:";
export const QUAR_MAX = 1024 * 1024;

const base = (key) => QUAR_PREFIX + String(key).replace(/^cq:/, "") + ":";
const stampOf = (d) => d.toISOString().replace(/[:.]/g, "-");      // 2026-12-29T15-22-01-123Z : caractères admis par l'import

/* Met de côté une copie exacte de « raw ». Renvoie la clé de la copie (existante si la même donnée est déjà gardée),
   ou null si la copie n'a pas pu être faite et vérifiée. */
export function quarantine(storage, key, raw, now = new Date()) {
  if (typeof raw !== "string" || raw === "") return null;
  const b = base(key);
  try {
    for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (k && k.indexOf(b) === 0 && storage.getItem(k) === raw) return k; }
  } catch (e) { return null; }
  if (raw.length > QUAR_MAX) return null;
  let k = b + stampOf(now), n = 1;
  try { while (storage.getItem(k) !== null) k = b + stampOf(now) + "-" + n++; storage.setItem(k, raw); return storage.getItem(k) === raw ? k : null; }
  catch (e) { return null; }
}

/* Liste des copies gardées : [{ key, of, at, size }] (of = clé d'origine, sans « cq: »). */
export function listQuarantine(storage) {
  const out = [];
  try {
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i); if (!k || k.indexOf(QUAR_PREFIX) !== 0) continue;
      const rest = k.slice(QUAR_PREFIX.length), j = rest.search(/:\d{4}-\d{2}-\d{2}T/);
      out.push({ key: k, of: j > 0 ? rest.slice(0, j) : rest, at: j > 0 ? rest.slice(j + 1) : "", size: (storage.getItem(k) || "").length });
    }
  } catch (e) {}
  return out.sort((a, b) => (a.key < b.key ? -1 : 1));
}

/* Lecture JSON gardée. check(valeur) dit si la valeur est utilisable telle quelle.
   Renvoie { value, status, kept, safe } — status : "none" (rien d'enregistré), "ok", "corrupt" (JSON illisible),
   "invalid" (forme inattendue), "unavailable" (stockage inaccessible). value est null sauf pour "ok". */
export function readGuarded(storage, key, check, now = new Date()) {
  let raw = null;
  try { raw = storage.getItem(key); } catch (e) { return { value: null, status: "unavailable", kept: null, safe: false }; }
  if (raw === null || raw === "") return { value: null, status: "none", kept: null, safe: true };
  let v;
  try { v = JSON.parse(raw); } catch (e) { const kept = quarantine(storage, key, raw, now); return { value: null, status: "corrupt", kept, safe: !!kept }; }
  if (check && !check(v)) { const kept = quarantine(storage, key, raw, now); return { value: null, status: "invalid", kept, safe: !!kept }; }
  return { value: v, status: "ok", kept: null, safe: true };
}
