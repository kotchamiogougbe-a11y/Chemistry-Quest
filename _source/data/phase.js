/* Points triples et critiques de corps simples — vérifiés le 8 décembre 2026 (voir SOURCES-DONNEES.md).
   Sources comparées : bibliothèque « chemicals » 1.5.2 (C. Bell, licence MIT ; pour les fluides, valeurs des équations d'état
   de référence du NIST), page Wikipédia « Triple point » et page « Critical points of the elements (data page) » (valeurs du CRC Handbook).
   T en kelvins, P en pascals. tm / tb : températures de fusion et d'ébullition normales (°C) des fiches de l'application.
   n2 : un seul des deux sources donne la pression du point triple (confiance moyenne). alt : valeur divergente de l'autre source.
   L'hélium n'a pas de point triple solide-liquide-gaz : il n'est pas dans cette liste. */
export const PHASE = {
  1: { Tt: 13.957, Pt: 7358, Tc: 33.145, Pc: 1.2964e6, note: "nH2" },
  7: { Tt: 63.151, Pt: 12520, Tc: 126.192, Pc: 3.3958e6 },
  8: { Tt: 54.361, Pt: 146.3, Tc: 154.581, Pc: 5.043e6 },
  10: { Tt: 24.5561, Pt: 43350, Tc: 44.4, Pc: 2.6616e6, altPc: 2.76e6 },
  18: { Tt: 83.8058, Pt: 68891, Tc: 150.687, Pc: 4.863e6 },
  33: { Tt: 1090, Pt: 3.628e6, Tc: 1673, Pc: null, n2: true },
  36: { Tt: 115.775, Pt: 73534, Tc: 209.48, Pc: 5.525e6 },
  53: { Tt: 386.65, Pt: 12070, Tc: 819, Pc: 11.7e6, n2: true },
  54: { Tt: 161.405, Pt: 81772, Tc: 289.733, Pc: 5.842e6 },
  80: { Tt: 234.3156, Pt: 1.65e-4, altPt: 2.67e-4, Tc: 1750, Pc: 172e6, altPc: 160.8e6 },
  86: { Tt: 202.15, Pt: 70000, Tc: 377, Pc: 6.28e6, n2: true },
};
