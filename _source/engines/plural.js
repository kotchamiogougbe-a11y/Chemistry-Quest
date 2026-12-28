// Pluriel des compteurs (règles Unicode CLDR de l'arabe). Un texte peut écrire son compteur « {n:un|deux|# quelques|# beaucoup|# autre} » ;
// # est remplacé par le nombre. Catégories : 1 → un ; 2 → deux ; n mod 100 de 3 à 10 → quelques ; de 11 à 99 → beaucoup ;
// 0, 100, 101, 102… et les nombres non entiers → autre. Un « {n} » simple (français, anglais) est remplacé tel quel.
// Emploi : texte.replace(RX_N, plN(nombre)).
export const RX_N = /\{n(?::([^}]*))?\}/;
export const arPlCat = (v) => { const x = Number(v); if (!Number.isInteger(x)) return 4; if (x === 1) return 0; if (x === 2) return 1; const m = Math.abs(x) % 100; return m >= 3 && m <= 10 ? 2 : m >= 11 && m <= 99 ? 3 : 4; };
export const plN = (v) => (m, forms) => { if (!forms) return String(v); const f = forms.split("|"); return (f[arPlCat(v)] ?? f[f.length - 1]).replace(/#/g, String(v)); };
