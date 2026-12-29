/* Charge nucléaire effective selon les règles de Slater (J. C. Slater, Phys. Rev. 36, 57, 1930).
   C'est une APPROXIMATION pédagogique : elle donne de bonnes tendances, pas des valeurs exactes
   (les valeurs tirées de calculs Hartree-Fock, par exemple Clementi et Raimondi 1963, diffèrent un peu).
   subshells : configuration électronique [{ n, l, count }] (l : 0 = s, 1 = p, 2 = d, 3 = f). */

// groupes de Slater : (1s) (2s,2p) (3s,3p) (3d) (4s,4p) (4d) (4f) (5s,5p) … ; rang = (n, 0 pour s/p, 1 pour d, 2 pour f)
const groupOf = (n, l) => [n, l <= 1 ? 0 : l - 1];
const before = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
const same = (a, b) => a[0] === b[0] && a[1] === b[1];

/** Constante d'écran σ subie par un électron de la sous-couche (n, l). */
export function slaterSigma(subshells, n, l) {
  const g = groupOf(n, l); let sigma = 0;
  for (const s of subshells) {
    if (!s.count) continue;
    const h = groupOf(s.n, s.l); let c = s.count;
    if (same(h, g)) { c -= s.n === n && s.l === l ? 1 : 0; sigma += c * (n === 1 ? 0.3 : 0.35); }   // l'électron ne s'écrante pas lui-même
    else if (before(h, g)) {
      if (g[1] > 0) sigma += c;                              // électron d ou f : tout groupe à gauche compte 1,00
      else sigma += c * (s.n === n - 1 ? 0.85 : s.n < n - 1 ? 1 : 0);   // électron s/p : couche n − 1 → 0,85 ; n − 2 et moins → 1,00
    }
  }
  return sigma;
}

/** Charge effective Z* = Z − σ pour un électron de la sous-couche (n, l). */
export const slaterZeff = (Z, subshells, n, l) => Z - slaterSigma(subshells, n, l);

/** Sous-couche de l'électron le plus externe (le premier arraché) : la couche n la plus haute, s ou p. */
export function outerSubshell(subshells) {
  const occ = subshells.filter((s) => s.count > 0), nmax = Math.max(...occ.map((s) => s.n));
  const top = occ.filter((s) => s.n === nmax && s.l <= 1).sort((a, b) => b.l - a.l)[0];
  return top || occ.sort((a, b) => b.n - a.n || b.l - a.l)[0];
}

/** Z* de l'électron le plus externe. */
export const slaterZeffOuter = (Z, subshells) => { const o = outerSubshell(subshells); return slaterZeff(Z, subshells, o.n, o.l); };
