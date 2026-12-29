/* Textes lisibles dans les dessins — méthode reprise de Physics Quest (src/svg-text.ts).
   Un dessin de 340 unités affiché sur 290 px réduit ses textes ; `--u` donne à chaque dessin son nombre d'unités par pixel,
   et la feuille de style en déduit une taille d'au moins 11 px à l'écran. Sur grand écran, la taille d'origine est gardée. */
export const TEXT_MIN = 11;
export const TEXT_SIZES = ["7", "7.5", "8", "8.5", "9", "9.5", "10", "10.45", "10.5", "11", "12", "12.5", "13", "14", "15", "15.5", "16"];   // tailles écrites en attribut font-size
export const unitsPerPixel = (vw, vh, w, h) => (vw > 0 && vh > 0 && w > 0 && h > 0 ? Math.max(vw / w, vh / h) : 1);
export const legible = (px) => `max(${px}px,calc(${TEXT_MIN}px*var(--u,1)))`;
export const legibleCss = () => TEXT_SIZES.map((s) => `svg [font-size="${s}"]{font-size:${legible(s)};}`).join("\n");
const measure = (s) => { const b = s.viewBox.baseVal, u = unitsPerPixel(b ? b.width : 0, b ? b.height : 0, s.clientWidth, s.clientHeight).toFixed(3); if (s.style.getPropertyValue("--u") !== u) s.style.setProperty("--u", u); };
/* Suit tous les dessins présents et à venir ; renvoie la fonction d'arrêt. */
export function watchDrawings() {
  if (typeof ResizeObserver !== "function" || typeof MutationObserver !== "function") return () => {};
  const size = new ResizeObserver((es) => { for (const e of es) measure(e.target); }), known = new WeakSet(); let wait = 0;
  const scan = () => { wait = 0; for (const s of document.querySelectorAll("svg[viewBox]")) if (!known.has(s)) { known.add(s); measure(s); size.observe(s); } };
  const tree = new MutationObserver((ms) => { if (!wait && ms.some((m) => m.addedNodes.length)) wait = requestAnimationFrame(scan); for (const m of ms) if (m.type === "attributes") measure(m.target); });
  scan(); tree.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["viewBox"] });
  return () => { tree.disconnect(); size.disconnect(); cancelAnimationFrame(wait); };
}
