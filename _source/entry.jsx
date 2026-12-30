import React from "react";
import { createRoot } from "react-dom/client";
import ChemistryQuest, { __CORE, loadLabs, ensureLang, __cqInitialLang } from "./_gen/core.jsx";   // généré par split.mjs depuis chemistry-quest.jsx

// les laboratoires (labs.js) relisent React et les données communes ici
window.__cqCore = Object.assign({ React }, __CORE);

// textes anglais ou arabes : leur paquet est chargé avant le premier affichage (le français est inclus)
const mount = () => {
  const root = createRoot(document.getElementById("root"));
  root.render(<ChemistryQuest />);
  window.__cqMounted = true;
  window.dispatchEvent(new Event("cq:mounted"));
};
ensureLang(__cqInitialLang()).then(mount, () => { window.__cqLangFail = true; mount(); });
// les laboratoires sont préchargés discrètement une fois l'application affichée : ils s'ouvriront sans attente
setTimeout(() => { const go = () => loadLabs().catch(() => {}); if ("requestIdleCallback" in window) window.requestIdleCallback(go, { timeout: 8000 }); else go(); }, 3500);   // lu par index.html : si absent après quelques secondes, on affiche le message « navigateur trop ancien »

/* Service worker : fonctionnement hors connexion + signal « nouvelle version disponible ».
   Les signaux passent par des événements de la fenêtre, lus par l'application. */
if ("serviceWorker" in navigator) {
  let hadController = !!navigator.serviceWorker.controller;
  const signal = (name) => {
    if (name === "cq:update-ready") window.__cqUpdateReady = true;   // mémorisé : l'écran peut s'afficher après le signal
    window.dispatchEvent(new Event(name));
  };

  // Le service worker a détecté, en arrière-plan, que app.js ou index.html a changé
  navigator.serviceWorker.addEventListener("message", (e) => {
    if (e.data && e.data.type === "cq-updated") signal("cq:update-ready");
  });
  // Un nouveau service worker prend la main : mise à jour (si l'app était déjà contrôlée) ou toute première installation
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    signal(hadController ? "cq:update-ready" : "cq:offline-ready");
    hadController = true;     // les changements suivants sont de vraies mises à jour
  });

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js", { updateViaCache: "none" })
      .then((reg) => {
        // Une application installée reste ouverte longtemps : on revérifie quand l'utilisateur revient dessus
        document.addEventListener("visibilitychange", () => {
          if (!document.hidden && reg) { try { reg.update().catch(() => {}); } catch (e) {} }
        });
      })
      .catch(() => {});
  });
}

/* Mesure sur un vrai téléphone : ajouter ?perf=1 à l'adresse affiche les images par seconde et la mémoire JavaScript
   (Chrome seulement pour la mémoire). Rien n'est envoyé : c'est un simple affichage pour les tests. */
if (/[?&]perf=1\b/.test(window.location.search)) {
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;left:6px;bottom:6px;z-index:99;padding:4px 8px;border-radius:8px;background:#000c;color:#7CFC9A;font:12px/1.3 monospace;pointer-events:none;";
  document.body.appendChild(box);
  let n = 0, t0 = performance.now(), low = Infinity, sum = 0, k = 0;
  const loop = (t) => { n++; if (t - t0 >= 1000) { const fps = Math.round((n * 1000) / (t - t0)); n = 0; t0 = t; if (k > 2) { low = Math.min(low, fps); sum += fps; } k++;
      const m = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) + " Mo JS" : "mémoire : n/d";
      box.textContent = fps + " img/s · min " + (low === Infinity ? "–" : low) + " · moy " + (k > 3 ? Math.round(sum / (k - 3)) : "–") + " · " + m; }
    requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
