import test from "node:test"; import assert from "node:assert/strict";
import { findMentions, pathBox, camFit, camOf } from "../engines/index.js";
const EL = [{ id: 92, names: ["Uranium", "uranium", "يورانيوم"] }, { id: 26, names: ["Fer", "Iron", "حديد"] }];
const CO = [{ id: "NE", names: ["Niger", "Niger", "النيجر"] }, { id: "NG", names: ["Nigeria", "Nigeria", "نيجيريا"] }, { id: "GN", names: ["Guinée", "Guinea", "غينيا"] }, { id: "GW", names: ["Guinée-Bissau", "Guinea-Bissau", "غينيا بيساو"] },
  { id: "US", names: ["États-Unis", "United States", "الولايات المتحدة"] }];
test("élément et pays dans la même requête", () => {
  assert.deepEqual(findMentions("Uranium au Niger", EL).map((m) => m.id), [92]);
  assert.deepEqual(findMentions("Uranium au Niger", CO).map((m) => m.id), ["NE"]);
  assert.deepEqual(findMentions("uranium niger", CO).map((m) => m.id), ["NE"]);
  assert.deepEqual(findMentions("Uranium in Niger", EL).map((m) => m.id), [92]);
  assert.deepEqual(findMentions("fer aux États-Unis", CO).map((m) => m.id), ["US"]);
  assert.deepEqual(findMentions("fer aux etats unis", CO).map((m) => m.id), ["US"]);
});
test("mots entiers seulement : Nigeria n'est pas Niger", () => {
  assert.deepEqual(findMentions("uranium au Nigeria", CO).map((m) => m.id), ["NG"]);
  assert.deepEqual(findMentions("Nig", CO), []);
});
test("une mention incluse dans une plus longue est ignorée", () => {
  assert.deepEqual(findMentions("Guinée-Bissau", CO).map((m) => m.id), ["GW"]);
});
test("arabe : article et préfixes", () => {
  assert.deepEqual(findMentions("اليورانيوم في النيجر", EL).map((m) => m.id), [92]);
  assert.deepEqual(findMentions("اليورانيوم في النيجر", CO).map((m) => m.id), ["NE"]);
  assert.deepEqual(findMentions("بالنيجر", CO).map((m) => m.id), ["NE"]);
});
test("boîte d'un tracé et cadrage", () => {
  assert.deepEqual(pathBox("M10,20L30,25L15,40Z"), { x: 10, y: 20, w: 20, h: 20 });
  assert.equal(pathBox(""), null);
  const lim = { bounds: camOf([0, 0, 1000, 500]), minW: 50, maxW: 1000 };
  const c = camFit({ x: 500, y: 200, w: 40, h: 40 }, 0.5, lim);
  assert.ok(Math.abs(c.x + c.w / 2 - 520) < 1e-9 && Math.abs(c.y + c.h / 2 - 220) < 1e-9);   // centré sur la boîte
  assert.ok(c.w >= 40 && c.h >= 40 && Math.abs(c.h / c.w - 0.5) < 1e-9);                   // la boîte entière tient, rapport conservé
  assert.equal(camFit({ x: 500, y: 200, w: 2, h: 2 }, 0.5, lim).w, 50);                     // jamais plus près que la limite
});
import { buildIndex, search } from "../engines/index.js";
test("arabe : un mot sans article trouve le nom avec article", () => {
  const ix = buildIndex([{ type: "element", id: 26, label: { fr: "Fer", en: "Iron", ar: "الحديد" }, kw: {} }, { type: "place", id: "geo", label: { fr: "Les éléments sur Terre", en: "Elements on Earth", ar: "العناصر على الأرض" }, kw: {} }]);
  assert.equal(search(ix, "حديد", "ar")[0].e.id, 26);
  assert.equal(search(ix, "الحديد", "ar")[0].e.id, 26);
  assert.equal(search(ix, "الأرض", "ar")[0].e.id, "geo");
  assert.equal(search(ix, "fer", "fr")[0].e.id, 26);
});
import { pathMainBox } from "../engines/index.js";
import { readFileSync } from "node:fs";
test("boîte principale : territoires lointains écartés, îles voisines gardées", () => {
  const two = "M0,0L10,0L10,10L0,10ZM500,500L502,500L502,502Z";                 // un grand morceau, un petit très loin
  assert.deepEqual([pathMainBox(two).x, pathMainBox(two).w], [0, 10]);
  const isl = "M0,0L10,0L10,10L0,10ZM12,4L14,4L14,6Z";                           // une île proche
  assert.equal(pathMainBox(isl).w, 14);
  const W = JSON.parse(readFileSync(new URL("../world110.json", import.meta.url)));
  const box = (a2) => pathMainBox(W.c.find((c) => c[0] === a2)[4]);
  assert.ok(box("US").x > 100, "États-Unis sans Hawaï");
  assert.ok(box("FR").cx > 448 && box("FR").cx < 520, "France métropolitaine");
  for (const c of W.c) if (c[0]) { const b = pathMainBox(c[4]); assert.ok(b && b.w > 0 && b.h > 0 && b.w < 400, c[0] + " : boîte " + JSON.stringify(b)); }
});
test("mentions : variantes d'orthographe d'une lettre, jamais sur les mots courts", () => {
  const A = [{ id: 13, names: ["Aluminium", "Aluminium", "الألمنيوم"] }, { id: 92, names: ["Uranium", "Uranium", "اليورانيوم"] }];
  assert.deepEqual(findMentions("الألومنيوم في غينيا", A).map((m) => m.id), [13]);
  assert.deepEqual(findMentions("Uranim au Niger", A).map((m) => m.id), [92]);
  assert.deepEqual(findMentions("uranium au Nigeria", CO).map((m) => m.id), ["NG"]);
});
