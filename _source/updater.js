/*! Chemistry Quest - KOTCHAMI : mises à jour automatiques (copié à la racine par build.mjs) */
/* Orchestrateur de mise à jour, indépendant de app.js : il fonctionne même si l'application ne démarre pas.
   - détecte la nouvelle version (ouverture, retour sur l'application, toutes les 3 h) ;
   - suit son téléchargement et sa vérification, faits en arrière-plan par le service worker ;
   - expose son état à l'application (window.__cqUpd, événement « cq:update-state ») ;
   - active la version prête quand l'application le demande (window.__cqApplyUpdate), puis recharge la page une seule fois.
   Filet de sécurité : si une version est prête et que l'application n'a pas démarré au bout de 10 s, elle est activée. */
(function () {
  if (!("serviceWorker" in navigator)) { window.__cqUpd = { state: "nosw" }; return; }
  var S = window.__cqUpd = { state: "idle", current: null, next: null, checked: 0, reg: null };
  var emit = function (n) { try { window.dispatchEvent(new Event(n)); } catch (e) {} };
  var set = function (st) { S.state = st; emit("cq:update-state"); };
  var hadController = !!navigator.serviceWorker.controller, applying = false, reloaded = false;
  function ask(w, cb) {
    try { var ch = new MessageChannel(), done = false; ch.port1.onmessage = function (e) { done = true; cb(e.data); }; w.postMessage({ type: "VERSION" }, [ch.port2]);
      setTimeout(function () { if (!done) cb(null); }, 3000); } catch (e) { cb(null); }
  }
  function ready(reg) {
    ask(reg.waiting, function (v) { S.next = v; set("ready"); window.__cqUpdateReady = true; emit("cq:update-ready"); });
    setTimeout(function () { if (!window.__cqMounted && reg.waiting) window.__cqApplyUpdate(); }, 10000);
  }
  function track(reg) {
    var w = reg.installing; if (!w || !navigator.serviceWorker.controller) return;   // première installation : pas une mise à jour
    set("downloading");
    w.addEventListener("statechange", function () {
      if (w.state === "installed") ready(reg);
      else if (w.state === "redundant" && S.state === "downloading") set("failed");   // téléchargement incomplet ou fichier refusé : l'ancienne version reste
    });
  }
  window.__cqApplyUpdate = function () {
    var reg = S.reg; if (!reg || !reg.waiting) return false;
    applying = true; try { sessionStorage.setItem("cq:autoUpd", String(Date.now())); } catch (e) {}
    reg.waiting.postMessage({ type: "SKIP_WAITING" });
    setTimeout(function () { if (!reloaded) { reloaded = true; location.reload(); } }, 5000);
    return true;
  };
  window.__cqCheckUpdate = function () {
    var reg = S.reg; if (!reg) return Promise.resolve(S);
    if (S.state === "idle" || S.state === "failed" || S.state === "offline") set("checking");
    S.checked = Date.now();
    return reg.update().then(function () { if (S.state === "checking") set(reg.installing ? "downloading" : "idle"); return S; },
                             function () { if (S.state === "checking") set(navigator.onLine === false ? "offline" : "failed"); return S; });
  };
  navigator.serviceWorker.addEventListener("controllerchange", function () {
    if (applying && !reloaded) { reloaded = true; location.reload(); return; }
    if (!hadController) { hadController = true; emit("cq:offline-ready"); }
  });
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("./service-worker.js", { updateViaCache: "none" }).then(function (reg) {
      S.reg = reg; S.checked = Date.now();
      if (navigator.serviceWorker.controller) ask(navigator.serviceWorker.controller, function (v) { S.current = v; emit("cq:update-state"); });
      if (reg.waiting && navigator.serviceWorker.controller) ready(reg);
      else if (reg.installing) track(reg);
      reg.addEventListener("updatefound", function () { track(reg); });
      document.addEventListener("visibilitychange", function () { if (!document.hidden) window.__cqCheckUpdate(); });
      setInterval(function () { if (!document.hidden) window.__cqCheckUpdate(); }, 3 * 3600 * 1000);
    }).catch(function () { set("nosw"); });
  });
})();
