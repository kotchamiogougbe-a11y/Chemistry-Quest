/* Diagramme de phases pression–température d'un corps simple, à partir de points MESURÉS :
   point triple (Tt, Pt), point critique (Tc, Pc), fusion et ébullition normales sous 1 atm.
   Les courbes entre ces points sont des INTERPOLATIONS (schéma), pas des mesures :
   - vaporisation : ln P linéaire en 1/T (Clausius-Clapeyron) par morceaux, point triple → ébullition normale → point critique ;
   - sublimation (T < Tt) : même loi ; si la sublimation sous 1 atm est mesurée (Ts, cas de l'arsenic), la courbe passe par ce point ;
     sinon, elle prend la pente de la vaporisation au point triple (la chaleur de fusion est négligée, la vraie courbe est un peu plus raide) ;
   - vaporisation connue par un seul point (arsenic) : pente de la sublimation (approximation) ;
   - fusion : verticale au-dessus du point triple. Sa pente réelle, très faible, n'est pas représentée : les températures de fusion
     des fiches sont arrondies au dixième de degré, ce qui ne permet pas de la calculer.
   T en kelvins, P en pascals. */
export const ATM = 101325;

export function phaseModel({ Tt, Pt, Tc, Pc, Tb, Ts }) {
  const L = Math.log;
  // nœuds de la courbe de vaporisation, en (1/T, ln P), triés par température croissante
  const nodes = [[Tt, Pt]];
  if (Tb != null && Tb > Tt && (Tc == null || Tb < Tc)) nodes.push([Tb, ATM]);
  if (Tc != null && Pc != null) nodes.push([Tc, Pc]);
  const seg = (T) => { for (let i = 1; i < nodes.length; i++) if (T <= nodes[i][0]) return i; return nodes.length - 1; };
  const lerp = (T, a, b) => { const x = 1 / T, xa = 1 / a[0], xb = 1 / b[0]; return Math.exp(L(a[1]) + ((x - xa) * (L(b[1]) - L(a[1]))) / (xb - xa)); };
  const slopeV = nodes.length >= 2 ? (L(nodes[1][1]) - L(nodes[0][1])) / (1 / nodes[1][0] - 1 / nodes[0][0]) : null;   // d lnP / d(1/T) = −ΔH/R
  const slopeS = Ts != null ? (L(ATM) - L(Pt)) / (1 / Ts - 1 / Tt) : slopeV;
  const ps = (T) => (slopeS == null ? null : Math.exp(L(Pt) + slopeS * (1 / T - 1 / Tt)));
  const pv = (T) => { if (nodes.length >= 2) { const i = seg(T); return lerp(T, nodes[i - 1], nodes[i]); } return slopeS == null ? null : Math.exp(L(Pt) + slopeS * (1 / T - 1 / Tt)); };
  const tf = () => Tt;
  const approxV = nodes.length < 2;   // vaporisation tracée avec une pente empruntée
  function state(T, P) {
    if (Tc != null && T >= Tc) return Pc != null && P >= Pc ? "sc" : "g";
    if (T < Tt) return P > ps(T) ? "s" : "g";
    return P < pv(T) ? "g" : "l";
  }
  return { pv, ps, tf, state, nodes, approxV };
}
