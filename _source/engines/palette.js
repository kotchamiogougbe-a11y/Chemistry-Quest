// Palette de l'interface de Chemistry Quest (étape 4 B de l'audit Design 001, validée par le fondateur le 30 déc. 2026).
// 22 couleurs nommées, tirées de l'identité KOTCHAMI (bleu nuit et or). Les teintes voisines (écart perceptuel ΔE ≤ 6)
// ont été fusionnées dans la couleur nommée la plus proche, directement dans la feuille de style : le thème clair,
// calculé à partir de ces valeurs (lightCss), suit automatiquement. Les couleurs scientifiques (familles d'éléments,
// palettes pour daltoniens, spectres) ne sont pas dans la feuille de style et ne sont pas concernées.
// EXCEPTIONS : couleurs plus éloignées, gardées telles quelles pour ne rien changer de visible ; à revoir une à une.
// Le test tests/palette.test.mjs vérifie qu'aucune nouvelle couleur n'entre dans la feuille de style hors de ces listes.
export const UI_PALETTE = {
  "fond0": {
    "nom": "Fond profond",
    "hex": "#070d22"
  },
  "fond": {
    "nom": "Fond",
    "hex": "#0b1430"
  },
  "surface": {
    "nom": "Surface",
    "hex": "#16244f"
  },
  "surface2": {
    "nom": "Surface claire",
    "hex": "#1b2442"
  },
  "texte": {
    "nom": "Texte",
    "hex": "#e6ecf8"
  },
  "texte2": {
    "nom": "Texte doux",
    "hex": "#c9d3ea"
  },
  "discret": {
    "nom": "Texte discret",
    "hex": "#9fb0c8"
  },
  "efface": {
    "nom": "Texte effacé",
    "hex": "#8d9bb8"
  },
  "or": {
    "nom": "Or",
    "hex": "#e8c778"
  },
  "or2": {
    "nom": "Or profond",
    "hex": "#d8b15a"
  },
  "orClair": {
    "nom": "Or clair",
    "hex": "#f3e3b5"
  },
  "orVif": {
    "nom": "Or vif",
    "hex": "#ffe08a"
  },
  "surOr": {
    "nom": "Sur l'or",
    "hex": "#1a1304"
  },
  "electron": {
    "nom": "Électron",
    "hex": "#6fd3e8"
  },
  "electron2": {
    "nom": "Électron clair",
    "hex": "#9fe6f5"
  },
  "info": {
    "nom": "Information",
    "hex": "#7fb2ff"
  },
  "info2": {
    "nom": "Information pâle",
    "hex": "#cfe0ff"
  },
  "ok": {
    "nom": "Réussite",
    "hex": "#5fd39b"
  },
  "ok2": {
    "nom": "Réussite claire",
    "hex": "#7ee0a8"
  },
  "alerte": {
    "nom": "Alerte",
    "hex": "#ff7a6b"
  },
  "danger": {
    "nom": "Danger",
    "hex": "#e85a47"
  },
  "alerte2": {
    "nom": "Alerte pâle",
    "hex": "#ffb0a2"
  }
};
export const UI_PALETTE_EXCEPTIONS = ["#06202a", "#0a0e1a", "#10355a", "#1877f2", "#1a2536", "#1b1f2e", "#1c3160", "#25427d", "#25d366", "#285fbd", "#294cf2", "#2a3350", "#2aabee", "#2b2410", "#2c3a57", "#2d4f94", "#33b3eb", "#3a0f08", "#3a4256", "#3a4468", "#3a4570", "#3a4f7e", "#3a8dff", "#3fcf6a", "#4a5672", "#4fc27a", "#56627e", "#59d16b", "#5a2a0a", "#5a8cf2", "#5f6f93", "#5fb4ff", "#6fa8ff", "#6fe3ff", "#7ee08a", "#7f8aa6", "#7fd18b", "#7fe3ff", "#9ad8ff", "#9fb6e2", "#9fc3ff", "#9fd0ff", "#a8792a", "#b8382c", "#b98a32", "#b9b4ff", "#bfe6ff", "#bfeed6", "#bff0fa", "#c8f5d8", "#c9a7ff", "#cdab63", "#d9822b", "#d9fbe9", "#db1f1a", "#dff6fb", "#dff7e8", "#e2d2ff", "#e7c35a", "#e8483b", "#e8be4f", "#f08a7a", "#f0a58f", "#f2a64a", "#f2a65a", "#f2d14a", "#f2d98d", "#f3b3a8", "#fa9e1f", "#fbeaa0", "#ff7b7b", "#ff8a5c", "#ff8a65", "#ff8a7a", "#ff8a80", "#ff8f7a", "#ff8fb8", "#ff8fd0", "#ff9a8a", "#ff9b4a", "#ff9b8f", "#ff9b9b", "#ffb27a", "#ffb38a", "#ffb86b", "#ffc2b6", "#ffc2c2", "#ffc94d", "#ffcf70", "#ffd0b8", "#ffd166", "#ffd29a", "#ffd54a", "#ffd7ae", "#ffe39a", "#ffe9a8", "#fff3cf", "#ffffff"];
