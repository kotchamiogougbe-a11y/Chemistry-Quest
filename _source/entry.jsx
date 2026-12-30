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

/* Service worker et mises à jour : gérés par updater.js, chargé par index.html AVANT app.js et indépendant de lui
   (une version défaillante de app.js ne peut donc pas bloquer sa propre correction). Voir aussi sw-template.js. */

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
