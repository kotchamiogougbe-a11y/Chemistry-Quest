/* Fiche de métadonnées par valeur — Chemistry Quest (validée le 7 décembre 2026).
   Pour chaque propriété : unité, définition, source avec date, conditions, méthode.
   Pour chaque valeur : origine, incertitude (si la source la donne), niveau de confiance, historique.
   L'origine, la méthode et la confiance sont des champs séparés : une valeur peut être, par exemple,
   « calculée » à partir de mesures (électronégativité de Pauling) avec une confiance élevée.
   Règle : aucune métadonnée n'est inventée. Un champ inconnu vaut null et s'affiche « non renseigné ». */
import { ELDATA, IE1, RVDW, dataStatus, NO_STD_W } from "./elements.js";
import { EA, EA_U, EA_S, EA_DAG, RCOV, RCOV_S, IEN } from "./extended.js";

/** Origines possibles d'une valeur. */
export const ORIGINS = ["experimental", "calculated", "estimated", "predicted", "unknown", "contested", "documented"];
/** Niveaux de confiance, et la règle qui les attribue (documentée, appliquée par confidenceOf). */
export const CONFIDENCES = ["high", "medium", "low"];

const NIST_IE = { name: "NIST Atomic Spectra Database — Ionization Energies", url: "https://physics.nist.gov/PhysRefData/ASD/ionEnergy.html", accessed: "2026-12-07" };
// name : titre officiel (chaîne, en anglais) ou description traduite ({ fr, en, ar })
const VERIF = { name: { fr: "Table de l'application, vérifiée contre la base mendeleev (qui cite le CRC Handbook of Chemistry and Physics) et PeriodicTableJSON", en: "App's own table, checked against the mendeleev database (which cites the CRC Handbook of Chemistry and Physics) and PeriodicTableJSON", ar: "جدول التطبيق، متحقَّق منه بمقارنته بقاعدة mendeleev (التي تستند إلى CRC Handbook of Chemistry and Physics) وبملف PeriodicTableJSON" }, url: null, accessed: "2026-12-07" };

/* Une entrée par propriété. multiSource : la valeur a été comparée à au moins deux sources indépendantes (SOURCES-DONNEES.md). */
export const PROPERTY_META = {
  mass: { unit: "u", multiSource: true,
    def: { fr: "Masse atomique standard : masse moyenne d'un atome de l'élément, pour la composition isotopique terrestre normale.", en: "Standard atomic weight: mean mass of an atom of the element, for the normal terrestrial isotopic composition.", ar: "الكتلة الذرّية القياسية: متوسّط كتلة ذرّة العنصر، وفق التركيب النظيري الأرضي المعتاد." },
    source: { name: "IUPAC / CIAAW — Standard Atomic Weights", url: "https://www.ciaaw.org/atomic-weights.htm", accessed: "2026-12-07" },
    cond: { fr: "Composition isotopique terrestre normale.", en: "Normal terrestrial isotopic composition.", ar: "التركيب النظيري الأرضي المعتاد." },
    method: { fr: "Spectrométrie de masse des isotopes, pondérée par leurs abondances ; valeur arrondie pour l'affichage.", en: "Mass spectrometry of the isotopes, weighted by their abundances; rounded for display.", ar: "مطيافية الكتلة للنظائر، موزونة بوفرتها؛ مقرَّبة للعرض." } },
  melt: { unit: "°C", multiSource: true,
    def: { fr: "Température à laquelle le solide devient liquide.", en: "Temperature at which the solid becomes liquid.", ar: "درجة الحرارة التي يتحوّل عندها الصلب إلى سائل." },
    source: VERIF,
    cond: { fr: "Sous 1 atm (101,325 kPa).", en: "At 1 atm (101.325 kPa).", ar: "تحت 1 ضغط جوي (101,325 kPa)." },
    method: { fr: "Mesure calorimétrique ou optique ; pour les éléments marqués ≈, estimation ou calcul.", en: "Calorimetric or optical measurement; for elements marked ≈, estimate or calculation.", ar: "قياس حراري أو بصري؛ وللعناصر المعلَّمة بـ ≈ تقدير أو حساب." } },
  boil: { unit: "°C", multiSource: true,
    def: { fr: "Température à laquelle le liquide bout ; pour le carbone et l'arsenic, température de sublimation.", en: "Temperature at which the liquid boils; for carbon and arsenic, sublimation temperature.", ar: "درجة الحرارة التي يغلي عندها السائل؛ وللكربون والزرنيخ درجة حرارة التسامي." },
    source: VERIF,
    cond: { fr: "Sous 1 atm (101,325 kPa).", en: "At 1 atm (101.325 kPa).", ar: "تحت 1 ضغط جوي (101,325 kPa)." },
    method: { fr: "Mesure de la température d'équilibre liquide–vapeur.", en: "Measurement of the liquid–vapour equilibrium temperature.", ar: "قياس درجة حرارة توازن السائل والبخار." } },
  dens: { unit: "g/cm³", multiSource: true,
    def: { fr: "Masse volumique du corps simple.", en: "Density of the elemental substance.", ar: "الكتلة الحجمية للجسم البسيط." },
    source: VERIF,
    cond: { fr: "Solides et liquides près de la température ambiante ; gaz à 0 °C et 1 atm.", en: "Solids and liquids near room temperature; gases at 0 °C and 1 atm.", ar: "الصلبة والسائلة قرب حرارة الغرفة؛ والغازات عند 0 °C و1 ضغط جوي." },
    method: { fr: "Mesure (pesée, diffraction des rayons X) ; au-delà de Z = 103, calcul théorique.", en: "Measurement (weighing, X-ray diffraction); beyond Z = 103, theoretical calculation.", ar: "قياس (وزن، حيود الأشعة السينية)؛ وبعد Z = 103 حساب نظري." } },
  en: { unit: "", multiSource: true,
    def: { fr: "Électronégativité de Pauling : tendance d'un atome à attirer les électrons d'une liaison. Grandeur sans unité.", en: "Pauling electronegativity: tendency of an atom to attract the electrons of a bond. Dimensionless.", ar: "كهرسلبية بولنغ: ميل الذرّة إلى جذب إلكترونات الرابطة. مقدار بلا وحدة." },
    source: VERIF,
    cond: { fr: "Atome dans une liaison chimique (pas d'atome isolé).", en: "Atom in a chemical bond (not an isolated atom).", ar: "ذرّة داخل رابطة كيميائية (لا ذرّة معزولة)." },
    method: { fr: "Calculée à partir d'énergies de liaison mesurées (échelle de Pauling).", en: "Calculated from measured bond energies (Pauling scale).", ar: "محسوبة من طاقات روابط مَقيسة (سلّم بولنغ)." } },
  ie: { unit: "eV", multiSource: true,
    def: { fr: "Énergie de première ionisation : énergie minimale pour arracher un électron à l'atome.", en: "First ionisation energy: minimum energy to remove one electron from the atom.", ar: "طاقة التأيّن الأولى: أقلّ طاقة لانتزاع إلكترون من الذرّة." },
    source: NIST_IE,
    cond: { fr: "Atome isolé, en phase gazeuse, dans son état fondamental.", en: "Isolated atom, in the gas phase, in its ground state.", ar: "ذرّة معزولة في الطور الغازي وفي حالتها الأساسية." },
    method: { fr: "Spectroscopie (séries de Rydberg) ou ionisation par laser.", en: "Spectroscopy (Rydberg series) or laser ionisation.", ar: "مطيافية (متسلسلات ريدبرغ) أو تأيين بالليزر." } },
  rad: { unit: "pm", multiSource: false,
    def: { fr: "Rayon de van der Waals : demi-distance minimale entre deux atomes non liés.", en: "Van der Waals radius: half the minimum distance between two non-bonded atoms.", ar: "نصف قطر فان دير فالس: نصف أقصر مسافة بين ذرّتين غير مترابطتين." },
    source: { name: "PubChem Periodic Table (NIH), periodic-table-data 1.1.1", url: "https://pubchem.ncbi.nlm.nih.gov/periodic-table/", accessed: "2023-09-25" },
    cond: { fr: "Atomes non liés, au contact.", en: "Non-bonded atoms in contact.", ar: "ذرّات غير مترابطة متلامسة." },
    method: { fr: "Déduit des distances entre atomes dans les cristaux ou les gaz, ou calculé pour certains éléments.", en: "Deduced from distances between atoms in crystals or gases, or calculated for some elements.", ar: "مستنتَج من المسافات بين الذرّات في البلّورات أو الغازات، أو محسوب لبعض العناصر." } },
  ea: { unit: "eV", multiSource: true,
    def: { fr: "Affinité électronique : énergie libérée quand un atome isolé capte un électron et devient un ion négatif.", en: "Electron affinity: energy released when an isolated atom captures an electron and becomes a negative ion.", ar: "الألفة الإلكترونية: الطاقة المحرَّرة عندما تلتقط ذرّة معزولة إلكترونًا فتصير أيونًا سالبًا." },
    source: { name: { fr: "Compilation « Electron affinity (data page) » (Wikipédia, chaque valeur renvoie à sa publication), comparée à mendeleev 1.4.0, PeriodicTableJSON et PubChem ; Ga et Tl vérifiés sur la publication primaire", en: "“Electron affinity (data page)” compilation (Wikipedia, each value cites its publication), compared with mendeleev 1.4.0, PeriodicTableJSON and PubChem; Ga and Tl checked against the primary publication", ar: "تجميع «Electron affinity (data page)» (ويكيبيديا، كل قيمة تحيل إلى منشورها)، مقارَن بـ mendeleev 1.4.0 وPeriodicTableJSON وPubChem؛ وتُحقِّق من Ga وTl في المنشور الأصلي" }, url: "https://en.wikipedia.org/wiki/Electron_affinity_(data_page)", accessed: "2026-12-08" },
    cond: { fr: "Atome isolé, en phase gazeuse, dans son état fondamental.", en: "Isolated atom, in the gas phase, in its ground state.", ar: "ذرّة معزولة في الطور الغازي وفي حالتها الأساسية." },
    method: { fr: "Photodétachement laser de l'ion négatif (seuil ou imagerie de vitesse des électrons) ; pour certaines valeurs, estimation ou calcul.", en: "Laser photodetachment of the negative ion (threshold or electron velocity-map imaging); for some values, estimate or calculation.", ar: "الفصل الضوئي بالليزر للأيون السالب (العتبة أو تصوير سرعة الإلكترونات)؛ ولبعض القيم تقدير أو حساب." } },
  rcov: { unit: "pm", multiSource: true,
    def: { fr: "Rayon covalent : demi-longueur d'une liaison simple entre deux atomes identiques.", en: "Covalent radius: half the length of a single bond between two identical atoms.", ar: "نصف القطر التساهمي: نصف طول رابطة أحادية بين ذرّتين متماثلتين." },
    source: { name: "Cordero et al., Dalton Trans. 2008, 2832–2838 (via mendeleev and periodictable)", url: "https://doi.org/10.1039/B801115J", accessed: "2026-12-08" },
    cond: { fr: "Liaison simple ; carbone hybridé sp³ ; manganèse, fer et cobalt à spin faible.", en: "Single bond; sp³ carbon; low-spin manganese, iron and cobalt.", ar: "رابطة أحادية؛ كربون بتهجين sp³؛ منغنيز وحديد وكوبالت منخفضة اللفّ المغزلي." },
    method: { fr: "Moyenne statistique de longueurs de liaison mesurées dans des structures cristallines (Cambridge Structural Database).", en: "Statistical average of bond lengths measured in crystal structures (Cambridge Structural Database).", ar: "متوسّط إحصائي لأطوال روابط مَقيسة في بنى بلّورية (Cambridge Structural Database)." } },
  year: { unit: "", multiSource: true,
    def: { fr: "Année de découverte retenue (première mise en évidence reconnue).", en: "Year of discovery retained (first recognised identification).", ar: "سنة الاكتشاف المعتمَدة (أوّل إثبات معترَف به)." },
    source: { name: { fr: "Sources historiques, vérifiées en version 0.99.24", en: "Historical sources, checked in version 0.99.24", ar: "مصادر تاريخية، متحقَّق منها في الإصدار 0.99.24" }, url: null, accessed: "2026-12-07" },
    cond: null,
    method: { fr: "Recherche documentaire ; les dates d'isolement ou de confirmation peuvent différer.", en: "Documentary research; isolation or confirmation dates may differ.", ar: "بحث وثائقي؛ قد تختلف تواريخ العزل أو التأكيد." } },
};

/** Valeur brute d'une propriété pour l'élément Z. */
export const rawValue = (z, prop) => {
  const r = ELDATA[z - 1];
  const v = prop === "mass" ? r[0] : prop === "melt" ? r[1] : prop === "boil" ? r[2] : prop === "dens" ? r[3] : prop === "en" ? r[4] : prop === "year" ? r[6] : prop === "ie" ? IE1[z - 1] : prop === "rad" ? RVDW[z - 1] : prop === "ea" ? EA[z - 1] : prop === "rcov" ? RCOV[z - 1] : undefined;
  return v === undefined ? undefined : v;
};

/** Origine d'une valeur (champ séparé de la méthode et de la confiance). */
export const originOf = (z, prop) => {
  if (rawValue(z, prop) == null) return "unknown";
  if (prop === "year") return "documented";
  if (prop === "ea") { const s = EA_S[z - 1]; return s === "c" ? "contested" : s === "e" ? "estimated" : s === "p" ? "predicted" : "experimental"; }
  if (prop === "rcov") return RCOV_S[z - 1] === "e" ? "estimated" : "experimental";
  const st = dataStatus(z, prop);
  return st === "e" ? "estimated" : st === "p" ? "predicted" : st === "o" ? "calculated" : "experimental";
};

/** Règle de confiance : élevée si mesurée (ou calculée à partir de mesures, ou documentée) et vérifiée sur au moins deux sources ;
    moyenne si une seule source, ou si la méthode de mesure fait l'objet d'une révision annoncée ; faible pour une estimation,
    une prédiction ou une valeur contestée ; null si la valeur manque. */
export const confidenceOf = (z, prop) => {
  const o = originOf(z, prop), M = PROPERTY_META[prop];
  if (o === "unknown") return null;
  if (o === "estimated" || o === "predicted") return "low";
  if (o === "contested") return "low";
  if (prop === "ea" && EA_DAG[z - 1]) return "medium";
  return M && M.multiSource ? "high" : "medium";
};

/* Historique des modifications : différences entre la version 0.99.3 (plus ancienne copie conservée) et 0.99.27,
   relevées automatiquement. Raisons : voir SOURCES-DONNEES.md (« why » : gaz = densités des gaz corrigées en 0.99.26 ;
   sublim = sublimation du carbone et de l'arsenic, 0.99.26 ; ra = radium 0.99.26 ; fr = francium 0.99.26 ;
   year = découvreurs et dates corrigés en 0.99.24 ; added = valeur ajoutée). L'énergie d'ionisation et le rayon
   n'existaient pas en 0.99.3 : leur historique commence à leur ajout. */
export const HISTORY = [
  { z: 1, prop: "dens", from: 0, to: 8.988e-05, why: "gaz" },
  { z: 2, prop: "dens", from: 0, to: 0.0001786, why: "gaz" },
  { z: 6, prop: "boil", from: 3825, to: 3642, why: "sublim" },
  { z: 7, prop: "dens", from: 0.001, to: 0.0012506, why: "gaz" },
  { z: 8, prop: "dens", from: 0.001, to: 0.001429, why: "gaz" },
  { z: 9, prop: "dens", from: 0.002, to: 0.001696, why: "gaz" },
  { z: 10, prop: "dens", from: 0.001, to: 0.0009002, why: "gaz" },
  { z: 15, prop: "melt", from: null, to: 44.15, why: "added" },
  { z: 15, prop: "boil", from: null, to: 280.5, why: "added" },
  { z: 16, prop: "melt", from: null, to: 115.21, why: "added" },
  { z: 17, prop: "dens", from: 0.003, to: 0.003214, why: "gaz" },
  { z: 18, prop: "dens", from: 0.002, to: 0.001784, why: "gaz" },
  { z: 27, prop: "year", from: 1739, to: 1735, why: "year" },
  { z: 33, prop: "boil", from: 616, to: 614, why: "sublim" },
  { z: 34, prop: "melt", from: null, to: 221, why: "added" },
  { z: 34, prop: "year", from: 1818, to: 1817, why: "year" },
  { z: 36, prop: "dens", from: 0.003, to: 0.003749, why: "gaz" },
  { z: 39, prop: "year", from: 1789, to: 1794, why: "year" },
  { z: 50, prop: "melt", from: null, to: 231.93, why: "added" },
  { z: 54, prop: "dens", from: 0.005, to: 0.005894, why: "gaz" },
  { z: 60, prop: "year", from: 1925, to: 1885, why: "year" },
  { z: 76, prop: "year", from: 1804, to: 1803, why: "year" },
  { z: 77, prop: "year", from: 1804, to: 1803, why: "year" },
  { z: 78, prop: "year", from: 1735, to: 1748, why: "year" },
  { z: 86, prop: "dens", from: 0.009, to: 0.00973, why: "gaz" },
  { z: 86, prop: "year", from: 1898, to: 1899, why: "year" },
  { z: 87, prop: "melt", from: 21, to: null, why: "fr" },
  { z: 87, prop: "dens", from: 1.87, to: null, why: "fr" },
  { z: 88, prop: "dens", from: 5, to: 5.5, why: "ra" },
  { z: 91, prop: "year", from: 1917, to: 1913, why: "year" },
  { z: 95, prop: "year", from: 1945, to: 1944, why: "year" },
  { z: 102, prop: "year", from: 1957, to: 1965, why: "year" },
  { z: 107, prop: "year", from: 1976, to: 1981, why: "year" },
  { z: 113, prop: "year", from: 2015, to: 2004, why: "year" },
  { z: 114, prop: "year", from: 1998, to: 1999, why: "year" },
];
/** Énergies d'ionisation successives retenues (eV) : tableau, null = non retenue (sources divergentes). */
export const successiveIE = (z) => IEN[z - 1] || [];
export const historyOf = (z, prop) => HISTORY.filter((h) => h.z === z && h.prop === prop);

/** Fiche complète d'une valeur. */
export const valueMeta = (z, prop) => {
  const M = PROPERTY_META[prop]; if (!M) return null;
  if (prop === "mass" && NO_STD_W(z)) return { prop, value: Math.round(rawValue(z, prop)), unit: "", origin: "experimental", confidence: "high", uncertainty: null,
    def: { fr: "Nombre de masse de l'isotope de référence : l'élément n'a pas de masse atomique standard (aucun isotope stable).", en: "Mass number of the reference isotope: the element has no standard atomic weight (no stable isotope).", ar: "العدد الكتلي للنظير المرجعي: ليس للعنصر كتلة ذرّية قياسية (لا نظير مستقرّ له)." },
    source: VERIF, cond: null, method: { fr: "Nombre entier de nucléons de l'isotope retenu.", en: "Whole number of nucleons of the chosen isotope.", ar: "عدد صحيح من النكليونات في النظير المعتمَد." }, history: historyOf(z, prop) };
  return { prop, value: rawValue(z, prop), unit: M.unit, origin: originOf(z, prop), confidence: confidenceOf(z, prop),
    uncertainty: prop === "ea" ? EA_U[z - 1] : null, unbound: prop === "ea" && EA_S[z - 1] === "u", revision: prop === "ea" && !!EA_DAG[z - 1],
    def: M.def, source: M.source, cond: M.cond, method: M.method, history: historyOf(z, prop) };
};
