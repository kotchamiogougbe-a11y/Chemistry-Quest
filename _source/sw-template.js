/* Service worker — Chemistry Quest, version __VERSION__ (construction __BUILD__).
   Généré par _source/release.mjs à partir de _source/sw-template.js : ne pas modifier ce fichier à la main.

   Mise à jour sûre (0.99.55) :
   1. Le navigateur revérifie ce fichier à chaque ouverture (et l'application le lui redemande au retour et toutes les 3 h).
      Il change à chaque version : la nouvelle version est alors détectée sans rien demander à l'élève.
   2. Installation = rassemblement en arrière-plan de TOUS les fichiers essentiels listés dans version.json, dans un cache
      propre à cette version : un fichier inchangé est repris de la version installée, les autres sont téléchargés.
      Chaque fichier est vérifié (taille et empreinte SHA-256) ; 3 essais par fichier téléchargé.
      Un seul échec (réseau coupé, fichier modifié, manifeste d'une autre version, retour en arrière) : le cache incomplet est
      effacé et l'installation abandonnée. L'ancienne version reste en place, intacte, et l'essai reprendra plus tard.
   3. La nouvelle version attend, prête. C'est l'application qui choisit le moment de l'activer (ouverture, passage en
      arrière-plan), après une copie de sécurité des données ; la page se recharge alors une fois, en entier sur la nouvelle version.
   4. Une page ne mélange jamais deux versions : chaque version ne sert que ses propres fichiers.
   Les données de l'élève (localStorage, IndexedDB) ne sont jamais touchées par le service worker. */
const APP = "chemistry-quest", BUILD = __BUILD__, VERSION = "__VERSION__", MANIFEST_FORMAT = __MANIFEST_FORMAT__;
const CACHE = "cq-v" + BUILD, MISC = "cq-divers", FONTS = "chemistry-quest-fonts";
const TRIES = 3, PARALLEL = 4;

const hex = (buf) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rel = (url) => { const s = self.registration.scope; return url.startsWith(s) ? url.slice(s.length).split(/[?#]/)[0] : null; };

/* Télécharge un fichier et vérifie qu'il est exactement celui annoncé par le manifeste. */
async function fetchVerified(file, spec, mode) {
  let last;
  for (let i = 0; i < TRIES; i++) {
    try {
      const res = await fetch(new Request("./" + file, { cache: mode || "reload" }));
      if (!res.ok) throw new Error("HTTP " + res.status + " " + file);
      const buf = await res.arrayBuffer();
      if (buf.byteLength !== spec.size) throw new Error("taille " + file);
      if (hex(await crypto.subtle.digest("SHA-256", buf)) !== spec.sha256) throw new Error("empreinte " + file);
      const h = new Headers(); const ct = res.headers.get("Content-Type"); if (ct) h.set("Content-Type", ct);
      return new Response(buf, { status: 200, headers: h });
    } catch (e) { last = e; if (i < TRIES - 1) await sleep(600 * (i + 1)); }
  }
  throw last;
}

/* Fichier identique dans une version déjà installée (même empreinte annoncée) : repris de l'appareil, revérifié, sans retéléchargement. */
async function fromDevice(file, spec, prev) {
  for (const [name, pm] of prev) {
    const ps = (pm.files && pm.files[file]) || (pm.lazy && pm.lazy[file]);
    if (!ps || ps.sha256 !== spec.sha256) continue;
    try {
      const r = await (await caches.open(name)).match("./" + file); if (!r) continue;
      const buf = await r.arrayBuffer();
      if (buf.byteLength !== spec.size || hex(await crypto.subtle.digest("SHA-256", buf)) !== spec.sha256) continue;
      const h = new Headers(); const ct = r.headers.get("Content-Type"); if (ct) h.set("Content-Type", ct);
      return new Response(buf, { status: 200, headers: h });
    } catch (e) {}
  }
  return null;
}

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    // refuse de revenir en arrière : une version plus récente est déjà installée sur cet appareil
    const keys = await caches.keys();
    if (keys.some((k) => /^cq-v\d+$/.test(k) && Number(k.slice(4)) > BUILD)) throw new Error("version plus ancienne refusée");
    await caches.delete(CACHE);                                   // restes d'une installation interrompue : on repart de zéro
    const mres = await fetch(new Request("./version.json", { cache: "reload" }));
    if (!mres.ok) throw new Error("manifeste absent");
    const m = await mres.json();
    // le manifeste doit décrire exactement cette version, sur le canal stable
    if (m.format !== MANIFEST_FORMAT || m.app !== APP || m.build !== BUILD || m.version !== VERSION || m.channel !== "stable") throw new Error("manifeste incompatible");
    // manifestes des versions déjà complètes sur l'appareil
    const prev = [];
    for (const k of keys) if (/^cq-v\d+$/.test(k) && k !== CACHE) { try { const r = await (await caches.open(k)).match("./version.json"); if (r) prev.push([k, await r.json()]); } catch (err) {} }
    const cache = await caches.open(CACHE);
    try {
      const list = Object.keys(m.files); let next = 0;
      const worker = async () => { while (next < list.length) { const f = list[next++]; const sp = m.files[f];
        await cache.put(new Request("./" + f), (await fromDevice(f, sp, prev)) || (await fetchVerified(f, sp))); } };
      await Promise.all(Array.from({ length: PARALLEL }, worker));
      // fichiers à la demande déjà sur l'appareil et inchangés (3D, cartes, polices étendues…) : repris aussi, sans téléchargement
      for (const f of Object.keys(m.lazy || {})) { const r = await fromDevice(f, m.lazy[f], prev); if (r) await cache.put(new Request("./" + f), r); }
      // le manifeste en dernier : sa présence signifie « version complète »
      await cache.put(new Request("./version.json"), new Response(JSON.stringify(m), { headers: { "Content-Type": "application/json" } }));
    } catch (err) { await caches.delete(CACHE); throw err; }
    if (!self.registration.active) await self.skipWaiting();       // toute première installation : rien à remplacer
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    // on ne retire les anciennes versions qu'une fois la nouvelle complète (garanti par l'installation)
    if (await (await caches.open(CACHE)).match("./version.json")) {
      await Promise.all(keys.filter((k) => k !== CACHE && (/^cq-v\d+$/.test(k) || /^chemistry-quest-v\d+$/.test(k))).map((k) => caches.delete(k)));
    }
    await self.clients.claim();
  })());
});

let manifest = null;
async function getManifest() {
  if (manifest) return manifest;
  try { const r = await (await caches.open(CACHE)).match("./version.json"); manifest = r ? await r.json() : null; } catch (e) { manifest = null; }
  return manifest;
}

self.addEventListener("message", (e) => {
  const d = e.data || {};
  if (d.type === "SKIP_WAITING") self.skipWaiting();
  if (d.type === "VERSION" && e.ports && e.ports[0]) {
    getManifest().then((m) => e.ports[0].postMessage({ version: VERSION, build: BUILD, date: m && m.date, dataFormat: m && m.dataFormat, complete: !!m }));
  }
});

/* Fichiers hors manifeste (pages annexes) : réseau d'abord, copie de secours ensuite. */
async function networkFirst(req) {
  try { const res = await fetch(req); if (res && res.ok) { const c = await caches.open(MISC); c.put(req, res.clone()); } return res; }
  catch (e) { const hit = await caches.match(req, { cacheName: MISC, ignoreSearch: true }); return hit || Response.error(); }
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(FONTS).then(async (c) => (await c.match(req)) || fetch(req).then((r) => { if (r && (r.ok || r.type === "opaque")) c.put(req, r.clone()); return r; })).catch(() => Response.error()));
    return;
  }
  if (url.origin !== self.location.origin) return;
  let file = rel(req.url);
  if (file === null || file === "service-worker.js" || file === "version.json") return;   // toujours le réseau
  if (req.mode === "navigate") {
    if (file !== "" && file !== "index.html") { e.respondWith(networkFirst(req)); return; }   // pages annexes (confidentialité…)
    file = "index.html";
  }
  if (file === "") file = "index.html";
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match("./" + file);
    if (hit) return hit;                                           // fichier de CETTE version, vérifié à l'installation
    const m = await getManifest();
    const spec = m && m.lazy && m.lazy[file];
    if (spec) {
      // fichier à la demande : vérifié avant d'entrer dans le cache de la version
      try { const r = await fetchVerified(file, spec, "no-cache"); await cache.put(new Request("./" + file), r.clone()); return r; }
      catch (err) { try { return await fetch(req); } catch (e2) { return Response.error(); } }   // sur le serveur, une version plus récente attend : servi sans être gardé
    }
    return networkFirst(req);
  })());
});
