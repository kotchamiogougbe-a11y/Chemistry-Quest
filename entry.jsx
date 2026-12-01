import React from "react";
import { createRoot } from "react-dom/client";
import ChemistryQuest from "./chemistry-quest.jsx";

const root = createRoot(document.getElementById("root"));
root.render(<ChemistryQuest />);
window.__cqMounted = true;   // lu par index.html : si absent après quelques secondes, on affiche le message « navigateur trop ancien »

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
          if (!document.hidden) reg.update().catch(() => {});
        });
      })
      .catch(() => {});
  });
}
