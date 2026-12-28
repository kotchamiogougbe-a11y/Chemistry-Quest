import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const app = fs.readFileSync(new URL("../chemistry-quest.jsx", import.meta.url), "utf8");
const priv = fs.readFileSync(new URL("../../confidentialite.html", import.meta.url), "utf8");
test("aucun lien vers une adresse non configurée", () => {
  for (const s of [app, priv]) { assert.ok(!s.includes("mailto:contact@kotchami.com")); assert.ok(s.includes("mailto:kotchamiogougbe@gmail.com")); }
});
test("moyens de soutien : services et numéros confirmés", () => {
  const block = app.slice(app.indexOf("const SUPPORT = ["), app.indexOf("];", app.indexOf("const SUPPORT = [")));
  const got = [...block.matchAll(/label: "([^"]+)".*?value: "([^"]+)", display: "([^"]+)"/g)].map((m) => [m[1], m[2], m[3].replace(/ /g, "")]);
  assert.deepEqual(got, [["Wave", "+22788961209", "+22788961209"], ["NITA", "+22788961209", "+22788961209"], ["AMANA", "+22788961209", "+22788961209"], ["MTN MoMo", "+2290162066638", "+2290162066638"]]);
});
