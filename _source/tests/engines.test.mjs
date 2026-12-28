/* Tests des moteurs scientifiques : chaque calcul est comparé à une valeur de référence publiée.
   Lancer : node --test tests/   (depuis _source). Aucune valeur de référence n'est inventée : la source est citée à côté. */
import test from "node:test";
import assert from "node:assert/strict";
import * as E from "../engines/index.js";

const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
const near = (a, b, tol, msg) => assert.ok(rel(a, b) <= tol, `${msg} : ${a} au lieu de ${b} (écart ${(rel(a, b) * 100).toFixed(4)} %, tolérance ${tol * 100} %)`);

test("constantes : hc = 1239,841984 eV·nm (SI 2019, exact)", () => {
  near(E.HC_EV_NM, 1239.841984, 1e-9, "hc");
});

test("énergie d'ionisation de H : 13,598434 eV (NIST ASD)", () => {
  near(E.ionizationEnergy(1, 1), 13.598434, 1e-4, "E_i(H)");
});

test("énergie d'ionisation de He⁺ : 54,417760 eV (NIST, Handbook of Basic Atomic Spectroscopic Data)", () => {
  const heNucleusMe = 4.001506179127 / 5.485799090441e-4;   // masse du noyau ⁴He / masse de l'électron (CODATA 2022)
  near(E.ionizationEnergy(1, 2, heNucleusMe), 54.417760, 1e-4, "E_i(He⁺)");
});

// raies de Balmer mesurées, dans l'air : NIST, Handbook of Basic Atomic Spectroscopic Data (déjà utilisées dans le Labo « Spectres »)
for (const [n, air] of [[3, 656.28518], [4, 486.13615], [5, 434.0462], [6, 410.174]]) {
  test(`Balmer n = ${n} → 2 : ${air} nm dans l'air (NIST), écart < 0,01 %`, () => {
    near(E.vacuumToAir(E.transitionWavelength(n, 2)), air, 1e-4, "λ");
  });
}

test("Lyman α : 121,567 nm dans le vide (NIST ASD)", () => {
  near(E.transitionWavelength(2, 1), 121.567, 1e-4, "λ Lyman α");
});

test("passage vide → air : raie D2 du sodium 589,1583 → 588,9950 nm (NIST)", () => {
  near(E.vacuumToAir(589.1583), 588.9950, 2e-6, "λ air");
});

const integrate = (f, a, b, N = 20000) => { const h = (b - a) / N; let s = f(a) + f(b); for (let i = 1; i < N; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };

for (const [n, l] of [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [3, 2], [4, 3]]) {
  test(`orbitale ${n}${"spdf"[l]} : ∫ r²R² dr = 1 et ⟨r⟩ = [3n² − l(l+1)]/2`, () => {
    const rmax = 60 * n;
    near(integrate((r) => E.radialDensity(n, l, r), 0, rmax), 1, 1e-6, "normalisation");
    near(integrate((r) => r * E.radialDensity(n, l, r), 0, rmax), E.meanRadius(n, l), 1e-6, "⟨r⟩");
  });
}

test("valeurs exactes au noyau : R_10(0) = 2, R_20(0) = 1/√2 (unités a0)", () => {
  near(E.radialR(1, 0, 0), 2, 1e-12, "R10(0)");
  near(E.radialR(2, 0, 0), 1 / Math.SQRT2, 1e-12, "R20(0)");
});

test("rayon le plus probable de 1s = a0 (maximum de r²R²)", () => {
  let best = 0, rb = 0; for (let r = 0.001; r < 5; r += 0.001) { const p = E.radialDensity(1, 0, r); if (p > best) { best = p; rb = r; } }
  near(rb, 1, 2e-3, "r max");
});

test("surfaces nodales : 3d → 0 sphérique, 2 angulaires ; 4s → 3 sphériques", () => {
  assert.deepEqual(E.nodeCount(3, 2), { radial: 0, angular: 2 });
  assert.deepEqual(E.nodeCount(4, 0), { radial: 3, angular: 0 });
  // la fonction radiale de 3s change bien de signe deux fois
  let changes = 0, prev = Math.sign(E.radialShape(3, 0, 0.01)); for (let r = 0.02; r < 40; r += 0.01) { const s = Math.sign(E.radialShape(3, 0, r)); if (s && s !== prev) { changes++; prev = s; } }
  assert.equal(changes, 2);
});

test("Legendre : P₂⁰(x) = (3x² − 1)/2, P₁¹(x) = −√(1 − x²)", () => {
  for (const x of [-0.9, -0.3, 0, 0.4, 0.8]) {
    assert.ok(Math.abs(E.legendre(2, 0, x) - (3 * x * x - 1) / 2) < 1e-12);
    assert.ok(Math.abs(E.legendre(1, 1, x) + Math.sqrt(1 - x * x)) < 1e-12);
  }
});

test("nuage 1s : la distance moyenne des points tirés vaut 1,5 a0 (à 2 % près)", () => {
  const { pts } = E.sampleOrbitalCloud(1, 0, () => 1, 20000, 42);
  let s = 0; for (let k = 0; k < 20000; k++) s += Math.hypot(pts[k * 4], pts[k * 4 + 1], pts[k * 4 + 2]);
  near(s / 20000, 1.5, 0.02, "⟨r⟩ échantillonné");
});

test("nuage : même graine → mêmes points (pas de scintillement)", () => {
  const a = E.sampleOrbitalCloud(2, 1, (x, y, z) => z, 500, 7).pts, b = E.sampleOrbitalCloud(2, 1, (x, y, z) => z, 500, 7).pts;
  assert.deepEqual(Array.from(a), Array.from(b));
});

test("noyau : 931,494 MeV ↔ 1 u ; 1 MeV = 1,602176634 × 10⁻¹³ J", () => {
  near(E.mevToU(931.49410372), 1, 1e-12, "u (CODATA 2022)");
  near(E.mevToJ(1), 1.602176634e-13, 1e-12, "J");
  near(E.remainingFraction(3 * 5730, 5730), 1 / 8, 1e-12, "3 demi-vies");
});

test("cinétique : à t½, [A] = c0/2 pour les ordres 0, 1 et 2", () => {
  for (const o of [0, 1, 2]) near(E.concentration(o, 1.6, 0.07, E.halfTime(o, 1.6, 0.07)), 0.8, 1e-12, "ordre " + o);
});
