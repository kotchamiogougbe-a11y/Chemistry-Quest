// La feuille de style de l'interface n'emploie que les couleurs de la palette nommée, plus les exceptions listées.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { UI_PALETTE, UI_PALETTE_EXCEPTIONS } from "../engines/palette.js";

const src = fs.readFileSync(new URL("../chemistry-quest.jsx", import.meta.url), "utf8");
const a = src.indexOf("const CSS = `"), css = src.slice(a, src.indexOf("\n`;", a));

test("palette : 22 couleurs nommées, valeurs hexadécimales valides et distinctes", () => {
  const hexes = Object.values(UI_PALETTE).map((x) => x.hex);
  assert.equal(hexes.length, 22);
  hexes.forEach((h) => assert.match(h, /^#[0-9a-f]{6}$/));
  assert.equal(new Set(hexes).size, hexes.length);
});
test("feuille de style : aucune couleur hors de la palette et des exceptions", () => {
  const allowed = new Set([...Object.values(UI_PALETTE).map((x) => x.hex), ...UI_PALETTE_EXCEPTIONS]);
  const used = new Set((css.match(/#[0-9a-fA-F]{6}\b/g) || []).map((h) => h.toLowerCase()));
  const extra = [...used].filter((h) => !allowed.has(h));
  assert.deepEqual(extra, [], "couleurs nouvelles : " + extra.join(", ") + " — prendre une couleur de engines/palette.js");
});
