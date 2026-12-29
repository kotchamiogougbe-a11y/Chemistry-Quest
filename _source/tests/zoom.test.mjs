// KOTCHAMI DEEP ZOOM : moteur de zoom continu (engines/zoom.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { SALT_ZOOM, ZOOM_SRC, ZOOM_EXP_MIN, ZOOM_EXP_MAX, fitRatio, landmarksAt, focusLandmark, siLength } from "../engines/zoom.js";
test("chaque repère a une taille positive dans la plage du zoom, un statut connu et une source", () => {
  for (const l of SALT_ZOOM) { assert.ok(l.size > 0 && l.size <= 10 ** ZOOM_EXP_MAX && l.size >= 10 ** ZOOM_EXP_MIN, l.id);
    assert.ok(["obs", "est", "ord", "lim", "def"].includes(l.status), l.id); assert.ok(ZOOM_SRC[l.src], l.id);
    if (l.range) assert.ok(l.range[0] <= l.size && l.size <= l.range[1], l.id); }
});
test("la chaîne suivie (grain → quarks) va en décroissant", () => {
  const c = SALT_ZOOM.filter((l) => l.chain).map((l) => l.size); for (let i = 1; i < c.length; i++) assert.ok(c[i] < c[i - 1]);
  assert.deepEqual(SALT_ZOOM.filter((l) => l.chain).map((l) => l.id), ["grain", "cell", "ion", "nucleus", "proton", "quark"]);
});
test("cadrage : à 10⁻³ m le grain est lisible ; à 5 × 10⁻¹⁵ m on voit le noyau et le proton, pas l'atome", () => {
  assert.ok(landmarksAt(SALT_ZOOM, -3.3).some((l) => l.id === "grain"));
  const f = landmarksAt(SALT_ZOOM, -14.3).map((l) => l.id); assert.ok(f.includes("nucleus") && f.includes("proton") && !f.includes("ion"));
  assert.equal(focusLandmark(SALT_ZOOM, -9.3).id, "cell"); assert.equal(focusLandmark(SALT_ZOOM, -18).id, "quark");
  assert.ok(Math.abs(fitRatio(5e-4, Math.log10(5e-4)) - 1) < 1e-12);
});
test("unités lisibles", () => {
  assert.deepEqual(siLength(5e-4).map((x) => (typeof x === "number" ? +x.toFixed(6) : x)), [500, "µm"]);
  assert.equal(siLength(1.68e-15)[1], "fm"); assert.equal(siLength(1)[1], "m"); assert.equal(siLength(1e-18)[1], "am");
});

test("tableau périodique : cases d'au moins 24 px à l'ouverture, quelle que soit la largeur", async () => {
  const { ptReadScale, PT_MIN } = await import("../engines/zoom.js");
  for (let w = 240; w <= 1600; w += 10) { const s0 = Math.min(1.7, w / 924), s = ptReadScale(s0, 46); assert.ok(s * 46 >= PT_MIN, w + " px"); assert.ok(s >= s0); if (s0 * 46 >= PT_MIN) assert.equal(s, s0); }
});
