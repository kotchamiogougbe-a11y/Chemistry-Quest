// Caméra indépendante (engines/camera.js) : le zoom ne touche que la vue du dessin.
import { test } from "node:test";
import assert from "node:assert/strict";
import { camOf, camVB, camClamp, camZoom, camPan, camScreenToSvg, camUnitsPerPx, camLevel } from "../engines/camera.js";

const base = camOf([0, 0, 360, 180]), lim = { bounds: base, minW: 360 / 16, maxW: 360 };
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);

test("zoom autour d'un point : ce point reste immobile, la vue rétrécit du facteur demandé", () => {
  const c = camZoom(base, 2, 90, 45, lim);
  near(c.w, 180); near(c.h, 90);
  // le point (90, 45) occupe la même fraction de la vue avant et après
  near((90 - base.x) / base.w, (90 - c.x) / c.w); near((45 - base.y) / base.h, (45 - c.y) / c.h);
  near(camLevel(c, base), 2);
});

test("limites : pas plus loin que la vue d'origine, pas plus près que minW, rapport largeur/hauteur conservé", () => {
  const out = camZoom(base, 0.25, 180, 90, lim); near(out.w, 360); near(out.h, 180);
  let c = base; for (let i = 0; i < 20; i++) c = camZoom(c, 2, 200, 100, lim);
  near(c.w, 360 / 16); near(c.h / c.w, 0.5);
});

test("déplacement : le centre de la vue reste dans les bornes", () => {
  const c = camZoom(base, 4, 180, 90, lim), far = camPan(c, 10000, -10000, lim);
  near(far.x + far.w / 2, 360); near(far.y + far.h / 2, 0);
  const p = camPan(c, 5, 3, lim); near(p.x, c.x + 5); near(p.y, c.y + 3);
});

test("écran → dessin avec bandes (preserveAspectRatio meet)", () => {
  const rect = { width: 400, height: 400 };   // vue 2:1 dans un carré : bandes de 100 px en haut et en bas
  const [x, y] = camScreenToSvg(base, rect, 200, 200); near(x, 180); near(y, 90);
  const [x0, y0] = camScreenToSvg(base, rect, 0, 100); near(x0, 0); near(y0, 0);
  near(camUnitsPerPx(base, rect), 0.9);
});

test("facteur invalide ou nul : vue inchangée ; format viewBox", () => {
  assert.deepEqual(camZoom(base, 0, 1, 1, lim), base); assert.deepEqual(camZoom(base, NaN, 1, 1, lim), base);
  assert.equal(camVB({ x: 1.123456, y: 2, w: 3, h: 4 }), "1.1235 2 3 4");
});
