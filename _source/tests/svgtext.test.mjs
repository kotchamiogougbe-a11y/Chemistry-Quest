// Textes des dessins (engines/svgtext.js)
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { unitsPerPixel, legible, TEXT_SIZES, TEXT_MIN } from "../engines/svgtext.js";
const src = fs.readFileSync(new URL("../chemistry-quest.jsx", import.meta.url), "utf8");
test("unités par pixel : le côté le plus réduit commande ; dessin caché ou sans cadre : 1", () => { assert.equal(unitsPerPixel(340, 170, 170, 170), 2); assert.equal(unitsPerPixel(340, 170, 340, 85), 2); assert.equal(unitsPerPixel(0, 0, 100, 100), 1); assert.equal(unitsPerPixel(340, 170, 0, 0), 1); });
test("taille lisible : jamais plus petite que la taille d'origine", () => { assert.equal(TEXT_MIN, 11); assert.equal(legible(8.5), "max(8.5px,calc(11px*var(--u,1)))"); });
test("toute taille de texte écrite en attribut jusqu'à 16 est couverte par la règle", () => { const used = new Set([...src.matchAll(/fontSize="([0-9.]+)"/g)].map((m) => m[1]).filter((s) => +s <= 16)); assert.ok(used.size > 5); for (const s of used) assert.ok(TEXT_SIZES.includes(s), "fontSize=" + s + " : à ajouter dans TEXT_SIZES"); });
test("aucun <text> n'écrit une petite taille fixe en style, hors décor (ions dissous, plaque graduée en millimètres)", () => { const small = [...src.matchAll(/<text[^\n]*?fontSize: "([0-9.]+)px"/g)].map((m) => +m[1]).filter((v) => v < 11); assert.deepEqual(small.filter((v) => ![3.6, 4, 5].includes(v)), []); });
