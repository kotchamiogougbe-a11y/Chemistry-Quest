// Manifeste de version et service worker générés ensemble (release.mjs, 0.99.55).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import crypto from "node:crypto";
import { makeRelease, REQUIRED } from "../release.mjs";

const tmp = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), "cq-rel-")); for (const f of REQUIRED) fs.writeFileSync(path.join(d, f), "contenu " + f); return d; };

test("chaque fichier essentiel porte son empreinte SHA-256 et sa taille ; le service worker porte la même version", () => {
  const d = tmp(); fs.writeFileSync(path.join(d, "viewer3d.js"), "3d"); fs.writeFileSync(path.join(d, "LISEZ-MOI.md"), "doc");
  const m = makeRelease(d, { build: 300, version: "1.0.0", dataFormat: 1 });
  assert.equal(m.format, 1); assert.equal(m.channel, "stable"); assert.equal(m.build, 300);
  for (const f of REQUIRED) assert.deepEqual(m.files[f], { sha256: crypto.createHash("sha256").update("contenu " + f).digest("hex"), size: Buffer.byteLength("contenu " + f) });
  assert.ok(m.lazy["viewer3d.js"]); assert.ok(!m.lazy["LISEZ-MOI.md"]); assert.ok(!m.lazy["service-worker.js"] && !m.lazy["version.json"]);
  const sw = fs.readFileSync(path.join(d, "service-worker.js"), "utf8");
  assert.match(sw, /BUILD = 300, VERSION = "1\.0\.0", MANIFEST_FORMAT = 1/); assert.doesNotMatch(sw, /__BUILD__|__VERSION__/);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(d, "version.json"), "utf8")), m);
});
test("un fichier essentiel absent arrête la publication", () => {
  const d = tmp(); fs.rmSync(path.join(d, "labs.js"));
  assert.throws(() => makeRelease(d, { build: 1, version: "x", dataFormat: 1 }), /labs\.js/);
});
