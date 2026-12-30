/* Service worker — Chemistry Quest
   - précache de l'essentiel : l'application fonctionne ensuite sans connexion ;
   - « stale-while-revalidate » : réponse immédiate depuis le cache, rafraîchissement en arrière-plan ;
   - si une nouvelle version est détectée, la page reçoit un message et l'installe d'elle-même (à l'ouverture, ou quand l'application passe en arrière-plan) ;
   - les polices sont intégrées (fichiers font-*.woff2), précachées : même aspect hors connexion. */
const CACHE = "chemistry-quest-v227";
const FONTS = "chemistry-quest-fonts";
const ASSETS = [
  "./",
  "./index.html",
  "./app.js",
  "./labs.js?v=227",
  "./i18n-en.js?v=227",
  "./i18n-ar.js?v=227",
  "./labs-en.js?v=227",
  "./labs-ar.js?v=227",
  "./manifest.json",
  "./favicon.svg?v=3",
  "./icon-192.png?v=3",
  "./icon-512.png?v=3",
  "./apple-touch-180.png?v=3",
  "./fonts.css",
  "./font-cormorant-garamond-latin-400-normal.woff2",
  "./font-cormorant-garamond-latin-500-italic.woff2",
  "./font-cormorant-garamond-latin-500-normal.woff2",
  "./font-cormorant-garamond-latin-600-normal.woff2",
  "./font-cormorant-garamond-latin-700-normal.woff2",
  "./font-space-grotesk-latin-300-normal.woff2",
  "./font-space-grotesk-latin-400-normal.woff2",
  "./font-space-grotesk-latin-500-normal.woff2",
  "./font-space-grotesk-latin-600-normal.woff2",
  "./font-space-mono-latin-400-normal.woff2",
  "./font-space-mono-latin-700-normal.woff2"
];
const WATCHED = ["app.js", "index.html"];   // un changement de ces fichiers déclenche le bandeau « nouvelle version »
let notified = false;

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      // « reload » : on ignore le cache HTTP du navigateur, pour ne jamais précacher une ancienne copie
      .then((c) => Promise.all(ASSETS.map((u) => c.add(new Request(u, { cache: "reload" })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

async function tell(type) {
  const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  list.forEach((c) => c.postMessage({ type }));
}

async function digest(res) {
  const buf = await res.clone().arrayBuffer();
  const h = await crypto.subtle.digest("SHA-1", buf);
  return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/* Compare l'ancienne et la nouvelle copie ; prévient la page seulement si le contenu a vraiment changé. */
async function checkChanged(url, oldRes, newRes) {
  if (notified || !oldRes) return;
  const name = url.pathname.split("/").pop() || "index.html";
  if (!WATCHED.includes(name)) return;
  const oe = oldRes.headers.get("etag"), ne = newRes.headers.get("etag");
  const ol = oldRes.headers.get("last-modified"), nl = newRes.headers.get("last-modified");
  if ((oe && ne && oe === ne) || (!oe && !ne && ol && nl && ol === nl)) return;   // mêmes en-têtes : rien à comparer
  try {
    if ((await digest(oldRes)) !== (await digest(newRes))) {
      notified = true;
      await tell("cq-updated");
    }
  } catch (err) {}
}

function isWatched(url) {
  return WATCHED.includes(url.pathname.split("/").pop() || "index.html");
}

async function staleWhileRevalidate(req, cacheName, matchOpts) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(req, matchOpts);
  // copie de l'ancienne version, prise AVANT que la page ne consomme la réponse (sinon elle serait illisible)
  const before = cached && cacheName === CACHE && isWatched(new URL(req.url)) ? cached.clone() : null;
  const refresh = fetch(req, cacheName === CACHE ? { cache: "no-cache" } : undefined)
    .then(async (res) => {
      if (res && (res.ok || res.type === "opaque")) {
        if (before) await checkChanged(new URL(req.url), before, res.clone());
        await cache.put(req, res.clone());
      }
      return res;
    })
    .catch(() => null);
  if (cached) { refresh.catch(() => {}); return cached; }
  const fresh = await refresh;
  return fresh || null;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // polices Google
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(staleWhileRevalidate(req, FONTS).then((r) => r || Response.error()));
    return;
  }
  if (url.origin !== self.location.origin) return;

  // Une page du site qui n'est PAS l'application (ex. confidentialite.html) est servie telle quelle :
  // elle ne doit jamais être remplacée par l'écran de l'application.
  if (req.mode === "navigate" && !/\/(index\.html)?$/.test(url.pathname)) {
    e.respondWith(
      staleWhileRevalidate(req, CACHE, { ignoreSearch: true }).then((r) => r || Response.error())
    );
    return;
  }

  // Application (« / » ou « index.html ») : on ignore les paramètres (?z=26&l=ar, ?source=pwa…)
  // pour toujours retrouver la même page en cache
  if (req.mode === "navigate") {
    e.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        const cached = (await cache.match("./index.html")) || (await cache.match(req, { ignoreSearch: true }));
        const before = cached ? cached.clone() : null;
        const refresh = fetch(new Request("./index.html", { cache: "no-cache" }))
          .then(async (res) => {
            if (res && res.ok) {
              await checkChanged(new URL("./index.html", self.location.href), before, res.clone());
              await cache.put("./index.html", res.clone());
            }
            return res;
          })
          .catch(() => null);
        if (cached) { refresh.catch(() => {}); return cached; }
        return (await refresh) || Response.error();
      })()
    );
    return;
  }

  e.respondWith(
    staleWhileRevalidate(req, CACHE, { ignoreSearch: true }).then((r) => r || Response.error())
  );
});
