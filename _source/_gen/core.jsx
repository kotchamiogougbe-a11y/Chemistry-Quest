// généré par split.mjs : ne pas modifier, modifier chemistry-quest.jsx
const __cqT = (b, l, i) => { const p = window.__cqI18N && window.__cqI18N[b + "-" + l]; if (p) return p[i]; (window.__cqMiss = window.__cqMiss || []).push(b + "-" + l + "-" + i); return undefined; };
import React, { useState, useMemo, useRef, useEffect } from "react";
import qrcode from "qrcode-generator";
import PROT from "../proteins.json";   // protéines réelles (Protein Data Bank, CC0), générées par scratch/pdb/gen.py
import WORLD from "../world110.json";
import KNOW from "../knowledge/chimie-fondamentaux.json";   // fiches de savoir (KOTCHAMI KNOWLEDGE ENGINE 001), contrôlées par tests/knowledge.test.mjs
import GRANITE from "../knowledge/matiere-granite.json";
import SEL from "../knowledge/matiere-sel.json";   // grain de sel et données du laboratoire (strategie/donnees/build_sel.py)   // graphe du granite (MATTER EXPLORER 001), généré par strategie/donnees/build_granite.py, contrôlé par tests/matter.test.mjs
import TOWNS from "../world_towns.json";   // capitales et grandes villes : Natural Earth 1:10m Populated Places v5.1.2 (domaine public), générées par scratch/geo/towns.mjs   // carte du monde (Natural Earth 1:110m, domaine public), projection Natural Earth, générée par scratch/geo/gen.mjs
import { ELDATA, IE1, RVDW, ESTIM, SUBLIM, dataStatus, NO_STD_W } from "../data/elements.js";
import { valueMeta, successiveIE } from "../data/metadata.js";
import { EA, EA_S, RCOV } from "../data/extended.js";
import { H_STRONG } from "../data/hlines.js";
import { NATURAL_ABUND, B_MEASURED } from "../data/isotopes.js";   // abondances isotopiques (NIST/IUPAC) et énergies de liaison mesurées (AME)
import { HE2_STRONG } from "../data/helines.js";   // raies fortes de He⁺ (NIST, vérifiées le 8 décembre 2026)   // raies fortes de l'hydrogène, toutes séries (NIST, vérifiées le 8 décembre 2026)
import { PHASE } from "../data/phase.js";   // points triples et critiques (vérifiés le 8 décembre 2026)   // affinité électronique, rayon covalent (vérifiés le 8 décembre 2026)   // fiche de métadonnées par valeur (origine, confiance, conditions, source, historique)   // données des éléments et leur statut (mesuré, estimé, prédit, modèle)
import { bohrEnergy, ionizationEnergy, transitionWavelength, sampleOrbitalCloud, legendre, radialShape, realPsi, U_MEV, MEV_J, A0_PM, concentration, halfTime, initialRate, makeScale, niceTicks, viridis, cToK, kToC, cToF, fToC, slaterZeffOuter, phaseModel, ATM, shellRadii, thomsonLayout, orbitsFor, electronLayout, nucleusPacking, staticScene, lerpScene, ATOM_PALETTES, PALETTE_ORDER, MP_U, MN_U, ME_U, MP_MEV, MN_MEV, ME_MEV, hydrogenLines, matchMeasured, seriesLimit, seriesName, quantumFit, levelPopulationRatio, NUC_MASS_ME, photonWavelength, SALT_ZOOM, ZOOM_SRC, ZOOM_EXP_MIN, ZOOM_EXP_MAX, fitRatio, landmarksAt, focusLandmark, siLength, camOf, camVB, camZoom, camPan, camScreenToSvg, camUnitsPerPx, camLevel, QUEST, QUEST_STEPS, questApply, questEmpty, missionsDone, dailyStep, PROFILES, profileOf, rewardsOn, gemsOn, gemsFrom, camFit, pathBox, pathMainBox, buildIndex, normText, ficheText, ficheTerm, availableLevels, loc as keLoc, ficheSearchEntries, KE_LEVELS, search as kSearch, findMentions, molComponents, molComponentOf, molSub, molRemove, molMerge, molDuplicate, molInventory, MOL_MAX_ATOMS, parseFormulaAll, hillOf, exploitMetrics, computeExploits, exploitUpdate, EXPLOIT_FAMS , matterIndex, matterDown, matterUp, matterElements, matterOccurrences, matterQuantify, matterGrains, matterPath, formulaIsFixed, formulaCounts, formulaMass, brine, sampleNew, sampleAddWater, sampleEvaporate, sampleBalance, balanceRead , ROCKSALT, crystalSites, FE_ALPHA, CU, MG, CSCL, ZNS, CAF2, RION, packingFraction, cubeGrid, CUBE_CLASSES, DIAMOND, GRAPHITE, QUARTZ, blockSites, bondPairs, nearestDistance, coordination, cellFormula, structDensity, toCart, cellContent, crystalDensity, neighbours, centralSite , stateName, stateEnergy, stateKind, validState, degeneracy, LIFETIME, emissions, absorptions, photonHit, collide, recombine, popRatio, bohrRadiusPm, meanRadiusPm, band, HS_TOL , analyseFusion, DOC_REACTIONS, reactionQ, ameB, ameList, AME_SOURCE, AME_MAX_A , LEARN_KEY, learnDay, learnPathId, learnPathOf, learnReview, learnClean, learnSeed, learnPlan, learnReport, learnMissionId, learnSeedMissions, learnDetour, DETOUR_TRIES, DETOUR_REST } from "../engines/index.js";   // moteurs scientifiques : calculs purs et testés (tests/engines.test.mjs)
import { MVAL, MVE, MMASS, MOL_ELEMS, molBondSum, MVALX, molVal, molCap, molCharge, supQ, molFreeV, molHimp, MOX_Z, moxEN, molOx, molOver, molNb, HYB, molVsepr, molChiral, molCounts, SUBD, subN, molFormula, molMass, molDBE, molNorm, molKey, molKey2, molRings, molBondO, molAromatic, molAnalyze, molGeometry, SHAPE, ANGLE, molEmbed3D, HEX, ZIG, molMake, ring6, MOLLIB, molFind, molClone, molAddH, MOL_CHALLENGES, chOk, molFreeDir, molAttach, molRemoveAtom, VAL_LEX, molValidate } from "../engines/molecule.js";   // MOLECULAR ENGINE 002 (extrait sans changement le 19 décembre 2026)
import { DEFI_ATOMS, DEFI_MOST, DEFI_KEYS, defiState, defiWrite, defiClues, defiSame, defiCheck, defiCode, defiParse } from "../engines/defi.js";
import { SEP_KEY, SEP_IDS, SEP_OPS, SEP_WATER, SEP_NACL_SOL, SEP_FILTER_UM, sepMission, sepSalt, sepPure, sepStart, sepStep, sepGoals, sepDone, sepStuck, sepWhere, sepLoad } from "../engines/separation.js";   // SEPARATION ENGINE 001
import { CHR_KEY, CHR_IDS, CHR_SOLV, CHR_PENS, CHR_SPOT, CHR_FRONT, CHR_SETUP, CHR_TRY, CHR_ASK, chrSpots, chrInk, chrPlate, chrTry, chrRead, chrCheckRf, chrLoad } from "../engines/chroma.js";   // CHROMATOGRAPHY ENGINE 001
import { parseSci } from "../engines/acidbase.js";
import { RX_N, plN } from "../engines/plural.js";   // pluriel des compteurs (arabe, règles CLDR)
import { E0 as RX_E0, COUPLE as RX_COUPLE } from "../engines/redox.js";   // REDOX ENGINE 001   // ACID-BASE ENGINE 001
import { RX, RX_SP, atomTally, minimalCoefs, formulaCounts as rxCounts, atomicMass as rxMass } from "../engines/reaction.js";   // REACTION ENGINE 001
import { GAME_KEY, CAMPAIGNS, MISSIONS, missionById, checkMission, gameEmpty, gameLoad, completeMission, levelOf, unlocked, TROPHIES, gameGems, HINT_BONUS, STRUCTS } from "../engines/game.js";
import { legible, legibleCss, watchDrawings } from "../engines/svgtext.js";   // textes des dessins : 11 px au moins
import { ptReadScale } from "../engines/zoom.js";   // ouverture lisible du tableau périodique
import { givenFor } from "../engines/given.js";   // GAME ENGINE 001 (Chemistry Quest Game)
import { TH_BE, TH_RX, TH_G } from "../engines/thermo-game.js";
import { EB_K, ebSolve } from "../engines/equilibrium-game.js";   // EQUILIBRIUM ENGINE 001   // THERMO ENGINE 001
import { busGain, normPrefs, applyProfile, decide, audioState, clamp01, PROFILES as AU_PROFILES } from "../engines/audio.js";   // AUDIO ENGINE 001 (logique pure)

/* =========================================================================
   CHEMISTRY QUEST — Le Constructeur d'Atomes (Module 1 · Royaume de la Matière)
   Kotchami Ogougbe
   Soli Deo Gloria
   ========================================================================= */

/* --- Données : symbole, nom (FR), nombre de masse A de l'isotope courant --- */
const ELEMENTS = [
  ["H","Hydrogène",1],["He","Hélium",4],["Li","Lithium",7],["Be","Béryllium",9],
  ["B","Bore",11],["C","Carbone",12],["N","Azote",14],["O","Oxygène",16],
  ["F","Fluor",19],["Ne","Néon",20],["Na","Sodium",23],["Mg","Magnésium",24],
  ["Al","Aluminium",27],["Si","Silicium",28],["P","Phosphore",31],["S","Soufre",32],
  ["Cl","Chlore",35],["Ar","Argon",40],["K","Potassium",39],["Ca","Calcium",40],
  ["Sc","Scandium",45],["Ti","Titane",48],["V","Vanadium",51],["Cr","Chrome",52],
  ["Mn","Manganèse",55],["Fe","Fer",56],["Co","Cobalt",59],["Ni","Nickel",58],
  ["Cu","Cuivre",63],["Zn","Zinc",64],["Ga","Gallium",69],["Ge","Germanium",74],
  ["As","Arsenic",75],["Se","Sélénium",80],["Br","Brome",79],["Kr","Krypton",84],
  ["Rb","Rubidium",85],["Sr","Strontium",88],["Y","Yttrium",89],["Zr","Zirconium",90],
  ["Nb","Niobium",93],["Mo","Molybdène",98],["Tc","Technétium",98],["Ru","Ruthénium",102],
  ["Rh","Rhodium",103],["Pd","Palladium",106],["Ag","Argent",107],["Cd","Cadmium",114],
  ["In","Indium",115],["Sn","Étain",120],["Sb","Antimoine",121],["Te","Tellure",130],
  ["I","Iode",127],["Xe","Xénon",132],["Cs","Césium",133],["Ba","Baryum",138],
  ["La","Lanthane",139],["Ce","Cérium",140],["Pr","Praséodyme",141],["Nd","Néodyme",142],
  ["Pm","Prométhium",145],["Sm","Samarium",152],["Eu","Europium",153],["Gd","Gadolinium",158],
  ["Tb","Terbium",159],["Dy","Dysprosium",164],["Ho","Holmium",165],["Er","Erbium",166],
  ["Tm","Thulium",169],["Yb","Ytterbium",174],["Lu","Lutécium",175],["Hf","Hafnium",180],
  ["Ta","Tantale",181],["W","Tungstène",184],["Re","Rhénium",187],["Os","Osmium",192],
  ["Ir","Iridium",193],["Pt","Platine",195],["Au","Or",197],["Hg","Mercure",202],
  ["Tl","Thallium",205],["Pb","Plomb",208],["Bi","Bismuth",209],["Po","Polonium",209],
  ["At","Astate",210],["Rn","Radon",222],["Fr","Francium",223],["Ra","Radium",226],
  ["Ac","Actinium",227],["Th","Thorium",232],["Pa","Protactinium",231],["U","Uranium",238],
  ["Np","Neptunium",237],["Pu","Plutonium",244],["Am","Américium",243],["Cm","Curium",247],
  ["Bk","Berkélium",247],["Cf","Californium",251],["Es","Einsteinium",252],["Fm","Fermium",257],
  ["Md","Mendélévium",258],["No","Nobélium",259],["Lr","Lawrencium",262],["Rf","Rutherfordium",267],
  ["Db","Dubnium",270],["Sg","Seaborgium",271],["Bh","Bohrium",270],["Hs","Hassium",277],
  ["Mt","Meitnérium",276],["Ds","Darmstadtium",281],["Rg","Roentgenium",282],["Cn","Copernicium",285],
  ["Nh","Nihonium",286],["Fl","Flérovium",289],["Mc","Moscovium",290],["Lv","Livermorium",293],
  ["Ts","Tennesse",294],["Og","Oganesson",294],
];

/* --- Familles chimiques : libellé + couleur --- */
const CATS = {
  nonmetal:   { l: "Non-métal",            le: "Nonmetal", la: "لا فلز",              c: "#54BF5E" },
  noble:      { l: "Gaz noble",            le: "Noble gas", la: "غاز نبيل",             c: "#3CA0D6" },
  alcalin:    { l: "Métal alcalin",        le: "Alkali metal", la: "فلز قلوي",          c: "#DC4F86" },
  alcalino:   { l: "Alcalino-terreux",     le: "Alkaline-earth", la: "فلز قلوي ترابي",        c: "#E07E40" },
  metalloide: { l: "Métalloïde",           le: "Metalloid", la: "شبه فلز",             c: "#9A78D6" },
  halogene:   { l: "Halogène",             le: "Halogen", la: "هالوجين",               c: "#D8A93A" },
  transition: { l: "Métal de transition",  le: "Transition metal", la: "فلز انتقالي",      c: "#4683C9" },
  posttrans:  { l: "Métal pauvre",         le: "Post-transition metal", la: "فلز ما بعد انتقالي", c: "#3FAE93" },
  lanthanide: { l: "Lanthanide",           le: "Lanthanide", la: "لانثانيد",            c: "#D06AA0" },
  actinide:   { l: "Actinide",             le: "Actinide", la: "أكتينيد",              c: "#B057C9" },
};

function catOf(Z) {
  const set = (a) => a.includes(Z);
  if (set([3,11,19,37,55,87])) return "alcalin";
  if (set([4,12,20,38,56,88])) return "alcalino";
  if (set([5,14,32,33,51,52])) return "metalloide";
  if (set([1,6,7,8,15,16,34])) return "nonmetal";
  if (set([9,17,35,53,85,117])) return "halogene";
  if (set([2,10,18,36,54,86,118])) return "noble";
  if (set([13,31,49,50,81,82,83,84,113,114,115,116])) return "posttrans";
  if (Z >= 57 && Z <= 71) return "lanthanide";
  if (Z >= 89 && Z <= 103) return "actinide";
  return "transition";
}

/* --- Le savais-tu : quelques éléments phares --- */
const FACTS = {
  1: "L'élément le plus abondant de l'Univers — le carburant des étoiles.",
  2: "Si léger qu'il s'échappe lentement de l'atmosphère vers l'espace.",
  6: "La colonne vertébrale de toute la chimie du vivant.",
  7: "78 % de l'air que tu respires.",
  8: "Indispensable à la respiration et à la combustion.",
  11: "Un métal mou qui réagit violemment au contact de l'eau.",
  13: "Léger et abondant : des avions jusqu'aux canettes.",
  17: "Désinfecte l'eau potable… mais fut aussi un gaz de combat.",
  26: "Le cœur de l'acier et de l'hémoglobine de ton sang.",
  29: "Conduit l'électricité dans presque tous tes câbles.",
  47: "Le meilleur conducteur électrique connu.",
  79: "Si stable qu'il résiste à la corrosion depuis des millénaires.",
  82: "Dense et toxique : longtemps utilisé, aujourd'hui surveillé.",
  92: "Sa fission libère l'énergie nucléaire.",
  94: "Combustible de certains réacteurs et sondes spatiales.",
};

/* --- Utilité dans la vie réelle (sélection d'éléments) --- */
const USAGE = {
  1: "le carburant des fusées et des piles à combustible",
  2: "le gonflage des ballons et le refroidissement des appareils d'IRM",
  3: "les batteries des téléphones et des voitures électriques",
  4: "les alliages légers de l'aérospatiale",
  5: "le verre résistant (Pyrex) et les détergents",
  6: "toute la matière vivante, du diamant au graphite, et l'acier",
  7: "les engrais et la conservation des aliments",
  8: "la respiration, la soudure et la médecine",
  9: "le dentifrice et les revêtements antiadhésifs (Téflon)",
  10: "les enseignes lumineuses",
  11: "le sel de table et l'éclairage des villes",
  12: "les alliages légers et les feux d'artifice",
  13: "les canettes, les avions et les emballages",
  14: "les puces électroniques et le verre",
  15: "les engrais et les allumettes",
  16: "la fabrication du caoutchouc et de l'acide sulfurique",
  17: "la désinfection de l'eau et l'eau de Javel",
  18: "les ampoules et la soudure sous atmosphère protectrice",
  19: "les engrais et le bon fonctionnement des muscles",
  20: "les os, les dents, le ciment et la craie",
  22: "les prothèses médicales et les avions",
  23: "les aciers très résistants des outils",
  24: "le chromage et l'acier inoxydable",
  25: "les aciers solides et certaines piles",
  26: "l'acier, la construction et l'hémoglobine du sang",
  27: "les aimants puissants et les batteries",
  28: "les pièces de monnaie et l'acier inoxydable",
  29: "les fils électriques et la plomberie",
  30: "la galvanisation anti-rouille et les piles",
  31: "les LED et les semi-conducteurs",
  32: "les fibres optiques et l'électronique",
  33: "les semi-conducteurs (et c'est un poison célèbre)",
  34: "les cellules solaires et les photocopieurs",
  35: "les retardateurs de flamme et la photographie",
  36: "certains éclairages et lasers",
  37: "les horloges atomiques",
  38: "la couleur rouge des feux d'artifice",
  47: "les bijoux, les miroirs et la photographie",
  48: "les piles rechargeables",
  50: "la soudure et les boîtes de conserve (fer-blanc)",
  51: "les alliages et certains semi-conducteurs",
  53: "l'antiseptique et la santé de la thyroïde",
  54: "les phares de voiture et l'anesthésie",
  55: "les horloges atomiques qui définissent la seconde",
  56: "l'imagerie médicale de l'estomac (radiographies)",
  74: "les filaments d'ampoules et les outils de coupe",
  78: "les bijoux et les pots catalytiques des voitures",
  79: "les bijoux, l'électronique et les réserves financières",
  80: "les anciens thermomètres et certaines lampes",
  82: "les batteries de voiture et la protection contre les rayons X",
  83: "certains médicaments pour l'estomac",
  84: "les sources de chaleur de quelques sondes spatiales",
  86: "un gaz radioactif à surveiller dans les habitations",
  88: "autrefois les peintures luminescentes (très radioactif)",
  92: "le combustible des centrales nucléaires",
  94: "les réacteurs et les sondes spatiales lointaines",
};

/* --- Savants qui ont découvert / marqué certains éléments --- */
const SAVANTS = {
  1: ["Henry Cavendish", "Il identifie l'« air inflammable » en 1766."],
  2: ["Janssen & Lockyer", "Repéré dans le Soleil avant d'être trouvé sur Terre."],
  7: ["Daniel Rutherford", "Il isole l'azote en 1772."],
  8: ["Antoine Lavoisier", "Il le nomme « oxygène » et fonde la chimie moderne."],
  11: ["Humphry Davy", "Isolé par électrolyse en 1807."],
  15: ["Hennig Brand", "Premier élément découvert par une personne nommée (1669)."],
  17: ["Carl Wilhelm Scheele", "Chimiste qui découvrit aussi l'oxygène."],
  19: ["Humphry Davy", "Isolé par électrolyse, comme le sodium."],
  20: ["Humphry Davy", "Isolé par électrolyse en 1808."],
  43: ["Emilio Segrè", "Premier élément entièrement fabriqué par l'homme."],
  53: ["Bernard Courtois", "Découvert par hasard à partir d'algues (1811)."],
  84: ["Marie & Pierre Curie", "Nommé en l'honneur de la Pologne (1898)."],
  88: ["Marie & Pierre Curie", "Sa radioactivité a révolutionné la science."],
  92: ["Martin Klaproth", "Nommé d'après la planète Uranus (1789)."],
  94: ["Glenn Seaborg", "Pionnier des éléments synthétiques."],
};

/* --- Éléments nommés en l'honneur de grands savants --- */
const NAMED_AFTER = {
  64: "Johan Gadolin",
  96: "Marie et Pierre Curie",
  99: "Albert Einstein",
  100: "Enrico Fermi",
  101: "Dmitri Mendeleïev",
  102: "Alfred Nobel",
  103: "Ernest Lawrence",
  104: "Ernest Rutherford",
  106: "Glenn Seaborg",
  107: "Niels Bohr",
  109: "Lise Meitner",
  111: "Wilhelm Röntgen",
  112: "Nicolas Copernic",
  118: "Iouri Oganessian",
};

const NAMED_BIO = {
  64: "Chimiste finlandais (1760-1852) ; il découvrit l'yttrium et ouvrit l'étude des terres rares.",
  96: "Pionniers de la radioactivité ; Marie reste la seule personne primée du Nobel en physique et en chimie.",
  99: "Physicien de génie, auteur de la relativité et de la célèbre relation E=mc².",
  100: "Physicien italien, bâtisseur du premier réacteur nucléaire (Nobel 1938).",
  101: "Chimiste russe ; il imagina en 1869 le tableau périodique des éléments.",
  102: "Inventeur suédois de la dynamite ; il fonda les prix Nobel.",
  103: "Physicien américain (1901-1958), inventeur du cyclotron, un accélérateur de particules (Nobel 1939).",
  104: "Physicien néo-zélandais, découvreur du noyau atomique, « père » de la physique nucléaire.",
  106: "Chimiste américain ; il découvrit le plutonium et plusieurs éléments transuraniens.",
  107: "Physicien danois ; son modèle de l'atome ouvrit la physique quantique (Nobel 1922).",
  109: "Physicienne autrichienne, co-découvreuse de la fission nucléaire, longtemps oubliée des honneurs.",
  111: "Physicien allemand ; sa découverte des rayons X lui valut le premier prix Nobel de physique (1901).",
  112: "Astronome polonais ; il plaça le Soleil — et non la Terre — au centre du système.",
  118: "Physicien russe, pionnier des éléments superlourds ; rare savant honoré de son vivant.",
};
const NAMED_BIO_EN = {
  64: "Finnish chemist (1760–1852) who discovered yttrium and opened the study of rare earths.",
  96: "Pioneers of radioactivity; Marie remains the only person awarded Nobels in both physics and chemistry.",
  99: "Visionary physicist, author of relativity and the famous E=mc².",
  100: "Italian physicist who built the first nuclear reactor (Nobel 1938).",
  101: "Russian chemist who devised the periodic table of the elements in 1869.",
  102: "Swedish inventor of dynamite, who founded the Nobel Prizes.",
  103: "American physicist (1901–1958), inventor of the cyclotron, a particle accelerator (Nobel 1939).",
  104: "New Zealand physicist who discovered the atomic nucleus, the 'father' of nuclear physics.",
  106: "American chemist who discovered plutonium and several transuranium elements.",
  107: "Danish physicist whose atomic model opened quantum physics (Nobel 1922).",
  109: "Austrian physicist, co-discoverer of nuclear fission, long overlooked by honours.",
  111: "German physicist; his discovery of X-rays earned the very first Nobel Prize in Physics (1901).",
  112: "Polish astronomer who placed the Sun — not the Earth — at the centre of the system.",
  118: "Russian physicist, pioneer of superheavy elements; rarely is a scientist so honoured while still living.",
};
const NAMED_BIO_AR = {
  64: "كيميائي فنلندي (1760–1852)، اكتشف الإيتريوم وفتح باب دراسة العناصر الأرضية النادرة.",
  96: "روّاد النشاط الإشعاعي؛ وتظلّ ماري الوحيدة الحائزة على نوبل في الفيزياء والكيمياء معًا.",
  99: "فيزيائي عبقري، صاحب النسبية والعلاقة الشهيرة E=mc².",
  100: "فيزيائي إيطالي، بنى أوّل مفاعل نووي (نوبل 1938).",
  101: "كيميائي روسي، وضع عام 1869 الجدول الدوري للعناصر.",
  102: "مخترع الديناميت السويدي، وأسّس جوائز نوبل.",
  103: "فيزيائي أمريكي (1901–1958)، مخترع السيكلوترون، وهو مُعجّل للجسيمات (نوبل 1939).",
  104: "فيزيائي نيوزيلندي، مكتشف نواة الذرّة، و«أبو» الفيزياء النووية.",
  106: "كيميائي أمريكي، اكتشف البلوتونيوم وعدّة عناصر فوق يورانية.",
  107: "فيزيائي دنماركي، فتح نموذجه للذرّة باب الفيزياء الكمّية (نوبل 1922).",
  109: "فيزيائية نمساوية، شاركت في اكتشاف الانشطار النووي، وطال تجاهل تكريمها.",
  111: "فيزيائي ألماني؛ نال عن اكتشافه الأشعة السينية أوّل جائزة نوبل في الفيزياء (1901).",
  112: "فلكي بولندي، وضع الشمس — لا الأرض — في مركز النظام.",
  118: "فيزيائي روسي، رائد العناصر فائقة الثقل؛ ونادرًا ما يُكرَّم عالم وهو على قيد الحياة.",
};

/* --- Mise en garde : éléments toxiques ou radioactifs --- */
const DANGER = {
  4: "Poussières toxiques.",
  9: "Très corrosif et réactif.",
  17: "Gaz irritant et toxique.",
  33: "Toxique — un poison historique.",
  35: "Corrosif et irritant.",
  48: "Toxique pour les reins.",
  55: "Réagit violemment avec l'eau.",
  80: "Toxique — vapeurs dangereuses.",
  82: "Toxique — affecte le système nerveux.",
  84: "Extrêmement radioactif.",
  85: "Très radioactif.",
  86: "Gaz radioactif — risque pour les poumons.",
  87: "Extrêmement radioactif.",
  88: "Hautement radioactif.",
  92: "Radioactif et toxique.",
  94: "Radioactif et très toxique.",
};
// Noms des découvreurs en écriture arabe (affichés quand la langue est l'arabe).
// Orthographe reprise des titres d'articles de Wikipédia en arabe quand ils existent (vérifiés en décembre 2026) ;
// pour les autres, transcription phonétique selon les mêmes conventions (liste dans GUIDE-PUBLICATION.md).
const ELDISC_AR = {
  1: "هنري كافنديش",
  2: "وليام رامزي، بير تيودور كليفه، أبراهام لانغليت",
  3: "يوهان آوغست أرفيدسون",
  4: "لوي نيكولا فوكلان",
  5: "همفري ديفي، لوي جوزيف غي-لوساك، لوي جاك تينار",
  7: "دانيال رذرفورد",
  8: "جوزيف بريستلي، كارل فلهلم شيله",
  9: "هنري مواسان",
  10: "وليام رامزي، موريس ترافرز",
  11: "همفري ديفي",
  12: "همفري ديفي",
  13: "هانز كريستيان أورستد",
  14: "يونس ياكوب بيرسيليوس",
  15: "هينيغ براند",
  17: "كارل فلهلم شيله",
  18: "اللورد رايلي، وليام رامزي",
  19: "همفري ديفي",
  20: "همفري ديفي",
  21: "لارس فريدريك نيلسون",
  22: "وليام غريغور",
  23: "نيلز غابرييل سيفستروم",
  24: "لوي نيكولا فوكلان",
  25: "يوهان غوتليب غان",
  27: "غيورغ براندت",
  28: "أكسل فريدريك كرونستيد",
  31: "بول-إيميل ليكوك دو بوابدرون",
  32: "كليمنس فنكلر",
  34: "يونس ياكوب بيرسيليوس، يوهان غوتليب غان",
  35: "أنطوان جيروم بالارد",
  36: "وليام رامزي، موريس ترافرز",
  37: "روبرت بنزن، غوستاف كيرشهوف",
  38: "أداير كروفورد",
  39: "يوهان غادولين",
  40: "مارتن كلابروت",
  41: "تشارلز هاتشيت",
  42: "كارل فلهلم شيله",
  43: "كارلو بيرييه، إميليو سيغري",
  44: "كارل إرنست كلاوس",
  45: "وليام هايد ولاستون",
  46: "وليام هايد ولاستون",
  48: "فريدريش شتروماير",
  49: "فرديناند رايخ، هيرونيموس تيودور ريشتر",
  52: "فرانز يوزف مولر فون رايشنشتاين",
  53: "برنارد كورتوا",
  54: "وليام رامزي، موريس ترافرز",
  55: "روبرت بنزن، غوستاف كيرشهوف",
  56: "همفري ديفي",
  57: "كارل جوستاف موساندر",
  58: "فيلهلم هيسينغر، يونس ياكوب بيرسيليوس، مارتن كلابروت",
  59: "كارل آور فون فلسباخ",
  60: "كارل آور فون فلسباخ",
  61: "جاكوب مارينسكي، لورنس غليندينين، تشارلز كوريل",
  62: "بول-إيميل ليكوك دو بوابدرون",
  63: "أوجين ديمارسيه",
  64: "جان شارل دو مارينياك",
  65: "كارل جوستاف موساندر",
  66: "بول-إيميل ليكوك دو بوابدرون",
  67: "جاك لوي سوريه",
  68: "كارل جوستاف موساندر",
  69: "بير تيودور كليفه",
  70: "جان شارل دو مارينياك",
  71: "جورج أوربان",
  72: "ديرك كوستر، جورج هيفيشي",
  73: "آندرز غوستاف إيكبرغ",
  74: "خوان خوسيه إلهويار، فاوستو إلهويار",
  75: "فالتر نوداك، إيدا تاكه، أوتو بيرغ",
  76: "سميثسون تينانت",
  77: "سميثسون تينانت، هيبوليت-فكتور كوليه-ديكوتيل",
  78: "أنطونيو دي أولوا",
  81: "وليام كروكس",
  84: "بيار كوري، ماري كوري",
  85: "دالي كورسن، كينيث روس ماكنزي، إميليو سيغري",
  86: "إرنست رذرفورد، روبرت أوينز",
  87: "مارغريت بيري",
  88: "بيار كوري، ماري كوري",
  89: "أندريه لويس ديبيرن",
  90: "يونس ياكوب بيرسيليوس",
  91: "كازيميرز فايانس، أوسفالد غورينغ",
  92: "مارتن كلابروت",
  93: "إدوين ماكميلان، فيليب أبيلسون",
  94: "غلين سيبورغ، آرثر واهل، جوزيف كينيدي، إدوين ماكميلان",
  95: "غلين سيبورغ، رالف جيمس، ليون مورغان، ألبرت غيوروسو",
  96: "غلين سيبورغ، رالف جيمس، ألبرت غيوروسو",
  97: "غلين سيبورغ، ستانلي طومسون، ألبرت غيوروسو",
  98: "غلين سيبورغ، ستانلي طومسون، ألبرت غيوروسو، كينيث ستريت الابن",
  99: "ألبرت غيوروسو وآخرون (أرغون، لوس ألاموس، بيركلي)",
  100: "ألبرت غيوروسو وآخرون (أرغون، لوس ألاموس، بيركلي)",
  101: "ألبرت غيوروسو، برنارد هارفي، غريغوري تشوبين، ستانلي طومسون، غلين سيبورغ",
  102: "المعهد المشترك للبحوث النووية، دوبنا (إ. د. دونيتس وآخرون)",
  103: "ألبرت غيوروسو، توربيورن سيكلاند، ألمون لارش، روبرت لاتيمر",
  104: "بيركلي (ألبرت غيوروسو وآخرون)، المعهد المشترك للبحوث النووية، دوبنا (إيفو زفارا وآخرون)",
  105: "بيركلي (ألبرت غيوروسو وآخرون)، المعهد المشترك للبحوث النووية، دوبنا (ف. أ. درويين وآخرون)",
  106: "بيركلي (ألبرت غيوروسو وآخرون)",
  107: "مختبر GSI، دارمشتات (غوتفريد مونتسنبرغ وآخرون)",
  108: "مختبر GSI، دارمشتات (غوتفريد مونتسنبرغ، بيتر أرمبراستر وآخرون)",
  109: "مختبر GSI، دارمشتات (غوتفريد مونتسنبرغ، بيتر أرمبراستر وآخرون)",
  110: "مختبر GSI، دارمشتات (زيغورد هوفمان وآخرون)",
  111: "مختبر GSI، دارمشتات (زيغورد هوفمان وآخرون)",
  112: "مختبر GSI، دارمشتات (زيغورد هوفمان وآخرون)",
  113: "معهد ريكن، واكو (كوسوكي موريتا وآخرون)",
  114: "المعهد المشترك للبحوث النووية، دوبنا، ومختبر لورنس ليفرمور (يوري أوغانيسيان وآخرون)",
  115: "المعهد المشترك للبحوث النووية، دوبنا، ومختبرا لورنس ليفرمور وأوك ريدج (يوري أوغانيسيان وآخرون)",
  116: "المعهد المشترك للبحوث النووية، دوبنا، ومختبر لورنس ليفرمور (يوري أوغانيسيان وآخرون)",
  117: "المعهد المشترك للبحوث النووية، دوبنا، ومختبرا لورنس ليفرمور وأوك ريدج (يوري أوغانيسيان وآخرون)",
  118: "المعهد المشترك للبحوث النووية، دوبنا، ومختبر لورنس ليفرمور (يوري أوغانيسيان وآخرون)",
};
const STATUS_TXT = {
  fr: { e: "estimé", p: "prédit", o: "modèle", legend: "Sauf mention, les valeurs sont mesurées. « estimé » : valeur approchée, faute de mesure fiable ; « prédit » : obtenu par un calcul théorique, jamais mesuré ; « modèle » : grandeur définie par un modèle (échelle de Pauling ; rayon de van der Waals, déduit des distances entre atomes ou calculé)." },
  get en() { return __cqT("core-217", "en", 0); },
  get ar() { return __cqT("core-217", "ar", 0); },
};
// valeur + mention de statut (rien pour une valeur mesurée) ; « ≈ » devant une valeur estimée ou prédite
const withStatus = (Z, field, txt, lang) => { const st = dataStatus(Z, field); if (st === "m" || txt == null) return txt; const T = STATUS_TXT[lang] || STATUS_TXT.fr;
  return <>{st === "o" ? "" : "≈ "}{txt} <small className="cq-tile-note">({T[st]})</small></>; };
/* « D'où viennent ces valeurs ? » : la fiche de métadonnées de chaque valeur de l'élément, repliée par défaut. */
const META_TXT = {
  fr: { title: "D'où viennent ces valeurs ?", origin: "Origine", conf: "Confiance", cond: "Conditions", method: "Méthode", src: "Source", hist: "Historique", unc: "Incertitude", nr: "non renseignée par la source utilisée", uncExc: "sauf pour l'affinité électronique, dont l'incertitude publiée est indiquée.", seen: "consultée le",
    o: { experimental: "expérimentale", calculated: "calculée", estimated: "estimée", predicted: "prédite", unknown: "inconnue", contested: "contestée", documented: "documentaire" },
    c: { high: "élevée", medium: "moyenne", low: "faible" },
    why: { gaz: "densité des gaz corrigée en 0.99.26 (valeur à 0 °C et 1 atm)", sublim: "sublimation prise en compte en 0.99.26", ra: "valeur révisée en 0.99.26", fr: "valeur retirée en 0.99.26 : aucune mesure fiable", year: "date corrigée en 0.99.24", added: "valeur ajoutée après la version 0.99.3" },
    none: "aucune valeur", confRule: "Confiance élevée : valeur mesurée (ou calculée à partir de mesures) et vérifiée sur au moins deux sources ; moyenne : une seule source, ou méthode de mesure en cours de révision ; faible : estimation, prédiction ou valeur contestée.",
    rev: "Mesure par imagerie de vitesse des électrons : une découverte de 2025 pourrait obliger à la réviser.", ien: "Énergies d'ionisation successives (NIST ; — : sources divergentes)" },
  get en() { return __cqT("core-217", "en", 1); },
  get ar() { return __cqT("core-217", "ar", 1); },
};
const META_PROPS = ["mass", "en", "melt", "boil", "dens", "ie", "ea", "rcov", "rad", "year"];
function WhatsNew({ L, lang }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="cq-fb">
      <button type="button" className="cq-fb-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>✨ {L.wnBtn}</button>
      {open && <LazyWhatsNewList L={L} lang={lang} />}
    </div>
  );
}
function SheetMeta({ Z, lang }) {
  const T = META_TXT[lang] || META_TXT.fr, P = (PT_TXT[lang] || PT_TXT.fr).props, l3 = (o) => (o ? o[lang] || o.fr : null);
  const num = (v) => (v == null ? T.none : typeof v === "number" ? (lang === "en" ? String(+v.toPrecision(6)) : String(+v.toPrecision(6)).replace(".", ",")) : String(v));
  return (
    <details className="cq-meta">
      <summary>{T.title}</summary>
      {META_PROPS.map((p) => { const m = valueMeta(Z, p); if (!m) return null;
        return (
          <div key={p} className="cq-meta-item">
            <div className="cq-meta-head"><b>{p === "mass" && NO_STD_W(Z) ? (MASS_TXT[lang] || MASS_TXT.fr).num : P[p]}</b> <span dir="ltr">{m.value == null ? T.none : (p === "mass" && NO_STD_W(Z) ? "[" + m.value + "]" : num(m.value)) + (m.value != null && m.unit ? " " + m.unit : "")}</span></div>
            <p className="cq-meta-def">{l3(m.def)}</p>
            <p><i>{T.origin} :</i> {T.o[m.origin]}{m.confidence && <> · <i>{T.conf} :</i> {T.c[m.confidence]}</>}</p>
            {m.unbound && <p>{(PT_TXT[lang] || PT_TXT.fr).unb}</p>}
            {m.uncertainty != null && <p><i>{T.unc} :</i> <span dir="ltr">± {num(m.uncertainty)} {m.unit}</span></p>}
            {m.revision && <p>{T.rev}</p>}
            {p === "ie" && successiveIE(Z).some((x) => x != null) && <p><i>{T.ien} :</i> <span dir="ltr">{successiveIE(Z).map((x) => (x == null ? "—" : num(+x.toPrecision(5)))).join(" ; ")} eV</span></p>}
            {m.cond && <p><i>{T.cond} :</i> {l3(m.cond)}</p>}
            <p><i>{T.method} :</i> {l3(m.method)}</p>
            <p><i>{T.src} :</i> {(() => { const nm = typeof m.source.name === "string" ? <span lang="en" dir="ltr">{m.source.name}</span> : l3(m.source.name);
              return m.source.url ? <a href={m.source.url} target="_blank" rel="noopener noreferrer">{nm}</a> : nm; })()} <span className="cq-meta-date">({T.seen} <span dir="ltr">{m.source.accessed}</span>)</span></p>
            {m.history.map((h, i) => <p key={i}><i>{T.hist} :</i> <span dir="ltr">{num(h.from)} → {num(h.to)}</span> ({T.why[h.why]})</p>)}
          </div>); })}
      <p className="cq-meta-rule">{T.confRule} {T.unc} : {T.nr}, {T.uncExc}</p>
    </details>
  );
}
const SUBLIM_TXT = {
  fr: { sub: "Sublimation (1 atm)", press: "(sous pression)" },
  get en() { return __cqT("core-217", "en", 2); },
  get ar() { return __cqT("core-217", "ar", 2); },
};

/* shellsFor() est défini plus bas : il dérive de subshellsFor() (source unique de vérité). */

const SHELL_LETTERS = ["K", "L", "M", "N", "O", "P", "Q"];

/* --- Configuration en sous-couches (n, l) par remplissage d'Aufbau --- */
const AUFBAU = [
  [1,0],[2,0],[2,1],[3,0],[3,1],[4,0],[3,2],[4,1],[5,0],[4,2],[5,1],
  [6,0],[4,3],[5,2],[6,1],[7,0],[5,3],[6,2],[7,1],
];
const SUBCAP = { 0: 2, 1: 6, 2: 10, 3: 14 };
const SUB = {
  0: { k: "s", c: "#E8C778" },
  1: { k: "p", c: "#6FD3E8" },
  2: { k: "d", c: "#86D79A" },
  3: { k: "f", c: "#B98AE0" },
};
const SUB_LETTER = ["s", "p", "d", "f"];

/* Exceptions réelles à la règle de Klechkowski (état fondamental mesuré, Z ≤ 103).
   Pour chaque élément : sous-couches dont l'occupation diffère du remplissage « idéal ». */
const CONFIG_EXC = {
  24: { "3d": 5, "4s": 1 },                 // Cr
  29: { "3d": 10, "4s": 1 },                // Cu
  41: { "4d": 4, "5s": 1 },                 // Nb
  42: { "4d": 5, "5s": 1 },                 // Mo
  44: { "4d": 7, "5s": 1 },                 // Ru
  45: { "4d": 8, "5s": 1 },                 // Rh
  46: { "4d": 10, "5s": 0 },                // Pd
  47: { "4d": 10, "5s": 1 },                // Ag
  57: { "4f": 0, "5d": 1 },                 // La
  58: { "4f": 1, "5d": 1 },                 // Ce
  64: { "4f": 7, "5d": 1 },                 // Gd
  78: { "5d": 9, "6s": 1 },                 // Pt
  79: { "5d": 10, "6s": 1 },                // Au
  89: { "5f": 0, "6d": 1 },                 // Ac
  90: { "5f": 0, "6d": 2 },                 // Th
  91: { "5f": 2, "6d": 1 },                 // Pa
  92: { "5f": 3, "6d": 1 },                 // U
  93: { "5f": 4, "6d": 1 },                 // Np
  96: { "5f": 7, "6d": 1 },                 // Cm
  103: { "6d": 0, "7p": 1 },                // Lr
};
const isConfigException = (Z) => !!CONFIG_EXC[Z];
/* Au-delà du lawrencium, les configurations sont des prédictions (éléments quasi inobservables). */
const isConfigPredicted = (Z) => Z >= 104;

function subshellsFor(Z, q = 0) {
  let e = Z;
  const cnt = {};
  for (const [n, l] of AUFBAU) {
    if (e <= 0) break;
    const c = Math.min(SUBCAP[l], e);
    cnt[n + SUB_LETTER[l]] = c;
    e -= c;
  }
  const exc = CONFIG_EXC[Z];
  if (exc) for (const k in exc) cnt[k] = exc[k];

  // Ion de charge q : q > 0 = cation (électrons perdus), q < 0 = anion (électrons gagnés)
  if (q > 0) {
    // Cation : on arrache d'abord les électrons les plus externes (n le plus grand, puis l le plus grand).
    // Ex. Fe²⁺ perd ses 4s avant ses 3d : [Ar] 3d⁶.
    let r = Math.min(q, Z);
    const order = Object.keys(cnt)
      .map((k) => ({ k, n: +k[0], l: SUB_LETTER.indexOf(k[1]) }))
      .sort((a, b) => b.n - a.n || b.l - a.l);
    for (const s of order) {
      if (r <= 0) break;
      const t = Math.min(cnt[s.k], r);
      cnt[s.k] -= t;
      r -= t;
    }
  } else if (q < 0) {
    // Anion : les électrons en plus comblent les premières places libres (ordre de Klechkowski).
    let a = -q;
    for (const [n, l] of AUFBAU) {
      if (a <= 0) break;
      const k = n + SUB_LETTER[l];
      const t = Math.min(SUBCAP[l] - (cnt[k] || 0), a);
      if (t > 0) { cnt[k] = (cnt[k] || 0) + t; a -= t; }
    }
  }

  const out = [];
  for (const [n, l] of AUFBAU) {
    const c = cnt[n + SUB_LETTER[l]];
    if (c > 0) out.push({ n, l, count: c });
  }
  return out;
}

/* Électrons par couche (K, L, M…) : somme des sous-couches de même n. */
function shellsFor(Z, q = 0) {
  const byN = {};
  for (const s of subshellsFor(Z, q)) byN[s.n] = (byN[s.n] || 0) + s.count;
  const arr = [];
  for (let n = 1; n <= 7; n++) if (byN[n]) arr.push(byN[n]);
  return arr;
}

/* Configuration écrite : liste ordonnée par n puis l (1s 2s 2p 3s 3p 3d 4s…). */
const CORES = [[86, "Rn"], [54, "Xe"], [36, "Kr"], [18, "Ar"], [10, "Ne"], [2, "He"]];
function configTokens(Z, q = 0) {
  const e = Z - q;                                   // nombre d'électrons
  const sortNL = (a, b) => a.n - b.n || a.l - b.l;
  const subs = subshellsFor(Z, q);
  const full = subs.slice().sort(sortNL);
  const have = {};
  for (const s of subs) have[s.n + SUB_LETTER[s.l]] = s.count;
  // Cœur de gaz noble : strict pour un atome neutre (Ne = [He] 2s² 2p⁶), large pour un ion (Na⁺ = [Ne]).
  // On ne retient un cœur que si l'ion possède bien toutes ses sous-couches.
  let condensed = null;
  for (const [cz, csym] of CORES) {
    if (!(q === 0 ? cz < e : cz <= e)) continue;
    const coreCnt = {};
    for (const s of subshellsFor(cz)) coreCnt[s.n + SUB_LETTER[s.l]] = s.count;
    if (Object.keys(coreCnt).some((k) => (have[k] || 0) < coreCnt[k])) continue;
    const rest = full
      .map((s) => ({ ...s, count: s.count - (coreCnt[s.n + SUB_LETTER[s.l]] || 0) }))
      .filter((s) => s.count > 0);
    condensed = { core: csym, rest };
    break;
  }
  return { full, condensed };
}

/* Ions : charge affichée (Na⁺, Fe³⁺, O²⁻), bornes et « gaz noble » de même nombre d'électrons. */
const MAX_CATION = 7, MAX_ANION = 3;
const NOBLE_BY_E = { 2: 1, 10: 1, 18: 1, 36: 1, 54: 1, 86: 1 };
/* Bornes de charge : pas plus d'électrons retirés que Z, et pas au-delà des 118 électrons que le modèle sait placer. */
const chargeBounds = (Z) => ({ min: -Math.min(MAX_ANION, 118 - Z), max: Math.min(MAX_CATION, Z) });
const chargeStr = (q) => (q === 0 ? "" : (Math.abs(q) > 1 ? String(Math.abs(q)) : "") + (q > 0 ? "+" : "−"));
const SUPDIG = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];
const chargeSup = (q) =>
  q === 0 ? "" :
  (Math.abs(q) > 1 ? String(Math.abs(q)).split("").map((d) => SUPDIG[+d]).join("") : "") + (q > 0 ? "⁺" : "⁻");
/* Ions courants proposés en défi : [Z, charge] */
const COMMON_IONS = [[1, 1], [3, 1], [11, 1], [19, 1], [12, 2], [20, 2], [13, 3], [26, 3], [29, 2], [30, 2],
                     [7, -3], [8, -2], [9, -1], [16, -2], [17, -1], [35, -1]];

/* Période : ligne du tableau (indépendante du nombre de couches occupées : ex. Pd est en période 5
   alors qu'il n'a que 4 couches occupées). */
const periodOf = (Z) =>
  Z <= 2 ? 1 : Z <= 10 ? 2 : Z <= 18 ? 3 : Z <= 36 ? 4 : Z <= 54 ? 5 : Z <= 86 ? 6 : 7;


/* --- Position dans le tableau périodique (grille 18 colonnes) --- */
/* Élément radioactif = sans aucun isotope stable : Tc(43), Pm(61) et tout à partir de Po(84) */
const isRadio = (z) => z === 43 || z === 61 || z >= 84;

function gridPos(Z) {
  if (Z >= 57 && Z <= 71) return { r: 8, c: 3 + (Z - 57) };
  if (Z >= 89 && Z <= 103) return { r: 9, c: 3 + (Z - 89) };
  if (Z === 1) return { r: 1, c: 1 };
  if (Z === 2) return { r: 1, c: 18 };
  if (Z >= 3 && Z <= 10) { const o = Z - 3; return { r: 2, c: o < 2 ? o + 1 : o + 11 }; }
  if (Z >= 11 && Z <= 18) { const o = Z - 11; return { r: 3, c: o < 2 ? o + 1 : o + 11 }; }
  if (Z >= 19 && Z <= 36) return { r: 4, c: Z - 18 };
  if (Z >= 37 && Z <= 54) return { r: 5, c: Z - 36 };
  if (Z >= 55 && Z <= 56) return { r: 6, c: Z - 54 };
  if (Z >= 72 && Z <= 86) return { r: 6, c: Z - 68 };
  if (Z >= 87 && Z <= 88) return { r: 7, c: Z - 86 };
  if (Z >= 104 && Z <= 118) return { r: 7, c: Z - 100 };
  return null;
}

/* Bloc s / p / d / f, d'après la place dans le tableau affiché (15 lanthanides + 15 actinides = bloc f).
   L'hélium (1s²) est un élément du bloc s, bien que placé en colonne 18. */
function blockOf(Z) {
  if (Z === 2) return "s";
  const p = gridPos(Z);
  if (!p || p.r > 7) return "f";
  return p.c <= 2 ? "s" : p.c <= 12 ? "d" : "p";
}

/* --- Cases quantiques et nombres quantiques ---
   Une sous-couche ℓ compte 2ℓ+1 cases (mℓ de −ℓ à +ℓ, de gauche à droite).
   Pauli : au plus 2 électrons par case, de spins opposés.
   Hund : on met d'abord un électron ↑ dans chaque case, puis on apparie (↓).
   Convention : ↑ (ms = +½) avant ↓ (ms = −½) ; certains manuels adoptent l'ordre inverse. */
function boxesFor(l, count) {
  const nb = 2 * l + 1;
  const boxes = Array.from({ length: nb }, (_, i) => ({ ml: i - l, up: false, down: false }));
  for (let i = 0; i < Math.min(count, nb); i++) boxes[i].up = true;
  for (let i = 0; i < count - nb; i++) boxes[i].down = true;
  return boxes;
}
/* Les quatre nombres quantiques de l'électron n° k (1, 2, 3…) d'une sous-couche (n, ℓ). */
function quantumOf(n, l, k) {
  const nb = 2 * l + 1;
  return k <= nb ? { n, l, ml: k - 1 - l, ms: 0.5 } : { n, l, ml: k - nb - 1 - l, ms: -0.5 };
}
/* Dernier électron placé selon l'ordre de remplissage (électron « différenciateur »). */
function lastElectron(Z, q = 0) {
  const subs = subshellsFor(Z, q);        // déjà classées dans l'ordre de remplissage
  if (!subs.length) return null;
  const s = subs[subs.length - 1];
  return { ...quantumOf(s.n, s.l, s.count), k: s.count };
}
const sameQuantum = (a, b) => !!a && !!b && a.n === b.n && a.l === b.l && a.ml === b.ml && a.ms === b.ms;
const msStr = (ms) => (ms > 0 ? "+½" : "−½");
const mlStr = (ml) => (ml > 0 ? "+" + ml : ml < 0 ? "−" + Math.abs(ml) : "0");

/* Configuration lisible : 1s² 2s² … avec exposants, une couleur par type de sous-couche. */
function ConfigLine({ tokens }) {
  return tokens.map((s, i) => (
    <span key={i} className="cq-tok" style={{ color: thc(SUB[s.l].c) }}>
      {s.n}{SUB_LETTER[s.l]}<sup>{s.count}</sup>
    </span>
  ));
}

/* Carte « cases quantiques » : une ligne par sous-couche ; toucher une flèche affiche les 4 nombres quantiques. */
function QuantumBoxes({ Z, charge, lang }) {
  const L = I18N[lang];
  const subs = useMemo(
    () => subshellsFor(Z, charge).slice().sort((a, b) => a.n - b.n || a.l - b.l),
    [Z, charge]
  );
  const last = useMemo(() => lastElectron(Z, charge), [Z, charge]);
  const lastSub = subshellsFor(Z, charge).slice(-1)[0];
  const [sel, setSel] = useState(null);       // { z, q, n, l, k } — valable seulement pour cet atome / cet ion
  const valid = !!sel && sel.z === Z && sel.q === charge &&
    subs.some((s) => s.n === sel.n && s.l === sel.l && sel.k <= s.count);
  const cur = valid ? sel : lastSub ? { n: lastSub.n, l: lastSub.l, k: lastSub.count } : null;
  const qn = cur ? quantumOf(cur.n, cur.l, cur.k) : null;
  const isLast = !!qn && sameQuantum(qn, last);
  if (!cur || !qn) return null;
  const pick = (s, k) => setSel({ z: Z, q: charge, n: s.n, l: s.l, k });

  return (
    <div className="cq-qbox">
      <div className="cq-qhint">{L.quantHint}</div>
      <div className="cq-qrows" dir="ltr">
        {subs.map((s) => {
          const nb = 2 * s.l + 1;
          const isSelSub = s.n === cur.n && s.l === cur.l;
          const colour = SUB[s.l].c;
          return (
            <div className="cq-qrow" key={s.n + "-" + s.l}>
              <span className="cq-qlab" style={{ color: thc(colour) }}>{s.n}{SUB_LETTER[s.l]}</span>
              <div className="cq-qboxes">
                {boxesFor(s.l, s.count).map((bx, i) => (
                  <div className="cq-qcell" key={i}>
                    {/* la case entière est la zone à toucher (au moins 24 px, même pour les 7 cases f) ; côté touché = flèche choisie, toucher encore = l'autre flèche */}
                    {(() => { const kU = i + 1, kD = nb + i + 1, here = isSelSub && ((bx.up && cur.k === kU) || (bx.down && cur.k === kD)), onD = here && cur.k === kD;
                      const arrows = ["up", "down"].map((dir) => <span key={dir} className={"cq-qarrow" + (here && onD === (dir === "down") ? " on" : "")} style={{ color: thc(colour) }}>{bx[dir] ? (dir === "up" ? "↑" : "↓") : ""}</span>);
                      if (!bx.up && !bx.down) return <div className="cq-qbox-cell" style={{ borderColor: colour + "99" }}>{arrows}</div>;
                      return <button type="button" className="cq-qbox-cell" style={{ borderColor: colour + "99" }} data-q={s.n + SUB_LETTER[s.l] + mlStr(bx.ml)} aria-pressed={here}
                        aria-label={`${s.n}${SUB_LETTER[s.l]}, m = ${mlStr(bx.ml)} : ${here ? (onD ? "↓" : "↑") : (bx.up ? "↑" : "") + (bx.down ? "↓" : "")}`}
                        onClick={(ev) => { if (!bx.down) return pick(s, kU); if (here) return pick(s, onD ? kU : kD); const r = ev.currentTarget.getBoundingClientRect(); pick(s, ev.detail && ev.clientX > r.left + r.width / 2 ? kD : kU); }}>{arrows}</button>; })()}
                    {isSelSub && <span className="cq-qml">{mlStr(bx.ml)}</span>}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="cq-qread">
        <div className="cq-qread-title">
          {isLast ? L.quantLast : L.quantSel} :{" "}
          <span dir="ltr" className="cq-qread-tok" style={{ color: thc(SUB[qn.l].c) }}>{qn.n}{SUB_LETTER[qn.l]}<sup>{cur.k}</sup></span>
        </div>
        <div className="cq-qnums" dir="ltr">
          <span>n = <b>{qn.n}</b></span>
          <span>ℓ = <b>{qn.l}</b></span>
          <span>m<sub>ℓ</sub> = <b>{mlStr(qn.ml)}</b></span>
          <span>m<sub>s</sub> = <b>{msStr(qn.ms)}</b></span>
        </div>
      </div>

      <ul className="cq-qlegend">
        <li>{L.qnN}</li>
        <li>{L.qnL}</li>
        <li>{L.qnMl}</li>
        <li>{L.qnMs}</li>
      </ul>
      <div className="cq-qrules">
        <div>{L.pauli}</div>
        <div>{L.hund}</div>
        <div className="cq-qconv">{L.quantConv}</div>
      </div>
    </div>
  );
}

/* === Atome dessiné en SVG : orbites planétaires + noyau manipulable === */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// --- petites matrices de rotation 3D (row-major) ---
const IDENTITY = [1, 0, 0, 0, 1, 0, 0, 0, 1];
// lettres « u » et « d » dessinées en tracés (un texte SVG forcerait une mise en page à chaque image)
const QUARK_GLYPH = {
  u: "M-2.4 -2.9V0.9Q-2.4 3 0 3Q2.4 3 2.4 0.9V-2.9M2.4 0.9V3",
  d: "M2.4 -4.6V3M2.4 0.4Q2.4 -2.5 0 -2.5Q-2.4 -2.5 -2.4 0.25Q-2.4 3 0 3Q2.4 3 2.4 0.4",
};
const matMul = (a, b) => {
  const r = new Array(9);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
  return r;
};
const rotX = (t) => { const c = Math.cos(t), s = Math.sin(t); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const rotY = (t) => { const c = Math.cos(t), s = Math.sin(t); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const rotZ = (t) => { const c = Math.cos(t), s = Math.sin(t); return [c, -s, 0, s, c, 0, 0, 0, 1]; };

/* ===================== Stabilité du noyau : carte N–Z ===================== */
// Points = isotopes présents dans la nature (données NATURAL_ABUND) ; tirets = droite N = Z.
let NAT_PTS = null; // calculé au premier affichage (NATURAL_ABUND est défini plus bas dans le fichier)
function natPts() {
  if (!NAT_PTS) {
    NAT_PTS = [];
    Object.keys(NATURAL_ABUND).forEach((z) => Object.keys(NATURAL_ABUND[z]).forEach((a) => NAT_PTS.push([+z, +a - +z])));
  }
  return NAT_PTS;
}
function nzVerdict(Z, N, natural, radioactive) {
  if (natural) return radioactive ? "nzNatRadio" : "nzStable";
  const ns = Object.keys(NATURAL_ABUND[Z] || {}).map((a) => +a - Z);
  if (!ns.length) return "nzNone";
  if (N < Math.min(...ns)) return "nzLow";
  if (N > Math.max(...ns)) return "nzHigh";
  return "nzGap";
}
function NZChart({ Z, N, natural, radioactive, L }) {
  const W = 300, H = 210, x0 = 30, y0 = 12, w = 258, h = 172;
  const X = (z) => x0 + (z / 120) * w, Y = (n) => y0 + h - (n / 180) * h;
  const key = nzVerdict(Z, N, natural, radioactive);
  return (
    <details className="cq-nz">
      <summary>{L.nzTitle}</summary>
      <svg viewBox={`0 0 ${W} ${H}`} className="cq-nz-svg" role="img" aria-label={L.nzTitle} dir="ltr">
        <rect x={x0} y={y0} width={w} height={h} className="cq-nz-frame" />
        {[20, 40, 60, 80, 100].map((z) => <line key={"gz" + z} x1={X(z)} x2={X(z)} y1={y0} y2={y0 + h} className="cq-nz-grid" />)}
        {[30, 60, 90, 120, 150].map((n) => <line key={"gn" + n} x1={x0} x2={x0 + w} y1={Y(n)} y2={Y(n)} className="cq-nz-grid" />)}
        <line x1={X(0)} y1={Y(0)} x2={X(120)} y2={Y(120)} className="cq-nz-eq" />
        <path className="cq-nz-nat" d={natPts().map(([z, n]) => `M${X(z).toFixed(1)} ${Y(n).toFixed(1)}h0.01`).join("")} />
        <circle cx={X(Z)} cy={Y(N)} r="6" className="cq-nz-you-ring" />
        <circle cx={X(Z)} cy={Y(N)} r="3.2" className="cq-nz-you" />
        {[0, 40, 80, 120].map((z) => <text key={"tz" + z} x={X(z)} y={y0 + h + 13} className="cq-nz-tick" textAnchor="middle">{z}</text>)}
        {[0, 60, 120, 180].map((n) => <text key={"tn" + n} x={x0 - 5} y={Y(n) + 3.5} className="cq-nz-tick" textAnchor="end">{n}</text>)}
        <text x={x0 + w} y={y0 + h + 25} className="cq-nz-ax" textAnchor="end">Z →</text>
        <text x={x0 + 4} y={y0 + 11} className="cq-nz-ax">N ↑</text>
        <text x={X(118) - 2} y={Y(118) + 14} className="cq-nz-eqlbl" textAnchor="end">N = Z</text>
      </svg>
      <div className="cq-nz-leg">
        <span><i className="d-nat" />{L.nzLegNat}</span>
        <span><i className="d-you" />{L.nzLegYou} (N/Z = {(N / Z).toFixed(2)})</span>
      </div>
      <p className="cq-nz-txt">{L[key]}</p>
    </details>
  );
}

// Modèles de l'atome : ordre historique, puis la vue pédagogique en premier (par défaut)
const MODEL_ORDER = ["edu", "thomson", "rutherford", "bohr", "sommerfeld", "quantum", "orbital"];
const MODEL_KEYS = {
  edu: ["mEdu", "cEdu"], thomson: ["mThomson", "cThomson"], rutherford: ["mRutherford", "cRutherford"],
  bohr: ["mBohr", "cBohr"], sommerfeld: ["mSommerfeld", "cSommerfeld"], quantum: ["mQuantum", "cQuantum"],
  orbital: ["mOrbital", "cOrbital"],
};

/* ===================== Formes des orbitales (s, p, d, f) =====================
   Nuage de points tiré au hasard selon |ψ|² de l'atome d'hydrogène (partie radiale R_nl × partie
   angulaire réelle). Chaque point garde le signe de ψ (deux couleurs = phase). Calcul réel, pas un dessin. */
const ORBS = {
  0: [{ id: "s", t: ["s", ""], f: () => 1 }],
  1: [{ id: "pz", t: ["p", "z"], f: (x, y, z) => z }, { id: "px", t: ["p", "x"], f: (x) => x },
      { id: "py", t: ["p", "y"], f: (x, y) => y }],
  2: [{ id: "dz2", t: ["d", "z²"], f: (x, y, z) => 3 * z * z - 1 }, { id: "dxz", t: ["d", "xz"], f: (x, y, z) => x * z },
      { id: "dyz", t: ["d", "yz"], f: (x, y, z) => y * z }, { id: "dxy", t: ["d", "xy"], f: (x, y) => x * y },
      { id: "dx2y2", t: ["d", "x²−y²"], f: (x, y) => x * x - y * y }],
  3: [{ id: "fz3", t: ["f", "z³"], f: (x, y, z) => z * (5 * z * z - 3) },
      { id: "fxz2", t: ["f", "xz²"], f: (x, y, z) => x * (5 * z * z - 1) },
      { id: "fyz2", t: ["f", "yz²"], f: (x, y, z) => y * (5 * z * z - 1) },
      { id: "fxyz", t: ["f", "xyz"], f: (x, y, z) => x * y * z },
      { id: "fzx2y2", t: ["f", "z(x²−y²)"], f: (x, y, z) => z * (x * x - y * y) },
      { id: "fx", t: ["f", "x(x²−3y²)"], f: (x, y) => x * (x * x - 3 * y * y) },
      { id: "fy", t: ["f", "y(3x²−y²)"], f: (x, y) => y * (3 * x * x - y * y) }],
};
const ORB_CACHE = {};
// nuage de l'orbitale (n, l, forme mi) : calcul dans engines/hydrogen.js (sampleOrbitalCloud), mis en cache
function orbitalCloud(n, l, mi, count) {
  const key = `${n}-${l}-${mi}-${count}`;
  return ORB_CACHE[key] || (ORB_CACHE[key] = sampleOrbitalCloud(n, l, ORBS[l][mi].f, count, 1234567 + n * 101 + l * 17 + mi * 7));
}
const LAST_MODEL = { v: "edu", speed: 1 }; // garde le modèle et la vitesse d'un élément à l'autre
// Étape 2.2 : parties de l'atome affichées ou masquées indépendamment (gardé d'un élément à l'autre et sur l'appareil)
const ATOM_LAYERS = (() => { const d = { p: true, n: true, e: true, o: true, c: true };
  try { const s = JSON.parse(localStorage.getItem("cq:layers") || "null"); if (s && typeof s === "object") for (const k in d) if (typeof s[k] === "boolean") d[k] = s[k]; } catch (er) {}
  return d; })();
// Étape 2.3 : fiches des particules (masses et charges : CODATA 2022 ; textes sur les quarks repris des Échelles)
const PK_TXT = {
  fr: { goTrip: "Voyager à l'intérieur de cet atome", goIn: "Voir sa structure interne", goSm: "Le modèle standard des particules", pick: "Fiche d'une particule", tip: "Touche un proton, un neutron ou un électron de l'atome, ou choisis ici :", close: "Fermer la fiche",
    p: "Proton", n: "Neutron", e: "Électron", charge: "Charge", mass: "Masse", comp: "Constitution", here: "Dans cet atome",
    qP: "+1 e (+1,602 176 634 × 10⁻¹⁹ C)", qN: "0 (neutre)", qE: "−1 e (−1,602 176 634 × 10⁻¹⁹ C)",
    rel: "{r} fois la masse de l'électron",
    cP: "Trois quarks de valence : deux up et un down (uud), liés par l'interaction forte que transmettent les gluons. Ces trois quarks ne font qu'environ 1 % de sa masse : le reste vient de l'énergie des gluons et du mouvement des quarks.",
    cN: "Trois quarks de valence : un up et deux down (udd), liés par l'interaction forte que transmettent les gluons.",
    cE: "Particule élémentaire : aucune structure interne n'est connue.",
    hP: "Cet atome a {c} : ce nombre, le numéro atomique Z, définit l'élément.", hN: "Ce noyau a {c}. Ce nombre peut varier entre atomes d'un même élément : ce sont les isotopes.",
    nP: ["proton", "protons"], nN: ["neutron", "neutrons"], nE: ["électron", "électrons"],
    eSub: "Dans ce décompte, il appartient à la sous-couche {s} (couche {K}, n = {n}), qui contient {c}.",
    eShell: "Dans ce modèle, il est sur la couche {K} (n = {n}), qui porte {c}.",
    eRuth: "Dans le modèle de Rutherford, les électrons tournent autour du noyau, sans couches.",
    eTh: "Dans le modèle de Thomson, les électrons sont incrustés dans une sphère de charge positive : il n'y a pas de noyau.",
    eOut: "C'est la couche la plus externe de l'atome.",
    same: "Les particules d'une même sorte sont indiscernables : cette fiche décrit une place dans le décompte, pas une particule qu'on pourrait suivre. Leur position sur le dessin est une convention.",
    src: "Masses et charge : CODATA 2022 (NIST)." },
  get en() { return __cqT("core-217", "en", 3); },
  get ar() { return __cqT("core-217", "ar", 3); },
};
const pkNum = (x, d, lang) => { const s = (+x).toFixed(d); return lang === "en" ? s : s.replace(".", ","); };
const pkCount = (c, forms, lang) => (forms ? `${c} ${c > 1 ? forms[1] : forms[0]}` : String(c));
const LAYER_TXT = {
  fr: { lab: "Afficher", p: "Protons", n: "Neutrons", e: "Électrons", o: "Orbites", c: "Nuages", all: "Tout afficher",
    oEdu: "Les anneaux servent à compter les électrons par sous-couche : ce ne sont pas des trajectoires réelles.",
    oHist: "Orbites du modèle historique : on sait aujourd'hui qu'un électron ne suit pas de trajectoire définie.",
    hidden: "{x} masqués : touche le bouton pour les réafficher." },
  get en() { return __cqT("core-217", "en", 4); },
  get ar() { return __cqT("core-217", "ar", 4); },
};

/* Enregistrer l'atome en image PNG (pour une fiche, un cours, un exposé) : les styles calculés sont
   recopiés dans une copie du dessin, puis le dessin est peint sur un canevas 1200 × 1200. */
function exportAtomImage(svg, title, lang) {
  if (!svg) return;
  try {
    const clone = svg.cloneNode(true);
    const src = svg.querySelectorAll("*"), dst = clone.querySelectorAll("*");
    const props = ["fill", "fill-opacity", "stroke", "stroke-width", "stroke-opacity", "stroke-linecap",
                   "stroke-dasharray", "opacity", "display", "font-family", "font-size", "font-weight"];
    for (let i = 0; i < src.length; i++) {
      const cs = getComputedStyle(src[i]);
      dst[i].setAttribute("style", props.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(";"));
    }
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", "1200"); clone.setAttribute("height", "1200");
    const bg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    bg.setAttribute("x", "-250"); bg.setAttribute("y", "-250"); bg.setAttribute("width", "500"); bg.setAttribute("height", "500");
    bg.setAttribute("style", "fill:#0b1530");
    clone.insertBefore(bg, clone.firstChild);
    const txt = (y, size, color, str) => {
      const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("x", "-238"); t.setAttribute("y", String(y));
      t.setAttribute("style", `fill:${color};font-family:'Space Grotesk',sans-serif;font-size:${size}px;font-weight:600`);
      t.textContent = str; clone.appendChild(t);
    };
    txt(-226, 13, "#E8C778", title);
    txt(240, 9, "#8d9bb8", "Chemistry Quest · chimie.kotchami.com");
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" }));
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = 1200; c.height = 1200;
      c.getContext("2d").drawImage(img, 0, 0, 1200, 1200);
      URL.revokeObjectURL(url);
      c.toBlob(async (blob) => {
        if (!blob) return;
        const name = "chemistry-quest-" + title.split(" · ")[0].toLowerCase().replace(/[^a-z0-9\u00c0-\u024f\u0600-\u06ff]+/gi, "-") + ".png";
        const file = typeof File !== "undefined" ? new File([blob], name, { type: "image/png" }) : null;
        try {   // téléphone : feuille de partage (enregistrer, WhatsApp…) ; sinon téléchargement
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title }); return; }
        } catch (e) { if (e && e.name === "AbortError") return; }
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }, "image/png");
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  } catch (e) { /* appareil trop ancien : on ne fait rien plutôt que de planter */ }
}

// Enveloppe colorée du noyau : masquée par défaut (elle cachait les nucléons) ; option avec son explication
const NUC_ENV = { v: false };
const NENV_TXT = {
  fr: { btn: "Enveloppe du noyau", note: "Ce disque coloré n'est pas une partie réelle de l'atome : il signale seulement la zone du noyau, et sa couleur rappelle la famille de l'élément. Le vrai noyau n'a pas d'enveloppe : il est formé uniquement de protons et de neutrons serrés les uns contre les autres. Son rayon vaut environ 1,2 × A^(1/3) femtomètres (A = nombre de nucléons)." },
  get en() { return __cqT("core-217", "en", 5); },
  get ar() { return __cqT("core-217", "ar", 5); },
};
// Phase 3, étape 4 : dans l'atome animé (modèle de Bohr), faire sauter l'électron d'un atome ou ion à un seul électron
const BJ_TXT = {
  fr: { h: "Faire sauter l'électron", intro: "Choisis le niveau de l'électron. En descendant, il émet un photon ; pour monter, il faut lui apporter exactement la bonne énergie.",
    lvl: "Niveau", now: "Niveau {n} : énergie {e} eV · rayon de l'orbite de Bohr {r} pm", down: "De {a} à {b} : l'électron émet un photon de {e} eV, de longueur d'onde {l} nm (dans le vide).",
    up: "De {a} à {b} : il faut apporter exactement {e} eV, par exemple un photon de {l} nm (dans le vide).", vis: "lumière visible", uv: "ultraviolet (invisible)", ir: "infrarouge (invisible)",
    scale: "Rayons des orbites dessinés à l'échelle (ils croissent comme n²) ; le noyau, lui, n'est pas à l'échelle : il serait des dizaines de milliers de fois plus petit. L'énergie et le rayon sont ceux du modèle de Bohr, avec la masse du noyau.",
    many: "Le modèle de Bohr ne donne les bonnes énergies que pour un seul électron : l'hydrogène et les ions comme He⁺ ou Li²⁺. Cet atome a {n} électrons qui se repoussent : ses niveaux réels sont différents. Pour essayer les sauts, choisis l'hydrogène, ou un ion qui n'a gardé qu'un électron.",
    none: "Cet ion n'a plus d'électron : il n'y a rien à faire sauter.", note: "Les orbites restent un modèle historique : l'électron ne suit pas de trajectoire définie." },
  get en() { return __cqT("core-217", "en", 6); },
  get ar() { return __cqT("core-217", "ar", 6); },
};
const BJ_MAX = 5;
/* Exploits : repères discrets gardés sur l'appareil (clé cq:ex), sans rien envoyer. */
const EX_KEY = "cq:ex";
function exMark(kind, v) {
  try { const o = JSON.parse(localStorage.getItem(EX_KEY) || "{}") || {};
    if (kind === "deep") { if (o.deep === 1) return; o.deep = 1; }
    else { const a = Array.isArray(o[kind]) ? o[kind] : []; if (a.indexOf(v) >= 0) return; o[kind] = [...a, v].slice(-200); }
    localStorage.setItem(EX_KEY, JSON.stringify(o)); } catch (e) { return; }
  exPing();
}
const exPing = () => { try { window.dispatchEvent(new CustomEvent("cq:ex")); } catch (e) {} };
// sauts de l'hydrogène (niveaux 1 à BJ_MAX) qui émettent une lumière visible (380–750 nm) : ils finissent tous au niveau 2 (série de Balmer)
const EX_BALMER = (() => { const o = []; for (let a = 2; a <= BJ_MAX; a++) for (let b = 1; b < a; b++) { const l = photonWavelength(bohrEnergy(a, 1) - bohrEnergy(b, 1)); if (l >= 380 && l <= 750) o.push(a + "-" + b); } return o; })();
function BohrJump({ Z, neutrons, totalE, lang }) {
  const T = BJ_TXT[lang] || BJ_TXT.fr;
  const [n, setN] = useState(1), [last, setLast] = useState(null);
  if (totalE !== 1) return <div className="cq-bj"><h4 className="cq-bc-h">{T.h}</h4><p className="cq-nz-txt">{totalE === 0 ? T.none : T.many.replace(RX_N, plN(totalE))}</p></div>;
  const mMe = (Z * MP_U + neutrons * MN_U) / ME_U;   // masse du noyau ≈ somme des nucléons (l'énergie de liaison change μ de moins de 10⁻⁶)
  const E = (k) => bohrEnergy(k, Z, mMe), rPm = (k) => (A0_PM * k * k) / Z * (1 + 1 / mMe);
  const num = (x, d) => (lang === "en" ? x.toFixed(d) : x.toFixed(d).replace(".", ",")).replace("-", "−");
  const go = (k) => { if (k === n) return; const l = photonWavelength(E(k) - E(n)); setLast({ a: n, b: k, dE: Math.abs(E(k) - E(n)), l }); setN(k);
    if (Z === 1 && k < n && l >= 380 && l <= 750) exMark("h", n + "-" + k); if (Z > 1) exMark("ion", Z); };
  const region = (l) => (l < 380 ? "uv" : l > 750 ? "ir" : "vis");
  const R = (k) => 8 + (k * k * 82) / (BJ_MAX * BJ_MAX);
  return <div className="cq-bj">
    <h4 className="cq-bc-h">{T.h}</h4>
    <p className="cq-nz-txt">{T.intro}</p>
    <div className="cq-bj-row">
      <svg viewBox="-100 -100 200 200" className="cq-bj-svg cq-dark" dir="ltr" role="img" aria-label={T.now.replace(RX_N, plN(n)).replace("{e}", num(E(n), 3)).replace("{r}", num(rPm(n), 1))}>
        {Array.from({ length: BJ_MAX }, (_, i) => i + 1).map((k) => <circle key={k} r={R(k)} fill="none" stroke={k === n ? "#9AD8FF" : "#9fb0c8"} strokeOpacity={k === n ? 0.9 : 0.3} strokeWidth={k === n ? 1.4 : 0.8} />)}
        <circle r="4" fill="#E85A47" />
        <circle cx={R(n)} cy="0" r="3.6" fill="#BFE6FF" className="cq-bj-e" />
        {last && last.b < last.a && <g key={last.a + "-" + last.b + "-" + n} className="cq-bj-ph"><path d={`M${R(n) + 6} 0 q 6 -6 12 0 t 12 0 t 12 0`} stroke={region(last.l) === "vis" ? spcRGB(last.l) : region(last.l) === "uv" ? "#B79CFF" : "#FF8A65"} strokeWidth="2" fill="none" /></g>}
      </svg>
      <div className="cq-bj-lv" role="group" aria-label={T.lvl}>{Array.from({ length: BJ_MAX }, (_, i) => BJ_MAX - i).map((k) =>
        <button key={k} type="button" className={"cq-sub-chip cq-env-btn" + (k === n ? " on" : "")} aria-pressed={k === n} onClick={() => go(k)}>n = {k} · <bdi dir="ltr">{num(E(k), 2)} eV</bdi></button>)}</div>
    </div>
    <p className="cq-nz-txt" aria-live="polite">{T.now.replace(RX_N, plN(n)).replace("{e}", num(E(n), 3)).replace("{r}", num(rPm(n), 1))}</p>
    {last && <p className="cq-nz-txt" aria-live="polite">{(last.b < last.a ? T.down : T.up).replace("{a}", last.a).replace("{b}", last.b).replace("{e}", num(last.dE, 3)).replace("{l}", num(last.l, 2))}
      {" "}<span className="cq-spc-dot" style={{ background: region(last.l) === "vis" ? spcRGB(last.l) : "#555" }} /> {T[region(last.l)]}</p>}
    <p className="cq-pt-note">{T.scale}</p>
    <p className="cq-real-note">{T.note}</p>
  </div>;
}

// Étape 2.5 : deux modèles côte à côte (images fixes calculées par engines/atomScene.js) et transition dessinée
const MC_TXT = {
  fr: { open: "Comparer deux modèles", a: "Modèle A", b: "Modèle B", trans: "Transition de A vers B", play: "Lancer la transition", stop: "Arrêter",
    note: "Transition dessinée pour aider à comparer les deux images : un atome ne passe pas d'un modèle à l'autre. Les électrons sont associés dans l'ordre du décompte, des plus proches du noyau aux plus éloignés.",
    fixed: "Images fixes, vues de face. Pour le modèle quantique, les positions sont un exemple parmi d'autres ; le nuage est réduit pour tenir dans le cadre.",
    orb: "Le modèle « Orbitales » montre une seule orbitale à la fois : il n'est pas proposé ici." },
  get en() { return __cqT("core-217", "en", 7); },
  get ar() { return __cqT("core-217", "ar", 7); },
};
const MC_MODELS = MODEL_ORDER.filter((m) => m !== "orbital");
function McLayer({ s, op, nucOp, uid }) {
  if (op <= 0.001 && nucOp <= 0.001) return null;
  return <g>
    {s.sphere && <g opacity={op}><circle r={s.sphere.r} fill="#C2564A" fillOpacity="0.32" stroke="#F3A08F55" strokeWidth="1.2" />
      <path d={s.sphere.plus} stroke="#FFD2C6" strokeOpacity="0.55" strokeWidth="1.4" strokeLinecap="round" fill="none" /></g>}
    {s.clouds.map((r, i) => <circle key={"c" + i} r={r} fill="none" stroke="#6FD3E8" strokeOpacity={0.14 * op} strokeWidth={Math.max(8, r * 0.35)} />)}
    {s.paths.map((p, i) => <path key={"p" + i} d={p.d} fill="none" stroke={p.color} strokeOpacity={p.op * op} strokeWidth="1.3" />)}
    {nucOp > 0.001 && <g opacity={nucOp}>{s.nucleus.map((q, i) => <circle key={i} cx={q.x.toFixed(1)} cy={q.y.toFixed(1)} r={q.r.toFixed(1)} fill={`url(#${uid}-${q.p ? "p" : "n"})`} stroke="#0008" strokeWidth=".4" />)}</g>}
  </g>;
}
function McSvg({ uid, PAL, label, children }) {
  return <svg viewBox="-250 -250 500 500" className="cq-mc-svg" role="img" aria-label={label}>
    <defs>{[["p", PAL.p], ["n", PAL.n]].map(([k, c]) => <radialGradient key={k} id={`${uid}-${k}`} cx="36%" cy="32%" r="72%"><stop offset="0%" stopColor={c.l} /><stop offset="42%" stopColor={c.m} /><stop offset="100%" stopColor={c.d} /></radialGradient>)}</defs>
    {children}
  </svg>;
}
function ModelCompare({ subs, totalE, Z, protons, neutrons, PAL, lang, L, model }) {
  const T = MC_TXT[lang] || MC_TXT.fr;
  const [a, setA] = useState(MC_MODELS.includes(model) ? model : "bohr");
  const [b, setB] = useState(a === "quantum" ? "bohr" : "quantum");
  const [t, setT] = useState(0), [play, setPlay] = useState(false);
  const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const args = { subs, totalE, Z, protons, neutrons, subColor: (l) => PAL.sub[l], colors: PAL };
  const A = useMemo(() => staticScene(a, args), [a, subs, totalE, Z, protons, neutrons, PAL]);
  const B = useMemo(() => staticScene(b, args), [b, subs, totalE, Z, protons, neutrons, PAL]);
  const mix = useMemo(() => lerpScene(A, B, t), [A, B, t]);
  useEffect(() => { if (!play) return; let raf, t0 = null;
    const f = (ts) => { if (t0 == null) t0 = ts; const x = Math.min(1, (ts - t0) / 2400); setT(x); if (x < 1) raf = requestAnimationFrame(f); else setPlay(false); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [play]);
  const name = (m) => L[MODEL_KEYS[m][0]];
  const els = (list, op) => list.map((e, i) => <circle key={"e" + i} cx={e.x.toFixed(1)} cy={e.y.toFixed(1)} r={e.r.toFixed(1)} fill={e.color} fillOpacity={(e.op == null ? 1 : e.op) * (op == null ? 1 : op)} />);
  const sel = (lab, v, set, id) => <label className="cq-mc-sel" htmlFor={id}><span>{lab}</span>
    <select id={id} value={v} onChange={(e) => { set(e.target.value); setT(0); setPlay(false); }}>{MC_MODELS.map((m) => <option key={m} value={m}>{name(m)}</option>)}</select></label>;
  return <div className="cq-mc">
    <div className="cq-mc-pair">
      <figure>{sel(T.a, a, setA, "cq-mc-a")}<McSvg uid="mca" PAL={PAL} label={name(a)}><McLayer s={A} op={1} nucOp={1} uid="mca" />{els(A.electrons)}</McSvg></figure>
      <figure>{sel(T.b, b, setB, "cq-mc-b")}<McSvg uid="mcb" PAL={PAL} label={name(b)}><McLayer s={B} op={1} nucOp={1} uid="mcb" />{els(B.electrons)}</McSvg></figure>
    </div>
    <p className="cq-pt-note">{T.fixed}</p>
    <p className="cq-model-cap"><b>{name(a)}</b> — {L[MODEL_KEYS[a][1]]}</p>
    <p className="cq-model-cap"><b>{name(b)}</b> — {L[MODEL_KEYS[b][1]]}</p>
    <div className="cq-mc-trans">
      <McSvg uid="mct" PAL={PAL} label={`${T.trans} : ${Math.round(t * 100)} %`}>
        {mix.layers.map((l, i) => <McLayer key={i} s={l.s} op={l.op} nucOp={l.nucOp} uid="mct" />)}{els(mix.electrons)}
      </McSvg>
      <div className="cq-pt-slider">
        <label htmlFor="cq-mc-t">{T.trans} : <bdi dir="ltr"><b>{name(a)} → {name(b)}</b></bdi></label>
        <input id="cq-mc-t" dir="ltr" type="range" min="0" max="1" step="0.01" value={t} onChange={(e) => { setPlay(false); setT(+e.target.value); }} />
      </div>
      {!reduce && <button type="button" className="cq-sub-chip cq-env-btn" onClick={() => { if (play) setPlay(false); else { setT(0); setPlay(true); } }}>{play ? "⏸ " + T.stop : "▶ " + T.play}</button>}
      <p className="cq-real-note">{T.note}</p>
      <p className="cq-pt-note">{T.orb}</p>
    </div>
  </div>;
}

// Étape 2.4 : palette de la scène atomique (gardée sur l'appareil)
const ATOM_PAL = { v: (() => { try { const v = localStorage.getItem("cq:palette"); return ATOM_PALETTES[v] ? v : "classic"; } catch (er) { return "classic"; } })() };
const PAL_TXT = {
  fr: { lab: "Couleurs", classic: "Classiques", cvd: "Daltonisme", contrast: "Contraste élevé",
    cvdNote: "Palette choisie pour rester distinguable dans les trois formes principales de daltonisme. Vérifiée par simulation (modèle de Machado et al., 2009) ; elle n'a pas encore été testée avec des élèves concernés." },
  get en() { return __cqT("core-217", "en", 8); },
  get ar() { return __cqT("core-217", "ar", 8); },
};
function AtomView({ Z, neutrons, charge = 0, color, lang, onNav }) {
  const L = I18N[lang];
  const protons = Z;
  const [target, setTarget] = useState("orbits"); // 'orbits' | 'nucleus'
  // Modèle de l'atome : vue pédagogique (par défaut) ou un modèle historique
  const [model, setModel] = useState(LAST_MODEL.v); // edu | thomson | rutherford | bohr | sommerfeld | quantum
  const [env, setEnv] = useState(NUC_ENV.v), NE = NENV_TXT[lang] || NENV_TXT.fr;
  const [lay, setLay] = useState({ ...ATOM_LAYERS }), LT = LAYER_TXT[lang] || LAYER_TXT.fr;
  const layRef = useRef(lay); layRef.current = lay;
  const [palK, setPalK] = useState(ATOM_PAL.v), PAL = ATOM_PALETTES[palK], PT2 = PAL_TXT[lang] || PAL_TXT.fr;
  const choosePal = (k) => { ATOM_PAL.v = k; setPalK(k); try { localStorage.setItem("cq:palette", k); } catch (er) {} view.current.touched = performance.now(); };
  const [mcOpen, setMcOpen] = useState(false);
  const PK = PK_TXT[lang] || PK_TXT.fr;
  const [pick, setPick] = useState(null);           // { k: "p" | "n" | "e", i }
  const pickedEl = useRef(null), tapRef = useRef(null);
  useEffect(() => setPick(null), [Z, neutrons, charge, model]);
  useEffect(() => {   // mise en évidence de la particule choisie (la classe suit l'élément même quand la boucle le déplace)
    if (pickedEl.current) pickedEl.current.classList.remove("cq-picked");
    const el = !pick ? null : pick.k === "e" ? nodeRefs.current[pick.i] : nucleusRefs.current[pick.i];
    if (el) el.classList.add("cq-picked"); pickedEl.current = el || null; view.current.touched = performance.now();
  }, [pick]);
  const pickFirst = (k) => {   // choix au clavier ou par bouton : le premier de la sorte (pour l'électron : la couche externe)
    if (k === "e") { let best = -1; electronsMeta.forEach((m, i) => { if (best < 0 || m.n > electronsMeta[best].n) best = i; }); if (best >= 0) setPick({ k, i: best }); return; }
    const i = nucleus.pts.findIndex((q) => q.p === (k === "p")); if (i >= 0) setPick({ k, i });
  };
  const pickAt = (x, y) => {   // particule la plus proche du point touché (cible élargie à 16 px pour le doigt)
    let best = null, bd = 16;
    const test = (el, k, i) => { if (!el || el.style.display === "none") return; const r = el.getBoundingClientRect(); if (!r.width) return;
      const d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y) - r.width / 2; if (d < bd) { bd = d; best = { k, i }; } };
    if (layRef.current.e) electronsMeta.forEach((_, i) => test(nodeRefs.current[i], "e", i));
    if (model !== "thomson" && model !== "orbital") nucleus.pts.forEach((q, i) => { if (layRef.current[q.p ? "p" : "n"]) test(nucleusRefs.current[i], q.p ? "p" : "n", i); });
    if (best) setPick(best);
  };
  const setLayer = (k, v) => { setLay((o) => { const nx = { ...o, [k]: v }; Object.assign(ATOM_LAYERS, nx);
    try { localStorage.setItem("cq:layers", JSON.stringify(nx)); } catch (er) {} return nx; }); };
  // électrons de la couche externe mis en valeur (lu par la boucle d'animation via valRef)
  const [showVal, setShowVal] = useState(false);
  const valRef = useRef(false);
  valRef.current = showVal;
  // vitesse de l'animation (0 = pause) et vraie échelle du noyau
  const [speed, setSpeed] = useState(LAST_MODEL.speed);
  const [realScale, setRealScale] = useState(false);
  const animRef = useRef({ speed: 1, real: false });
  animRef.current.speed = speed;
  animRef.current.real = realScale;

  const subs = useMemo(
    () => subshellsFor(Z, charge).filter((s) => s.count > 0).sort((a, b) => a.n - b.n || a.l - b.l),
    [Z, charge]);
  const totalE = useMemo(() => subs.reduce((t, s) => t + s.count, 0), [subs]);
  const nMax = useMemo(() => subs.reduce((m, s) => Math.max(m, s.n), 0), [subs]);
  const valCount = useMemo(() => subs.filter((s) => s.n === nMax).reduce((t, s) => t + s.count, 0), [subs, nMax]);
  const valOK = model !== "thomson" && model !== "rutherford" && model !== "orbital" && totalE > 0; // modèles sans couches : pas de sens
  // modèle « Orbitales » : sous-couche et orbitale choisies (par défaut la dernière sous-couche remplie)
  const [orbSub, setOrbSub] = useState(null);   // "n-l"
  const [orbM, setOrbM] = useState(0);
  const subKeys = useMemo(() => subs.map((s) => `${s.n}-${s.l}`), [subs]);
  const curSub = orbSub && subKeys.includes(orbSub) ? orbSub : subKeys[subKeys.length - 1] || "1-0";
  const [orbN, orbL] = curSub.split("-").map(Number);
  const curM = Math.min(orbM, ORBS[orbL].length - 1);
  const cloud = useMemo(() => (model === "orbital" ? orbitalCloud(orbN, orbL, curM, 2400) : null), [model, orbN, orbL, curM]);
  const orbRefs = useRef([]);
  // Rayon de chaque COUCHE n (modèles de Bohr, Sommerfeld, quantique)
  const shellR = useMemo(() => shellRadii(subs), [subs]);
  // Modèle de Thomson : sphère positive, électrons rangés en anneaux à l'intérieur
  const thomson = useMemo(() => thomsonLayout(totalE, Z), [totalE, Z]);

  // Orbites selon le modèle choisi (a = demi-grand axe, b = demi-petit axe, c = décalage du foyer)
  const orbits = useMemo(() => orbitsFor(model, subs, shellR, totalE, (l) => PAL.sub[l], PAL), [subs, model, shellR, totalE, PAL]);

  const electronsMeta = useMemo(() => electronLayout(model, { orbits, thomson, subs, shellR, subColor: (l) => PAL.sub[l], colors: PAL }), [orbits, model, thomson, subs, shellR, PAL]);
  const haloColors = useMemo(() => [...new Set(electronsMeta.map((m) => m.color))], [electronsMeta]);
  const shellList = useMemo(() => Object.keys(shellR).map(Number).sort((a, b) => a - b), [shellR]);

  const nodeRefs = useRef([]);
  const orbitPathRefs = useRef([]);
  const nucleusRefs = useRef([]);
  const quarkRefs = useRef([]);
  const quarkLabelRefs = useRef([]);
  const quarkGroupRef = useRef(null);
  const haloRefs = useRef([]);
  const coreRef = useRef(null);
  const nucGroupRef = useRef(null);
  // animations nucléaires : formation du noyau (énergie libérée) et désintégration
  const fxRef = useRef(null);
  const depthsRef = useRef(null);
  const flashRef = useRef(null);
  const emitRef = useRef(null);
  const emitE = useRef(null), emitELbl = useRef(null), emitNu = useRef(null), emitNuLbl = useRef(null);
  const nrgRef = useRef(null);
  const sceneRef = useRef(null);
  const svgRef = useRef(null);

  // État de manipulation (hors React pour rester fluide)
  const view = useRef({ Ro: IDENTITY.slice(), Rn: IDENTITY.slice(), zoom: 1, dragging: false,
                        lx: 0, ly: 0, pinchD: 0, pinchZoom: 1, target: "orbits" });
  // Bohr (plan) et quantique (nuage sphérique) : le geste fait tourner le noyau
  const rotChoice = model === "edu" || model === "sommerfeld" || model === "rutherford";
  view.current.target = rotChoice ? target : model === "orbital" ? "orbits" : "nucleus"; // cible de rotation pour la boucle
  const pointers = useRef(new Map());

  const focal = 440; // perspective compacte → noyau structuré et contenu

  // Nucléons remplissant le VOLUME d'une sphère (cœur compact), pas seulement la surface
  const nucleus = useMemo(() => nucleusPacking(protons, neutrons, focal), [protons, neutrons]);

  // Molette = zoom (écouteur natif non passif)
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      const v = view.current;
      v.zoom = clamp(v.zoom * (1 - e.deltaY * 0.0015), 0.6, 200);
      v.touched = performance.now();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Demande d'affichage d'un modèle (envoyée par le parcours des modèles)
  useEffect(() => {
    const h = (e) => { if (MODEL_ORDER.includes(e.detail)) { LAST_MODEL.v = e.detail; setModel(e.detail); } };
    window.addEventListener("cq:model", h); return () => window.removeEventListener("cq:model", h);
  }, []);
  // Demande d'animation nucléaire (envoyée par le panneau « Énergie du noyau »)
  useEffect(() => {
    const h = (e) => {
      const d = e.detail || {};
      if (model === "thomson" || model === "orbital") { LAST_MODEL.v = "edu"; setModel("edu"); }
      setRealScale(false);
      const v = view.current; v.zoom = d.kind === "form" ? 1.6 : 1; v.touched = performance.now();
      const pts = nucleus.pts, dep = depthsRef.current;
      const front = (want) => pts.map((p, i) => i).filter((i) => want(pts[i]))
        .sort((a, b) => (dep ? dep[b] - dep[a] : 0));
      let sel = [];
      if (d.kind === "decay") {
        if (d.mode === "bminus") sel = front((p) => !p.p).slice(0, 1);
        else if (d.mode === "bplus") sel = front((p) => p.p).slice(0, 1);
        else if (d.mode === "alpha") sel = [...front((p) => p.p).slice(0, 2), ...front((p) => !p.p).slice(0, 2)];
      }
      const { B } = bindingOf(Z, neutrons);
      fxRef.current = { kind: d.kind, mode: d.mode, t0: performance.now(), dur: d.kind === "form" ? 3000 : 3200,
                        sel, B, ang: -0.6 + Math.random() * 0.4, done: false };
    };
    window.addEventListener("cq:nuclear", h);
    return () => window.removeEventListener("cq:nuclear", h);
  }, [nucleus, model, Z, neutrons]);

  // Boucle d'animation : l'atome entier (orbites + électrons + noyau) zoome ensemble
  useEffect(() => {
    const reduce = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const meta = electronsMeta;
    const { pts, sphereR, dotR } = nucleus;
    // focal défini au niveau du composant (noyau compact et structuré)
    const order = pts.map((_, i) => i);
    const parent = () => nucleusRefs.current.find(Boolean)?.parentNode;
    let prevT = 0;
    // v32 « fluidité » : tampons réutilisés, écritures DOM réduites au strict nécessaire
    const NP = pts.length;
    const depths = new Float64Array(NP), sxA = new Float64Array(NP), syA = new Float64Array(NP);
    const rrA = new Float64Array(NP), dpA = new Float64Array(NP);
    const parked = new Uint8Array(NP);            // nucléon hors champ déjà écrit une dernière fois
    const QCAP = 120;
    const slotCls = new Array(QCAP * 3).fill("");  // saveur affichée par emplacement de quark
    let usedSlots = 0, lastZoomStr = "", lastShowQ = null;
    let lastJump = -1;
    let simT = 0.6;
    depthsRef.current = depths;
    // positions de départ « dispersées » des nucléons pour l'animation de formation
    const farA = new Float32Array(NP * 3);
    for (let i = 0; i < NP; i++) {
      const u = 2 * ((i * 0.7548776662 + 0.31) % 1) - 1, ph = 2 * Math.PI * ((i * 0.5698402910 + 0.17) % 1);
      const q = Math.sqrt(1 - u * u), r = 3.2 + 1.6 * ((i * 0.618034) % 1);
      farA[i * 3] = r * q * Math.cos(ph); farA[i * 3 + 1] = r * u; farA[i * 3 + 2] = r * q * Math.sin(ph);
    }
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    const vN = (model === "thomson" || model === "rutherford") ? 0 : nMax;
    const hasNuc = model !== "thomson" && model !== "orbital";
    // n'écrit un attribut que s'il a réellement changé (cache posé sur l'élément)
    const setOp = (el, name, val) => {
      const c = el.__cq || (el.__cq = {});
      if (c[name] !== val) { c[name] = val; el.setAttribute(name, val); }
    };
    const qo = (x) => (Math.round(x * 20) / 20).toFixed(2); // opacité par paliers de 0,05

    const place = (t) => {
      const dt = Math.min(0.05, t - prevT);
      prevT = t;
      const v = view.current;
      // rotation automatique douce, indépendante pour orbites et noyau ;
      // on n'auto-anime pas la cible qu'on manipule à l'instant
      const dragT = v.dragging ? v.target : null;
      if (!reduce) {
        const damp = Math.min(1, 2.5 / v.zoom) * animRef.current.speed; // zoom : rotation ralentie ; pause : arrêt
        const ao = matMul(rotY(dt * 0.16 * damp), rotX(dt * 0.05 * damp));
        const an = matMul(rotY(dt * 0.20 * damp), rotZ(dt * 0.10 * damp));
        if (dragT !== "orbits")  v.Ro = matMul(ao, v.Ro);
        if (dragT !== "nucleus") v.Rn = matMul(an, v.Rn);
      }
      // zoom appliqué à TOUTE la scène (noyau + orbites + électrons)
      const zs = v.zoom.toFixed(3);
      if (sceneRef.current && zs !== lastZoomStr) { sceneRef.current.setAttribute("transform", `scale(${zs})`); lastZoomStr = zs; }
      // fenêtre visible (coordonnées de la scène) : au zoom, on n'actualise que ce qui se voit
      const cull = v.zoom > 1.25;
      const lim = 250 / v.zoom + 6;
      // battement lent du noyau (auparavant une animation CSS qui forçait 60 images/s)
      if (nucGroupRef.current) {
        const k = animRef.current.real ? 0.01 : 1;   // vraie échelle : noyau réduit 100 fois
        const ps = ((reduce ? 1 : 1 + 0.0225 * (1 - Math.cos((simT * Math.PI) / 2))) * k).toFixed(5);
        setOp(nucGroupRef.current, "transform", `scale(${ps})`);
      }

      const Ro = v.Ro; // matrice des orbites + électrons
      const Rn = v.Rn; // matrice du noyau + quarks

      // --- orbites mobiles : anneaux 3D qui précessent ET suivent le geste ---
      const focalE = 520, N = 40;
      simT += dt * animRef.current.speed;           // temps simulé : vitesse réglable, pause possible
      const tE = reduce ? 0.6 : simT;
      const ost = [];
      // point d'une orbite (ellipse de foyer = noyau), dans son plan incliné puis tourné par le geste
      const onOrbit = (o, s, th, out) => {
        const px = o.a * Math.cos(th) - o.c, py = o.b * Math.sin(th);
        const ox = px * s.cAng + py * o.sinAx * s.sAng;
        const oy = py * o.cosAx;
        const oz = -px * s.sAng + py * o.sinAx * s.cAng;
        const M = o.flat ? IDENTITY : Ro;   // Bohr : orbites dans le plan de l'écran
        out[0] = M[0] * ox + M[1] * oy + M[2] * oz;
        out[1] = M[3] * ox + M[4] * oy + M[5] * oz;
        out[2] = M[6] * ox + M[7] * oy + M[8] * oz;
      };
      const P = [0, 0, 0];
      const vOn = valRef.current && vN > 0;   // couche externe en valeur
      for (let i = 0; i < orbits.length; i++) {
        const o = orbits[i];
        const ang = o.ay0 + o.ay * tE;
        const s = { cAng: Math.cos(ang), sAng: Math.sin(ang) };
        ost.push(s);
        const path = orbitPathRefs.current[i];
        if (path) {
          let d = "";
          for (let k = 0; k <= N; k++) {
            onOrbit(o, s, (k / N) * Math.PI * 2, P);
            const pp = focalE / (focalE - P[2]);
            d += (k === 0 ? "M" : "L") + (P[0] * pp).toFixed(1) + " " + (P[1] * pp).toFixed(1);
          }
          path.setAttribute("d", d + "Z");
          const base = model === "rutherford" ? 0.3 : 0.5;
          setOp(path, "stroke-opacity", !vOn ? String(base) : o.n === vN ? "0.85" : "0.12");
        }
      }
      // modèle « Orbitales » : projection du nuage de points (4 tracés : signe + / −, devant / derrière)
      if (cloud) {
        const pts = cloud.pts, sc = cloud.scale, np = pts.length / 4;
        const ds = ["", "", "", ""];
        for (let k = 0; k < np; k++) {
          // repère de l'orbitale : z vers le haut de l'écran
          const ox = pts[k * 4] * sc, oy = -pts[k * 4 + 2] * sc, oz = pts[k * 4 + 1] * sc;
          const X = Ro[0] * ox + Ro[1] * oy + Ro[2] * oz;
          const Y = Ro[3] * ox + Ro[4] * oy + Ro[5] * oz;
          const Zd = Ro[6] * ox + Ro[7] * oy + Ro[8] * oz;
          const pp = focalE / (focalE - Zd);
          const idx = (pts[k * 4 + 3] > 0 ? 0 : 2) + (Zd >= 0 ? 0 : 1);
          ds[idx] += "M" + (X * pp).toFixed(1) + " " + (Y * pp).toFixed(1) + "h.01";
        }
        for (let q = 0; q < 4; q++) { const el = orbRefs.current[q]; if (el) el.setAttribute("d", ds[q]); }
      }
      // modèle quantique : chaque électron « apparaît » à une position probable, ~11 fois par seconde
      const jump = simT - lastJump > 0.09 || lastJump < 0;
      if (jump) lastJump = simT;
      // --- électrons ---
      for (let i = 0; i < meta.length; i++) {
        const n = nodeRefs.current[i];
        if (!n) continue;
        const m = meta[i];
        let X, Y, Zd, depth, er, op;
        if (m.kind === "th") {            // Thomson : électrons incrustés qui vibrent sur place
          X = m.x0 + 2.2 * Math.sin(tE * 1.6 + i * 1.3);
          Y = m.y0 + 2.2 * Math.cos(tE * 1.3 + i * 0.7);
          Zd = 0; depth = 0.7; er = 4.2; op = 0.95;
        } else if (m.kind === "q") {      // quantique : tirage d'une position selon la couche
          if (jump) {
            const r = m.R * (0.55 + 0.9 * Math.random());
            const u = 2 * Math.random() - 1, ph = 2 * Math.PI * Math.random(), sq = Math.sqrt(1 - u * u);
            m.qx = r * sq * Math.cos(ph); m.qy = r * u; m.qz = r * sq * Math.sin(ph);
          }
          X = m.qx; Y = m.qy; Zd = m.qz;
          depth = clamp((Zd / (m.R * 1.45) + 1) / 2, 0, 1);
          er = 2.2 + depth * 1.6; op = 0.35 + depth * 0.5;
        } else {
          const o = orbits[m.oi], s = ost[m.oi];
          if (!o || !s) continue;
          onOrbit(o, s, m.base + m.speed * tE, P);
          X = P[0]; Y = P[1]; Zd = P[2];
          depth = clamp((Zd / o.a + 1) / 2, 0, 1);
          er = 3 + depth * 2.8; op = 0.45 + depth * 0.55;
        }
        if (vOn) { if (m.n === vN) { er *= 1.4; op = Math.max(op, 0.9); } else { er *= 0.8; op *= 0.3; } }
        const pp = focalE / (focalE - Zd);
        const cx = (X * pp).toFixed(1), cy = (Y * pp).toFixed(1);
        n.setAttribute("cx", cx);
        n.setAttribute("cy", cy);
        setOp(n, "r", er.toFixed(1));
        setOp(n, "fill-opacity", qo(op));
        const h = haloRefs.current[i];
        if (h) {
          h.setAttribute("cx", cx);
          h.setAttribute("cy", cy);
          setOp(h, "r", (er * 2.1).toFixed(1));
          setOp(h, "fill-opacity", qo(op * 0.9));
        }
      }

      // --- noyau : rotation 3D libre via matrice (horizontale, verticale, oblique) ---
      if (!hasNuc) return;                 // Thomson : pas de noyau
      const fx = fxRef.current;
      let fxA = 0;
      if (fx) { fxA = Math.min(1, (performance.now() - fx.t0) / fx.dur); v.touched = performance.now(); }
      const forming = fx && fx.kind === "form", decaying = fx && fx.kind === "decay";
      const showQ = v.zoom >= 2.4 && !fx;
      for (let i = 0; i < NP; i++) {
        const node = nucleusRefs.current[i];
        if (!node) continue;
        let p = pts[i];
        if (forming) {      // formation : chaque nucléon arrive de loin, à son tour
          const e = ease(clamp(fxA * 1.45 - (i % 9) * 0.05, 0, 1));
          p = { x: p.x * e + farA[i * 3] * (1 - e), y: p.y * e + farA[i * 3 + 1] * (1 - e), z: p.z * e + farA[i * 3 + 2] * (1 - e) };
        }
        const xr = Rn[0] * p.x + Rn[1] * p.y + Rn[2] * p.z;
        const yr = Rn[3] * p.x + Rn[4] * p.y + Rn[5] * p.z;
        const zr = Rn[6] * p.x + Rn[7] * p.y + Rn[8] * p.z;
        const persp = focal / (focal - zr * sphereR);
        const depth = (zr + 1) / 2;
        depths[i] = zr;
        let sx = xr * sphereR * persp, sy = yr * sphereR * persp;
        let rr = dotR * persp * (0.85 + depth * 0.2);
        if (decaying && fx.sel.includes(i)) {      // désintégration : le(s) nucléon(s) concerné(s)
          rr *= 1 + 0.35 * Math.abs(Math.sin(fxA * 18)) * (fxA < 0.4 ? 1 : 0);
          if (fx.mode === "alpha" && fxA > 0.35) {   // la particule α (2 p + 2 n) s'éloigne
            const dist = ease((fxA - 0.35) / 0.65) * 190;
            sx += Math.cos(fx.ang) * dist; sy += Math.sin(fx.ang) * dist;
          }
          if (fx.mode !== "alpha" && fxA > 0.38 && !fx.swapped) {   // β : neutron ↔ proton
            node.setAttribute("class", fx.mode === "bminus" ? "cq-proton" : "cq-neutron"); fx.swapped = true;
          }
        }
        sxA[i] = sx; syA[i] = sy; rrA[i] = rr; dpA[i] = depth;
        // hors champ (au zoom) : on l'écrit une dernière fois, puis on ne le touche plus
        const off = !fx && cull && (Math.abs(sx) - rr > lim || Math.abs(sy) - rr > lim);
        if (off) { if (parked[i]) continue; parked[i] = 1; } else parked[i] = 0;
        node.setAttribute("cx", sx.toFixed(2));
        node.setAttribute("cy", sy.toFixed(2));
        setOp(node, "r", rr.toFixed(1));
        const op = qo(0.4 + depth * 0.6);
        setOp(node, "fill-opacity", op);
        setOp(node, "stroke-opacity", op);
      }

      // éclair, énergie libérée, particules émises
      if (fx) {
        const fl = flashRef.current, em = emitRef.current, tx = nrgRef.current;
        if (forming) {
          const f = fxA < 0.72 ? 0 : fxA < 0.8 ? (fxA - 0.72) / 0.08 : Math.max(0, 1 - (fxA - 0.8) / 0.2);
          if (fl) { fl.style.display = ""; fl.setAttribute("opacity", f.toFixed(2)); fl.setAttribute("r", (sphereR * (1.3 + 1.6 * (fxA > 0.72 ? fxA - 0.72 : 0) * 3)).toFixed(1)); }
          if (tx && fxA > 0.72) {
            const k = Math.min(1, (fxA - 0.72) / 0.2);
            tx.textContent = "+ " + fmtMeV(fx.B * k, lang) + " MeV";
            tx.classList.add("show");
          }
        }
        if (decaying && fx.mode !== "alpha" && em) {
          const g = fxA > 0.38 ? ease((fxA - 0.38) / 0.62) : 0;
          em.style.display = fxA > 0.38 ? "" : "none";
          const i0 = fx.sel[0], bx = i0 !== undefined ? sxA[i0] : 0, by = i0 !== undefined ? syA[i0] : 0;
          if (emitELbl.current && !fx.lbl) {
            emitELbl.current.textContent = fx.mode === "bplus" ? "e⁺" : "e⁻";
            emitNuLbl.current.textContent = fx.mode === "bplus" ? "ν" : "ν̄";
            emitE.current.setAttribute("class", fx.mode === "bplus" ? "cq-emit-e cq-emit-pos" : "cq-emit-e");
            fx.lbl = true;
          }
          const ex = bx + Math.cos(fx.ang) * g * 200, ey = by + Math.sin(fx.ang) * g * 200;
          const nx = bx + Math.cos(fx.ang + 0.9) * g * 215, ny = by + Math.sin(fx.ang + 0.9) * g * 215;
          if (emitE.current) { emitE.current.setAttribute("cx", ex.toFixed(1)); emitE.current.setAttribute("cy", ey.toFixed(1)); }
          if (emitELbl.current) { emitELbl.current.setAttribute("x", (ex + 9).toFixed(1)); emitELbl.current.setAttribute("y", (ey - 8).toFixed(1)); }
          if (emitNu.current) { emitNu.current.setAttribute("cx", nx.toFixed(1)); emitNu.current.setAttribute("cy", ny.toFixed(1)); }
          if (emitNuLbl.current) { emitNuLbl.current.setAttribute("x", (nx + 7).toFixed(1)); emitNuLbl.current.setAttribute("y", (ny - 6).toFixed(1)); }
        }
        if (decaying && fx.mode === "alpha" && em) {     // étiquette « α » qui suit la particule
          em.style.display = fxA > 0.45 ? "" : "none";
          if (!fx.lbl && emitELbl.current) {
            emitELbl.current.textContent = "α (⁴He)"; emitNuLbl.current.textContent = "";
            emitE.current.setAttribute("r", "0"); emitNu.current.setAttribute("r", "0"); fx.lbl = true;
          }
          let mx = 0, my = 0;
          fx.sel.forEach((k) => { mx += sxA[k] / fx.sel.length; my += syA[k] / fx.sel.length; });
          if (emitELbl.current) { emitELbl.current.setAttribute("x", (mx + 14).toFixed(1)); emitELbl.current.setAttribute("y", (my - 12).toFixed(1)); }
        }
        if (decaying && fl) {
          const f = fxA > 0.34 && fxA < 0.5 ? 1 - Math.abs(fxA - 0.42) / 0.08 : 0;
          fl.style.display = ""; fl.setAttribute("opacity", (0.7 * f).toFixed(2)); fl.setAttribute("r", (sphereR * 1.5).toFixed(1));
        }
        if (fxA >= 1 && !fx.done) {
          fx.done = true;
          setTimeout(() => {
            if (fxRef.current !== fx) return;
            fxRef.current = null;
            if (fl) fl.style.display = "none";
            if (em) em.style.display = "none";
            if (tx) tx.classList.remove("show");
            if (fx.kind === "decay") {
              try { window.dispatchEvent(new CustomEvent("cq:decayed", { detail: { mode: fx.mode } })); } catch (e) {}
            }
          }, fx.kind === "form" ? 2600 : 700);
        }
      }

      // ordre de tracé : fond d'abord (effet de volume) — tri en profondeur
      order.sort((a, b) => depths[a] - depths[b]);

      // quarks : les QCAP nucléons VISIBLES les plus en avant (fonctionne pour TOUS les éléments)
      if (showQ) {
        let slot = 0;
        for (let k = NP - 1; k >= 0 && slot < QCAP; k--) { // les plus en avant d'abord
          const i = order[k];
          const sx = sxA[i], sy = syA[i], rr = rrA[i], depth = dpA[i];
          if (cull && (Math.abs(sx) - rr > lim || Math.abs(sy) - rr > lim)) continue;
          const isP = pts[i].p;
          if (!(isP ? layRef.current.p : layRef.current.n)) continue;   // nucléon masqué : pas de quarks
          const qop = qo(0.55 + depth * 0.45), lop = qo(0.7 + depth * 0.3);
          const qr = (rr * 0.36).toFixed(1), fs = (rr * 0.05).toFixed(3); // étiquette : police fixe (10) mise à l'échelle
          for (let q = 0; q < 3; q++) {
            const idx = slot * 3 + q;
            const flavor = isP ? (q < 2 ? "u" : "d") : (q < 1 ? "u" : "d");
            const a = q * 2.0944; // 120°
            const qx = (sx + rr * 0.45 * Math.cos(a)).toFixed(2);
            const qy = (sy + rr * 0.45 * Math.sin(a)).toFixed(2);
            const qn = quarkRefs.current[idx];
            const lb = quarkLabelRefs.current[idx];
            const fresh = slotCls[idx] === "";
            if (slotCls[idx] !== flavor) {
              if (qn) qn.setAttribute("class", flavor === "u" ? "cq-quark-u" : "cq-quark-d");
              if (lb) lb.setAttribute("d", QUARK_GLYPH[flavor]);
              slotCls[idx] = flavor;
            }
            if (qn) {
              qn.setAttribute("cx", qx);
              qn.setAttribute("cy", qy);
              setOp(qn, "r", qr);
              setOp(qn, "fill-opacity", qop);
              setOp(qn, "stroke-opacity", qop);
              if (fresh) qn.style.display = "";
            }
            if (lb) {
              lb.setAttribute("transform", `translate(${qx} ${qy}) scale(${fs})`);
              setOp(lb, "stroke-opacity", lop);
              if (fresh) lb.style.display = "";
            }
          }
          slot++;
        }
        for (let s = slot; s < usedSlots; s++) { // masquer seulement les emplacements devenus inutiles
          for (let q = 0; q < 3; q++) {
            const idx = s * 3 + q;
            const qn = quarkRefs.current[idx]; if (qn) qn.style.display = "none";
            const lb = quarkLabelRefs.current[idx]; if (lb) lb.style.display = "none";
            slotCls[idx] = "";
          }
        }
        usedSlots = slot;
      }
      if (quarkGroupRef.current && showQ !== lastShowQ) {
        quarkGroupRef.current.style.display = showQ ? "" : "none";
        lastShowQ = showQ;
      }
      // ne déplace dans le DOM que les nucléons dont la place a changé (au lieu de tout ré-insérer)
      if (NP <= 400) {
        const par = parent();
        if (par) {
          let prev = coreRef.current && coreRef.current.parentNode === par ? coreRef.current : null;
          for (let k = 0; k < NP; k++) {
            const nd = nucleusRefs.current[order[k]];
            if (!nd) continue;
            const want = prev ? prev.nextSibling : par.firstChild;
            if (want !== nd) par.insertBefore(nd, want);
            prev = nd;
          }
          const qg = quarkGroupRef.current;
          if (qg && par.lastChild !== qg) par.appendChild(qg); // quarks au-dessus
        }
      }
    };

    // Cadence : 60 images/s pendant un geste ; au repos, 30 images/s pour les gros noyaux
    // (le mouvement automatique est lent) ; animation suspendue quand l'atome n'est pas visible.
    const heavy = NP + meta.length > 70;
    let raf, last = -1e9, frames = 0, visible = true;
    let io = null;
    if (typeof IntersectionObserver !== "undefined" && svgRef.current) {
      io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; });
      io.observe(svgRef.current);
    }
    const loop = (ts) => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      const v = view.current;
      const busy = v.dragging || pointers.current.size > 0 || ts - (v.touched || -1e9) < 800;
      if (!busy && frames > 2) {
        if (reduce || animRef.current.speed === 0) return; // mouvement réduit ou pause : image fixe au repos
        if ((heavy || v.zoom >= 2.4) && ts - last < 30) return;
      }
      last = ts; frames++;
      place(ts / 1000);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); if (io) io.disconnect(); };
  }, [electronsMeta, nucleus, orbits, model, nMax, cloud]);

  // --- gestes tactiles / souris ---
  const onPointerDown = (e) => {
    if (e.pointerType !== "touch") e.currentTarget.setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const v = view.current;
    v.touched = performance.now();
    if (pointers.current.size === 1) {
      v.dragging = true; v.lx = e.clientX; v.ly = e.clientY;
      tapRef.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    } else if (pointers.current.size === 2) {
      tapRef.current = null;
      v.dragging = false;
      const [a, b] = [...pointers.current.values()];
      v.pinchD = Math.hypot(a.x - b.x, a.y - b.y);
      v.pinchZoom = v.zoom;
    }
  };
  const onPointerMove = (e) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const v = view.current;
    v.touched = performance.now();
    if (pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (v.pinchD) v.zoom = clamp(v.pinchZoom * (d / v.pinchD), 0.6, 200);
    } else if (v.dragging) {
      // trackball : glissement horizontal → axe vertical ; vertical → axe horizontal
      const dx = (e.clientX - v.lx) * 0.01;
      const dy = (e.clientY - v.ly) * 0.01;
      const delta = matMul(rotY(dx), rotX(dy));
      if (v.target === "nucleus") v.Rn = matMul(delta, v.Rn);
      else v.Ro = matMul(delta, v.Ro);
      v.lx = e.clientX; v.ly = e.clientY;
    }
  };
  const onPointerUp = (e) => {
    const tp = tapRef.current; tapRef.current = null;
    if (tp && e.type === "pointerup" && pointers.current.size === 1 && Math.hypot(e.clientX - tp.x, e.clientY - tp.y) < 8 && performance.now() - tp.t < 450) pickAt(e.clientX, e.clientY);
    pointers.current.delete(e.pointerId);
    const v = view.current;
    if (pointers.current.size === 0) { v.dragging = false; v.pinchD = 0; }
    else if (pointers.current.size === 1) {
      const [p] = [...pointers.current.values()];
      v.dragging = true; v.lx = p.x; v.ly = p.y; v.pinchD = 0;
    }
  };
  const setZoom = (f) => { const v = view.current; v.zoom = clamp(v.zoom * f, 0.6, 200); v.touched = performance.now(); };
  const resetView = () => { const v = view.current; v.zoom = 1; v.Ro = IDENTITY.slice(); v.Rn = IDENTITY.slice(); v.touched = performance.now(); };

  return (
    <>
      <div className="cq-models" role="group" aria-label={L.modelLab}>
        {MODEL_ORDER.map((k) => (
          <button key={k} type="button" className={"cq-model-btn" + (model === k ? " on" : "")}
                  aria-pressed={model === k}
                  onClick={(e) => {
                    LAST_MODEL.v = k; setModel(k);
                    const b = e.currentTarget, row = b.parentNode;   // garde le bouton choisi visible dans la rangée
                    try { row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: "smooth" }); } catch (er) {}
                  }}>
            {L[MODEL_KEYS[k][0]]}
          </button>
        ))}
      </div>
      <svg ref={svgRef} viewBox="-250 -250 500 500" className={"cq-atom cq-dark" + ["p", "n", "e", "o", "c"].filter((k) => !lay[k]).map((k) => " cq-hide-" + k).join("")} role="img"
           aria-label={`${NM(Z, lang)}${chargeStr(charge) ? " " + chargeStr(charge) : ""} — ${protons}p / ${neutrons}n / ${Z - charge}e`}
           onPointerDown={onPointerDown} onPointerMove={onPointerMove}
           onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        <rect x="-250" y="-250" width="500" height="500" fill="transparent" />
        <g ref={sceneRef}>
          {/* Thomson : sphère de charge positive (« pudding ») où sont incrustés les électrons */}
          {model === "thomson" && (
            <g className="cq-thomson">
              <defs>
                <radialGradient id={`pud-${Z}`} cx="42%" cy="38%" r="70%">
                  <stop offset="0%" stopColor="#F3A08F" stopOpacity="0.55" />
                  <stop offset="70%" stopColor="#C2564A" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#5a1d1a" stopOpacity="0.5" />
                </radialGradient>
              </defs>
              <circle cx="0" cy="0" r={thomson.Rp} fill={`url(#pud-${Z})`} stroke="#F3A08F55" strokeWidth="1.2" />
              <path d={thomson.plus} stroke="#FFD2C6" strokeOpacity="0.55" strokeWidth="1.4" strokeLinecap="round" fill="none" />
            </g>
          )}
          {/* modèle quantique : nuages de probabilité, un par couche (simplifiés : sphériques) */}
          {model === "quantum" && (
            <g className="cq-clouds">
              <defs>
                {shellList.map((n) => {
                  const qf = quantumFit(shellR), rc = Math.min(shellR[n] * qf * 1.4, 246), pk = ((shellR[n] * qf) / rc) * 100;
                  return (
                    <radialGradient key={n} id={`qc-${Z}-${n}`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={rc}>
                      <stop offset="0%" stopColor="#6FD3E8" stopOpacity="0" />
                      <stop offset={`${(pk * 0.55).toFixed(0)}%`} stopColor="#6FD3E8" stopOpacity="0" />
                      <stop offset={`${pk.toFixed(0)}%`} stopColor="#6FD3E8" stopOpacity="0.17" />
                      <stop offset="100%" stopColor="#6FD3E8" stopOpacity="0" />
                    </radialGradient>
                  );
                })}
              </defs>
              {shellList.map((n) => (
                <circle key={n} cx="0" cy="0" r={Math.min(shellR[n] * quantumFit(shellR) * 1.4, 246)} fill={`url(#qc-${Z}-${n})`} />
              ))}
            </g>
          )}
          {/* Orbitales : nuage de points (couleurs = signe de la fonction d'onde) + noyau ponctuel */}
          {model === "orbital" && (
            <g className="cq-orb" aria-hidden="true">
              <path className="cq-orb-p cq-orb-back" ref={(el) => { orbRefs.current[1] = el; }} />
              <path className="cq-orb-m cq-orb-back" ref={(el) => { orbRefs.current[3] = el; }} />
              <circle cx="0" cy="0" r="3.5" fill="#E8C778" />
              <path className="cq-orb-p" ref={(el) => { orbRefs.current[0] = el; }} />
              <path className="cq-orb-m" ref={(el) => { orbRefs.current[2] = el; }} />
            </g>
          )}
          {/* Bohr : nom des couches K, L, M… */}
          {model === "bohr" && (
            <g className="cq-shell-lbl" aria-hidden="true" style={palK === "classic" ? undefined : { fill: PAL.shell }}>
              {shellList.map((n) => (
                <text key={n} x={shellR[n] * 0.707 + 5} y={-shellR[n] * 0.707 - 5}>{"KLMNOPQ"[n - 1]}</text>
              ))}
            </g>
          )}
          {/* orbites mobiles + électrons */}
          <g>
            {orbits.map((o, i) => o.path && (
              <path key={i} className="cq-orbit" fill="none"
                    style={{ stroke: o.color }} strokeOpacity={model === "rutherford" ? 0.3 : 0.5}
                    ref={(el) => { orbitPathRefs.current[i] = el; }} />
            ))}
            {/* halo doux (dégradé partagé par couleur) : remplace les filtres drop-shadow, très coûteux */}
            <defs>
              {haloColors.map((c) => (
                <radialGradient key={c} id={`eh-${Z}-${c.slice(1)}`}>
                  <stop offset="0%" stopColor={c} stopOpacity="0.75" />
                  <stop offset="45%" stopColor={c} stopOpacity="0.32" />
                  <stop offset="100%" stopColor={c} stopOpacity="0" />
                </radialGradient>
              ))}
            </defs>
            {electronsMeta.map((m, i) => (
              <React.Fragment key={i}>
                <circle r="10" className="cq-ehalo" fill={`url(#eh-${Z}-${m.color.slice(1)})`}
                        ref={(el) => { haloRefs.current[i] = el; }} />
                <circle r="5" className="cq-electron" style={{ fill: m.color }}
                        ref={(el) => { nodeRefs.current[i] = el; }} />
              </React.Fragment>
            ))}
          </g>
          {/* noyau compact manipulable (absent du modèle de Thomson) */}
          {model !== "thomson" && model !== "orbital" && <g className="cq-nucleus" ref={nucGroupRef}>
            <defs>
              <radialGradient id={`core-${Z}`} cx="40%" cy="36%" r="68%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.40" />
                <stop offset="34%" stopColor={color} stopOpacity="0.34" />
                <stop offset="100%" stopColor="#070d1e" stopOpacity="0.92" />
              </radialGradient>
              {/* nucléons en relief : reflet lumineux en haut à gauche, ombre en bas à droite */}
              <radialGradient id="cq-gp" cx="36%" cy="32%" r="72%">
                <stop offset="0%" stopColor={PAL.p.l} />
                <stop offset="42%" stopColor={PAL.p.m} />
                <stop offset="100%" stopColor={PAL.p.d} />
              </radialGradient>
              <radialGradient id="cq-gn" cx="36%" cy="32%" r="72%">
                <stop offset="0%" stopColor={PAL.n.l} />
                <stop offset="42%" stopColor={PAL.n.m} />
                <stop offset="100%" stopColor={PAL.n.d} />
              </radialGradient>
              {/* lueur du noyau : dégradé (équivalent visuel de l'ancien flou, sans filtre coûteux) */}
              <radialGradient id={`glow-${Z}`}>
                <stop offset={`${Math.max(0, ((nucleus.coreR - 11) / (nucleus.coreR + 21)) * 100).toFixed(0)}%`} stopColor={color} stopOpacity="0.14" />
                <stop offset={`${(((nucleus.coreR + 5) / (nucleus.coreR + 21)) * 100).toFixed(0)}%`} stopColor={color} stopOpacity="0.07" />
                <stop offset="100%" stopColor={color} stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="0" cy="0" r={nucleus.coreR + 21} className="cq-nucleus-glow"
                    fill={`url(#glow-${Z})`} style={env ? undefined : { display: "none" }} />
            <circle cx="0" cy="0" r={nucleus.coreR} fill={`url(#core-${Z})`} ref={coreRef} opacity={env ? 1 : 0} />
            {nucleus.pts.map((n, i) => (
              <circle key={i} r={nucleus.dotR}
                      className={n.p ? "cq-proton" : "cq-neutron"}
                      ref={(el) => { nucleusRefs.current[i] = el; }} />
            ))}
            <g ref={quarkGroupRef} style={{ display: "none" }}>
              {Array.from({ length: 120 }).map((_, s) =>
                [0, 1, 2].map((q) => {
                  const idx = s * 3 + q;
                  return (
                    <React.Fragment key={idx}>
                      <circle r="1" className="cq-quark-u" style={{ display: "none" }}
                              ref={(el) => { quarkRefs.current[idx] = el; }} />
                      <path className="cq-quark-lbl" d={QUARK_GLYPH.u} style={{ display: "none" }}
                            ref={(el) => { quarkLabelRefs.current[idx] = el; }} />
                    </React.Fragment>
                  );
                })
              )}
            </g>
          </g>}
          {/* éclair de formation / de désintégration et particules émises */}
          <defs>
            <radialGradient id="cq-flash-g">
              <stop offset="0%" stopColor="#FFF6D8" stopOpacity="1" />
              <stop offset="40%" stopColor="#E8C778" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#E8C778" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle ref={flashRef} cx="0" cy="0" r="60" fill="url(#cq-flash-g)" opacity="0" style={{ display: "none", pointerEvents: "none" }} />
          <g ref={emitRef} style={{ display: "none" }} className="cq-emit">
            <circle ref={emitE} r="6.5" className="cq-emit-e" />
            <text ref={emitELbl} className="cq-emit-lbl">e⁻</text>
            <circle ref={emitNu} r="3.5" className="cq-emit-nu" />
            <text ref={emitNuLbl} className="cq-emit-lbl cq-emit-nulbl">ν̄</text>
          </g>
        </g>
      </svg>
      <div className="cq-nrg-pop" ref={nrgRef} aria-live="polite" dir="ltr" />
      {(() => {   // parties affichables pour ce modèle
        const hasNucM = model !== "thomson" && model !== "orbital", hasOrb = orbits.some((o) => o.path);
        const ks = [...(hasNucM ? (neutrons > 0 ? ["p", "n"] : ["p"]) : []), ...(model !== "orbital" && totalE > 0 ? ["e"] : []), ...(hasOrb ? ["o"] : []), ...(model === "quantum" || model === "orbital" ? ["c"] : [])];
        const off = ks.filter((k) => !lay[k]);
        return <>
          <div className="cq-sub-legend cq-layers" role="group" aria-label={LT.lab}>
            <span className="cq-sub-lab">{LT.lab}</span>
            {ks.map((k) => <button key={k} type="button" role="switch" aria-checked={lay[k]} className={"cq-sub-chip cq-env-btn" + (lay[k] ? " on" : "")} onClick={() => { setLayer(k, !lay[k]); view.current.touched = performance.now(); }}>{lay[k] ? "☑" : "☐"} {LT[k]}</button>)}
            {off.length > 1 && <button type="button" className="cq-sub-chip cq-env-btn" onClick={() => ks.forEach((k) => setLayer(k, true))}>{LT.all}</button>}
          </div>
          {hasOrb && lay.o && <p className="cq-real-note cq-orb-warn">{model === "edu" ? LT.oEdu : LT.oHist}</p>}
        </>;
      })()}

      <div className="cq-sub-legend cq-layers cq-pal" role="group" aria-label={PT2.lab}>
        <span className="cq-sub-lab">{PT2.lab}</span>
        {PALETTE_ORDER.map((k) => <button key={k} type="button" aria-pressed={palK === k} className={"cq-sub-chip cq-env-btn" + (palK === k ? " on" : "")} onClick={() => choosePal(k)}>
          <span className="cq-pal-sw" aria-hidden="true">{[ATOM_PALETTES[k].p.m, ATOM_PALETTES[k].n.m, ATOM_PALETTES[k].sub[0], ATOM_PALETTES[k].sub[1]].map((c, i) => <i key={i} style={{ background: c }} />)}</span>{PT2[k]}</button>)}
      </div>
      {palK === "cvd" && <p className="cq-real-note">{PT2.cvdNote}</p>}
      {(() => {   // fiche de la particule choisie
        const hasNucM = model !== "thomson" && model !== "orbital";
        const ks = [...(hasNucM && lay.p ? ["p"] : []), ...(hasNucM && lay.n && neutrons > 0 ? ["n"] : []), ...(model !== "orbital" && lay.e && totalE > 0 ? ["e"] : [])];
        if (!ks.length) return null;
        let body = null;
        if (pick) {
          const k = pick.k, KL = "KLMNOPQ";
          const q = k === "p" ? PK.qP : k === "n" ? PK.qN : PK.qE;
          const mu = k === "p" ? MP_U : k === "n" ? MN_U : ME_U, mev = k === "p" ? MP_MEV : k === "n" ? MN_MEV : ME_MEV;
          const massTxt = k === "e" ? `${pkNum(ME_U * 1e4, 5, lang)} × 10⁻⁴ u = ${pkNum(mev, 6, lang)} MeV/c²` : `${pkNum(mu, 6, lang)} u = ${pkNum(mev, 3, lang)} MeV/c²`;
          let here = "";
          if (k === "p") here = PK.hP.replace("{c}", pkCount(protons, PK.nP, lang));
          else if (k === "n") here = PK.hN.replace("{c}", pkCount(neutrons, PK.nN, lang));
          else { const m = electronsMeta[pick.i] || {};
            if (model === "thomson") here = PK.eTh; else if (model === "rutherford") here = PK.eRuth;
            else if (model === "bohr") { const c = subs.filter((s) => s.n === m.n).reduce((a2, s) => a2 + s.count, 0); here = PK.eShell.replace("{K}", KL[m.n - 1]).replace(RX_N, plN(m.n)).replace("{c}", pkCount(c, PK.nE, lang)); }
            else { const s = subs.find((x) => x.n === m.n && x.l === m.l); here = PK.eSub.replace("{s}", `${m.n}${SUB_LETTER[m.l]}`).replace("{K}", KL[m.n - 1]).replace(RX_N, plN(m.n)).replace("{c}", pkCount(s ? s.count : 0, PK.nE, lang)); }
            if (m.n && m.n === nMax && model !== "thomson" && model !== "rutherford") here += " " + PK.eOut; }
          body = <div className="cq-pk-card" role="region" aria-live="polite" aria-label={PK[k]}>
            <div className="cq-pk-head"><i className="cq-pk-dot" style={{ background: k === "p" ? PAL.p.m : k === "n" ? PAL.n.m : (electronsMeta[pick.i] || {}).color || PAL.shell }} aria-hidden="true" /><b>{PK[k]}</b>
              <button type="button" className="cq-pk-x" aria-label={PK.close} onClick={() => setPick(null)}>×</button></div>
            <dl className="cq-pk-dl">
              <dt>{PK.charge}</dt><dd><bdi dir="ltr">{q}</bdi></dd>
              <dt>{PK.mass}</dt><dd><bdi dir="ltr">{massTxt}</bdi>{k !== "e" && <small> · {PK.rel.replace("{r}", pkNum(mu / ME_U, 1, lang))}</small>}</dd>
              <dt>{PK.comp}</dt><dd>{k === "p" ? PK.cP : k === "n" ? PK.cN : PK.cE}</dd>
              <dt>{PK.here}</dt><dd>{here}</dd>
            </dl>
            {onNav && <p><button type="button" className="cq-link-chip" onClick={() => onNav(k === "e" ? { space: "labo", lab: { which: "zoom", sm: true } } : { space: "labo", lab: { which: "zoom", lvl: "quarks", nk: k } })}>{k === "e" ? "⚛ " + PK.goSm : "🔬 " + PK.goIn}</button></p>}
            <p className="cq-pt-note">{PK.same}</p>
            <p className="cq-nrg-src">{PK.src}</p>
          </div>;
        }
        return <div className="cq-pk">
          <div className="cq-sub-legend" role="group" aria-label={PK.pick}><span className="cq-sub-lab">{PK.pick}</span>
            {ks.map((k) => <button key={k} type="button" className={"cq-sub-chip cq-env-btn" + (pick && pick.k === k ? " on" : "")} aria-pressed={!!pick && pick.k === k} onClick={() => (pick && pick.k === k ? setPick(null) : pickFirst(k))}>{PK[k]}</button>)}</div>
          {!pick && <p className="cq-pt-note cq-pk-tip">{PK.tip}</p>}
          {body}
        </div>;
      })()}
      {model === "orbital" && (
        <div className="cq-orb-pick">
          <div className="cq-orb-row" role="group" aria-label={L.orbSub}>
            <span className="cq-orb-lab">{L.orbSub}</span>
            {subs.map((s) => {
              const k = `${s.n}-${s.l}`;
              return (
                <button key={k} type="button" dir="ltr" className={"cq-orb-btn" + (k === curSub ? " on" : "")}
                        aria-pressed={k === curSub} onClick={() => { setOrbSub(k); setOrbM(0); }}>
                  {s.n}{SUB_LETTER[s.l]}
                </button>
              );
            })}
          </div>
          {orbL > 0 && (
            <div className="cq-orb-row" role="group" aria-label={L.orbOne}>
              <span className="cq-orb-lab">{L.orbOne}</span>
              {ORBS[orbL].map((o, i) => (
                <button key={o.id} type="button" dir="ltr" className={"cq-orb-btn" + (i === curM ? " on" : "")}
                        aria-pressed={i === curM} onClick={() => setOrbM(i)}>
                  {orbN}{o.t[0]}<sub>{o.t[1]}</sub>
                </button>
              ))}
            </div>
          )}
          <div className="cq-sub-legend cq-orb-leg">
            <span className="cq-sub-chip"><i style={{ background: "#6FA8FF" }} />{L.phasePlus}</span>
            <span className="cq-sub-chip"><i style={{ background: "#F2A65A" }} />{L.phaseMinus}</span>
          </div>
        </div>
      )}
      {valOK && (
        <div className="cq-val-row">
          <button type="button" className={"cq-val-btn" + (showVal ? " on" : "")} aria-pressed={showVal}
                  onClick={() => { setShowVal((x) => !x); view.current.touched = performance.now(); }}>
            {L.valence}
          </button>
          {showVal && (
            <p className="cq-val-note" aria-live="polite">
              <b dir="ltr">n = {nMax} · {valCount} e⁻</b> — {L.valNote}
            </p>
          )}
        </div>
      )}
      <p className="cq-model-cap" aria-live="polite">
        <b>{L[MODEL_KEYS[model][0]]}</b> — {L[MODEL_KEYS[model][1]]}
      </p>
      {onNav && <p className="cq-trip"><button type="button" className="cq-link-chip" onClick={() => onNav({ space: "labo", lab: { which: "zoom", from: "atom", z: Z, n: neutrons, q: charge } })}>🔭 {(PK_TXT[lang] || PK_TXT.fr).goTrip}</button></p>}
      {model === "bohr" && <BohrJump key={`${Z}-${neutrons}-${charge}`} Z={Z} neutrons={neutrons} totalE={totalE} lang={lang} />}
      <details className="cq-mc-box" onToggle={(e) => setMcOpen(e.currentTarget.open)}>
        <summary>⇄ {(MC_TXT[lang] || MC_TXT.fr).open}</summary>
        {mcOpen && <ModelCompare subs={subs} totalE={totalE} Z={Z} protons={protons} neutrons={neutrons} PAL={PAL} lang={lang} L={L} model={model} />}
      </details>

      <div className="cq-anim-row">
        <button type="button" className="cq-anim-btn" aria-pressed={speed === 0}
                aria-label={speed === 0 ? L.play : L.pause}
                onClick={() => { const v2 = speed === 0 ? 1 : 0; LAST_MODEL.speed = v2; setSpeed(v2); view.current.touched = performance.now(); }}>
          {speed === 0 ? "▶" : "❚❚"}
        </button>
        <label className="cq-speed">
          <span>{L.speedLab}</span>
          <input type="range" min="0" max="3" step="0.25" value={speed} aria-label={L.speedLab}
                 onChange={(e) => { const v2 = parseFloat(e.target.value); LAST_MODEL.speed = v2; setSpeed(v2); view.current.touched = performance.now(); }} />
          <b dir="ltr">{speed === 0 ? "0" : `×${speed}`}</b>
        </label>
        {model !== "thomson" && model !== "orbital" && (
          <button type="button" className={"cq-anim-btn cq-real-btn" + (realScale ? " on" : "")} aria-pressed={realScale}
                  onClick={() => { setRealScale((x) => !x); view.current.touched = performance.now(); }}>
            {L.realScale}
          </button>
        )}
        <button type="button" className="cq-anim-btn" onClick={() => exportAtomImage(svgRef.current, `${NM(Z, lang)} · ${L[MODEL_KEYS[model][0]]}`, lang)}
                aria-label={L.saveImg}>
          {L.saveImg}
        </button>
      </div>
      {realScale && model !== "thomson" && model !== "orbital" && <p className="cq-real-note">{L.realNote}</p>}

      <div className="cq-atom-controls">
        {rotChoice && <div className="cq-rot-grp" role="group" aria-label={L.rotate}>
          <span className="cq-rot-lab">{L.rotate} :</span>
          <button className={"cq-rot-btn" + (target === "orbits" ? " on" : "")}
                  onClick={() => setTarget("orbits")}>{L.orbits}</button>
          <button className={"cq-rot-btn" + (target === "nucleus" ? " on" : "")}
                  onClick={() => setTarget("nucleus")}>{L.nucleus}</button>
        </div>}
        <span className="cq-hint">{L.atomHint}</span>
        <div className="cq-zoom-grp">
          <button className="cq-zoom-btn" onClick={() => setZoom(0.72)}
                  aria-label="Zoom −">−</button>
          <button className="cq-zoom-btn" onClick={resetView}
                  aria-label="Reset">⌖</button>
          <button className="cq-zoom-btn" onClick={() => setZoom(1.5)}
                  aria-label="Zoom +">+</button>
        </div>
      </div>

      {model !== "thomson" && model !== "orbital" && <div className="cq-sub-legend">
        <span className="cq-sub-lab">{L.nucleus}</span>
        <span className="cq-sub-chip"><i style={{ background: PAL.p.m }} />{L.protons} ({protons})</span>
        <span className="cq-sub-chip"><i style={{ background: PAL.n.m }} />{L.neutrons} ({neutrons})</span>
        <button type="button" role="switch" aria-checked={env} className={"cq-sub-chip cq-env-btn" + (env ? " on" : "")} onClick={() => { NUC_ENV.v = !env; setEnv(!env); }}>{env ? "☑" : "☐"} {NE.btn}</button>
      </div>}
      {env && model !== "thomson" && model !== "orbital" && <p className="cq-real-note">{NE.note}</p>}

      {model !== "thomson" && model !== "orbital" && <div className="cq-sub-legend">
        <span className="cq-sub-lab">{L.quarks}</span>
        <span className="cq-sub-chip"><i style={{ background: "#F2A65A" }} />up (u)</span>
        <span className="cq-sub-chip"><i style={{ background: "#5A8CF2" }} />down (d)</span>
        <span className="cq-quark-note">— p = u·u·d · n = u·d·d</span>
      </div>}

      {(model === "edu" || model === "sommerfeld" || model === "quantum") && <div className="cq-sub-legend">
        <span className="cq-sub-lab">{L.subshells}</span>
        {[...new Set(subs.map((o) => o.l))].sort().map((l) => (
          <span key={l} className="cq-sub-chip">
            <i style={{ background: PAL.sub[l] }} />{SUB[l].k}
          </span>
        ))}
      </div>}

      {(model === "bohr" || model === "edu") && totalE > 0 && <div className="cq-sub-legend">
        <span className="cq-sub-lab">{L.shells}</span>
        {shellList.map((n) => (
          <span key={n} className="cq-sub-chip" dir="ltr">
            <i style={{ background: PAL.shell }} />{"KLMNOPQ"[n - 1]} (n = {n}) : {subs.filter((s) => s.n === n).reduce((t, s) => t + s.count, 0)}
          </span>
        ))}
      </div>}
    </>
  );
}

/* === Tableau périodique : vue d'ensemble qui tient dans l'écran, zoom à deux doigts, mini-carte, filtres === */
// Masse : les éléments sans isotope stable n'ont pas de masse atomique standard (IUPAC) ; on affiche alors entre crochets
// le nombre de masse de l'isotope de référence (le plus stable), pour ne jamais le confondre avec une masse atomique.
const MASS_TXT = {
  fr: { num: "Nombre de masse [isotope de référence]", why: "Pas d'isotope stable, donc pas de masse atomique standard : on donne le nombre de masse de l'isotope de référence." },
  get en() { return __cqT("core-217", "en", 9); },
  get ar() { return __cqT("core-217", "ar", 9); },
};
const massTxt = (z, lang) => { const m = ELDATA[z - 1][0]; if (NO_STD_W(z)) return "[" + Math.round(m) + "]"; const t = m < 10 ? m.toFixed(3) : m < 100 ? m.toFixed(2) : m.toFixed(1); return lang === "en" ? t : t.replace(".", ","); };
const PT_TXT = {
  fr: { prop: "Colorer selon :", props: { fam: "Familles", block: "Blocs s, p, d, f", mass: "Masse atomique", shells: "Couches électroniques occupées", en: "Électronégativité (Pauling)", ie: "Énergie de première ionisation", ea: "Affinité électronique", rcov: "Rayon covalent", rad: "Rayon atomique (van der Waals)", dens: "Masse volumique", melt: "Température de fusion", boil: "Température d'ébullition", state: "État physique", radio: "Radioactivité", year: "Année de découverte" },
    na: "pas de valeur", stAt: "État à {t} (sous 1 atm)", st: { s: "solide", l: "liquide", g: "gaz", u: "inconnu" }, yrAt: "Éléments connus en {y}", anti: "connu depuis l'Antiquité", logN: "échelle logarithmique",
    src: "Valeurs des fiches de l'application. La disponibilité des données est évaluée élément par élément : une case hachurée n'a pas de valeur ; une case à bord pointillé marquée ≈ a une valeur estimée ou prédite, laissée hors de l'échelle de couleurs sauf si tu l'y inclus.",
    incl: "Inclure les valeurs estimées, prédites ou contestées", phLink: "Et si la pression change ? Diagrammes de phases", vals: "Afficher les valeurs", est: "valeur estimée, prédite ou contestée (≈)", unitL: "Unité :", tIn: "Température", pre: "Repères :", preK: ["zéro absolu", "glace fondante", "pièce", "eau bouillante"],
    stCnt: "{n}, dont {e} d'après une valeur estimée", stTag: { s: "S", l: "L", g: "G", u: "?" }, radio: { st: "au moins un isotope stable", ra: "tous les isotopes radioactifs" }, shellsN: "{n} couches",
    shellsNote: "Couches occupées dans l'état fondamental de l'atome neutre (configuration électronique). En général égal à la période ; exception : le palladium (4d¹⁰ 5s⁰) n'occupe que 4 couches mais se trouve en période 5. Au-delà de Z = 103, configurations prédites par le calcul.",
    eaNote: "Affinité électronique en phase gazeuse. Case hachurée : pas d'anion stable (affinité négative : gaz nobles, béryllium, azote, magnésium…) ou aucune donnée. ≈ : valeur estimée, prédite, ou mesure récente contestée.", rcovNote: "Rayon covalent de liaison simple (Cordero et al., 2008). Le néon, l'hélium, l'argon et le francium n'ont pas de composé permettant une mesure : valeurs estimées.", unb: "pas d'anion stable (affinité négative)",
    massNote: "Masses atomiques standard (IUPAC/CIAAW). Les éléments sans isotope stable n'ont pas de masse atomique standard : leur case reste hachurée.", blockNote: "Bloc = type de la dernière sous-couche remplie selon la règle de Klechkowski (s, p, d ou f).", radioNote: "Le technétium (43) et le prométhium (61) sont les seuls éléments plus légers que le plomb sans isotope stable.", srcPc: "Source : PubChem (NIH), valeurs de l'énergie d'ionisation issues du NIST ; rayon de van der Waals, déduit des distances entre atomes non liés ou, pour certains éléments, calculé.",
    big: "Grandes cases", slide: "Fais glisser le tableau de côté pour voir la suite, ou touche la mini-carte.", fit: "Vue d'ensemble", zin: "Zoomer", zout: "Dézoomer", help: "Touche + pour agrandir les cases (ou pince à deux doigts, ou touche deux fois) ; fais glisser pour te déplacer.", fam: "Familles :", blk: "Blocs :", grp: "Groupe", per: "Période",
    noStd: "[ ] : élément sans isotope stable. Le nombre entre crochets est le nombre de masse de son isotope de référence, pas une masse atomique.", mini: "Mini-carte : touche pour aller à cet endroit" },
  get en() { return __cqT("core-217", "en", 10); },
  get ar() { return __cqT("core-217", "ar", 10); },
};
/* Registre des propriétés du tableau périodique : chaque mode de coloration déclare d'où vient sa valeur (val),
   son unité, son échelle (log) et le statut de chaque valeur, élément par élément (st : "m" mesuré, "e" estimé,
   "p" prédit, "o" modèle). Ajouter une propriété = ajouter une entrée ici, avec des données sourcées. */
const shellsOf = (z) => Math.max(...subshellsFor(z).filter((x) => x.count > 0).map((x) => x.n));
const PT_PROPS = {
  mass: { val: (z) => (NO_STD_W(z) ? null : ELDATA[z - 1][0]), unit: "u", st: () => "m", note: "massNote" },
  shells: { val: shellsOf, unit: "", st: (z) => (isConfigPredicted(z) ? "p" : "m"), discrete: true, note: "shellsNote" },
  en: { val: (z) => ELDATA[z - 1][4], unit: "", st: (z) => dataStatus(z, "en") },
  ie: { val: (z) => IE1[z - 1], unit: "eV", st: () => "m", pc: true },
  rad: { val: (z) => RVDW[z - 1], unit: "pm", st: (z) => dataStatus(z, "rad"), pc: true },
  rcov: { val: (z) => RCOV[z - 1], unit: "pm", st: (z) => dataStatus(z, "rcov"), note: "rcovNote", own: true },
  ea: { val: (z) => EA[z - 1], unit: "eV", st: (z) => dataStatus(z, "ea"), note: "eaNote", own: true },
  dens: { val: (z) => { const v = ELDATA[z - 1][3]; return v == null ? null : Math.max(v, 0.00009); }, unit: "g/cm³", log: true, st: (z) => dataStatus(z, "dens") },
  melt: { val: (z) => ELDATA[z - 1][1], unit: "°C", st: (z) => dataStatus(z, "melt") },
  boil: { val: (z) => ELDATA[z - 1][2], unit: "°C", st: () => "m" },
  year: { val: (z) => ELDATA[z - 1][6], unit: "", st: () => "m" },
};
const ptVal = (z, p) => { const D = PT_PROPS[p]; if (!D) return null; const v = D.val(z); return v == null ? null : v; };
const ptSt = (z, p) => (PT_PROPS[p] ? PT_PROPS[p].st(z) : "m");
const ptEst = (st) => st === "e" || st === "p" || st === "c";
const PT_STATE_C = { s: "#7f93b8", l: "#2f9bff", g: "#ffc94d", u: "#2a3350" };
const PT_BLOCK_C = { s: "#e8655a", p: "#f2b519", d: "#3fa7f5", f: "#9b7bf0" }, PT_RADIO_C = { st: "#5fbf8f", ra: "#c9a44c" };
// sous 1 bar : He reste liquide jusqu'au zéro absolu ; un élément sans fusion connue mais avec un point de sublimation (C) passe du solide au gaz ;
// Fr : ni fusion ni ébullition mesurées → état inconnu. Aucun état n'est attribué sans donnée : sans température de fusion
// ni d'ébullition, l'état reste « inconnu » (éléments 104 et au-delà, francium).
const ptState = (z, t) => { const [, m, b] = ELDATA[z - 1]; if (b != null && t >= b) return "g";
  if (m != null) return t < m ? "s" : b != null ? "l" : "u"; if (b == null) return "u"; return z === 2 ? "l" : "s"; };
// l'état repose-t-il sur une valeur estimée (température de fusion estimée) ?
const ptStateEst = (z, t) => { const k = ptState(z, t); if (k === "u" || k === "g") return false; return ptEst(dataStatus(z, "melt")); };
const PT = { cell: 46, gap: 4, lab: 20, sp: 14, pad: 2 };
PT.W = PT.lab + 18 * PT.cell + 18 * PT.gap + 2 * PT.pad;
PT.H = PT.lab + 9 * PT.cell + PT.sp + 10 * PT.gap + 2 * PT.pad;
const PT_READ_S = ptReadScale(0, PT.cell);   // échelle des grandes cases
const ptRow = (r) => (r <= 7 ? r + 1 : r + 2);
// centre d'une case (coordonnées du tableau non zoomé), pour recentrer et pour la mini-carte
const ptCenter = (z) => { const p = gridPos(z), r = ptRow(p.r), st = PT.pad + PT.lab + PT.gap; const y = r <= 9 ? st + (r - 2) * (PT.cell + PT.gap) : st + 7 * (PT.cell + PT.gap) + PT.sp + PT.gap + (r - 10) * (PT.cell + PT.gap); return { x: PT.pad + PT.lab + PT.gap + (p.c - 1) * (PT.cell + PT.gap) + PT.cell / 2, y: y + PT.cell / 2 }; };
function PeriodicTable({ Z, onPick, lang, onNav }) {
  const T = PT_TXT[lang] || PT_TXT.fr;
  const outer = useRef(null), inner = useRef(null), vrect = useRef(null), zRef = useRef(Z); zRef.current = Z;
  const V = useRef({ read: false, s: 1, s0: 1, tx: 0, ty: 0, wv: 0, hv: 0, ptrs: new Map(), pinch: null, drag: null, moved: false, lastTap: 0 });
  const [lvl, setLvl] = useState(2), [zoomed, setZoomed] = useState(false), [small, setSmall] = useState(false), [panX, setPanX] = useState(true);
  // small : la vue d'ensemble donnerait des cases trop petites pour le doigt ; panX : le tableau tient en hauteur, on ne glisse que de côté (la page défile normalement)
  const [fam, setFam] = useState(null), [blk, setBlk] = useState(null);
  const [prop, setProp] = useState("fam"), [tC, setTC] = useState(25), [yr, setYr] = useState(2026);
  const [incl, setIncl] = useState(false), [vals, setVals] = useState(false), [tu, setTu] = useState("C");
  // échelle de couleurs : valeurs mesurées (et modèles) seulement, sauf si l'utilisateur inclut estimations et prédictions
  // valeur et statut de chaque case, calculés une fois par propriété (et non à chaque rendu de case)
  const cellData = useMemo(() => (PT_PROPS[prop] ? ELEMENTS.map((_, i) => ({ v: ptVal(i + 1, prop), st: ptSt(i + 1, prop) })) : null), [prop]);
  const hasEst = !!cellData && cellData.some((c) => c.v != null && ptEst(c.st));
  const range = useMemo(() => { if (!PT_PROPS[prop]) return null;
    return makeScale(cellData.map((c) => (c.v != null && (incl || !ptEst(c.st)) ? c.v : null)), { log: !!PT_PROPS[prop].log }); }, [prop, incl, cellData]);
  const tShow = (c) => { const v = tu === "K" ? cToK(c) : tu === "F" ? cToF(c) : c, r = Math.round(v * 100) / 100; return (lang === "en" ? String(r) : String(r).replace(".", ",")) + (tu === "K" ? " K" : " °" + tu); };
  const tFrom = (x) => (tu === "K" ? kToC(x) : tu === "F" ? fToC(x) : x);
  const tTo = (c) => Math.round((tu === "K" ? cToK(c) : tu === "F" ? cToF(c) : c) * 100) / 100;
  // couleur (et couleur du texte) d'une case selon le mode choisi
  const paint = (z) => {
    if (prop === "state") { const st = ptState(z, tC); return { c: PT_STATE_C[st], dark: st === "g", na: st === "u", est: ptStateEst(z, tC), tag: T.stTag[st] }; }
    if (prop === "block") { const b = blockOf(z); return { c: PT_BLOCK_C[b], dark: b === "p", tag: b }; }
    if (prop === "radio") { const r = isRadio(z) ? "ra" : "st"; return { c: PT_RADIO_C[r], dark: true, tag: r === "ra" ? "☢" : "" }; }
    if (!range) return { c: CATS[catOf(z)].c };
    const { v, st } = cellData[z - 1]; if (v == null) return prop === "year" ? { c: "#c9a44c", dark: true } : { c: "#2a3350", na: true };
    const est = ptEst(st); if (est && !incl) return { c: "#3a4468", est: true };
    const t = range.t(v); return { c: viridis(t), dark: t > 0.62, est };
  };
  // valeur courte affichée dans la case (option « Afficher les valeurs ») : 3 chiffres significatifs, sans unité
  const shortV = (z) => { const v = ptVal(z, prop); if (v == null) return ""; const t = prop === "year" || prop === "shells" ? String(v) : v < 0.01 ? v.toExponential(0) : String(+v.toPrecision(3)); return (ptEst(ptSt(z, prop)) ? "≈" : "") + (lang === "en" ? t : t.replace(".", ",")); };
  const fmtV = (z) => { if (!PT_PROPS[prop]) return ""; const v = ptVal(z, prop); if (v == null) return prop === "year" ? T.anti : prop === "ea" && EA_S[z - 1] === "u" ? T.unb : T.na; const u = PT_PROPS[prop].unit;
    const t = prop === "dens" && v < 0.01 ? v.toExponential(1) : prop === "year" ? String(v) : (+v.toPrecision(4)).toString(), st = ptSt(z, prop);
    return (st === "e" || st === "p" ? "≈ " : "") + (lang === "en" ? t : t.replace(".", ",")) + (u ? " " + u : "") + (st === "e" || st === "p" ? " (" + (STATUS_TXT[lang] || STATUS_TXT.fr)[st] + ")" : ""); };
  const maxH = () => { const fs = outer.current && outer.current.closest(".cq-fs-on"); return (window.innerHeight || 700) * (fs ? 0.8 : 0.62); };
  const apply = () => {
    const v = V.current, o = outer.current, i = inner.current; if (!o || !i) return;
    const W = PT.W * v.s, H = PT.H * v.s;
    const hv = v.s > v.s0 * 1.04 ? Math.max(PT.H * v.s0, Math.min(H, maxH())) : PT.H * v.s0;
    v.hv = hv; o.style.height = hv + "px";
    v.tx = W <= v.wv ? (v.wv - W) / 2 : Math.min(0, Math.max(v.wv - W, v.tx));
    v.ty = H <= hv ? (hv - H) / 2 : Math.min(0, Math.max(hv - H, v.ty));
    i.style.transform = `translate(${v.tx}px,${v.ty}px) scale(${v.s})`;
    const cs = PT.cell * v.s, L = cs < 25 ? 0 : cs < 37 ? 1 : 2;
    setLvl((x) => (x === L ? x : L)); const zz = v.s > v.s0 * 1.04; setZoomed((x) => (x === zz ? x : zz)); setPanX(H <= hv + 1);
    if (vrect.current) { const k = 120 / PT.W; const r = vrect.current.style;
      r.left = (-v.tx / v.s) * k + "px"; r.top = (-v.ty / v.s) * k + "px"; r.width = Math.min(PT.W, v.wv / v.s) * k + "px"; r.height = Math.min(PT.H, hv / v.s) * k + "px"; }
  };
  const fit = () => { const v = V.current, o = outer.current; if (!o) return; v.wv = o.clientWidth; v.s0 = Math.min(1.7, v.wv / PT.W); v.s = v.s0; v.tx = 0; v.ty = 0; v.read = false; setSmall(ptReadScale(v.s0, PT.cell) > v.s0); apply(); };
  // ouverture lisible : sur un écran étroit, le tableau s'ouvre avec des cases de 30 px, centré sur l'élément choisi
  const read = () => { fit(); const v = V.current; v.s = ptReadScale(v.s0, PT.cell); v.read = true; if (v.s > v.s0) { apply(); const c = ptCenter(zRef.current); centerOn(c.x, c.y); } };
  const zoomAt = (f, cx, cy) => { const v = V.current, ns = Math.max(v.s0, Math.min(Math.max(v.s0 * 4.5, 1.7), v.s * f)); v.tx = cx - (cx - v.tx) * (ns / v.s); v.ty = cy - (cy - v.ty) * (ns / v.s); v.s = ns; apply(); };
  const centerOn = (x, y) => { const v = V.current; v.tx = v.wv / 2 - x * v.s; v.ty = v.hv / 2 - y * v.s; apply(); };
  // on réajuste dès que la largeur de la zone change (fenêtre, affichage classe, plein écran, barre latérale), pas seulement au redimensionnement de la fenêtre
  useEffect(() => { read(); const r = () => { const v = V.current, o = outer.current; if (o && Math.abs(o.clientWidth - v.wv) < 0.5) return; if (v.read) { read(); return; } const z = v.s / (v.s0 || 1); fit(); if (z > 1.04) { v.s = v.s0 * z; apply(); } };
    window.addEventListener("resize", r); let ro = null; if (typeof ResizeObserver !== "undefined" && outer.current) { ro = new ResizeObserver(r); ro.observe(outer.current); }
    return () => { window.removeEventListener("resize", r); if (ro) ro.disconnect(); }; }, []);
  // la case choisie est amenée au centre seulement si elle n'est pas entièrement visible : toucher une case ne fait pas bouger le tableau
  const reveal = (z) => { const v = V.current; if (v.s <= v.s0 * 1.04) return; const c = ptCenter(z), h = (PT.cell / 2) * v.s, x = c.x * v.s + v.tx, y = c.y * v.s + v.ty;
    if (x < h || x > v.wv - h || y < h || y > v.hv - h) centerOn(c.x, c.y); };
  useEffect(() => { reveal(Z); }, [Z]);
  useEffect(() => { apply(); }, [zoomed]);   // la mini-carte vient d'apparaître : dessiner son cadre
  // au clavier, le navigateur fait défiler la zone vers la case active : on annule ce défilement et on déplace le tableau lui-même
  const focusCell = (e) => { const z = +(e.target.dataset && e.target.dataset.z); if (!z) return; const o = outer.current; o.scrollLeft = 0; o.scrollTop = 0; reveal(z); };
  const loc = (e) => { const b = outer.current.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const down = (e) => {
    const v = V.current; v.ptrs.set(e.pointerId, loc(e));
    if (v.ptrs.size === 2) { const [a, b] = [...v.ptrs.values()]; v.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, s: v.s, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], tx: v.tx, ty: v.ty }; v.drag = null; v.moved = true; v.read = false; }
    else if (v.ptrs.size === 1) { const [x, y] = loc(e); v.drag = { x, y, tx: v.tx, ty: v.ty }; v.moved = false; }
  };
  const move = (e) => {
    const v = V.current; if (!v.ptrs.has(e.pointerId)) return; v.ptrs.set(e.pointerId, loc(e));
    if (v.pinch && v.ptrs.size >= 2) { const [a, b] = [...v.ptrs.values()], P = v.pinch, d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const ns = Math.max(v.s0, Math.min(Math.max(v.s0 * 4.5, 1.7), P.s * d / P.d)); v.tx = m[0] - (P.m[0] - P.tx) * (ns / P.s); v.ty = m[1] - (P.m[1] - P.ty) * (ns / P.s); v.s = ns; apply(); e.preventDefault(); return; }
    if (v.drag && v.s > v.s0 * 1.04) { const [x, y] = loc(e), dx = x - v.drag.x, dy = y - v.drag.y; if (!v.moved && Math.hypot(dx, dy) < 7) return; v.moved = true; v.tx = v.drag.tx + dx; v.ty = v.drag.ty + dy; apply(); }
  };
  const up = (e) => {
    const v = V.current, p = v.ptrs.get(e.pointerId); v.ptrs.delete(e.pointerId);
    if (v.ptrs.size < 2) v.pinch = null;
    if (v.ptrs.size === 0) { v.drag = null;
      if (!v.moved && p && e.type === "pointerup") { const now = Date.now(); if (now - v.lastTap < 320) { v.lastTap = 0; v.read = false; if (v.s > v.s0 * 1.9 && !(small && v.s < 1.2 * PT_READ_S)) fit(); else zoomAt(2.6 / (v.s / v.s0), p[0], p[1]); } else v.lastTap = now; }
      setTimeout(() => { v.moved = false; }, 0); }
  };
  const clickCap = (e) => { if (V.current.moved) { e.stopPropagation(); e.preventDefault(); } };
  const wheel = (e) => { if (!e.ctrlKey) return; e.preventDefault(); const [x, y] = loc(e); zoomAt(Math.exp(-e.deltaY * 0.01), x, y); };
  useEffect(() => { const o = outer.current; o.addEventListener("wheel", wheel, { passive: false }); return () => o.removeEventListener("wheel", wheel); }, []);
  const btnZoom = (f) => { const v = V.current; v.read = false; zoomAt(f, v.wv / 2, v.hv / 2); };
  const miniGo = (e) => { const b = e.currentTarget.getBoundingClientRect(), k = PT.W / b.width; centerOn((e.clientX - b.left) * k, (e.clientY - b.top) * k); };
  const dim = (z) => (fam && catOf(z) !== fam) || (blk && blockOf(z) !== blk) || (prop === "year" && ptVal(z, "year") != null && ptVal(z, "year") > yr);
  // mini-carte hors du tableau, pour ne cacher aucune case
  const mini = zoomed && <div className="cq-pt-mini" onClick={miniGo} aria-hidden="true" title={T.mini}>
          {ELEMENTS.map((el, i) => { const c = ptCenter(i + 1), k = 120 / PT.W; return <i key={i} style={{ left: (c.x - PT.cell / 2) * k, top: (c.y - PT.cell / 2) * k, background: CATS[catOf(i + 1)].c }} className={i + 1 === Z ? "on" : ""} />; })}
          <b ref={vrect} />
        </div>;
  return (
    <div className="cq-pt">
      <div className="cq-pt-tools">
        <button type="button" className="cq-zoom-btn" onClick={() => btnZoom(1 / 1.6)} disabled={!zoomed} aria-label={T.zout}>−</button>
        {small ? null : <button type="button" className="cq-zoom-btn" onClick={fit} disabled={!zoomed} aria-label={T.fit} title={T.fit}>⌖</button>}
        <button type="button" className="cq-zoom-btn" onClick={() => { if (small && !zoomed) read(); else btnZoom(1.6); }} aria-label={T.zin}>+</button>
        {small ? <button type="button" className="cq-orb-btn" data-pt-view={zoomed ? "fit" : "read"} onClick={zoomed ? fit : read}>{zoomed ? T.fit : T.big}</button> : null}
        <span className="cq-pt-help">{small && zoomed ? T.slide : T.help}</span>
        {mini}
      </div>
      <div ref={outer} className={"cq-pt-view pt-l" + lvl + (zoomed ? " is-zoomed" : "") + (panX ? " is-panx" : "")} onFocus={focusCell} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up} onClickCapture={clickCap}>
        <div ref={inner} className={"cq-ptable" + (vals && range ? " cq-pt-vals" : "")} dir="ltr">
          {Array.from({ length: 18 }, (_, c) => <span key={"g" + c} className="cq-pt-lab" style={{ gridRow: 1, gridColumn: c + 2 }} title={T.grp + " " + (c + 1)}>{c + 1}</span>)}
          {Array.from({ length: 7 }, (_, r) => <span key={"p" + r} className="cq-pt-lab" style={{ gridRow: r + 2, gridColumn: 1 }} title={T.per + " " + (r + 1)}>{r + 1}</span>)}
          <span className="cq-pt-fref" style={{ gridRow: 7, gridColumn: 4 }} dir="ltr">57–71</span>
          <span className="cq-pt-fref" style={{ gridRow: 8, gridColumn: 4 }} dir="ltr">89–103</span>
          {ELEMENTS.map((el, i) => {
            const z = i + 1, pos = gridPos(z); if (!pos) return null;
            const active = z === Z, mt = massTxt(z, lang), pc = paint(z), extra = prop === "fam" ? "" : " · " + (prop === "state" ? T.st[ptState(z, tC)] + (ptStateEst(z, tC) ? " (" + (STATUS_TXT[lang] || STATUS_TXT.fr).e + ")" : "") : prop === "block" ? T.blk + " " + blockOf(z) : prop === "radio" ? T.radio[isRadio(z) ? "ra" : "st"] : fmtV(z));
            return (
              <button key={z} data-z={z} onClick={() => onPick(z)} className={"cq-cell" + (active ? " is-active" : "") + (dim(z) ? " is-dim" : "") + (prop !== "fam" ? " is-heat" : "") + (pc.dark ? " is-light" : "") + (pc.na ? " is-na" : "") + (pc.est ? " is-est" : "")}
                      style={{ gridRow: ptRow(pos.r), gridColumn: pos.c + 1, "--cc": pc.c }}
                      title={`${NM(z, lang)} (Z=${z}) · ${mt}${NO_STD_W(z) ? "" : " u"}${extra}`} aria-pressed={active}>
                <div className="cq-cell-head"><span className="cq-cell-z">{z}</span>{" "}<span className="cq-cell-mass">{mt}</span></div>{" "}
                <span className="cq-cell-sym">{el[0]}</span>
                <span className="cq-vh">{" " + NM(z, lang) + extra}</span>
                {vals && range && <span className="cq-cell-val" dir="ltr">{shortV(z)}</span>}
                {pc.tag && prop !== "radio" ? <span className="cq-cell-tag" aria-hidden="true">{(pc.est ? "≈" : "") + pc.tag}</span>
                  : pc.est && !(vals && range) && <span className="cq-cell-est" aria-hidden="true">≈</span>}
                {isRadio(z) && <span className="cq-cell-radio" aria-hidden="true">☢</span>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="cq-pt-prop"><label className="cq-orb-lab" htmlFor="cq-pt-prop">{T.prop}</label>
        <select id="cq-pt-prop" value={prop} onChange={(e) => setProp(e.target.value)}>{Object.entries(T.props).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      {range && <div className="cq-pt-opts">
        <label className="cq-pt-chk"><input type="checkbox" checked={vals} onChange={(e) => setVals(e.target.checked)} /> {T.vals}</label>
        {hasEst && <label className="cq-pt-chk"><input type="checkbox" checked={incl} onChange={(e) => setIncl(e.target.checked)} /> {T.incl}</label>}
      </div>}
      {prop === "state" && <div className="cq-pt-slider">
        <div className="cq-pt-trow"><label htmlFor="cq-pt-t">{T.stAt.split("{t}")[0]}<bdi dir="ltr">{tShow(tC)}</bdi>{T.stAt.split("{t}")[1]}</label>
          <span className="cq-pt-units" role="group" aria-label={T.unitL}>{["C", "K", "F"].map((u) => <button key={u} type="button" className={"cq-leg-item" + (tu === u ? " on" : "")} aria-pressed={tu === u} onClick={() => setTu(u)} dir="ltr">{u === "K" ? "K" : "°" + u}</button>)}</span></div>
        <input id="cq-pt-t" dir="ltr" type="range" min="-273.15" max="4000" step="0.05" value={tC} onChange={(e) => setTC(+e.target.value)} />
        <div className="cq-pt-trow"><label className="cq-pt-tin">{T.tIn} <input type="number" inputMode="decimal" step="any" value={tTo(tC)} min={tTo(-273.15)} max={tTo(4000)} onChange={(e) => { const x = parseFloat(e.target.value); if (Number.isFinite(x)) setTC(Math.max(-273.15, Math.min(4000, tFrom(x)))); }} dir="ltr" /> <span dir="ltr">{tu === "K" ? "K" : "°" + tu}</span></label></div>
        <div className="cq-legend"><span className="cq-orb-lab">{T.pre}</span>{[-273.15, 0, 25, 100].map((c, i) => <button key={c} type="button" className={"cq-leg-item" + (tC === c ? " on" : "")} aria-pressed={tC === c} onClick={() => setTC(c)}>{T.preK[i]}</button>)}</div>
        {onNav && <p className="cq-pt-note"><button type="button" className="cq-link-chip" onClick={() => onNav({ space: "labo", lab: { which: "phase" } })}>🌡 {T.phLink}</button></p>}
        <div className="cq-legend">{["s", "l", "g", "u"].map((k) => { const zs = ELEMENTS.map((_, i) => i + 1).filter((z) => ptState(z, tC) === k), e = zs.filter((z) => ptStateEst(z, tC)).length;
          return <span key={k} className="cq-leg-item"><i style={{ background: PT_STATE_C[k] }} /><b className="cq-leg-tag">{T.stTag[k]}</b> {T.st[k]} ({e ? T.stCnt.replace(RX_N, plN(zs.length)).replace("{e}", e) : zs.length})</span>; })}</div></div>}
      {prop === "block" && <div className="cq-pt-scale"><div className="cq-legend">{["s", "p", "d", "f"].map((b) => <span key={b} className="cq-leg-item"><i style={{ background: PT_BLOCK_C[b] }} /><b dir="ltr">{b}</b> ({ELEMENTS.filter((_, i) => blockOf(i + 1) === b).length})</span>)}</div><p className="cq-pt-note">{T.blockNote}</p></div>}
      {prop === "radio" && <div className="cq-pt-scale"><div className="cq-legend">{["st", "ra"].map((r) => <span key={r} className="cq-leg-item"><i style={{ background: PT_RADIO_C[r] }} />{r === "ra" ? "☢ " : ""}{T.radio[r]} ({ELEMENTS.filter((_, i) => isRadio(i + 1) === (r === "ra")).length})</span>)}</div><p className="cq-pt-note">{T.radioNote}</p></div>}
      {range && <div className="cq-pt-scale">
        {prop === "year" && <><label htmlFor="cq-pt-y">{T.yrAt.replace("{y}", yr)}</label><input id="cq-pt-y" type="range" min="1600" max="2026" step="1" value={yr} onChange={(e) => setYr(+e.target.value)} /></>}
        <div className="cq-pt-grad" style={{ background: `linear-gradient(90deg,${[0, 0.25, 0.5, 0.75, 1].map(viridis).join(",")})` }} />
        <div className="cq-pt-ends" dir="ltr"><span>{(+range.lo.toPrecision(3)).toString().replace(".", lang === "en" ? "." : ",")} {PT_PROPS[prop].unit}</span>{PT_PROPS[prop].log && <em>{T.logN}</em>}<span>{(+range.hi.toPrecision(4)).toString().replace(".", lang === "en" ? "." : ",")} {PT_PROPS[prop].unit}</span></div>
        <div className="cq-legend"><span className="cq-leg-item"><i className={prop === "year" ? "" : "cq-leg-na"} style={prop === "year" ? { background: "#c9a44c" } : undefined} />{prop === "year" ? T.anti : T.na}</span>
          {hasEst && <span className="cq-leg-item"><i className="cq-leg-est" />{T.est}</span>}</div>
        {PT_PROPS[prop].note && <p className="cq-pt-note">{T[PT_PROPS[prop].note]}</p>}
        {!PT_PROPS[prop].own && <p className="cq-pt-note">{PT_PROPS[prop].pc ? T.srcPc : T.src}</p>}
      </div>}
      {prop === "fam" && <div className="cq-legend">
        <span className="cq-orb-lab">{T.fam}</span>
        {Object.entries(CATS).map(([k, v]) => (
          <button key={k} type="button" className={"cq-leg-item" + (fam === k ? " on" : "")} aria-pressed={fam === k} onClick={() => setFam(fam === k ? null : k)}>
            <i style={{ background: v.c }} />{lang === "ar" ? v.la : lang === "en" ? v.le : v.l}
          </button>
        ))}
      </div>}
      <div className="cq-legend">
        <span className="cq-orb-lab">{T.blk}</span>
        {["s", "p", "d", "f"].map((b) => <button key={b} type="button" className={"cq-leg-item" + (blk === b ? " on" : "")} aria-pressed={blk === b} onClick={() => setBlk(blk === b ? null : b)}><b dir="ltr">{b}</b></button>)}
      </div>
      <p className="cq-pt-note">{T.noStd}</p>
    </div>
  );
}

/* === Mode Défi : génération des missions et vérification === */
/* ===================== VERSION ANGLAISE (i18n) ===================== */
const EL_EN = ["Hydrogen","Helium","Lithium","Beryllium","Boron","Carbon","Nitrogen","Oxygen","Fluorine","Neon","Sodium","Magnesium","Aluminium","Silicon","Phosphorus","Sulfur","Chlorine","Argon","Potassium","Calcium","Scandium","Titanium","Vanadium","Chromium","Manganese","Iron","Cobalt","Nickel","Copper","Zinc","Gallium","Germanium","Arsenic","Selenium","Bromine","Krypton","Rubidium","Strontium","Yttrium","Zirconium","Niobium","Molybdenum","Technetium","Ruthenium","Rhodium","Palladium","Silver","Cadmium","Indium","Tin","Antimony","Tellurium","Iodine","Xenon","Caesium","Barium","Lanthanum","Cerium","Praseodymium","Neodymium","Promethium","Samarium","Europium","Gadolinium","Terbium","Dysprosium","Holmium","Erbium","Thulium","Ytterbium","Lutetium","Hafnium","Tantalum","Tungsten","Rhenium","Osmium","Iridium","Platinum","Gold","Mercury","Thallium","Lead","Bismuth","Polonium","Astatine","Radon","Francium","Radium","Actinium","Thorium","Protactinium","Uranium","Neptunium","Plutonium","Americium","Curium","Berkelium","Californium","Einsteinium","Fermium","Mendelevium","Nobelium","Lawrencium","Rutherfordium","Dubnium","Seaborgium","Bohrium","Hassium","Meitnerium","Darmstadtium","Roentgenium","Copernicium","Nihonium","Flerovium","Moscovium","Livermorium","Tennessine","Oganesson"];

const USAGE_EN = {
  1:"fuel for rockets and fuel cells",2:"filling balloons and cooling MRI machines",
  3:"the batteries of phones and electric cars",4:"the lightweight alloys of aerospace",
  5:"heat-resistant glass (Pyrex) and detergents",6:"all living matter, from diamond to graphite, and steel",
  7:"fertilisers and food preservation",8:"breathing, welding and medicine",
  9:"toothpaste and non-stick coatings (Teflon)",10:"glowing neon signs",
  11:"table salt and city street lighting",12:"lightweight alloys and fireworks",
  13:"cans, aeroplanes and packaging",14:"computer chips and glass",
  15:"fertilisers and matches",16:"making rubber and sulfuric acid",
  17:"disinfecting water and household bleach",18:"light bulbs and shielded welding",
  19:"fertilisers and healthy muscle function",20:"bones, teeth, cement and chalk",
  22:"medical implants and aeroplanes",23:"the very strong steels of tools",
  24:"chrome plating and stainless steel",25:"strong steels and some batteries",
  26:"steel, construction and the haemoglobin in blood",27:"powerful magnets and batteries",
  28:"coins and stainless steel",29:"electrical wires and plumbing",
  30:"anti-rust galvanising and batteries",31:"LEDs and semiconductors",
  32:"optical fibres and electronics",33:"semiconductors (and a famous poison)",
  34:"solar cells and photocopiers",35:"flame retardants and photography",
  36:"certain lights and lasers",37:"atomic clocks",38:"the red colour of fireworks",
  47:"jewellery, mirrors and photography",48:"rechargeable batteries",
  50:"soldering and tin cans (tinplate)",51:"alloys and some semiconductors",
  53:"antiseptic and thyroid health",54:"car headlights and anaesthesia",
  55:"the atomic clocks that define the second",56:"medical imaging of the stomach (X-rays)",
  74:"light-bulb filaments and cutting tools",78:"jewellery and catalytic converters",
  79:"jewellery, electronics and financial reserves",80:"old thermometers and certain lamps",
  82:"car batteries and protection from X-rays",83:"certain stomach medicines",
  84:"the heat source of a few space probes",86:"a radioactive gas to watch for in homes",
  88:"once luminous paints (highly radioactive)",92:"the fuel of nuclear power plants",
  94:"reactors and deep-space probes",
};

const SAVANTS_EN = {
  1:"He identified \u00ab inflammable air \u00bb in 1766.",
  2:"Spotted in the Sun before being found on Earth.",
  7:"He isolated nitrogen in 1772.",
  8:"He named it \u00ab oxygen \u00bb and founded modern chemistry.",
  11:"Isolated by electrolysis in 1807.",
  15:"The first element discovered by a named person (1669).",
  17:"A chemist who also discovered oxygen.",
  19:"Isolated by electrolysis, like sodium.",
  20:"Isolated by electrolysis in 1808.",
  43:"The first element entirely made by humans.",
  53:"Discovered by chance from seaweed (1811).",
  84:"Named in honour of Poland (1898).",
  88:"Its radioactivity revolutionised science.",
  92:"Named after the planet Uranus (1789).",
  94:"A pioneer of synthetic elements.",
};

const NAMED_AFTER_EN = {
  64:"Johan Gadolin",96:"Marie and Pierre Curie",
  99:"Albert Einstein",100:"Enrico Fermi",101:"Dmitri Mendeleev",
  102:"Alfred Nobel",103:"Ernest Lawrence",104:"Ernest Rutherford",106:"Glenn Seaborg",
  107:"Niels Bohr",109:"Lise Meitner",111:"Wilhelm R\u00f6ntgen",
  112:"Nicolaus Copernicus",118:"Yuri Oganessian",
};

const DANGER_EN = {
  4:"Toxic dust.",9:"Highly corrosive and reactive.",17:"Irritating, toxic gas.",
  33:"Toxic \u2014 a historic poison.",35:"Corrosive and irritating.",48:"Toxic to the kidneys.",
  55:"Reacts violently with water.",80:"Toxic \u2014 dangerous vapours.",
  82:"Toxic \u2014 affects the nervous system.",84:"Extremely radioactive.",85:"Highly radioactive.",
  86:"Radioactive gas \u2014 a risk to the lungs.",87:"Extremely radioactive.",88:"Highly radioactive.",
  92:"Radioactive and toxic.",94:"Radioactive and very toxic.",
};

/* Libellés d'interface (FR / EN) */
const I18N = {
  fr: {
    eyebrow:"Le Royaume de la Mati\u00e8re \u00b7 Module\u00a01", title:"Chemistry Quest", install:"Installer l'application", defsTitle:"Définitions essentielles", isotopesLabel:"Isotopes notables :", radioactive:"Élément radioactif (aucun isotope stable)", defsNote:"Les orbites et les quarks sont représentés de façon simplifiée : la réalité quantique est plus subtile.",
    lede:"Ajoute un proton. Regarde la mati\u00e8re changer d'identit\u00e9, sous tes yeux.",
    explore:"Explorer", defi:"Mode D\u00e9fi", categories:"\u2190 Cat\u00e9gories", pts:"pts", serie:"s\u00e9rie",
    defiN:"D\u00e9fi", correct:"\u2713 Bravo, c'est exact !", next:"D\u00e9fi suivant \u2192", needHint:"Besoin d'un indice ?",
    protons:"protons", neutrons:"neutrons", electrons:"\u00e9lectrons",
    configuration:"Couches", place:"Place", period:"P\u00e9riode", group:"Groupe", blockF:"Bloc f",
    subConfig:"Configuration \u00e9lectronique", condensed:"Condens\u00e9e", fullCfg:"Compl\u00e8te", blockTpl:"Bloc {b}",
    cfgHint:"Lecture : 3d\u2075 = sous-couche 3d contenant 5 \u00e9lectrons.",
    cfgExc:"Exception \u00e0 la r\u00e8gle de Klechkowski, observ\u00e9e exp\u00e9rimentalement.",
    cfgPred:"Configuration pr\u00e9dite par le calcul : on n'a produit que quelques atomes de cet \u00e9l\u00e9ment.",
    electronsLab:"\u00c9lectrons", removeE:"Retirer un \u00e9lectron", addE:"Ajouter un \u00e9lectron", neutralBtn:"neutre",
    ionLab:"Ion", ionNeutral:"Atome neutre : autant d'\u00e9lectrons que de protons.",
    lost1:"Cation : 1 \u00e9lectron perdu", lost2:"Cation : {n} \u00e9lectrons perdus", lostN:"Cation : {n} \u00e9lectrons perdus",
    gained1:"Anion : 1 \u00e9lectron gagn\u00e9", gained2:"Anion : {n} \u00e9lectrons gagn\u00e9s", gainedN:"Anion : {n} \u00e9lectrons gagn\u00e9s", lost11:"Cation : {n} \u00e9lectrons perdus", gained11:"Anion : {n} \u00e9lectrons gagn\u00e9s",
    isoTpl:"M\u00eame nombre d'\u00e9lectrons que {s} ({n}) : configuration de gaz noble, couche externe satur\u00e9e.",
    commonIon:"Ion courant",
    highCation:"Charge tr\u00e8s \u00e9lev\u00e9e : un tel ion libre n'existe que dans des conditions extr\u00eames (plasmas, \u00e9toiles). Dans un compos\u00e9, cette charge n'est que formelle.",
    highAnion:"Anion \u00e0 forte charge : instable \u00e0 l'\u00e9tat libre, il n'existe en pratique que stabilis\u00e9 dans un cristal (nitrures, par exemple).",
    cfgCation:"Cation : on retire d'abord les \u00e9lectrons de la couche la plus externe (4s avant 3d, par exemple).",
    refIsotope:"Isotope de r\u00e9f\u00e9rence", abund:"Abondance naturelle", halfLife:"Demi-vie",
    unstableIso:"Isotope instable ou tr\u00e8s rare dans la nature.", radioIso:"Tous les isotopes de cet \u00e9l\u00e9ment sont radioactifs.",
    quantTitle:"Cases quantiques et nombres quantiques",
    quantHint:"Touche une case pour lire les quatre nombres quantiques d'un \u00e9lectron ; touche-la encore pour passer \u00e0 l'autre.",
    quantLast:"Dernier \u00e9lectron (ordre de remplissage)", quantSel:"\u00c9lectron s\u00e9lectionn\u00e9",
    qnN:"n : couche (1, 2, 3\u2026)", qnL:"\u2113 : sous-couche (s = 0, p = 1, d = 2, f = 3)",
    qnMl:"m\u2113 : case, de \u2212\u2113 \u00e0 +\u2113", qnMs:"ms : spin, +\u00bd (\u2191) ou \u2212\u00bd (\u2193)",
    pauli:"Pauli : une case contient au plus 2 \u00e9lectrons, de spins oppos\u00e9s.",
    hund:"Hund : dans une sous-couche, on place d'abord un \u00e9lectron \u2191 dans chaque case, puis on apparie.",
    quantConv:"Convention utilis\u00e9e : m\u2113 cro\u00eet de gauche \u00e0 droite et \u2191 se remplit avant \u2193. Certains manuels adoptent l'ordre inverse.",
    share:"Partager", shareTitle:"Partager Chemistry Quest", tabShare:"Partager", tabInstall:"Installer",
    shareApp:"L'application", shareDefi:"Les d\u00e9fis", shareAtom:"Cet atome",
    shareQrLabel:"QR code pour ouvrir Chemistry Quest", shareScan:"Scanne ce code avec l'appareil photo du t\u00e9l\u00e9phone.",
    shareLangNote:"Le lien s'ouvre dans la langue actuelle.",
    copyLink:"Copier le lien", linkCopied:"Lien copi\u00e9 \u2713", shareNative:"Partager\u2026",
    posterBtn:"Enregistrer l'affiche", posterSaved:"Affiche enregistr\u00e9e \u2713", posterShared:"Affiche partag\u00e9e \u2713",
    posterHeadline:"Les 118 \u00e9l\u00e9ments \u00b7 l'atome en 3D \u00b7 des d\u00e9fis", posterScan:"Scanne pour ouvrir l'application",
    shareMsgApp:"D\u00e9couvre Chemistry Quest : les 118 \u00e9l\u00e9ments, l'atome en 3D et des d\u00e9fis, en fran\u00e7ais, anglais et arabe.",
    shareMsgAtom:"{a} dans Chemistry Quest :", shareMsgDefi:"Teste-toi avec les d\u00e9fis de Chemistry Quest :",
    close:"Fermer",
    installTitle:"Installer Chemistry Quest", installIntro:"Gratuit, sans magasin d'applications. Apr\u00e8s la premi\u00e8re visite, elle fonctionne aussi sans connexion.",
    installDetected:"Appareil d\u00e9tect\u00e9 : {d}", installDone:"D\u00e9j\u00e0 install\u00e9e : tu l'utilises comme une application. \u2713",
    installSteps:"Comment faire", installEverywhere:"Fonctionne sur Android, iPhone et iPad, Windows, Mac, Linux et Chromebook, dans un navigateur r\u00e9cent.",
    updateReady:"Nouvelle version disponible", updateBtn:"Actualiser", offlineReady:"Pr\u00eate pour une utilisation hors connexion \u2713",
    searchPh:"Nom, symbole ou num\u00e9ro", searchLabel:"Chercher un \u00e9l\u00e9ment", searchNone:"Aucun \u00e9l\u00e9ment trouv\u00e9.",
    supportShow:"Afficher le num\u00e9ro", supportHide:"Masquer", supportHow:"Ouvre ton application et envoie ton soutien \u00e0 ce num\u00e9ro.", supportBenin:"Bénin", supportOwner:"Titulaire :", supportCheck:"Ton application doit montrer ce nom, parfois dans un autre ordre. Si c'est un autre nom, annule.",
    copyBtn:"Copier", copiedShort:"Copi\u00e9 \u2713",
    contactCall:"Appeler", contactMail:"E-mail", contactWaMsg:"Bonjour, je vous \u00e9cris depuis Chemistry Quest.", privacy:"Confidentialit\u00e9",
    nucleus:"Noyau", isotope:"Isotope", commonIsotope:"Isotope courant",
    sheet:"Fiche", at25:"\u00e0 25 \u00b0C", undetermined:"ind\u00e9termin\u00e9",
    atomicMass:"Masse atomique", electroneg:"\u00c9lectron\u00e9gativit\u00e9", melting:"Point de fusion",
    boiling:"Point d'\u00e9bullition", density:"Masse volumique", family:"Famille", discovery:"D\u00e9couverte",
    realLife:"Dans la vie r\u00e9elle :", where:"O\u00f9 le trouve-t-on :", techInterest:"Int\u00e9r\u00eat technologique :", namedAfter:"Nomm\u00e9 en l'honneur de",
    proton:"Proton", neutronsLab:"Neutrons", reset:"r\u00e9initialiser", goTo:"Aller \u00e0 l'\u00e9l\u00e9ment",
    mapTitle:"La carte se r\u00e9v\u00e8le", explored:"explor\u00e9s", mapHint:"Touche un \u00e9l\u00e9ment pour l'explorer.",
    supportOpen:"Clique ici pour voir comment tu peux soutenir", supportClose:"Masquer les moyens de soutien", supportTitle:"Soutenir Chemistry Quest", supportText:"Derri\u00e8re cette app, une conviction : la science appartient \u00e0 tout le monde. Soutenez le projet, et devenez passeur \u00e0 votre tour.", supportPick:"Choisissez le moyen qui vous convient :", supportHint:"Touchez un logo pour afficher le num\u00e9ro", supportCopied:"Num\u00e9ro copi\u00e9 \u2713", supportThanks:"Merci d'\u00eatre un passeur, vous aussi.\u00a0\ud83d\ude4f",
    contactTitle:"Contact", contactLine:"Une question ? Appelle ou \u00e9cris :",
    antiquity:"Connu depuis l'Antiquit\u00e9",
    atomHint:"Glisse pour faire tourner — pince/molette pour zoomer jusque dans le noyau", rotate:"Rotation", orbits:"Orbites", quarks:"Quarks", subshells:"Sous-couches",
    valence:"Couche externe", valNote:"les électrons de la couche la plus éloignée du noyau. Ce sont surtout eux qui forment les liaisons chimiques ; pour les métaux de transition, des électrons d de la couche précédente interviennent aussi.",
    nzTitle:"Stabilité du noyau : neutrons (N) selon les protons (Z)", nzLegNat:"isotopes présents dans la nature", nzLegYou:"cet isotope",
    nzStable:"Isotope stable : il se trouve dans la « vallée de stabilité ». Remarque : plus le noyau est lourd, plus il lui faut de neutrons par proton.",
    nzNatRadio:"Isotope présent dans la nature mais radioactif : il se désintègre très lentement, c'est pourquoi il en reste encore sur Terre.",
    nzLow:"Trop peu de neutrons par rapport aux isotopes naturels : noyau instable. Il tend à changer un proton en neutron (désintégration β⁺ ou capture électronique).",
    nzHigh:"Trop de neutrons par rapport aux isotopes naturels : noyau instable. Il tend à changer un neutron en proton (désintégration β⁻).",
    nzGap:"Entre deux isotopes naturels, mais lui-même instable : il ne se trouve pas dans la nature.",
    nzNone:"Aucun isotope de cet élément n'existe durablement dans la nature : tous sont radioactifs.",
    modelLab:"Modèle de l'atome", shells:"Couches",
    molRing:"Ajouter un cycle de 6 carbones",
    molTab:"Molécules", molTitle:"Atelier des molécules", molIntro:"Construis des molécules atome par atome : pars de n'importe quel élément et lie-le à d'autres atomes par une liaison simple, double ou triple (ou laisse l'application compléter les hydrogènes). Elle vérifie les liaisons, reconnaît la molécule et sa famille, et montre sa forme en 3D.",
    molChallenges:"Défis", molHint:"Construis-la avec les outils ci-dessous (commence par « Effacer tout » si besoin).", molLibrary:"Bibliothèque", molPick:"Choisir une molécule…",
    molTools:"Outils", molAdd:"Ajouter", molBond:"Lier", molSwap:"Changer", molErase:"Effacer", molClear:"Tout effacer", molElement:"Élément",
    molHelp_add:"Choisis un élément puis touche « Ajouter » : il s'accroche à l'atome sélectionné (entouré en pointillés). Sur le dessin : touche un atome pour le sélectionner, touche-le encore pour y accrocher l'élément, ou touche une zone vide pour poser l'élément seul.",
    molHelp_bond:"Touche deux atomes pour les lier. Touche une liaison pour passer de simple à double puis triple.",
    molHelp_swap:"« Changer » remplace l'atome sélectionné par l'élément choisi. Tu peux aussi toucher un atome du dessin.", molHelp_erase:"« Effacer » supprime l'atome sélectionné. Tu peux aussi toucher un atome ou une liaison du dessin.",
    molOver:"Un atome (entouré en rouge) a trop de liaisons : le carbone en accepte 4, l'azote 3, l'oxygène 2, l'hydrogène et les halogènes 1.",
    molUnknown:"Molécule non répertoriée dans la bibliothèque", molFormula:"formule brute", molDBE:"insaturations", molFamily:"Famille", molGroups:"Groupes repérés",
    molViews:"Représentations", molV2d:"Plan 2D", molV3d:"Boules et bâtons", molVcpk:"Compact",
    molVh_2d:"Formule développée simplifiée : les hydrogènes sont regroupés avec leur atome.",
    molVh_lewis:"Lewis : chaque liaison est un doublet partagé, les paires de points sont les doublets non liants.",
    molVh_3d:"Modèle boules et bâtons : angles et forme dans l'espace (VSEPR). Fais-le tourner du doigt.",
    molVh_cpk:"Modèle compact : chaque atome occupe son volume (rayons de van der Waals). On voit l'encombrement réel.",
    molStKnown:"Connue et documentée", molStHyp:"Valide dans le modèle — à vérifier dans la littérature", molStInvalid:"Non valide : valence dépassée",
    molFl_strain:"Petit cycle (3 ou 4 atomes) : forte tension, composé souvent très réactif.",
    molFl_peroxide:"Liaison O–O (peroxyde) : souvent instable, voire dangereuse.",
    molFl_ringTriple:"Triple liaison dans un petit cycle : géométrie très contrainte, peu plausible.",
    molFl_cumulene:"Carbone avec deux liaisons multiples (cumulène) : existe, mais souvent réactif.",
    molFl_nn:"Liaison N–N simple : souvent réactive (hydrazines).",
    fbBtn:"Signaler une erreur ou suggérer", fbNote:"Ton message part par ta propre messagerie : rien n'est collecté automatiquement. Chaque suggestion est vérifiée avant d'être intégrée.",
    fbIntro:"Bonjour, je souhaite signaler une erreur / faire une suggestion :",
    molDrawable:"Une structure dessinable avec des valences correctes n'est pas forcément un composé connu, stable ou fabricable.",
    fam_alkane:"alcane", fam_cycloalkane:"cycloalcane", fam_alkene:"alcène (C=C)", fam_alkyne:"alcyne (C≡C)", fam_aromatic:"composé aromatique", fam_alcohol:"alcool (–OH)", fam_phenol:"phénol",
    fam_ether:"éther (C–O–C)", fam_aldehyde:"aldéhyde (–CHO)", fam_ketone:"cétone (C=O)", fam_acid:"acide carboxylique (–COOH)", fam_ester:"ester (–COO–)", fam_amine:"amine (–NH₂…)",
    fam_amide:"amide (–CONH₂…)", fam_nitrile:"nitrile (–C≡N)", fam_halide:"dérivé halogéné", fam_thiol:"thiol (–SH)", fam_sulfide:"sulfure (C–S–C)", fam_inorganic:"molécule minérale (non organique)",
    alc1:"primaire", alc2:"secondaire", alc3:"tertiaire",
    shape_tetra:"tétraédrique", shape_pyram:"pyramidale", shape_bent4:"coudée", shape_trig:"trigonale plane", shape_bent3:"coudée", shape_linear:"linéaire",
    mc_h2o:"Défi 1 — Construis la molécule d'eau.", mw_h2o:"Deux liaisons O–H, et l'oxygène garde deux doublets non liants : ils repoussent les liaisons, d'où la forme coudée (≈ 104,5°). Regarde-la en 3D.",
    mc_co2:"Défi 2 — Construis le dioxyde de carbone (indice : doubles liaisons).", mw_co2:"O=C=O : le carbone fait 4 liaisons (2 doubles). Sans doublet sur le carbone, la molécule est linéaire (180°).",
    mc_ch4:"Défi 3 — Construis le méthane.", mw_ch4:"Le carbone forme 4 liaisons, orientées vers les sommets d'un tétraèdre (109,5°) : c'est la forme de base de toute la chimie organique.",
    mc_nh3:"Défi 4 — Construis l'ammoniac.", mw_nh3:"L'azote fait 3 liaisons et garde un doublet non liant : la molécule est pyramidale (≈ 107°).",
    mc_ethene:"Défi 5 — Construis l'éthène (éthylène), le plus petit alcène.", mw_ethene:"La double liaison C=C rend la molécule plane et réactive : elle s'ouvre facilement (additions) et sert à fabriquer le polyéthylène.",
    mc_ethanol:"Défi 6 — Construis l'éthanol (C₂H₆O, avec un groupe –OH).", mw_ethanol:"CH₃–CH₂–OH : un alcool primaire. Le groupe –OH forme des liaisons hydrogène, d'où son mélange facile avec l'eau.",
    mc_isomer:"Défi 7 — Trouve une AUTRE molécule de formule C₂H₆O que l'éthanol.", mw_isomer:"Le méthoxyméthane CH₃–O–CH₃ : même formule, autre structure. Ce sont des isomères de fonction : un éther et un alcool, aux propriétés très différentes (l'éther bout à −24 °C, l'éthanol à 78 °C).",
    mc_acetic:"Défi 8 — Construis l'acide éthanoïque (l'acide du vinaigre).", mw_acetic:"CH₃–COOH : le groupe carboxyle –COOH (C=O et –OH sur le même carbone) libère un ion H⁺ dans l'eau : c'est un acide.",
    mc_benzene:"Défi 9 — Construis le benzène : un cycle de 6 carbones avec 3 doubles liaisons alternées.", mw_benzene:"Le benzène est aromatique : en réalité ses 6 liaisons sont identiques, car les électrons des doubles liaisons sont partagés par tout le cycle (délocalisation). Les doubles liaisons alternées ne sont qu'une écriture (Kekulé).",
    mi_h2o:"La molécule de la vie : elle couvre 71 % de la surface de la Terre.", mi_co2:"Rejeté par la respiration et les combustions ; utilisé par les plantes pour la photosynthèse.", mi_ch4:"Principal constituant du gaz naturel ; puissant gaz à effet de serre.",
    mi_nh3:"Matière première des engrais azotés.", mi_ethene:"Hormone végétale qui fait mûrir les fruits ; base du polyéthylène.", mi_ethanol:"L'alcool des boissons, aussi utilisé comme désinfectant et carburant.",
    mi_acetic:"Donne au vinaigre son goût acide.", mi_benzene:"Composé aromatique de base, toxique ; à partir de lui on fabrique de nombreux plastiques et médicaments.", mi_propanone:"L'acétone, solvant des dissolvants à ongles.",
    mi_glycine:"Le plus simple des acides aminés, briques des protéines.", mi_etoac:"Ester à l'odeur fruitée, utilisé comme solvant.", mi_methanal:"Le formaldéhyde, conservateur toxique.",
    labNuc:"Noyau", labTitle3:"Réacteur nucléaire", rxFusion:"Fusion", rxFissionT:"Fission", rxDecayT:"Désintégration",
    rxFusionIntro:"Choisis deux ou trois noyaux à fusionner (touche un noyau choisi pour le retirer), puis lance la réaction.",
    rxFamous:"Célèbres", rxChosen:"Choisis", rxRemove:"Retirer", rxPickHint:"Ajoute des noyaux ci-dessous.", rxAdd:"Ajouter",
    rxFissionIntro:"Un neutron frappe un noyau lourd, qui se casse en deux fragments et libère 2 ou 3 neutrons. Choisis la réaction.",
    rxDecayIntro:"Choisis un noyau radioactif célèbre et observe sa désintégration.",
    spNav:"Espaces de l'application", spBuild:"Construire", spExp:"Expérimenter", spDefi:"Défis", buildNuc:"Noyau", buildMol:"Molécule",
    spHintExplore:"Explore un élément : son atome, ses isotopes, ses ions, sa fiche. Les passerelles mènent à ses molécules et à ses réactions.",
    spHintExp:"Expériences guidées : fais une prédiction, manipule, vérifie. Le réacteur permet la fusion, la fission, la réaction en chaîne et la radioactivité ; le labo de réactions, l'estérification.",
    nbTitle:"Constructeur de noyaux",
    lnkTitle:"Passerelles", lnkIntro:"Chaque notion ouvre sur d'autres : touche pour y aller.", lnkMols:"Molécules qui contiennent cet élément",
    lnkNoMol:"Aucune molécule de la bibliothèque ne le contient encore.", lnkNucleus:"Construire son noyau", lnkRx:"Réactions nucléaires",
    lnkBuild:"Ouvrir dans le constructeur de noyaux", lnkAtoms:"Les atomes de cette molécule",
    g3Legend:"Couleurs des atomes (code CPK)", g3LegendNote:"Touche un élément pour faire ressortir tous ses atomes. Un atome n'a pas de couleur : ces couleurs sont une convention internationale des modèles moléculaires (carbone gris, hydrogène blanc, oxygène rouge, azote bleu…), qui sert à reconnaître les éléments d'un coup d'œil.",
    cpkFiche:"Couleur dans les modèles moléculaires :", cpkWhy:"C'est une convention pour reconnaître les éléments, pas la couleur réelle de l'atome.",
    mvTitle:"Mettre en mouvement", mvVib:"Agitation thermique", mvManip:"Déplacer les atomes à la main", mvRestore:"Géométrie d'origine", mvTemp:"Température",
    mvVibNote:"Les atomes d'une molécule vibrent sans cesse : les liaisons s'allongent et se raccourcissent, les angles s'ouvrent et se ferment. Plus la température est élevée, plus l'agitation est forte. Ici, le mouvement est ralenti environ mille milliards de fois et son amplitude est agrandie pour être visible.",
    mvManipNote:"Fais glisser un atome : les liaisons se comportent comme des ressorts et entraînent les atomes voisins ; relâche, et la molécule retrouve ses longueurs et ses angles. Les liaisons ne se cassent pas ainsi : pour casser ou former des liaisons, il faut une réaction chimique. Touche le fond pour faire tourner la vue.",
    mvTwist:"Tourner autour de cette liaison", mvTwistOk:"Une liaison simple permet la rotation : les différentes positions obtenues s'appellent des conformations. C'est toujours la même molécule.",
    mvTwistDouble:"Rotation impossible : une double ou triple liaison bloque la rotation. C'est pour cela qu'il existe des isomères cis et trans, qui sont deux molécules différentes.",
    mvTwistRing:"Rotation impossible : cette liaison fait partie d'un cycle ; il faudrait casser le cycle.",
    n3Jit:"Mouvement des nucléons", n3Ex:"Écarter les nucléons (vue éclatée)",
    n3Hint:"Fais tourner le noyau du doigt, pince pour zoomer, touche un nucléon ou un quark pour l'identifier. Écarte les nucléons pour voir l'intérieur et les compter. Dans un vrai noyau, les nucléons sont serrés et bougent sans cesse.",
    n3P:"Proton : charge +1 e, fait de trois quarks (u, u, d). Le nombre de protons définit l'élément.", n3N:"Neutron : charge 0, fait de trois quarks (u, d, d). Il ajoute de la masse sans changer l'élément.",
    n3U:"Quark up (u) : charge +2/3 e.", n3D:"Quark down (d) : charge −1/3 e.", n3Color:"Sa « couleur » ({c}) est la charge de l'interaction forte, pas une vraie couleur ; un quark n'existe jamais seul : il reste confiné dans son nucléon.",
    n3C0:"rouge", n3C1:"vert", n3C2:"bleu",
    tlProgress:"Progression de l'animation", tlPrev:"Étape précédente", tlNext:"Étape suivante", tlPlay:"Lire", tlLoop:"En boucle",
    e3S1:"Réactifs", e3S2:"Rapprochement", e3S3:"Liaisons rompues et formées", e3S4:"L'eau se sépare", e3S5:"Produits",
    e3T1:"L'acide carboxylique et l'alcool, chacun avec sa forme réelle dans l'espace.",
    e3T2:"Les molécules se rapprochent : l'oxygène de l'alcool arrive par le côté, face au carbone du groupe carboxyle.",
    e3T3:"En rouge, les liaisons qui se rompent (C–OH de l'acide, O–H de l'alcool) ; en vert, celles qui se forment.",
    e3T4:"La nouvelle liaison C–O relie les deux parties ; le OH de l'acide et le H de l'alcool forment une molécule d'eau.",
    e3T5:"Produits : l'ester et l'eau. Fais tourner la scène, recommence ou reviens à une étape.",
    e3Note:"Animation pédagogique, pas une simulation calculée : elle montre le bilan des liaisons. La transformation réelle passe par plusieurs intermédiaires (voir le mécanisme plus bas) et ne se produit qu'avec le catalyseur et le temps.",
    f3H:"La fission en 3D, étape par étape",
    f3S1:"Neutron incident", f3S2:"Absorption", f3S3:"Le noyau s'allonge", f3S4:"Le col se resserre", f3S5:"Scission", f3S6:"Fragments et neutrons",
    f3T1:"Un neutron lent s'approche du noyau fissile. Sans charge, il n'est pas repoussé.",
    f3T2:"Le neutron est absorbé : le noyau composé reçoit de l'énergie et se met à osciller, comme une goutte de liquide.",
    f3T3:"Le noyau s'allonge. L'interaction forte, de très courte portée, retient de moins en moins les deux moitiés, alors que la répulsion électrique entre protons agit toujours.",
    f3T4:"Un col se forme entre deux lobes : la répulsion électrique l'emporte.",
    f3T5:"Le noyau se coupe en deux fragments inégaux ; quelques neutrons sont libérés.",
    f3T6:"Les deux fragments, chargés positivement, se repoussent violemment : c'est surtout leur vitesse qui emporte l'énergie libérée. Les neutrons peuvent déclencher d'autres fissions.",
    f3Q:"Énergie libérée : environ {q} MeV.",
    f3Note:"Animation pédagogique fondée sur le modèle de la goutte liquide, pas une simulation calculée : la fission réelle dure environ 10⁻²⁰ seconde, et le partage des nucléons varie d'une fission à l'autre. Les nombres de protons et de neutrons de chaque fragment sont exacts pour la voie choisie.",
    tiTab:"Titrage acide-base", tiIntro:"À toi de jouer : verse la soude goutte à goutte dans l'acide, surveille la couleur et le pH, et trouve l'équivalence.",
    tiAcid:"Acide à doser", tiHcl:"acide chlorhydrique (acide fort)", tiEth:"acide éthanoïque (acide faible)", tiInd:"Indicateur coloré",
    tiI_bbt:"bleu de bromothymol", tiI_phph:"phénolphtaléine", tiI_hel:"hélianthine", tiMystery:"Concentration inconnue",
    tiSetup:"Bécher : {va} mL de {f} à {ca} mol/L. Burette : soude NaOH à {cb} mol/L.",
    tiPredQ:"Ta prédiction : à l'équivalence, le pH sera…", tiP_lt:"inférieur à 7", tiP_eq:"égal à 7", tiP_gt:"supérieur à 7",
    tiSceneA:"Montage de titrage : burette, bécher, pH-mètre", tiPoured:"volume versé", tiMeter:"pH-mètre",
    tiHold:"Maintenir pour verser", tiDrop:"+1 goutte", tiHint:"Maintiens le bouton pour verser vite, puis passe au goutte-à-goutte quand la couleur commence à changer : près de l'équivalence, une seule goutte suffit.",
    tiCurveH:"Ta courbe de titrage", tiZone:"zone de virage de l'indicateur",
    tiSt0:"Rien n'est encore versé : la solution est acide.", tiStBefore:"Avant l'équivalence : l'acide est en excès, la soude versée est entièrement consommée.",
    tiStNear:"Tout près de l'équivalence : le pH saute. Verse goutte à goutte !", tiStAfter:"Après l'équivalence : la soude est en excès, la solution est basique.",
    tiEq_eq:"À l'équivalence, pH = {p} : acide fort et base forte donnent une solution neutre.", tiEq_gt:"À l'équivalence, pH = {p} : supérieur à 7, car l'ion éthanoate formé est une base faible.", tiEq_lt:"À l'équivalence, pH = {p}.",
    tiPredNo:"Ce n'était pas ta prédiction : regarde quelle espèce reste à l'équivalence.",
    tiIndOk:"Ton indicateur convient : sa zone de virage contient le pH à l'équivalence.", tiIndBad:"Ton indicateur ne convient pas ici : il change de couleur trop tôt ou trop tard. Mieux adapté : {x}.",
    tiAsk:"Tu as dépassé l'équivalence. Lis Vₑ sur ta courbe : quelle est la concentration de l'acide ?", tiCheck:"Vérifier",
    tiRight:"Bravo : Cₐ = {c} mol/L (Vₑ = {v} mL).", tiWrong:"Pas encore. Repère le volume du saut de pH (Vₑ), puis utilise Cₐ × 20 = 0,10 × Vₑ.",
    tiExplStrong:"Un acide fort est entièrement dissocié : ce sont les ions H₃O⁺ que la soude neutralise. Le saut de pH est très grand.",
    tiExplWeak:"Un acide faible est peu dissocié : le pH de départ est plus élevé, le saut est plus petit, et à la demi-équivalence pH = pKa (4,8) : c'est la zone tampon.",
    tiSafety:"Expérience virtuelle. Au laboratoire, la soude et les acides sont corrosifs : blouse, lunettes et gants.",
    tiModel:"Simulation calculée : le pH vient de l'électroneutralité de la solution à 25 °C (Kw = 10⁻¹⁴, pKa = 4,76), sans correction d'activité.",
    wnBtn:"Nouveautés", wnIntro:"Chemistry Quest s'améliore à chaque version, grâce aussi à vos retours :",
    rndBtn:"Découvrir au hasard", cnTitle:"Mon carnet de découvertes", cnNew:"Nouvelle découverte ajoutée à ton carnet !", cnEmpty:"Encore vide : construis, et tes découvertes s'ajouteront ici.", cnClear:"Vider cette liste",
    cnMolIntro:"Chaque molécule valide que tu construis s'ajoute ici, sans limite. {n} ne figurent pas dans la bibliothèque (◐) : valides dans le modèle, à vérifier dans la littérature. Touche-en une pour la rouvrir.",
    cnNucIntro:"Chaque noyau lié que tu construis s'ajoute ici, sans limite. {n} sont radioactifs (☢). Touche-en un pour le rouvrir.",
    cdTab:"Température et pression", cdIntro:"Change la température et la pression, et observe ce que deviennent l'eau, le pH et un gaz. Ces conditions changent beaucoup de choses en chimie.",
    cdPresets:"Situations", cdP_cntp:"Conditions normales (0 °C, 1 atm)", cdP_amb:"Laboratoire (25 °C)", cdP_niamey:"Niamey en avril (42 °C)", cdP_everest:"Sommet de l'Everest", cdP_cooker:"Autocuiseur",
    cdPress:"Pression", cdChal:"Défis : à toi de trouver les bons réglages",
    cdC_boil80:"Fais bouillir l'eau à environ 80 °C.", cdC_vm:"Obtiens un volume molaire de 22,4 L/mol pour le gaz.", cdC_ph:"Trouve une eau pure, liquide et neutre, dont le pH est inférieur à 6,6.",
    cdWaterH:"L'eau dans ces conditions", cdSt_solid:"Solide (glace) : les molécules vibrent autour de positions fixes.", cdSt_liquid:"Liquide : les molécules restent en contact mais glissent les unes sur les autres.", cdSt_gas:"Gaz (vapeur) : les molécules sont éloignées et occupent tout l'espace.",
    cdTeb:"Sous {p} atm, l'eau bout à environ {t} °C.", cdLowP:"Quand la pression baisse, l'eau bout plus tôt : en altitude, les aliments cuisent moins vite.", cdHighP:"Quand la pression augmente, l'eau bout plus tard : dans un autocuiseur, elle dépasse 100 °C et cuit plus vite.", cdNormP:"À la pression habituelle, on retrouve environ 100 °C.",
    cdWaterNote:"La température de fusion de la glace change très peu avec la pression : elle est gardée à 0 °C ici.",
    cdPhH:"Le pH dépend de la température", cdSolW:"Eau pure", cdNeutral:"pH d'une solution neutre", cdNeutralS:"neutre", cdPhNo:"Le pH se mesure dans une solution liquide : ramène l'eau à l'état liquide.",
    cdPhWater:"L'eau pure reste neutre à toute température ([H₃O⁺] = [HO⁻]), mais son pH change : 7,47 à 0 °C, 7,00 à 25 °C, environ 6,1 à 100 °C. « pH = 7 » n'est la neutralité qu'à 25 °C.",
    cdPhAcid:"Pour un acide fort, [H₃O⁺] est fixée par l'acide : le pH ne change presque pas, mais la limite de la neutralité, elle, se déplace.",
    cdPhBase:"Pour une base forte, [HO⁻] est fixée, et pH = pKe + log[HO⁻] : comme pKe diminue quand la température augmente, le pH de la soude baisse nettement.",
    cdGasH:"Un gaz dans un cylindre à piston", cdN:"Quantité de gaz", cdVol:"volume", cdVm:"volume molaire",
    cdGasTxt:"Chauffer agite les molécules et fait gonfler le gaz ; comprimer le resserre. Le volume molaire ne dépend pas du gaz, seulement de T et P : 22,4 L/mol à 0 °C et 1 atm, environ 24,5 L/mol à 25 °C.",
    cdModel:"Modèles utilisés : gaz parfait (P·V = n·R·T) ; ébullition de l'eau par l'équation d'Antoine ; produit ionique de l'eau pKe(T) d'après des mesures (valable pour l'eau liquide). L'animation des particules est une illustration.",
    soTab:"Acides, bases, pH", soIntro:"Choisis une espèce chimique et sa concentration : découvre si sa solution est acide, basique ou neutre, si l'acide ou la base est fort ou faible, et ce que change la dilution.",
    soSub:"Solution étudiée", soCmp:"Comparer avec", soConc:"Concentration", soDilute:"Diluer 10 fois", soAcid:"acide", soBasic:"basique", soCmpH:"Solution de comparaison (même concentration)",
    soN_hcl:"acide chlorhydrique", soN_hno3:"acide nitrique", soN_hcooh:"acide méthanoïque", soN_ch3cooh:"acide éthanoïque (vinaigre)", soN_nh4cl:"chlorure d'ammonium", soN_nacl:"chlorure de sodium (sel)",
    soN_ch3coona:"éthanoate de sodium", soN_nh3:"ammoniac", soN_naoh:"hydroxyde de sodium (soude)", soN_koh:"hydroxyde de potassium (potasse)",
    soT_sa:"Acide fort", soT_wa:"Acide faible", soT_n:"Solution neutre", soT_wb:"Base faible", soT_sb:"Base forte", soAlphaA:"molécules dissociées", soAlphaB:"molécules ayant capté H⁺",
    soX_sa:"Un acide fort réagit totalement avec l'eau : chaque molécule donne un ion H₃O⁺, donc pH = −log C.",
    soX_wa:"Un acide faible ne réagit que partiellement avec l'eau : un équilibre s'établit, caractérisé par son pKa. À concentration égale, son pH est plus élevé que celui d'un acide fort.",
    soX_n:"Les ions Na⁺ et Cl⁻ ne réagissent pas avec l'eau : la solution reste neutre (pH = 7 à 25 °C), quelle que soit la concentration.",
    soX_wb:"Une base faible ne capte H⁺ que partiellement : un équilibre s'établit. À concentration égale, son pH est moins élevé que celui d'une base forte.",
    soX_sb:"Une base forte se dissocie totalement : chaque unité donne un ion HO⁻, donc pH = 14 + log C.",
    soDilTxt:"Dilue 10 fois et compare : le pH d'un acide fort augmente de 1, celui d'un acide faible d'environ 0,5 seulement, car la dilution le dissocie davantage. En diluant toujours plus, toute solution se rapproche de pH 7 sans jamais le franchir.",
    soModel:"Simulation calculée à 25 °C (Ke = 10⁻¹⁴) par l'électroneutralité, sans correction d'activité : aux fortes concentrations (près de 1 mol/L), les valeurs réelles s'écartent un peu.",
    rdTab:"Oxydoréduction", rdIntro:"Plonge la lame de métal de ton choix dans la solution de ton choix : parfois une réaction a lieu, parfois rien ne se passe. À toi de trouver la règle, puis de monter une pile.",
    rdBladeH:"Une lame de métal dans une solution", rdMetal:"Lame de métal", rdSol:"Solution contenant l'ion", rdAcid:"solution acide", rdPredQ:"Ta prédiction : y aura-t-il une réaction ?", rdYes:"Oui", rdNo:"Non",
    rdPlunge:"Plonger la lame", rdDeposit:"dépôt de {m}", rdReact:"Une réaction a lieu : des électrons passent du métal à l'ion.", rdNoReact:"Rien ne se passe.", rdSame:"Rien ne se passe : le métal est déjà en équilibre avec ses propres ions.",
    rdPredNo:"Ce n'était pas ta prédiction : regarde l'échelle des couples ci-dessous.", rdOxid:"Oxydation", rdRedu:"Réduction",
    rdWhy:"Pourquoi ? L'oxydant {ox} (E° = {e1} V) est plus fort que l'ion du métal {red} (E° = {e2} V) : il lui arrache des électrons.",
    rdWhyNo:"Pourquoi ? L'ion {ox} (E° = {e1} V) est un oxydant plus faible que l'ion du métal {red} (E° = {e2} V) : il ne peut pas lui arracher d'électrons. C'est la réaction inverse qui serait possible.",
    rdScaleH:"L'échelle des couples oxydant / réducteur", rdScaleNote:"Règle : l'oxydant le plus fort (en haut à gauche) réagit avec le réducteur le plus fort (en bas à droite). Cadre bleu : ta solution ; cadre doré : ta lame.",
    rdPileH:"Monter une pile", rdElectrode:"Électrode", rdBridge:"pont salin", rdClose:"Fermer le circuit", rdOpen:"Ouvrir le circuit", rdEmf:"tension à vide", rdAnode:"anode (−) : oxydation", rdCathode:"cathode (+) : réduction",
    rdPileSame:"Deux électrodes identiques : aucune tension, la lampe reste éteinte.",
    rdPileTxt:"Les électrons quittent l'électrode de {a}, qui se ronge, traversent le fil et la lampe, et arrivent sur l'électrode de {c}, où du métal se dépose. Le pont salin ferme le circuit en laissant passer les ions.",
    rdModel:"Prévisions d'après les potentiels standard à 25 °C et 1 mol/L. Elles disent si une réaction est possible, pas à quelle vitesse : l'aluminium, par exemple, est protégé par une fine couche d'oxyde et réagit souvent très lentement.",
    rdS_AgNO:"nitrate d'argent", rdS_FeCl:"chlorure de fer(III)", rdS_CuSO:"sulfate de cuivre(II)", rdS_HCl:"acide chlorhydrique", rdS_PbNO:"nitrate de plomb(II)", rdS_FeSO:"sulfate de fer(II)", rdS_ZnSO:"sulfate de zinc", rdS_AlSO:"sulfate d'aluminium", rdS_MgSO:"sulfate de magnésium",
    rdIdH:"carte d'identité de l'ion", rdIdCol:"Couleur en solution", rdCol_none:"incolore", rdCol_blue:"bleu", rdCol_rust:"jaune orangé à rouille", rdCol_rustp:"rouille", rdCol_palegreen:"vert pâle", rdCol_green:"vert", rdCol_white:"blanc", rdCol_yellow:"jaune",
    rdAdd_naoh:"Ajouter quelques gouttes de soude", rdAdd_cl:"Ajouter une solution de chlorure", rdAdd_bbt:"Ajouter du bleu de bromothymol", rdTestUndo:"Nouveau tube",
    rdPrec:"Test de reconnaissance : un précipité {c} de {f} se forme.", rdAmph:"Il se redissout dans un excès de soude.", rdFe2Air:"À l'air, il brunit peu à peu (il s'oxyde en hydroxyde de fer III).", rdAgLight:"Il noircit à la lumière.",
    rdTestH:"Test de reconnaissance : le bleu de bromothymol devient jaune, signe d'une solution acide (ions H⁺).",
    rdFe3Note:"Ici aucun métal ne se dépose : l'ion fer(III) est seulement réduit en ion fer(II), et la solution passe du jaune orangé au vert pâle. Avec un métal très réducteur en excès (zinc, magnésium), la réduction peut ensuite continuer jusqu'au fer métallique.",
    eqTab:"Équations", eqIntro:"Choisis une réaction, puis ajoute ou retire des molécules avec + et − jusqu'à avoir autant d'atomes de chaque sorte des deux côtés. Quand c'est équilibré, tu peux voir les atomes se réarranger.",
    eqPick:"Réaction", eqT_syn:"synthèse", eqT_comb:"combustion", eqT_dec:"décomposition", eqT_sub:"substitution", eqT_neut:"neutralisation (acide-base)", eqT_redox:"oxydoréduction",
    eqR_water:"Synthèse de l'eau", eqR_hcl:"Synthèse du chlorure d'hydrogène", eqR_nh3:"Synthèse de l'ammoniac", eqR_carbon:"Combustion du carbone", eqR_co:"Combustion du monoxyde de carbone", eqR_methane:"Combustion du méthane",
    eqR_ethanol:"Combustion de l'éthanol", eqR_propane:"Combustion du propane", eqR_elec:"Électrolyse de l'eau", eqR_h2o2:"Décomposition de l'eau oxygénée", eqR_subst:"Chloration du méthane", eqR_sulfur:"Combustion du soufre", eqR_so3:"Oxydation du dioxyde de soufre", eqR_h2so4:"Formation de l'acide sulfurique (pluies acides)", eqR_neutHCl:"Acide chlorhydrique + soude", eqR_neutH2SO4:"Acide sulfurique + soude", eqR_nacl:"Sodium + dichlore", eqR_naWater:"Sodium + eau", eqR_rust:"Rouille du fer (simplifiée)", eqR_mg:"Combustion du magnésium", eqR_zn:"Zinc + acide chlorhydrique", eqR_cuo:"Réduction de l'oxyde de cuivre", eqR_caWater:"Calcium + eau", eqR_lime:"Décomposition du calcaire (chaux)", eqR_resp:"Respiration (glucose)", eqR_photo:"Photosynthèse",
    eqTallyH:"Compte des atomes : réactifs et produits", eqMass:"Masse (pour ces quantités en moles)",
    eqBalanced:"Équation équilibrée : aucun atome n'est créé ni perdu.", eqSimplify:"C'est équilibré, mais on peut simplifier : divise tous les nombres par {k}.", eqNot:"Pas encore équilibré : compare les nombres d'atomes des deux côtés.",
    eqHint:"Un indice", eqHintTxt:"On ne change jamais une formule, seulement le nombre de molécules. Commence par l'élément présent dans une seule molécule de chaque côté (souvent C, puis H) et termine par celui qui est seul dans une molécule (souvent O₂).",
    eqS1:"Réactifs", eqS2:"Liaisons rompues", eqS3:"Nouvelles liaisons", eqS4:"Produits",
    eqC1:"Les molécules des réactifs, avant la réaction.", eqC2:"Les liaisons se rompent : les atomes se séparent.", eqC3:"Les atomes se réarrangent et forment de nouvelles liaisons.", eqC4:"Les produits : les mêmes atomes, assemblés autrement.",
    eqLaw:"Tu viens de retrouver la loi de Lavoisier : au cours d'une réaction chimique, les atomes se conservent, donc la masse aussi. « Rien ne se perd, rien ne se crée, tout se transforme. »",
    eqModel:"Modèles compacts simplifiés, aux couleurs conventionnelles. L'animation montre le bilan (quels atomes vont où), pas le chemin réel de la réaction ni sa vitesse.",
    labInv:"Enquêtes", ruTitle:"Enquête : à quoi ressemble l'intérieur d'un atome ?",
    ruIntro:"Mène l'enquête comme Rutherford, Geiger et Marsden entre 1909 et 1913. Suis les étapes de la démarche scientifique : chaque étape se valide quand tu l'as réalisée.",
    ruStep1:"Observer", ruStep2:"Se poser une question", ruStep3:"Formuler une hypothèse", ruStep4:"Expérimenter", ruStep5:"Recueillir les résultats", ruStep6:"Conclure", ruStep7:"Limites et nouvelle question",
    ruObs:"On sait depuis 1897 (Thomson) que les atomes contiennent des électrons, très légers et négatifs. L'atome étant neutre, il contient aussi une charge positive. Thomson imagine cette charge positive répandue dans tout l'atome, comme une pâte, avec les électrons dedans.",
    ruQ:"Comment la charge positive et la masse sont-elles réparties dans l'atome ?",
    ruHypQ:"On envoie des particules alpha (rapides, lourdes, positives) sur une très fine feuille d'or. Si le modèle de Thomson est juste, que vont-elles faire ?",
    ruH_straight:"Presque toutes traversent tout droit", ruH_few:"La plupart traversent, quelques-unes rebondissent", ruH_many:"Beaucoup rebondissent",
    ruThom:"Atome de Thomson", ruRuth:"Atome de Rutherford", ruShoot:"Envoyer des particules alpha",
    ruScaleT:"Charge positive répartie dans tout l'atome", ruScaleR:"Noyau et forces agrandis 200 fois",
    ruFoil:"Feuille de métal", ruE:"Énergie des particules alpha", ruBeam:"Largeur du faisceau (vise le centre !)", ruThick:"Épaisseur de la feuille",
    ruHintT:"Dans ce modèle, la charge positive est diluée : aucune force n'est assez intense pour renvoyer une particule alpha. Elles sont à peine déviées.",
    ruHintR:"Toute la charge positive est concentrée dans un noyau minuscule : une particule qui passe très près est violemment repoussée. Une particule alpha lancée droit sur le noyau s'en approche à {d} fm (10⁻¹⁵ m) avant de rebrousser chemin.",
    ruFire:"Envoyer {n} particules", ruRes:"Sur {n} particules envoyées, {b} ont été renvoyées vers l'arrière (déviées de plus de 90°).", ruOneIn:"Environ 1 sur {x}.",
    ruConclR:"La plupart des particules traversent la feuille : l'atome est presque vide. Mais quelques-unes rebondissent : il existe au centre un noyau minuscule (100 000 fois plus petit que l'atome), positif et qui contient presque toute la masse. Le modèle de Thomson ne peut pas l'expliquer.",
    ruConclT:"Avec le modèle de Thomson, aucune particule ne rebondit. Or Geiger et Marsden en ont observé : 1 sur quelques milliers. Le modèle de Thomson est réfuté. Passe à l'atome de Rutherford pour voir s'il explique l'observation.",
    ruHypOk:"Ta prédiction correspond au résultat de ce modèle.", ruHypNo:"Le résultat ne correspond pas à ta prédiction : c'est justement ce qui fait avancer la science. Qu'est-ce qui l'explique ?",
    ruLimits:"Le modèle de Rutherford pose un nouveau problème : selon la physique classique, un électron qui tourne autour du noyau devrait rayonner de l'énergie et tomber sur lui en une fraction de seconde. Et il n'explique pas les raies des spectres. Ce sera la question de Bohr (1913) : va voir le modèle de Bohr dans l'espace Explorer.",
    ruSave:"Enregistrer dans mon carnet de laboratoire", ruSaved:"Enregistré dans ton carnet", ruNotes:"Mon carnet de laboratoire",
    ruModel:"Simulation calculée : les comptages utilisent la formule de diffusion de Rutherford (une seule collision, noyau ponctuel) avec la vraie épaisseur et la vraie densité de la feuille. Les trajectoires dessinées sont agrandies et illustratives. Les déviations multiples et l'écran des électrons sont négligés.",
    invTitle:"Enquêtes historiques sur l'atome", invRuth:"Rutherford", invBohr:"Bohr",
    bhIntro:"Après Rutherford, une énigme reste entière : la lumière émise par les atomes. Mène l'enquête de Niels Bohr (1913) sur l'atome le plus simple, l'hydrogène.",
    bhObs:"Quand on fait passer une décharge électrique dans de l'hydrogène gazeux et qu'on décompose sa lumière avec un prisme, on n'obtient pas un arc-en-ciel continu, mais seulement quatre raies colorées visibles, toujours aux mêmes endroits.",
    bhObsSpec:"Spectre observé de l'hydrogène", bhQ:"Pourquoi l'hydrogène n'émet-il que certaines couleurs, toujours les mêmes ?",
    bhHypQ:"Quelle hypothèse pourrait l'expliquer ?", bhH_any:"L'électron peut avoir n'importe quelle énergie", bhH_quant:"L'électron ne peut avoir que certaines énergies bien précises", bhH_temp:"Les couleurs dépendent de la température du gaz",
    bhModeEmit:"L'électron redescend (émission)", bhModeAbs:"Envoyer de la lumière (absorption)", bhSceneA:"Atome d'hydrogène de Bohr et échelle des niveaux d'énergie", bhLevel:"Niveau",
    bhLadder:"Niveaux d'énergie de l'électron", bhHintEmit:"Touche un niveau sur l'échelle : vers le haut, l'électron reçoit de l'énergie ; vers le bas, il en rend sous forme de lumière. Trouve les sauts qui donnent les quatre raies observées.",
    bhPh:"Énergie de la lumière envoyée", bhShine:"Éclairer l'atome", bhGround:"Revenir au niveau 1",
    bhDown:"L'électron passe du niveau {a} au niveau {b} et émet un photon de {e} eV, de longueur d'onde {l} nm.", bhVis:"C'est de la lumière visible : une raie apparaît dans ton spectre.", bhUV:"C'est de l'ultraviolet, invisible à l'œil (série de Lyman).", bhIR:"C'est de l'infrarouge, invisible à l'œil (série de Paschen ou au-delà).",
    bhUp:"Pour monter du niveau {a} au niveau {b}, l'électron doit recevoir exactement {e} eV.", bhAbs:"Absorbé ! Ce photon avait exactement l'énergie nécessaire : l'électron monte du niveau {a} au niveau {b}.",
    bhPass:"Rien ne se passe : l'énergie du photon ne correspond à aucun saut possible. L'atome ne prend pas « un peu » d'énergie : c'est tout ou rien.", bhIon:"Le photon a assez d'énergie pour arracher l'électron : l'atome est ionisé (H⁺). On le remet dans son état initial.",
    bhMySpec:"Ton spectre", bhCount:"Raies visibles retrouvées : {n} sur 4.", bhInvis:"Sauts invisibles à l'œil : {x}.",
    bhConcl:"L'électron de l'hydrogène ne peut occuper que des niveaux d'énergie précis : son énergie est quantifiée. Chaque raie correspond à un saut entre deux niveaux, et l'énergie du photon émis est exactement la différence entre ces niveaux. Les quatre raies visibles sont les sauts vers le niveau 2 (série de Balmer).",
    bhLimits:"Le modèle de Bohr marche parfaitement pour l'hydrogène, mais pas pour les atomes à plusieurs électrons ; il n'explique ni l'intensité des raies ni leur structure fine. Sommerfeld l'améliore (orbites elliptiques), puis la mécanique quantique remplace les orbites par des orbitales : va comparer ces modèles dans l'espace Explorer.",
    bhModel:"Valeurs calculées : énergies de l'hydrogène Eₙ = −13,6 eV/n² et longueurs d'onde λ = hc/ΔE (656, 486, 434 et 410 nm, conformes aux mesures). Le dessin des orbites n'est pas à l'échelle ; le modèle de Bohr lui-même est un modèle historique, dépassé par le modèle quantique.",
    mjN_dalton:"Dalton", mjN_thomson:"Thomson", mjN_rutherford:"Rutherford", mjN_bohr:"Bohr", mjN_sommerfeld:"Sommerfeld", mjN_quantum:"Quantique",
    invWi:"Et si… ?",
    invMj:"Parcours des modèles", mjIntro:"De Dalton au modèle quantique : chaque modèle a expliqué des observations, puis une nouvelle expérience a montré ses limites. Parcours les étapes, réponds à chaque question, et ouvre chaque modèle dans l'espace Explorer.",
    mjSee:"Voir ce modèle en 3D", mjIdea:"Le modèle :", mjEx:"Ce qu'il explique :", mjLim:"Ses limites :", mjPrev:"Précédent", mjNext:"Suivant",
    mjRight:"Exact.", mjWrong:"Pas tout à fait : la bonne réponse est encadrée en vert.",
    mjEnd:"Un modèle scientifique n'est pas « vrai » ou « faux » : il est utile dans un domaine, et on le remplace ou le perfectionne quand de nouvelles observations l'exigent. Les modèles de Bohr et même de Dalton servent encore, chacun à sa place.",
    mjNote:"Aucune image de l'atome n'est une photographie : ce sont des modèles. Les dates sont celles des publications principales.",
    g3Ball:"Boules et bâtons", g3Sticks:"Bâtonnets", g3Space:"Compact (van der Waals)", g3Wire:"Filaire", g3Reset:"Réinitialiser", g3Center:"Recentrer", g3Auto:"Rotation auto",
    g3ZoomIn:"Zoomer", g3ZoomOut:"Dézoomer", g3Loading:"Chargement du moteur 3D…",
    g3Hint:"Un doigt ou la souris : tourner · deux doigts ou la molette : zoomer · deux doigts ou clic droit : déplacer · touche un atome ou une liaison pour l'examiner.",
    g3Fallback:"Affichage 3D simplifié : ce navigateur ne permet pas la 3D avancée (WebGL).",
    g3Bonds:"{n} liaison(s) dont {h} avec l'hydrogène", g3Lp:"{n} doublet(s) non liant(s)", g3Shape:"géométrie autour de cet atome", g3Sheet:"Voir la fiche de l'élément",
    g3HOn:"Atome d'hydrogène, lié à un atome de {x}.", g3BondO1:"liaison simple", g3BondO2:"liaison double", g3BondO3:"liaison triple", g3Len:"longueur de référence ≈ {d} Å",
    g3Close:"Désélectionner", g3Model:"Positions calculées par un modèle simplifié (VSEPR) : les angles et les longueurs affichés sont approchés ; les longueurs de référence sont des valeurs moyennes usuelles.",
    labChem:"Chimie", ceTitle:"Laboratoire de chimie",
    ceIntro:"Première expérience : l'estérification. Choisis un acide et un alcool, observe quelles liaisons se rompent et se forment, puis règle les conditions et suis la réaction dans le temps.",
    ceEster:"Estérification", ceHydro:"Hydrolyse de l'ester", ceAcid:"Acide carboxylique", ceAlc:"Alcool", ceCls1:"primaire", ceCls2:"secondaire", ceCls3:"tertiaire",
    ceProduct:"Ester obtenu",
    ceOdor_rum:"odeur de rhum", ceOdor_varnish:"odeur fruitée de solvant (vernis à ongles, colles)", ceOdor_banana:"odeur de banane", ceOdor_pineapple:"odeur d'ananas", ceOdor_apple:"odeur de pomme", ceOdor_pear:"odeur de poire", ceOdor_solvent:"odeur de solvant",
    ceBondsH:"Liaisons rompues, liaisons formées", ceBondsHint:"Bilan des liaisons (et non le mécanisme réel, détaillé plus bas). Fais glisser le curseur pour examiner chaque étape.",
    ceStep1:"Les liaisons C–OH de l'acide et O–H de l'alcool se rompent", ceStep2:"L'eau se forme : OH de l'acide + H de l'alcool", ceStep3:"Une liaison C–O nouvelle relie les deux parties : l'ester",
    ceAnimate:"Animer", ceScrub:"Étape de la transformation", ceBroken:"liaison rompue", ceFormed:"liaison formée", ce18:"oxygène marqué ¹⁸O",
    ceMark:"Marquer l'oxygène de l'alcool",
    ce18txt:"Expérience historique : si l'oxygène de l'alcool est un isotope lourd, ¹⁸O, on le retrouve dans l'ester et jamais dans l'eau. C'est la preuve que l'eau se forme avec le OH de l'acide.",
    ceCondH:"Conditions de l'expérience", cePcold:"À froid, sans catalyseur", cePreflux:"Reflux + catalyseur", cePexcess:"Excès d'alcool", cePdry:"Eau éliminée", cePhyd:"Hydrolyse",
    ceTemp:"Température", ceReflux:"chauffage à reflux", ceNacid:"Acide", ceNalc:"Alcool", ceNester:"Ester", ceNwater:"Eau",
    ceCat:"Catalyseur H⁺ (quelques gouttes d'acide sulfurique)", ceDry:"Éliminer l'eau au fur et à mesure",
    cePredQ:"Ta prédiction : à la fin, quelle part du réactif limitant aura réagi ?", ceY_low:"moins de 30 %", ceY_mid:"entre 30 et 80 %", ceY_high:"plus de 80 %",
    ceRun:"Lancer la réaction", ceResetBtn:"Revenir au début",
    ceMicroH:"Vue microscopique du mélange", ceEsterW:"ester", ceWater:"eau",
    ceMicroHint:"Chaque point est une molécule. Un éclair blanc marque une réaction. À l'équilibre, des molécules continuent de réagir dans les deux sens : l'équilibre est dynamique.",
    ceGraphH:"Quantité d'ester en fonction du temps", ceTotal:"réaction totale", ceEqLine:"état d'équilibre", ceNe:"ester formé", ceTime:"temps",
    ceYield:"rendement", ceHydRate:"ester hydrolysé", ceKis:"",
    ceStateTotal:"L'eau étant éliminée, la réaction devient pratiquement totale.", ceStateEq:"Équilibre atteint : Qr = K, la composition ne change plus.", ceStateFwd:"Qr < K : le système évolue dans le sens de la formation de l'ester.", ceStateBack:"Qr > K : le système évolue dans le sens de l'hydrolyse.",
    ceFinal:"État final : {y} % du réactif limitant a réagi.", ceNotYet:"En 10 heures, cet état n'est pas encore atteint : la réaction est lente dans ces conditions.", cePredNo:"Ce n'était pas ta prédiction : cherche ce qui limite la réaction.",
    cePrim:"Avec un alcool primaire et un mélange équimolaire, le rendement plafonne vers 67 %, quelle que soit la température ou la présence de catalyseur.",
    ceSec:"Avec un alcool secondaire, le rendement plafonne vers 60 % (mélange équimolaire).", ceTert:"Avec un alcool tertiaire, le rendement est très faible (quelques pour cent) : ces alcools donnent surtout d'autres réactions.",
    ceKeys:"À retenir : l'estérification est lente, limitée (équilibre) et pratiquement athermique. Chauffer et ajouter un catalyseur l'accélèrent sans changer l'état final ; un excès d'un réactif ou l'élimination de l'eau augmentent le rendement. L'hydrolyse de l'ester conduit au même état d'équilibre.",
    ceProfileH:"Profil énergétique", ceReact:"acide + alcool", ceProd:"ester + eau", ceEaNo:"sans catalyseur", ceEaCat:"avec catalyseur",
    ceProfileTxt:"Le catalyseur abaisse la barrière d'énergie (énergie d'activation) : la réaction va plus vite. Mais il ne change ni les réactifs ni les produits, donc ni l'état d'équilibre. Réactifs et produits ont presque la même énergie (ΔH ≈ 0) : la température change très peu l'équilibre.",
    ceMechH:"Pour aller plus loin : le mécanisme (catalyse acide)",
    ceMech1:"L'ion H⁺ se fixe sur l'oxygène du groupe C=O de l'acide : le carbone devient plus attractif pour les électrons.",
    ceMech2:"L'oxygène de l'alcool, porteur de doublets non liants, attaque ce carbone (addition nucléophile).",
    ceMech3:"Un proton passe d'un oxygène à l'autre, puis une molécule d'eau se détache.",
    ceMech4:"L'ion H⁺ est libéré : l'ester est formé et le catalyseur est régénéré.",
    ceSafety:"Expérience virtuelle. Au laboratoire, l'acide sulfurique concentré est très corrosif et les alcools sont inflammables : blouse, lunettes, gants, et chauffage à reflux sous la conduite d'un professeur.",
    ceModel:"Modèle simplifié : vitesse proportionnelle aux quantités de réactifs, constante d'équilibre K = 4 (alcool primaire), 2,25 (secondaire) ou environ 0,003 (tertiaire), effet de la température par la loi d'Arrhenius. Les durées sont des ordres de grandeur, pas des mesures.",
    chTab:"En chaîne", chGo:"Voir la réaction en chaîne", chOtherTree:"Autre chaîne",
    chIntro:"Une fission libère 2 ou 3 neutrons. Chacun peut provoquer une nouvelle fission… ou se perdre. Règle les conditions, fais ta prédiction, puis suis la chaîne génération après génération.",
    chScen:"Scénarios", chSub:"Sous-critique", chCrit:"Critique", chSuper:"Surcritique",
    chFuel:"Matériau fissile", chMod:"Modérateur (ralentit les neutrons)", chModWater:"eau", chModGraph:"graphite", chModNone:"aucun",
    chSize:"Taille du cœur", chRods:"Barres de contrôle enfoncées",
    chReg_sub:"sous-critique : la chaîne s'éteint", chReg_crit:"critique : la chaîne se maintient", chReg_super:"surcritique : la chaîne s'amplifie",
    chKdef:"k = nombre moyen de neutrons d'une fission qui provoquent à leur tour une fission. k < 1 : chaque génération est plus petite ; k = 1 : elle reste stable ; k > 1 : elle grandit.",
    chFate:"Devenir d'un neutron", chT_fis:"nouvelle fission", chT_leak:"fuite hors du cœur", chT_cap:"capturé par les barres", chT_abs:"absorbé sans fission",
    chPredQ:"Ta prédiction : avec ces réglages, la réaction va…", chOut_dies:"s'éteindre", chOut_steady:"se maintenir", chOut_grows:"s'emballer",
    chStart:"Démarrer", chResume:"Reprendre", chPause:"Pause", chAgain:"Recommencer", chGenShort:"génération", chReset:"Nouvel essai",
    chTreeH:"Arbre de propagation (vue microscopique)", chTreeHint:"Une seule chaîne, partie d'une fission : chaque point rouge est une fission, chaque trait un neutron. Touche une fission pour remonter sa lignée.",
    chFollow:"Suivre cette fission", chFollowTxt:"Fission de la génération {g} : en doré, la lignée de neutrons qui l'a déclenchée depuis la première fission.",
    chTreeDied:"Cette chaîne-là s'est arrêtée tôt : même quand k > 1, une chaîne isolée peut s'éteindre par hasard. Relance pour voir une autre histoire.",
    chGraphH:"Nombre de fissions par génération (vue globale)", chGraphHint:"Échelle logarithmique, départ : 100 fissions (ligne pointillée). Garde une courbe pour comparer plusieurs scénarios.",
    chGen:"générations", chFisGen:"fissions (dernière génération)", chFisTot:"fissions au total", chEnergy:"énergie libérée",
    chKeep:"Garder cette courbe", chClear:"Effacer les comparaisons",
    chRes_dies:"La réaction s'est éteinte.", chRes_steady:"La réaction s'est maintenue à peu près constante.", chRes_grows:"La réaction s'est amplifiée.",
    chPredOk:"Ta prédiction était juste.", chPredNo:"Ce n'était pas ta prédiction : regarde la valeur de k pour comprendre.",
    chRunaway:"Un milliard de fissions en quelques générations : sans contrôle, l'énergie libérée deviendrait énorme. C'est ce que les barres de contrôle et la conception du réacteur empêchent.",
    chCond:"Pour entretenir la chaîne il faut : un matériau fissile, assez de matière (sinon trop de neutrons s'échappent : c'est la masse critique), des neutrons ralentis par un modérateur pour l'uranium faiblement enrichi, et peu de pertes (fuites, captures).",
    chDelayed:"Dans un vrai réacteur, environ 0,7 % des neutrons sont émis avec un retard de quelques secondes : c'est ce qui laisse le temps aux barres de contrôle d'agir. Un réacteur de centrale ne peut pas exploser comme une bombe, qui exige un matériau très enrichi rassemblé en un instant.",
    chModel:"Simulation simplifiée : générations successives et probabilités choisies pour l'enseignement, pas des mesures. Dans la réalité les générations se chevauchent et durent de 10⁻⁸ à 10⁻⁴ seconde.",
    nbTab:"Noyau", nbIntro:"Construis un noyau nucléon par nucléon : ajoute ou retire des protons (rouges) et des neutrons (gris), fais-le tourner, puis observe sa composition, sa stabilité et son énergie.",
    nbPresets:"Exemples", nbProtons:"protons", nbNeutrons:"neutrons", nbAddP:"Ajouter un proton", nbRemP:"Retirer un proton", nbAddN:"Ajouter un neutron", nbRemN:"Retirer un neutron",
    nbQuarks:"Voir les quarks", nbZoom:"Zoom", nbQuarksHeavy:"Les quarks s'affichent pour les noyaux jusqu'à 60 nucléons.",
    nbQuarksNote:"Chaque proton = 2 quarks u + 1 quark d (charge +1) ; chaque neutron = 1 quark u + 2 quarks d (charge 0). Rouge, vert, bleu : la « charge de couleur » de l'interaction forte, qui colle les quarks entre eux.",
    nbDrag:"Fais tourner le noyau du doigt. Les nucléons sont dessinés côte à côte, couche après couche.",
    nbMsgP:"{a} → {b} : changer le nombre de protons change l'élément chimique.", nbMsgN:"Toujours {b} : changer le nombre de neutrons donne un autre isotope ({x}).",
    nbNeutron1:"neutron libre", nbEmpty:"Ajoute un proton ou un neutron pour commencer.",
    nbFreeN:"Un neutron seul n'est pas un élément : libre, il se désintègre en proton en ≈ 10 minutes.", nbNoZ:"Sans proton, pas d'élément : des neutrons seuls ne restent pas liés.",
    nbUnbound:"Non lié : ces nucléons ne tiennent pas ensemble.", nbDripN:"Non lié : un neutron s'échapperait aussitôt (trop de neutrons).", nbDripP:"Non lié : un proton s'échapperait aussitôt (trop de protons).",
    nbStable:"✓ Stable, présent dans la nature", nbNatRadio:"☢ Radioactif, mais présent dans la nature (très longue demi-vie)", nbRadio:"☢ Radioactif — désintégration probable :",
    nbMassNum:"nombre de masse A", nbCharge:"charge du noyau", nbB:"énergie de liaison", nbBA:"liaison par nucléon", nbDefect:"défaut de masse", nbMassNuc:"masse du noyau",
    nbEmc2:"Le noyau pèse moins lourd que ses protons et neutrons séparés : cette masse manquante (défaut de masse) est l'énergie qui les lie, selon E = Δm·c² (1 u ≈ 931,5 MeV).",
    nbModel:"Représentation pédagogique : un vrai noyau n'est pas un tas de billes rigides. Les nucléons y sont flous et en mouvement permanent (mécanique quantique). Stabilité : modèle simplifié (données mesurées quand elles sont connues, formule de Weizsäcker sinon).",
    bcTitle:"Rapprocher les deux noyaux", bcForces:"Deux forces s'affrontent : la répulsion électrique entre noyaux positifs, qui agit de loin, et l'interaction forte, très intense mais de portée minuscule (≈ 1 fm). Il faut s'approcher assez près pour que l'interaction forte l'emporte.",
    bcGraph:"Énergie potentielle selon la distance entre les noyaux", bcBarrierShort:"barrière", bcTurn:"rebond", bcStrong:"interaction forte", bcAxisR:"distance (fm)",
    bcEnergy:"Énergie de la collision", bcTemp:"agitation d'un gaz à", bcMK:"{x} millions de degrés", bcGK:"{x} milliards de degrés",
    bcSun:"Cœur du Soleil", bcGiant:"Étoile géante", bcIter:"Réacteur ITER", bcLab:"Accélérateur",
    bcProb:"Probabilité de franchir la barrière (effet tunnel)", bcAbove:"assez d'énergie pour passer par-dessus",
    bcGas:"Dans un gaz à cette température, les noyaux les plus rapides aident : environ 1 collision sur {n} aboutit à une fusion.",
    bcCollide:"Lancer une collision", bc1000:"1 000 collisions dans ce gaz",
    bcResBounce:"Répulsion électrique : les noyaux rebondissent. Pas de fusion cette fois.", bcResOver:"Assez d'énergie pour passer par-dessus la barrière : fusion !", bcResFuse:"Effet tunnel réussi : les noyaux ont traversé la barrière. Fusion !",
    bcStats:"Résultat : {k} fusion(s) sur {n} collisions.",
    bcPP:"p + p : en plus, un proton doit se transformer en neutron (interaction faible). La réaction devient des milliards de milliards de fois plus rare : c'est pour cela que le Soleil brûle lentement, pendant environ 10 milliards d'années.",
    bcTriple:"Triple alpha : deux noyaux d'hélium se rencontrent d'abord (le béryllium 8 formé ne vit qu'un instant), puis un troisième doit arriver presque aussitôt. Calcul fait ici pour les deux premiers.",
    bcCollisionNote:"Une collision n'est pas une fusion : le plus souvent, les noyaux se repoussent. Dans une étoile ou un réacteur, il faut à la fois une température énorme, une forte densité et un bon confinement pour que les fusions soient assez nombreuses.",
    bcModel:"Modèle simplifié : répulsion électrique + effet tunnel (approximation WKB). Les probabilités réelles dépendent aussi de l'interaction forte entre ces noyaux précis : ce sont des ordres de grandeur.",
    bcNeutron:"Le neutron n'a pas de charge : il n'est pas repoussé, il n'y a pas de barrière électrique à franchir.",
    rxRunFusion:"Lancer la fusion", rxRunFission:"Lancer la fission", rxRunDecay:"Observer", rxSeeAtom:"Voir cet atome",
    rxEmc2:"Les produits sont un peu plus légers que les réactifs : cette masse disparue Δm est devenue de l'énergie, selon E = mc² (1 u ≈ 931,5 MeV).",
    rxEmc2Endo:"Les produits sont plus lourds que les réactifs : il faut fournir de l'énergie, cette réaction n'en libère pas.",
    rxBarrier:"Pour fusionner, deux noyaux (tous deux positifs) doivent vaincre leur répulsion : il faut des températures de plusieurs millions de degrés, comme au cœur du Soleil.",
    rxUnbound:"Ce noyau ne peut pas exister : il n'y a pas assez de protons, ou trop de nucléons d'un seul type, pour que la force nucléaire les retienne.",
    rxEndo:"Réaction imaginée (calcul par le noyau composé, estimation) : elle absorbe de l'énergie au lieu d'en libérer. Au-delà du fer, la fusion ne rapporte plus d'énergie.",
    rxHypo:"Réaction imaginée : le résultat montré est le « noyau composé » formé par tous les nucléons réunis (estimation). En réalité, il peut aussi éjecter des particules.",
    rxFission:"Les 2 ou 3 neutrons libérés peuvent casser d'autres noyaux : c'est la réaction en chaîne, contrôlée dans les centrales nucléaires. En tout (avec la désintégration des fragments), une fission libère environ 200 MeV. Énergie estimée par la formule de Weizsäcker.",
    rx_pp:"Première étape de la fusion dans le Soleil : deux protons forment un deutérium ; un proton se change en neutron en émettant un positon et un neutrino.",
    rx_dp:"Deuxième étape dans le Soleil : le deutérium capte un proton et forme de l'hélium 3, en émettant un rayon gamma.",
    rx_he3he3:"Dernière étape de la chaîne proton-proton : deux hélium 3 forment un hélium 4 et rendent deux protons. Le Soleil transforme ainsi 600 millions de tonnes d'hydrogène par seconde.",
    rx_dt:"Fusion deutérium-tritium : la réaction visée par le réacteur expérimental ITER, car c'est la plus facile à obtenir sur Terre.",
    rx_dd:"Fusion de deux deutériums : l'une des deux voies possibles, qui donne de l'hélium 3 et un neutron.",
    rx_3a:"Réaction « triple alpha » : dans les étoiles géantes, trois noyaux d'hélium forment un noyau de carbone. Le carbone de ton corps a été fabriqué ainsi.",
    rx_li7p:"Première réaction nucléaire provoquée avec un accélérateur (Cockcroft et Walton, 1932) : un proton casse le lithium 7 en deux noyaux d'hélium.",
    rx_ca:"Dans les étoiles, le carbone capte un noyau d'hélium et devient de l'oxygène : l'origine de l'oxygène que tu respires.",
    use_c14:"Utile pour dater les restes d'êtres vivants jusqu'à environ 50 000 ans.",
    use_h3:"Le tritium sert de combustible pour la fusion et dans certains marquages lumineux.",
    use_k40:"Présent naturellement dans les bananes et dans notre corps : nous sommes tous un peu radioactifs.",
    use_co60:"Utilisé en radiothérapie et pour stériliser le matériel médical.",
    use_i131:"Utilisé en médecine pour traiter certaines maladies de la thyroïde.",
    use_cs137:"Produit par la fission ; on en a retrouvé après les accidents de Tchernobyl et de Fukushima.",
    use_f18:"Émetteur de positons utilisé en imagerie médicale (TEP) pour repérer les cellules très actives.",
    use_rn222:"Gaz radioactif naturel qui s'échappe de certains sols et peut s'accumuler dans les maisons mal aérées.",
    use_ra226:"Étudié par Marie et Pierre Curie, qui l'ont découvert en 1898.",
    use_u238:"L'uranium le plus abondant ; sa désintégration très lente permet de dater les roches les plus anciennes.",
    use_pu239:"Fabriqué dans les réacteurs nucléaires ; il est lui-même fissile.",
    labAtom:"L'atome", labTable:"Le tableau", labTitle2:"Labo du tableau périodique", labIntro2:"Huit enquêtes pour découvrir les familles d'éléments et ce qui les relie : utilise le tableau, la recherche ou le curseur pour te déplacer.", labAll2:"★ Tu as percé les secrets du tableau périodique !",
    nrgTitle:"Énergie du noyau : formation et désintégration", nrgPerNucleon:"nucléon", nrgSingle:"Un seul proton : il n'y a rien à lier, donc pas d'énergie de liaison.",
    nrgUnbound:"La formule indique que ce noyau ne peut pas tenir ensemble : trop de protons ou de neutrons pour la force nucléaire.",
    nrgExplain:"C'est l'énergie de liaison : l'énergie libérée quand ces protons et ces neutrons s'assemblent pour former le noyau (et qu'il faudrait fournir pour les séparer).",
    nrgChemA:"C'est environ", nrgChemB:"fois l'énergie d'une liaison chimique ordinaire (environ 4 eV) : voilà pourquoi l'énergie nucléaire est si puissante.",
    nrgMeasured:"Valeur mesurée.", nrgEstim:"Estimation par la formule de Weizsäcker (précise à environ 1 %).", nrgEstimLight:"Estimation par la formule de Weizsäcker : peu précise pour les noyaux légers.",
    nrgCurve:"Énergie de liaison par nucléon selon la masse A. Le fer et le nickel sont au sommet : ce sont les noyaux les plus liés. Fusionner des noyaux légers (dans le Soleil) ou casser des noyaux lourds (dans les centrales) rapproche du sommet et libère de l'énergie.",
    nrgForm:"Former le noyau", nrgDecay:"Observer la désintégration",
    nrgStable:"Ce noyau est stable : il ne se désintègre pas.", nrgRandom:"Le moment exact d'une désintégration est imprévisible : on ne connaît que la demi-vie, le temps au bout duquel la moitié des noyaux se sont transformés.",
    dec_bminus:"Désintégration β⁻ : un neutron se transforme en proton, et le noyau éjecte un électron et un antineutrino. L'élément gagne un numéro (Z + 1).",
    dec_bplus:"Désintégration β⁺ : un proton se transforme en neutron, et le noyau éjecte un positon (antiélectron) et un neutrino. L'élément perd un numéro (Z − 1).",
    dec_alpha:"Désintégration α : le noyau éjecte une particule α, un noyau d'hélium 4 (2 protons et 2 neutrons). L'élément perd deux numéros (Z − 2) et sa masse diminue de 4.",
    labTab:"Labo", labTitle:"Labo de l'atome", labIntro:"Huit petites expériences. Pour chacune : fais d'abord ta prédiction, puis manipule l'atome pour vérifier, et découvre l'explication.",
    labList:"Toutes les activités", labQ:"Ta prédiction", labGo:"Faire l'expérience", labExp:"Expérience", labNow:"Atome affiché",
    labObs:"Observation", labReached:"Objectif atteint !", labPredOk:"Ta prédiction était juste. Bravo !", labPredNo:"Ta prédiction ne correspondait pas — c'est ainsi qu'on apprend. La bonne réponse était",
    labWhy:"Pourquoi ?", labNext:"Activité suivante", labRedo:"Refaire", labAll:"★ Tu as réussi toutes les activités du labo de l'atome !",
    play:"Reprendre", pause:"Pause", speedLab:"Vitesse", realScale:"Vraie échelle", saveImg:"Image",
    realNote:"Noyau réduit 100 fois : presque tout l'atome est du vide. Zoome au maximum pour le retrouver. Même ainsi, il reste encore 20 à 200 fois trop gros : en réalité, si l'atome avait la taille d'un stade, le noyau serait une bille au centre.",
    mOrbital:"Orbitales", orbSub:"Sous-couche", orbOne:"Orbitale", phasePlus:"signe +", phaseMinus:"signe −",
    cOrbital:"chaque orbitale est une région où l'électron a de fortes chances d'être détecté : plus les points sont serrés, plus c'est probable. Les deux couleurs donnent le signe de la fonction d'onde ; entre elles, les zones vides sont des nœuds, où la probabilité est nulle. Formes calculées pour l'atome d'hydrogène, utilisées ici comme modèle pour tous les atomes.",
    mEdu:"Vue pédagogique", mThomson:"Thomson 1904", mRutherford:"Rutherford 1911", mBohr:"Bohr 1913", mSommerfeld:"Sommerfeld 1916", mQuantum:"Quantique 1926",
    cEdu:"une orbite colorée par sous-couche (s, p, d, f), pratique pour compter les électrons. Ce ne sont pas de vraies trajectoires : le modèle quantique en donne une image plus fidèle.",
    cThomson:"une sphère de charge positive où sont incrustés les électrons (« pudding aux raisins »). Abandonné en 1911 : il n'explique pas le rebond de particules alpha sur une feuille d'or (expérience de Geiger et Marsden).",
    cRutherford:"presque toute la masse est dans un noyau minuscule, autour duquel tournent les électrons. Limite : un électron en orbite devrait rayonner et tomber sur le noyau. Échelle non respectée : le noyau est 10\u00a0000 à 100\u00a0000 fois plus petit que l'atome.",
    cBohr:"les électrons occupent des couches d'énergie fixée (K, L, M…) et sautent de l'une à l'autre en absorbant ou en émettant de la lumière. Explique le spectre de l'hydrogène, mais échoue pour les atomes à plusieurs électrons.",
    cSommerfeld:"Bohr complété par des orbites elliptiques, une forme par sous-couche, le noyau occupant un foyer. Explique mieux certaines raies (structure fine), mais garde l'idée fausse de trajectoires.",
    cQuantum:"(Schrödinger) l'électron n'a pas de trajectoire. Chaque point est une position où il pourrait être détecté : les zones denses sont les plus probables. Image simplifiée ici : un nuage sphérique par couche.",
    atomicNumber:"numéro atomique",
    states:{gaz:"gazeux",liquide:"liquide",solide:"solide"},
  },
  get en() { return __cqT("core-217", "en", 11); },
  get ar() { return __cqT("core-217", "ar", 11); },
};
const ST_ADJ = { fr:{gaz:"gazeux",liquide:"liquide",solide:"solide"}, get en() { return __cqT("core-217", "en", 12); }, get ar() { return __cqT("core-217", "ar", 12); } };
const NM = (Z,lang)=> lang==="ar" ? EL_AR[Z-1] : lang==="en" ? EL_EN[Z-1] : ELEMENTS[Z-1][1];
const T3 = (lang,fr,en,ar)=> lang==="ar" ? ar : lang==="en" ? en : fr;
const SY = (Z)=> ELEMENTS[Z-1][0];

/* ===================== VERSION ARABE (i18n) ===================== */
const EL_AR = ["الهيدروجين","الهيليوم","الليثيوم","البيريليوم","البورون","الكربون","النيتروجين","الأكسجين","الفلور","النيون","الصوديوم","المغنيسيوم","الألمنيوم","السيليكون","الفوسفور","الكبريت","الكلور","الأرغون","البوتاسيوم","الكالسيوم","السكانديوم","التيتانيوم","الفاناديوم","الكروم","المنغنيز","الحديد","الكوبالت","النيكل","النحاس","الزنك","الغاليوم","الجرمانيوم","الزرنيخ","السيلينيوم","البروم","الكريبتون","الروبيديوم","السترونشيوم","الإيتريوم","الزركونيوم","النيوبيوم","الموليبدينوم","التكنيشيوم","الروثينيوم","الروديوم","البلاديوم","الفضة","الكادميوم","الإنديوم","القصدير","الأنتيمون","التيلوريوم","اليود","الزينون","السيزيوم","الباريوم","اللانثانم","السيريوم","البراسيوديميوم","النيوديميوم","البروميثيوم","الساماريوم","اليوروبيوم","الغادولينيوم","التيربيوم","الديسبروسيوم","الهولميوم","الإربيوم","الثوليوم","الإتيربيوم","اللوتيشيوم","الهافنيوم","التانتالوم","التنغستن","الرينيوم","الأوزميوم","الإيريديوم","البلاتين","الذهب","الزئبق","الثاليوم","الرصاص","البزموت","البولونيوم","الأستاتين","الرادون","الفرانسيوم","الراديوم","الأكتينيوم","الثوريوم","البروتكتينيوم","اليورانيوم","النبتونيوم","البلوتونيوم","الأمريسيوم","الكوريوم","البركيليوم","الكاليفورنيوم","الأينشتاينيوم","الفيرميوم","المندليفيوم","النوبيليوم","اللورنسيوم","الرذرفورديوم","الدوبنيوم","السيبورجيوم","البوريوم","الهاسيوم","المايتنريوم","الدارمشتاتيوم","الرونتجينيوم","الكوبرنيسيوم","النيهونيوم","الفليروفيوم","الموسكوفيوم","الليفرموريوم","التينيسين","الأوغانيسون"];

const USAGE_AR = {
  1:"وقود الصواريخ وخلايا الوقود",2:"نفخ البالونات وتبريد أجهزة الرنين المغناطيسي",
  3:"بطاريات الهواتف والسيارات الكهربائية",4:"السبائك الخفيفة في صناعة الطيران والفضاء",
  5:"الزجاج المقاوم للحرارة (بايركس) والمنظّفات",6:"كل المادة الحية، من الألماس إلى الغرافيت، والفولاذ",
  7:"الأسمدة وحفظ الأغذية",8:"التنفّس واللحام والطب",
  9:"معجون الأسنان والطلاءات غير اللاصقة (تفلون)",10:"لافتات النيون المضيئة",
  11:"ملح الطعام وإنارة المدن",12:"السبائك الخفيفة والألعاب النارية",
  13:"العلب والطائرات والتغليف",14:"الرقائق الإلكترونية والزجاج",
  15:"الأسمدة وأعواد الثقاب",16:"صناعة المطّاط وحمض الكبريتيك",
  17:"تعقيم الماء ومبيّض الغسيل",18:"المصابيح واللحام المحمي",
  19:"الأسمدة وعمل العضلات السليم",20:"العظام والأسنان والإسمنت والطباشير",
  22:"الزراعات الطبية والطائرات",23:"الفولاذ القوي جدًا للأدوات",
  24:"الطلاء بالكروم والفولاذ المقاوم للصدأ",25:"أنواع الفولاذ القوية وبعض البطاريات",
  26:"الفولاذ والبناء وهيموغلوبين الدم",27:"المغناطيسات القوية والبطاريات",
  28:"العملات المعدنية والفولاذ المقاوم للصدأ",29:"الأسلاك الكهربائية والسباكة",
  30:"الجلفنة المانعة للصدأ والبطاريات",31:"مصابيح LED وأشباه الموصلات",
  32:"الألياف الضوئية والإلكترونيات",33:"أشباه الموصلات (وسمٌّ شهير)",
  34:"الخلايا الشمسية وآلات النسخ",35:"مثبّطات اللهب والتصوير الفوتوغرافي",
  36:"بعض الإضاءات والليزر",37:"الساعات الذرّية",38:"اللون الأحمر في الألعاب النارية",
  47:"المجوهرات والمرايا والتصوير",48:"البطاريات القابلة للشحن",
  50:"اللحام وعلب الصفيح",51:"السبائك وبعض أشباه الموصلات",
  53:"المطهّر وصحة الغدة الدرقية",54:"مصابيح السيارات الأمامية والتخدير",
  55:"الساعات الذرّية التي تُعرّف الثانية",56:"التصوير الطبي للمعدة (الأشعة السينية)",
  74:"خيوط المصابيح وأدوات القطع",78:"المجوهرات والمحوّلات الحفّازة",
  79:"المجوهرات والإلكترونيات والاحتياطيات المالية",80:"موازين الحرارة القديمة وبعض المصابيح",
  82:"بطاريات السيارات والحماية من الأشعة السينية",83:"بعض أدوية المعدة",
  84:"مصدر حرارة لبعض المسبارات الفضائية",86:"غاز مشعّ يجب الحذر منه في المنازل",
  88:"قديمًا الدهانات المضيئة (شديد الإشعاع)",92:"وقود محطّات الطاقة النووية",
  94:"المفاعلات ومسبارات الفضاء البعيد",
};

const SAVANTS_AR = {
  1:"حدّد «الهواء القابل للاشتعال» عام 1766.",
  2:"رُصد في الشمس قبل أن يُكتشف على الأرض.",
  7:"عزل النيتروجين عام 1772.",
  8:"أطلق عليه اسم «الأكسجين» وأسّس الكيمياء الحديثة.",
  11:"عُزل بالتحليل الكهربائي عام 1807.",
  15:"أول عنصر يكتشفه شخص معروف (1669).",
  17:"كيميائي اكتشف الأكسجين أيضًا.",
  19:"عُزل بالتحليل الكهربائي، مثل الصوديوم.",
  20:"عُزل بالتحليل الكهربائي عام 1808.",
  43:"أول عنصر يُصنَع بالكامل بيد الإنسان.",
  53:"اكتُشف مصادفةً من الأعشاب البحرية (1811).",
  84:"سُمّي تكريمًا لبولندا (1898).",
  88:"أحدث نشاطه الإشعاعي ثورة في العلم.",
  92:"سُمّي على اسم كوكب أورانوس (1789).",
  94:"رائد العناصر الاصطناعية.",
};

const NAMED_AFTER_AR = {
  64:"يوهان غادولين",96:"ماري وبيير كوري",
  99:"ألبرت أينشتاين",100:"إنريكو فيرمي",101:"ديمتري مندليف",
  102:"ألفريد نوبل",103:"إرنست لورنس",104:"إرنست رذرفورد",106:"غلين سيبورغ",
  107:"نيلز بور",109:"ليزه مايتنر",111:"فيلهلم رونتغن",
  112:"نيكولاس كوبرنيكوس",118:"يوري أوغانيسيان",
};

const DANGER_AR = {
  4:"غبار سامّ.",9:"شديد التآكل والتفاعل.",17:"غاز مهيّج وسامّ.",
  33:"سامّ — سمٌّ تاريخي.",35:"مآكل ومهيّج.",48:"سامّ للكليتين.",
  55:"يتفاعل بعنف مع الماء.",80:"سامّ — أبخرة خطِرة.",
  82:"سامّ — يؤثّر على الجهاز العصبي.",84:"مشعّ للغاية.",85:"شديد الإشعاع.",
  86:"غاز مشعّ — خطر على الرئتين.",87:"مشعّ للغاية.",88:"عالي الإشعاع.",
  92:"مشعّ وسامّ.",94:"مشعّ وشديد السمّية.",
};

/* ===================== Géographie & intérêt technologique ===================== */
const GEO = {
  3:{fr:"Australie, Chili, Argentine et Chine (le « triangle du lithium »)",get en() { return __cqT("core-217", "en", 13); },get ar() { return __cqT("core-217", "ar", 13); }},
  5:{fr:"Turquie et États-Unis",get en() { return __cqT("core-217", "en", 14); },get ar() { return __cqT("core-217", "ar", 14); }},
  6:{fr:"Chine, Mozambique, Madagascar (graphite)",get en() { return __cqT("core-217", "en", 15); },get ar() { return __cqT("core-217", "ar", 15); }},
  13:{fr:"Guinée, Australie et Chine (bauxite)",get en() { return __cqT("core-217", "en", 16); },get ar() { return __cqT("core-217", "ar", 16); }},
  14:{fr:"Chine surtout, à partir du sable et du quartz",get en() { return __cqT("core-217", "en", 17); },get ar() { return __cqT("core-217", "ar", 17); }},
  15:{fr:"Maroc (l'essentiel des réserves mondiales), Chine, États-Unis",get en() { return __cqT("core-217", "en", 18); },get ar() { return __cqT("core-217", "ar", 18); }},
  19:{fr:"Canada, Russie, Biélorussie (potasse)",get en() { return __cqT("core-217", "en", 19); },get ar() { return __cqT("core-217", "ar", 19); }},
  22:{fr:"Australie, Afrique du Sud, Chine",get en() { return __cqT("core-217", "en", 20); },get ar() { return __cqT("core-217", "ar", 20); }},
  24:{fr:"Afrique du Sud et Kazakhstan",get en() { return __cqT("core-217", "en", 21); },get ar() { return __cqT("core-217", "ar", 21); }},
  25:{fr:"Afrique du Sud, Gabon, Australie",get en() { return __cqT("core-217", "en", 22); },get ar() { return __cqT("core-217", "ar", 22); }},
  26:{fr:"Australie, Brésil, Chine",get en() { return __cqT("core-217", "en", 23); },get ar() { return __cqT("core-217", "ar", 23); }},
  27:{fr:"République démocratique du Congo (plus des deux tiers du monde)",get en() { return __cqT("core-217", "en", 24); },get ar() { return __cqT("core-217", "ar", 24); }},
  28:{fr:"Indonésie, Philippines, Russie",get en() { return __cqT("core-217", "en", 25); },get ar() { return __cqT("core-217", "ar", 25); }},
  29:{fr:"Chili, Pérou et République démocratique du Congo",get en() { return __cqT("core-217", "en", 26); },get ar() { return __cqT("core-217", "ar", 26); }},
  30:{fr:"Chine, Pérou, Australie",get en() { return __cqT("core-217", "en", 27); },get ar() { return __cqT("core-217", "ar", 27); }},
  31:{fr:"Chine (sous-produit de l'aluminium)",get en() { return __cqT("core-217", "en", 28); },get ar() { return __cqT("core-217", "ar", 28); }},
  32:{fr:"Chine, Russie",get en() { return __cqT("core-217", "en", 29); },get ar() { return __cqT("core-217", "ar", 29); }},
  39:{fr:"Chine (terres rares)",get en() { return __cqT("core-217", "en", 30); },get ar() { return __cqT("core-217", "ar", 30); }},
  41:{fr:"Brésil (à lui seul près de 90 % du monde)",get en() { return __cqT("core-217", "en", 31); },get ar() { return __cqT("core-217", "ar", 31); }},
  42:{fr:"Chine, Chili, Pérou",get en() { return __cqT("core-217", "en", 32); },get ar() { return __cqT("core-217", "ar", 32); }},
  46:{fr:"Russie et Afrique du Sud",get en() { return __cqT("core-217", "en", 33); },get ar() { return __cqT("core-217", "ar", 33); }},
  47:{fr:"Mexique, Pérou, Chine",get en() { return __cqT("core-217", "en", 34); },get ar() { return __cqT("core-217", "ar", 34); }},
  50:{fr:"Chine, Indonésie, Myanmar",get en() { return __cqT("core-217", "en", 35); },get ar() { return __cqT("core-217", "ar", 35); }},
  51:{fr:"Chine surtout",get en() { return __cqT("core-217", "en", 36); },get ar() { return __cqT("core-217", "ar", 36); }},
  53:{fr:"Chili et Japon",get en() { return __cqT("core-217", "en", 37); },get ar() { return __cqT("core-217", "ar", 37); }},
  60:{fr:"Chine surtout (terres rares)",get en() { return __cqT("core-217", "en", 38); },get ar() { return __cqT("core-217", "ar", 38); }},
  73:{fr:"République démocratique du Congo et Rwanda (le coltan)",get en() { return __cqT("core-217", "en", 39); },get ar() { return __cqT("core-217", "ar", 39); }},
  74:{fr:"Chine très majoritairement",get en() { return __cqT("core-217", "en", 40); },get ar() { return __cqT("core-217", "ar", 40); }},
  78:{fr:"Afrique du Sud (la grande majorité du monde)",get en() { return __cqT("core-217", "en", 41); },get ar() { return __cqT("core-217", "ar", 41); }},
  79:{fr:"Chine, Australie, Russie, et plusieurs pays d'Afrique (Ghana, Mali…)",get en() { return __cqT("core-217", "en", 42); },get ar() { return __cqT("core-217", "ar", 42); }},
  80:{fr:"Chine surtout",get en() { return __cqT("core-217", "en", 43); },get ar() { return __cqT("core-217", "ar", 43); }},
  92:{fr:"Kazakhstan, Canada, Namibie — et le Niger, grand producteur africain",get en() { return __cqT("core-217", "en", 44); },get ar() { return __cqT("core-217", "ar", 44); }},
};

const TECH = {
  2:{fr:"indispensable pour refroidir les aimants supraconducteurs (IRM, accélérateurs)",get en() { return __cqT("core-217", "en", 45); },get ar() { return __cqT("core-217", "ar", 45); }},
  3:{fr:"le cœur des batteries — pilier de la transition énergétique",get en() { return __cqT("core-217", "en", 46); },get ar() { return __cqT("core-217", "ar", 46); }},
  5:{fr:"fibres ultra-résistantes et contrôle des réacteurs nucléaires",get en() { return __cqT("core-217", "en", 47); },get ar() { return __cqT("core-217", "ar", 47); }},
  9:{fr:"électrolytes des batteries au lithium et polymères techniques",get en() { return __cqT("core-217", "en", 48); },get ar() { return __cqT("core-217", "ar", 48); }},
  14:{fr:"la base de toute l'électronique et des panneaux solaires",get en() { return __cqT("core-217", "en", 49); },get ar() { return __cqT("core-217", "ar", 49); }},
  15:{fr:"engrais — clé de la sécurité alimentaire mondiale",get en() { return __cqT("core-217", "en", 50); },get ar() { return __cqT("core-217", "ar", 50); }},
  22:{fr:"aérospatiale et implants biomédicaux",get en() { return __cqT("core-217", "en", 51); },get ar() { return __cqT("core-217", "ar", 51); }},
  26:{fr:"l'acier — colonne vertébrale de l'industrie et du bâtiment",get en() { return __cqT("core-217", "en", 52); },get ar() { return __cqT("core-217", "ar", 52); }},
  27:{fr:"batteries des véhicules électriques (avec de réels enjeux éthiques)",get en() { return __cqT("core-217", "en", 53); },get ar() { return __cqT("core-217", "ar", 53); }},
  29:{fr:"l'électrification : réseaux, moteurs, énergies renouvelables",get en() { return __cqT("core-217", "en", 54); },get ar() { return __cqT("core-217", "ar", 54); }},
  31:{fr:"semi-conducteurs avancés (5G, LED, radars)",get en() { return __cqT("core-217", "en", 55); },get ar() { return __cqT("core-217", "ar", 55); }},
  32:{fr:"fibres optiques et optique infrarouge",get en() { return __cqT("core-217", "en", 56); },get ar() { return __cqT("core-217", "ar", 56); }},
  39:{fr:"lasers, supraconducteurs et écrans",get en() { return __cqT("core-217", "en", 57); },get ar() { return __cqT("core-217", "ar", 57); }},
  41:{fr:"aciers haute performance pour oléoducs et aéronautique",get en() { return __cqT("core-217", "en", 58); },get ar() { return __cqT("core-217", "ar", 58); }},
  47:{fr:"meilleur conducteur électrique — électronique et solaire",get en() { return __cqT("core-217", "en", 59); },get ar() { return __cqT("core-217", "ar", 59); }},
  53:{fr:"imagerie médicale et désinfection",get en() { return __cqT("core-217", "en", 60); },get ar() { return __cqT("core-217", "ar", 60); }},
  60:{fr:"aimants permanents puissants : moteurs électriques, éoliennes",get en() { return __cqT("core-217", "en", 61); },get ar() { return __cqT("core-217", "ar", 61); }},
  73:{fr:"condensateurs miniatures des smartphones",get en() { return __cqT("core-217", "en", 62); },get ar() { return __cqT("core-217", "ar", 62); }},
  74:{fr:"outils de coupe et applications à très haute température",get en() { return __cqT("core-217", "en", 63); },get ar() { return __cqT("core-217", "ar", 63); }},
  78:{fr:"catalyse, pots catalytiques et piles à hydrogène",get en() { return __cqT("core-217", "en", 64); },get ar() { return __cqT("core-217", "ar", 64); }},
  79:{fr:"contacts électroniques fiables et réserve de valeur",get en() { return __cqT("core-217", "en", 65); },get ar() { return __cqT("core-217", "ar", 65); }},
  92:{fr:"énergie nucléaire — électricité bas-carbone",get en() { return __cqT("core-217", "en", 66); },get ar() { return __cqT("core-217", "ar", 66); }},
};

const GEO_QUIZ = [
  {z:27, fr:"la République démocratique du Congo", get en() { return __cqT("core-217", "en", 67); }, get ar() { return __cqT("core-217", "ar", 67); }},
  {z:41, fr:"le Brésil", get en() { return __cqT("core-217", "en", 68); }, get ar() { return __cqT("core-217", "ar", 68); }},
  {z:78, fr:"l'Afrique du Sud", get en() { return __cqT("core-217", "en", 69); }, get ar() { return __cqT("core-217", "ar", 69); }},
  {z:15, fr:"le Maroc", get en() { return __cqT("core-217", "en", 70); }, get ar() { return __cqT("core-217", "ar", 70); }},
  {z:92, fr:"le Niger", get en() { return __cqT("core-217", "en", 71); }, get ar() { return __cqT("core-217", "ar", 71); }},
  {z:29, fr:"le Chili", get en() { return __cqT("core-217", "en", 72); }, get ar() { return __cqT("core-217", "ar", 72); }},
  {z:13, fr:"la Guinée", get en() { return __cqT("core-217", "en", 73); }, get ar() { return __cqT("core-217", "ar", 73); }},
];

/* ===================== Définitions essentielles ===================== */
const DEFINITIONS = [
  { id:"electron",
    term:{fr:"Électron",get en() { return __cqT("core-217", "en", 74); },get ar() { return __cqT("core-217", "ar", 74); }},
    def:{fr:"Particule élémentaire de charge négative qui entoure le noyau. La façon dont les électrons remplissent les couches détermine les propriétés chimiques de l'atome.",
         get en() { return __cqT("core-217", "en", 75); },
         get ar() { return __cqT("core-217", "ar", 75); }} },
  { id:"proton",
    term:{fr:"Proton",get en() { return __cqT("core-217", "en", 76); },get ar() { return __cqT("core-217", "ar", 76); }},
    def:{fr:"Particule de charge positive située dans le noyau. Le nombre de protons (le numéro atomique Z) définit l'identité même de l'élément.",
         get en() { return __cqT("core-217", "en", 77); },
         get ar() { return __cqT("core-217", "ar", 77); }} },
  { id:"neutron",
    term:{fr:"Neutron",get en() { return __cqT("core-217", "en", 78); },get ar() { return __cqT("core-217", "ar", 78); }},
    def:{fr:"Particule sans charge électrique, elle aussi dans le noyau. Elle stabilise le noyau, et son nombre distingue les isotopes d'un même élément.",
         get en() { return __cqT("core-217", "en", 79); },
         get ar() { return __cqT("core-217", "ar", 79); }} },
  { id:"quark",
    term:{fr:"Quark",get en() { return __cqT("core-217", "en", 80); },get ar() { return __cqT("core-217", "ar", 80); }},
    def:{fr:"Constituant encore plus petit : chaque proton et chaque neutron est formé de trois quarks (up et down). C'est l'un des plus petits composants connus de la matière.",
         get en() { return __cqT("core-217", "en", 81); },
         get ar() { return __cqT("core-217", "ar", 81); }} },
  { id:"isotope",
    term:{fr:"Isotope",get en() { return __cqT("core-217", "en", 82); },get ar() { return __cqT("core-217", "ar", 82); }},
    def:{fr:"Atomes d'un même élément (même nombre de protons) mais avec un nombre de neutrons différent. Tu en fabriques en ajoutant ou retirant des neutrons avec les boutons + / −.",
         get en() { return __cqT("core-217", "en", 83); },
         get ar() { return __cqT("core-217", "ar", 83); }} },
  { id:"radioactivite",
    term:{fr:"Radioactivité",get en() { return __cqT("core-217", "en", 84); },get ar() { return __cqT("core-217", "ar", 84); }},
    def:{fr:"Propriété de certains noyaux instables qui se transforment en émettant un rayonnement. Un élément est dit radioactif lorsqu'il ne possède aucun isotope stable (repère ☢).",
         get en() { return __cqT("core-217", "en", 85); },
         get ar() { return __cqT("core-217", "ar", 85); }} },
  { id:"ion",
    term:{fr:"Ion",get en() { return __cqT("core-217", "en", 86); },get ar() { return __cqT("core-217", "ar", 86); }},
    def:{fr:"Atome qui a gagné ou perdu un ou plusieurs électrons ; il porte alors une charge électrique, positive ou négative.",
         get en() { return __cqT("core-217", "en", 87); },
         get ar() { return __cqT("core-217", "ar", 87); }} },
  { id:"molecule",
    term:{fr:"Molécule",get en() { return __cqT("core-217", "en", 88); },get ar() { return __cqT("core-217", "ar", 88); }},
    def:{fr:"Assemblage de plusieurs atomes liés ensemble, comme l'eau (H₂O), formée de deux hydrogènes et un oxygène.",
         get en() { return __cqT("core-217", "en", 89); },
         get ar() { return __cqT("core-217", "ar", 89); }} },
  { id:"demivie",
    term:{fr:"Demi-vie",get en() { return __cqT("core-217", "en", 90); },get ar() { return __cqT("core-217", "ar", 90); }},
    def:{fr:"Temps au bout duquel la moitié des noyaux radioactifs d'un échantillon se sont désintégrés. Elle va de fractions de seconde à des milliards d'années.",
         get en() { return __cqT("core-217", "en", 91); },
         get ar() { return __cqT("core-217", "ar", 91); }} },
];

/* ===================== Isotopes notables ===================== */
const NOTABLE_ISOTOPES = {
  1:{fr:"le deutérium (²H) et le tritium (³H, radioactif)",get en() { return __cqT("core-217", "en", 92); },get ar() { return __cqT("core-217", "ar", 92); }},
  2:{fr:"l'hélium-4 (très stable) et l'hélium-3 (rare)",get en() { return __cqT("core-217", "en", 93); },get ar() { return __cqT("core-217", "ar", 93); }},
  6:{fr:"le carbone-14, qui sert à dater les fossiles et les vestiges",get en() { return __cqT("core-217", "en", 94); },get ar() { return __cqT("core-217", "ar", 94); }},
  8:{fr:"l'oxygène-18, traceur précieux en climatologie",get en() { return __cqT("core-217", "en", 95); },get ar() { return __cqT("core-217", "ar", 95); }},
  17:{fr:"le chlore-35 et le chlore-37 (d'où sa masse ≈ 35,5)",get en() { return __cqT("core-217", "en", 96); },get ar() { return __cqT("core-217", "ar", 96); }},
  19:{fr:"le potassium-40, radioactif naturel, utile pour dater les roches",get en() { return __cqT("core-217", "en", 97); },get ar() { return __cqT("core-217", "ar", 97); }},
  26:{fr:"le fer-56, parmi les noyaux les plus stables de l'Univers",get en() { return __cqT("core-217", "en", 98); },get ar() { return __cqT("core-217", "ar", 98); }},
  27:{fr:"le cobalt-60, source de rayons gamma en radiothérapie",get en() { return __cqT("core-217", "en", 99); },get ar() { return __cqT("core-217", "ar", 99); }},
  38:{fr:"le strontium-90, produit lors des accidents nucléaires",get en() { return __cqT("core-217", "en", 100); },get ar() { return __cqT("core-217", "ar", 100); }},
  43:{fr:"le technétium-99m, le radio-isotope le plus utilisé en imagerie médicale",get en() { return __cqT("core-217", "en", 101); },get ar() { return __cqT("core-217", "ar", 101); }},
  53:{fr:"l'iode-131, employé pour soigner la thyroïde",get en() { return __cqT("core-217", "en", 102); },get ar() { return __cqT("core-217", "ar", 102); }},
  55:{fr:"le césium-137, marqueur des retombées nucléaires",get en() { return __cqT("core-217", "en", 103); },get ar() { return __cqT("core-217", "ar", 103); }},
  82:{fr:"le plomb-206, terme final de la désintégration de l'uranium",get en() { return __cqT("core-217", "en", 104); },get ar() { return __cqT("core-217", "ar", 104); }},
  86:{fr:"le radon-222, gaz radioactif issu du radium",get en() { return __cqT("core-217", "en", 105); },get ar() { return __cqT("core-217", "ar", 105); }},
  90:{fr:"le thorium-232, combustible nucléaire d'avenir",get en() { return __cqT("core-217", "en", 106); },get ar() { return __cqT("core-217", "ar", 106); }},
  92:{fr:"l'uranium-235 (fissile) et l'uranium-238 (le plus abondant)",get en() { return __cqT("core-217", "en", 107); },get ar() { return __cqT("core-217", "ar", 107); }},
  94:{fr:"le plutonium-239, utilisé dans les réacteurs",get en() { return __cqT("core-217", "en", 108); },get ar() { return __cqT("core-217", "ar", 108); }},
};

/* ===================== Abondances naturelles & demi-vies ===================== */
/* Abondances naturelles des isotopes : data/isotopes.js (NATURAL_ABUND), source unique partagée avec le jeu. */

/* Demi-vies d'isotopes notables (clé « Z-A »), valeurs arrondies. */
const HALF_LIFE = {
  "1-3":   {fr:"≈ 12,3 ans", get en() { return __cqT("core-217", "en", 109); }, get ar() { return __cqT("core-217", "ar", 109); }},
  "6-14":  {fr:"≈ 5\u00a0700 ans", get en() { return __cqT("core-217", "en", 110); }, get ar() { return __cqT("core-217", "ar", 110); }},
  "9-18":  {fr:"≈ 110 minutes", get en() { return __cqT("core-217", "en", 111); }, get ar() { return __cqT("core-217", "ar", 111); }},
  "15-32": {fr:"≈ 14,3 jours", get en() { return __cqT("core-217", "en", 112); }, get ar() { return __cqT("core-217", "ar", 112); }},
  "19-40": {fr:"≈ 1,25 milliard d'années", get en() { return __cqT("core-217", "en", 113); }, get ar() { return __cqT("core-217", "ar", 113); }},
  "27-60": {fr:"≈ 5,27 ans", get en() { return __cqT("core-217", "en", 114); }, get ar() { return __cqT("core-217", "ar", 114); }},
  "38-90": {fr:"≈ 28,8 ans", get en() { return __cqT("core-217", "en", 115); }, get ar() { return __cqT("core-217", "ar", 115); }},
  "43-99": {fr:"≈ 211\u00a0000 ans (son état excité, le technétium-99m, ne dure que ≈ 6 heures)", get en() { return __cqT("core-217", "en", 116); }, get ar() { return __cqT("core-217", "ar", 116); }},
  "43-98": {fr:"≈ 4,2 millions d'années", get en() { return __cqT("core-217", "en", 117); }, get ar() { return __cqT("core-217", "ar", 117); }},
  "61-145":{fr:"≈ 17,7 ans", get en() { return __cqT("core-217", "en", 118); }, get ar() { return __cqT("core-217", "ar", 118); }},
  "53-131":{fr:"≈ 8 jours", get en() { return __cqT("core-217", "en", 119); }, get ar() { return __cqT("core-217", "ar", 119); }},
  "85-210":{fr:"≈ 8,1 heures", get en() { return __cqT("core-217", "en", 120); }, get ar() { return __cqT("core-217", "ar", 120); }},
  "87-223":{fr:"≈ 22 minutes", get en() { return __cqT("core-217", "en", 121); }, get ar() { return __cqT("core-217", "ar", 121); }},
  "89-227":{fr:"≈ 21,8 ans", get en() { return __cqT("core-217", "en", 122); }, get ar() { return __cqT("core-217", "ar", 122); }},
  "91-231":{fr:"≈ 32 800 ans", get en() { return __cqT("core-217", "en", 123); }, get ar() { return __cqT("core-217", "ar", 123); }},
  "93-237":{fr:"≈ 2,14 millions d'années", get en() { return __cqT("core-217", "en", 124); }, get ar() { return __cqT("core-217", "ar", 124); }},
  "94-244":{fr:"≈ 80 millions d'années", get en() { return __cqT("core-217", "en", 125); }, get ar() { return __cqT("core-217", "ar", 125); }},
  "95-243":{fr:"≈ 7 370 ans", get en() { return __cqT("core-217", "en", 126); }, get ar() { return __cqT("core-217", "ar", 126); }},
  "96-247":{fr:"≈ 15,6 millions d'années", get en() { return __cqT("core-217", "en", 127); }, get ar() { return __cqT("core-217", "ar", 127); }},
  "97-247":{fr:"≈ 1 380 ans", get en() { return __cqT("core-217", "en", 128); }, get ar() { return __cqT("core-217", "ar", 128); }},
  "98-251":{fr:"≈ 900 ans", get en() { return __cqT("core-217", "en", 129); }, get ar() { return __cqT("core-217", "ar", 129); }},
  "100-257":{fr:"≈ 100 jours", get en() { return __cqT("core-217", "en", 130); }, get ar() { return __cqT("core-217", "ar", 130); }},
  "55-137":{fr:"≈ 30 ans", get en() { return __cqT("core-217", "en", 131); }, get ar() { return __cqT("core-217", "ar", 131); }},
  "84-210":{fr:"≈ 138 jours", get en() { return __cqT("core-217", "en", 132); }, get ar() { return __cqT("core-217", "ar", 132); }},
  "86-222":{fr:"≈ 3,8 jours", get en() { return __cqT("core-217", "en", 133); }, get ar() { return __cqT("core-217", "ar", 133); }},
  "88-226":{fr:"≈ 1\u00a0600 ans", get en() { return __cqT("core-217", "en", 134); }, get ar() { return __cqT("core-217", "ar", 134); }},
  "90-232":{fr:"≈ 14 milliards d'années", get en() { return __cqT("core-217", "en", 135); }, get ar() { return __cqT("core-217", "ar", 135); }},
  "92-235":{fr:"≈ 704 millions d'années", get en() { return __cqT("core-217", "en", 136); }, get ar() { return __cqT("core-217", "ar", 136); }},
  "92-238":{fr:"≈ 4,47 milliards d'années", get en() { return __cqT("core-217", "en", 137); }, get ar() { return __cqT("core-217", "ar", 137); }},
  "94-239":{fr:"≈ 24\u00a0100 ans", get en() { return __cqT("core-217", "en", 138); }, get ar() { return __cqT("core-217", "ar", 138); }},
  "95-241":{fr:"≈ 432 ans", get en() { return __cqT("core-217", "en", 139); }, get ar() { return __cqT("core-217", "ar", 139); }},
};

const FAMILY_POOL = [
  { key:"alcalin",    fr:"métal alcalin",          get en() { return __cqT("core-217", "en", 140); },          get ar() { return __cqT("core-217", "ar", 140); } },
  { key:"alcalino",   fr:"métal alcalino-terreux", get en() { return __cqT("core-217", "en", 141); },  get ar() { return __cqT("core-217", "ar", 141); } },
  { key:"halogene",   fr:"halogène",               get en() { return __cqT("core-217", "en", 142); },               get ar() { return __cqT("core-217", "ar", 142); } },
  { key:"noble",      fr:"gaz noble",              get en() { return __cqT("core-217", "en", 143); },             get ar() { return __cqT("core-217", "ar", 143); } },
  { key:"transition", fr:"métal de transition",    get en() { return __cqT("core-217", "en", 144); },      get ar() { return __cqT("core-217", "ar", 144); } },
];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function genProtons(lang) {
  const Z = rnd(1, 40);
  return {
    prompt: T3(lang, `Construis un atome qui possède ${Z} protons.`,
      `Build an atom that has ${Z} protons.`, `ابنِ ذرّة تحتوي على ${Z} بروتونًا.`),
    hint: T3(lang, `Le nombre de protons définit l'élément : ici, c'est ${NM(Z,lang)} (${SY(Z)}).`,
      `The number of protons defines the element: here it's ${NM(Z,lang)} (${SY(Z)}).`,
      `عدد البروتونات يحدّد العنصر: هنا هو ${NM(Z,lang)} (${SY(Z)}).`),
    check: (z) => z === Z,
  };
}
function genNeutrons(lang) {
  const Z = rnd(1, 30);
  const n = Z + pick([0, 0, 1, 1, 2, 3]);
  return {
    prompt: T3(lang, `Construis le noyau de ${NM(Z,lang)} : ${Z} protons et ${n} neutrons.`,
      `Build the nucleus of ${NM(Z,lang)}: ${Z} protons and ${n} neutrons.`,
      `ابنِ نواة ${NM(Z,lang)}: ${Z} بروتونًا و${n} نيوترونًا.`),
    hint: T3(lang, `Place-toi sur ${NM(Z,lang)} (Z=${Z}), puis ajuste les neutrons avec les boutons + / −.`,
      `Go to ${NM(Z,lang)} (Z=${Z}), then adjust the neutrons with the + / − buttons.`,
      `اذهب إلى ${NM(Z,lang)} (Z=${Z})، ثم اضبط النيوترونات بالزرّين + / −.`),
    check: (z, neu) => z === Z && neu === n,
  };
}
function genElectrons(lang) {
  const sub = pick(["valence", "full", "shells", "ion", "quantum"]);
  if (sub === "quantum") {
    // Atomes réguliers (sans exception de Klechkowski) jusqu'à Xe ; plusieurs Z valides sont acceptés si les quatre nombres coïncident.
    const pool = [];
    for (let z = 1; z <= 54; z++) if (!isConfigException(z)) pool.push(z);
    const Z = pick(pool);
    const t = lastElectron(Z, 0);
    const letter = SUB_LETTER[t.l];
    const nums = `n = ${t.n}, ℓ = ${t.l}, mℓ = ${mlStr(t.ml)}, ms = ${msStr(t.ms)}`;
    return {
      prompt: T3(lang, `Quel atome neutre a pour dernier électron : ${nums} ?`,
        `Which neutral atom has this last electron: ${nums}?`,
        `أيّ ذرّة متعادلة يكون إلكترونها الأخير: ${nums} ؟`),
      hint: T3(lang, `ℓ = ${t.l} correspond à une sous-couche ${letter} : c'est la sous-couche ${t.n}${letter}, et ce dernier électron est le n° ${t.k} de cette sous-couche. Ouvre « Cases quantiques » pour vérifier.`,
        `ℓ = ${t.l} is a ${letter} subshell: here ${t.n}${letter}, and this last electron is number ${t.k} of that subshell. Open "Orbital boxes" to check.`,
        `ℓ = ${t.l} غلاف فرعي ${letter}: هنا ${t.n}${letter}، وهذا الإلكترون الأخير هو رقم ${t.k} في هذا الغلاف الفرعي. افتح «الخانات الكمّية» للتحقق.`),
      check: (z, neu, ch) => ch === 0 && sameQuantum(lastElectron(z, 0), t),
    };
  }
  if (sub === "ion") {
    const [Z, q] = pick(COMMON_IONS);
    const k = Math.abs(q);
    const ion = SY(Z) + chargeSup(q);
    const eFr = `${k} électron${k > 1 ? "s" : ""}`;
    const eEn = `${k} electron${k > 1 ? "s" : ""}`;
    const eAr = k === 1 ? "إلكترونًا واحدًا" : k === 2 ? "إلكترونين" : `${k} إلكترونات`;
    return {
      ion: true,
      prompt: T3(lang, `Construis l'ion ${ion} (${NM(Z,lang)}).`,
        `Build the ion ${ion} (${NM(Z,lang)}).`,
        `ابنِ الأيون ${ion} (${NM(Z,lang)}).`),
      hint: q > 0
        ? T3(lang, `Place-toi sur ${NM(Z,lang)} (Z=${Z}), puis retire ${eFr} avec le bouton − de la ligne Électrons : un cation a perdu des électrons.`,
            `Go to ${NM(Z,lang)} (Z=${Z}), then remove ${eEn} with the − button on the Electrons line: a cation has lost electrons.`,
            `اذهب إلى ${NM(Z,lang)} (Z=${Z})، ثم أزِل ${eAr} بالزرّ − في سطر الإلكترونات: الكاتيون فقد إلكترونات.`)
        : T3(lang, `Place-toi sur ${NM(Z,lang)} (Z=${Z}), puis ajoute ${eFr} avec le bouton + de la ligne Électrons : un anion a gagné des électrons.`,
            `Go to ${NM(Z,lang)} (Z=${Z}), then add ${eEn} with the + button on the Electrons line: an anion has gained electrons.`,
            `اذهب إلى ${NM(Z,lang)} (Z=${Z})، ثم أضِف ${eAr} بالزرّ + في سطر الإلكترونات: الأنيون اكتسب إلكترونات.`),
      check: (z, neu, ch) => z === Z && ch === q,
    };
  }
  if (sub === "valence") {
    const v = rnd(1, 8);
    return {
      prompt: T3(lang, `Construis un atome neutre avec ${v} électron${v>1?"s":""} sur sa couche externe.`,
        `Build a neutral atom with ${v} electron${v>1?"s":""} in its outer shell.`,
        `ابنِ ذرّة متعادلة بها ${v} إلكترونًا في غلافها الخارجي.`),
      hint: T3(lang, `La couche externe est la dernière de la configuration (K, L, M…).`,
        `The outer shell is the last one in the configuration (K, L, M…).`,
        `الغلاف الخارجي هو الأخير في التوزيع (K، L، M…).`),
      check: (z) => { const sh = shellsFor(z); return sh[sh.length - 1] === v; },
    };
  }
  if (sub === "full") {
    const o = pick([["K", 0, 2], ["L", 1, 8], ["M", 2, 18]]);
    return {
      prompt: T3(lang, `Sature complètement la couche ${o[0]} (${o[2]} électrons).`,
        `Completely fill shell ${o[0]} (${o[2]} electrons).`,
        `املأ الغلاف ${o[0]} بالكامل (${o[2]} إلكترونًا).`),
      hint: T3(lang, `Atteins l'élément où cette couche atteint sa capacité maximale.`,
        `Reach the element where this shell reaches its maximum capacity.`,
        `صِل إلى العنصر الذي يبلغ فيه هذا الغلاف سعته القصوى.`),
      check: (z) => { const sh = shellsFor(z); return sh[o[1]] === o[2]; },
    };
  }
  const k = rnd(1, 4);
  return {
    prompt: T3(lang, `Construis un atome avec exactement ${k} couche${k>1?"s":""} électronique${k>1?"s":""}.`,
      `Build an atom with exactly ${k} electron shell${k>1?"s":""}.`,
      `ابنِ ذرّة لها ${k} أغلفة إلكترونية بالضبط.`),
    hint: T3(lang, `Le nombre de couches occupées correspond en général au numéro de période.`,
      `The number of occupied shells usually matches the period number.`,
      `عدد الأغلفة المملوءة يساوي عادةً رقم الدور.`),
    check: (z) => shellsFor(z).length === k,
  };
}
function genFamilles(lang) {
  const f = pick(FAMILY_POOL);
  return {
    prompt: T3(lang, `Amène-toi sur un ${f.fr}.`, `Go to a ${f.en}.`, `اذهب إلى ${f.ar}.`),
    hint: T3(lang, `Repère la couleur de cette famille dans le tableau périodique.`,
      `Spot this family's colour in the periodic table.`,
      `لاحظ لون هذه العائلة في الجدول الدوري.`),
    check: (z) => catOf(z) === f.key,
  };
}
function genProprietes(lang) {
  const sub = pick(["state", "state", "mass"]);
  if (sub === "state") {
    const st = pick(["gaz", "liquide", "solide"]);
    return {
      prompt: T3(lang, `Trouve un élément ${ST_ADJ.fr[st]} à 25 °C.`,
        `Find an element that is ${ST_ADJ.en[st]} at 25 °C.`,
        `جِد عنصرًا ${ST_ADJ.ar[st]} عند 25 °م.`),
      hint: st === "liquide"
        ? T3(lang, `Il n'y en a que deux dans tout le tableau…`,
            `There are only two in the whole table…`, `لا يوجد سوى عنصرين في الجدول كلّه…`)
        : T3(lang, `Regarde la pastille d'état dans la fiche de l'élément.`,
            `Look at the state dot in the element's card.`, `انظر إلى نقطة الحالة في بطاقة العنصر.`),
      check: (z) => ELDATA[z - 1][5] === st,
    };
  }
  const Z = rnd(1, 30);
  const m = ELDATA[Z - 1][0];
  return {
    prompt: T3(lang, `Trouve l'élément dont la masse molaire est proche de ${m} u.`,
      `Find the element whose molar mass is close to ${m} u.`,
      `جِد العنصر الذي كتلته الذرّية قريبة من ${m} u.`),
    hint: T3(lang, `Compare les masses molaires affichées dans le tableau.`,
      `Compare the molar masses shown in the table.`, `قارن الكتل المولية المعروضة في الجدول.`),
    check: (z) => z === Z,
  };
}
function genUsages(lang) {
  const sub = pick(["usage", "usage", "savant", "named", "geo", "antiquite"]);
  if (sub === "usage") {
    const Z = pick(Object.keys(USAGE).map(Number));
    return {
      prompt: T3(lang, `Quel élément correspond à cet usage : « ${USAGE[Z]} » ? Construis-le.`,
        `Which element matches this use: « ${USAGE_EN[Z]} »? Build it.`,
        `أيّ عنصر يوافق هذا الاستخدام: «${USAGE_AR[Z]}»؟ ابنِه.`),
      hint: T3(lang, `C'est ${NM(Z,lang)} (${SY(Z)}, Z=${Z}).`,
        `It's ${NM(Z,lang)} (${SY(Z)}, Z=${Z}).`, `إنه ${NM(Z,lang)} (${SY(Z)}، Z=${Z}).`),
      check: (z) => z === Z,
    };
  }
  if (sub === "savant") {
    const Z = pick(Object.keys(SAVANTS).map(Number));
    return {
      prompt: T3(lang, `Construis l'élément lié au savant : ${SAVANTS[Z][0]}.`,
        `Build the element linked to the scientist: ${SAVANTS[Z][0]}.`,
        `ابنِ العنصر المرتبط بالعالِم: ${SAVANTS[Z][0]}.`),
      hint: T3(lang, `${SAVANTS[Z][1]} Il s'agit de ${NM(Z,lang)}.`,
        `${SAVANTS_EN[Z]} It is ${NM(Z,lang)}.`, `${SAVANTS_AR[Z]} إنه ${NM(Z,lang)}.`),
      check: (z) => z === Z,
    };
  }
  if (sub === "named") {
    const Z = pick(Object.keys(NAMED_AFTER).map(Number));
    return {
      prompt: T3(lang, `Quel élément a été nommé en l'honneur de ${NAMED_AFTER[Z]} ? Construis-le.`,
        `Which element was named in honour of ${NAMED_AFTER_EN[Z]}? Build it.`,
        `أيّ عنصر سُمّي تكريمًا لـ ${NAMED_AFTER_AR[Z]}؟ ابنِه.`),
      hint: T3(lang, `Il s'agit de ${NM(Z,lang)} (${SY(Z)}, Z=${Z}).`,
        `It is ${NM(Z,lang)} (${SY(Z)}, Z=${Z}).`, `إنه ${NM(Z,lang)} (${SY(Z)}، Z=${Z}).`),
      check: (z) => z === Z,
    };
  }
  if (sub === "geo") {
    const g = pick(GEO_QUIZ);
    return {
      prompt: T3(lang, `Quel élément provient surtout de ${g.fr} ? Construis-le.`,
        `Which element comes mainly from ${g.en}? Build it.`,
        `أيّ عنصر يأتي أساسًا من ${g.ar}؟ ابنِه.`),
      hint: T3(lang, `Il s'agit de ${NM(g.z,lang)} (${SY(g.z)}, Z=${g.z}).`,
        `It is ${NM(g.z,lang)} (${SY(g.z)}, Z=${g.z}).`,
        `إنه ${NM(g.z,lang)} (${SY(g.z)}، Z=${g.z}).`),
      check: (z) => z === g.z,
    };
  }
  return {
    prompt: T3(lang, `Trouve un élément connu depuis l'Antiquité.`,
      `Find an element known since antiquity.`, `جِد عنصرًا معروفًا منذ العصور القديمة.`),
    hint: T3(lang, `Or, fer, cuivre, argent, plomb, étain, soufre, mercure… les Anciens les connaissaient déjà.`,
      `Gold, iron, copper, silver, lead, tin, sulfur, mercury… the Ancients already knew them.`,
      `الذهب، الحديد، النحاس، الفضة، الرصاص، القصدير، الكبريت، الزئبق… عرفها القدماء.`),
    check: (z) => ELDATA[z - 1][7] === "Connu depuis l'Antiquité",
  };
}
function genMixte(lang) {
  return pick([genProtons, genNeutrons, genElectrons, genFamilles, genProprietes, genUsages])(lang);
}
const CATEGORIES = [
  { id:"protons",   label:{fr:"Par protons",get en() { return __cqT("core-217", "en", 145); },get ar() { return __cqT("core-217", "ar", 145); }},     desc:{fr:"Le nombre qui définit l'élément",get en() { return __cqT("core-217", "en", 146); },get ar() { return __cqT("core-217", "ar", 146); }}, gen:genProtons },
  { id:"neutrons",  label:{fr:"Par neutrons",get en() { return __cqT("core-217", "en", 147); },get ar() { return __cqT("core-217", "ar", 147); }},   desc:{fr:"Construis des isotopes",get en() { return __cqT("core-217", "en", 148); },get ar() { return __cqT("core-217", "ar", 148); }}, gen:genNeutrons },
  { id:"electrons", label:{fr:"Par électrons",get en() { return __cqT("core-217", "en", 149); },get ar() { return __cqT("core-217", "ar", 149); }}, desc:{fr:"Couches, ions & nombres quantiques",get en() { return __cqT("core-217", "en", 150); },get ar() { return __cqT("core-217", "ar", 150); }}, gen:genElectrons },
  { id:"familles",  label:{fr:"Familles",get en() { return __cqT("core-217", "en", 151); },get ar() { return __cqT("core-217", "ar", 151); }},                 desc:{fr:"Alcalins, halogènes, gaz nobles…",get en() { return __cqT("core-217", "en", 152); },get ar() { return __cqT("core-217", "ar", 152); }}, gen:genFamilles },
  { id:"proprietes",label:{fr:"Propriétés",get en() { return __cqT("core-217", "en", 153); },get ar() { return __cqT("core-217", "ar", 153); }},               desc:{fr:"État, masse molaire…",get en() { return __cqT("core-217", "en", 154); },get ar() { return __cqT("core-217", "ar", 154); }}, gen:genProprietes },
  { id:"usages",    label:{fr:"Usages & savants",get en() { return __cqT("core-217", "en", 155); },get ar() { return __cqT("core-217", "ar", 155); }}, desc:{fr:"Vie réelle, origines, savants & hommages",get en() { return __cqT("core-217", "en", 156); },get ar() { return __cqT("core-217", "ar", 156); }}, gen:genUsages },
  { id:"mixte",     label:{fr:"Mixte",get en() { return __cqT("core-217", "en", 157); },get ar() { return __cqT("core-217", "ar", 157); }},                           desc:{fr:"Un peu de tout",get en() { return __cqT("core-217", "en", 158); },get ar() { return __cqT("core-217", "ar", 158); }}, gen:genMixte },
];
const catGen = (id) => (CATEGORIES.find((c) => c.id === id) || CATEGORIES[5]).gen;
const catLabel = (id, lang) => { const c = CATEGORIES.find((c) => c.id === id); return c ? c.label[lang] : ""; };

/* ===== Moyens de soutien (même numéro pour les 3 réseaux) ===== */
const SUPPORT = [
  { id: "wave",  label: "Wave",  kind: "tel", value: "+22788961209", display: "+227 88 96 12 09", color: "#1DC8FF", logo: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAIAAABt+uBvAAAI9klEQVR42u3ae7BXVRUH8O/ae5/zez/uvVwuIojQBZR0VCQQHB0Qe8z4JGfQRMfBaip7qM1EZoqJDdmMTanTmI6i+OiPpqEJLciyUSrAIAwJBBoQuARc7uv3/p3H3nv1B2K++rPfr7ns9eeZM/M75/Nbe+21zjk0ef0gXPz3EI7AATkgB+SAHJADckAOyIUDckAOyAE5IAfkgByQCwfkgByQA3JADsgBOSAX6v/lQphhDUiACGzBgBQAOSAAgDVQPuU7oGMYA+VBSK6XYQyEOOWBrKF0zpYGw7VPxG9u4GZV5Lu9mQv9hYspmeKgASHbeHXU5o8XrKF0Xr+1pfbgUnN4HzwJIlgLbdWMObm7nxE9EzhotjGP2grEFl6Ch46Wb7+MKwPIFslaZkskIIQdGVBTZ+YfWg8pYS2oPfWorSvcWkpmmr981A4eMalcVK+FzQasDRr1oFblQpfevS383XOUKcDaU3Kbl4rrFbNrUyxEd7Fj546di665pl6p3PmN27e8voWsZUV6x19gTRt3s5YDMcNosAUzpOLqiC0NCM+PonDLtjf2HR6Ijfhn37Ft27dbY8nzTP9BbtbaWKdbW4PYQvmUznFQR7NOmYLe+7fKtz4D5ZE1zWp17uT0OadlNr5d3XEkyHYUTKxFtrPw6KuU74KO21KGVCt1KJG2/Yea6571539W9Z4HY+zgUYqaDfIvPyPxxNWd4zsBWCC9o4+X/rq2awip+ggP94vOcRxHoxqIGUJxo1p94KZ417Zw/dPZbz6WuGKR6dtrtU1nxasH41vWVK+e7ncmcKDCa3ZHe4Zs0pemWjXH++T0WQCP6kbRWsoVw/W/0ru3iXE9tlGtfO+GXP0xHjoKEAO+xGuH9CsHrRIUG5tQnPaIQTDW9vdBCvDoBgKDBJcGIAlak0pAyOqPbhP5DspmYTQDxbQKms0gDArptO8nYm0AgGCO7GtT9rRyFyOBKFQfvwhSwhqAISQlU9ysgwQAIWhweGTSmVOuvPLazq7u4ZGSlBLMEMIOHIbRo71RFIKbVTXjovSSu7lUOoEC5hP7txCiXK7eteyuTZs2r1mzZtPGzdcvvn5kpCSlgPLssYPcqECqtpShFvZBQnKjklq6PLX0HlsaBghEAEspS6XyjZ+7ceXKldlsVmvd09OzevWzc+bMqVUq0k/Y8iDXKpCyLQuttY0iEVeG07fen/3SSq6WARCRNjqfyy1fvpyZjTFKqTiOlVL33nOv1oak4nrFDh0h6bWlTre4kyYQcWkgdfN30l94gOs1oVS9Vp89e05vby8zSykBKKWYef78BVN7e5thhKhh+w9BeaN9iZ1MIkhpS4OpxXeq6RciaGhtZs+eDcCenEiJiJlTqeR5550fhIEAzPE+kDgVMuhkHrGFlGLsROgYwJgxYz7UV/KJ49ZYEmQP7wO4LU9g2zTNk0AU8shxSPkux0e133yiIbBD/2rXLNYWIIaQHNRs6RikB0YQBh9pFAQBGFCe7e/jRg1Str4Mibb4QAgOA240IQRJ2vHmm0Qk3vNcVUpprd258x+JhM9ENmhw2IAQrS/Toi0lCGzJS1AiYbXOZDIbN24slUrvrjVjDDPv2rVr565dqVTaGkOJJPlJWG59FWpTkdaa8h3y9F4bBalU+tDBg6tWPSWEiONYa83MRPTwwz9pNuqe53EUyjOmU64DJm59nW5TkWYL5fuXLpKRacZGpXP3rVjx6h9f8X1fKaWUembVU08+vdrPFoJYS20TCxa3axZr61sNIY7cfcOE/a+N7SrsG2wMBvS1L94ybdpZr7+++bnnfzF5bLon5/UdLw1fcO34+1bZMBjtTxQ/8M+wDbzCiiXn3ty3JVnIlpup7/6h+cgjPxWSrZHLFo69Y66f9GR5WD8y49IXKJ3juiV1qmSQZFPyOj5/eNWDu7+s/W6jdcIjEF3+XLBhf3zrzMTPrvN1gw0jIQHTWHz+ixuKF2d1zZI4RTKIiM246OiW4oKazCmY2KCYpmmXxH9KNidfnN6aVlXJSiCGLOjSpOYB3XHpiVmDR2sG0XvujQCAI/IjkhJMRNqyIPiClEDT8IkNnQEBGJDPcQomZliGL2C5dUwtyiAGQoZPAGABMBQRmygvoS03DAoeVWMOGSQpTYiYFUgSAsu+gEdiMOKCR2lJA5HNSFLUIqP/+ZKWhLLmZVPTa2bnK5ovLKrfX1z8dI/fH9nnZ+W/f3aWSDw5M799Yde6eR0//0RhxdnZ605P/mZeR8YTgxEvnpB6eV6HBb46JbVtQeffL+tYNTOXUqRb1TOK1uTPnpqZ0+lNSIl5Xd60rFzY7XUlxPxuf3tFP3hO9qrTEvfvbmwt6cvG+tMycvOwPjevLhnj1S3u+Fjq7YZd0O0/MCPzw72NJVsrF3V6Pz43WzMsaFQAWUZW0br+sGn4ip7ErKL3VkX3ZuRV4xKR5S0j+rrxiR/saTy0t/H17dWNw3GnL/46HL9R0otOS5yVkxPT8uH9zWvHJ5qGP9Xj3zYlHVl8sts/IylC24okEi2oPr7A8ZBfG4y/cmZySlrcv6dR9MQdU1JbS3pn1RDQkxREyHtU9EgzC8LqvmBW0fv21HR/YP88FCUEjMW6Y+Hao+HaI+Hj+5uRhWhJGWpRWyGAtUfDiRkZMl46Fh2PbG9Wvtwf9YfmyQPNWyclX5pbeHlecUZOEVD0aN2xSDMvmZh8vi8INJ45EPgSc7u8KRl586RkE9wfWa8lS0x23LSsFT8jaCi0GUkvHo3eKMeRRTnmF/pCgDYMxYORvaDobS/r3x4L99XNtrKpGS7HPBDapw4FAthbN5uG9fwx3vSsWn0oePztICFaNHa0qA8iwDJKmn2BvKKa5qZFQb2zW5djNgABAiBCXpEAqoZDi6IiQRCEuuamfScZi17rhrLW9UGC0O2TBTQjoygHmJP9Xqf/vhs2DAvkFdHJcywjoyj7nhNG4ajBgOb/ZJN9v8iH4wMHbZtez7sv7R2QA3JADsgBOSAH5IBcOCAH5IAckANyQA7IAblwQA7IATkgB+SAHJADcuGAHJADckBtjX8DWIJksnXHP0AAAAAASUVORK5CYII=" },
  { id: "nita",  label: "NITA",  kind: "tel", value: "+22788961209", display: "+227 88 96 12 09", color: "#1B5FA8", logo: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAIAAABt+uBvAAAZHklEQVR42u2be5wcVbXvf2vtXVXdPdPzykwmb/IOSYAAhkSCCQISSFQUEAE9HvCIXq+KFz4IiI8j53gP4htRUREVUEGPCgKihpAAEUIihITHDOQFyWSSTDLvmZ5+VO291v2jZzAQgobD+dx7P5/ef9V0V++q+tZaa6/1W3tIVVEZhx5cQVABVAFUAVQBVAFUAVQBVAFUGRVAFUAVQBVAFUAVQBVAFUCVUQFUAVQBVAFUAVQBVAFUAVQZ/68A0v//AKkAEADqoU7Lx/CAV4UHgATq4AFNBImqwKtCFB5IdPjkBIBCPADF8A8FDgLAQUUdVD0Q4x9ugQsgKhBVVfUi5Wuoh/cKqI/h3MiFIPDD9D3Kd32Ywx6SjxIAEECkSk4hhACGtURwjFBgQSBWgvUgIlhCokQEAhPAYAJBQUSsgAgAMcSA0fI3gBgoGQPW8ql/n5JnRxAgJIUSWDyjPJtXsEkoCIRUFF6ZAc8akBAI4DdipnSozQt+2MBElUbMLFE1ykxISK2CHSlBrBglAB4qxGWrVCiDAJCAGOrVe/UhhQIiEoIALGAoGCoElK/yDwASJVVVgiV4qEBM+TWRCojABAXUKZOKYa8qHpGSGqB8T28OIC3frRSdSRFgAAEYiFUNyJBCBVAhYjFAEQwgVXBwgFWfYiUGyCgIHmB48gQ2iYI9mEACNY6MRUk1UUSsZYt99R0eTAjWOogRJTFiQRCIKhkSlwzuM8ZwVEOhBUIvYI69GoJhOnw8rwdIE4EF8C/fuveZ7T1BVJUM5T76nqM+8c4FEjsNLcGzKMBQUo53DrnP37S6ZUtnbDA6TG7+4gUzR9eqKsEpAu3a0/27b5U2P2elUELBNc2cfOVNJsyCqPue73Q98OvqKIJ4QXBQvKZX/WETKTWNGfs/rsLY4wJRIoJ6DzCbUsvDnf/7k6gJyNZI2la9/cJRyy92ZK04ECmbN4DIHtqUDRsSr0+27mnd3o10Cj78zHdXTh3bdObxU7x4sBFWUgjUUHT7fevvuPtZjKqF8/tScSy+jFmJIYW2n37B/OFnNptSUJgUeMwQeV+ODLS7Lf3sJltdJRgMtOxuOuJqChqOYkplPuosXEvcfcTssR8+LtGY2RtJKylBc2sf4L1bkE9xbDJucH/rX4PRzdkFZ6mysCrIvpmrmCEFlCjKZDldG0XVUVVUoLpLvvmn1o4+w5SI6PALEQCdHXnOVEcp5VDTIad5hA8Z19uR3/xEdU3ahHU2rOcwpZkA0PLPJZNmaMAFsfAmTZQ2tlqqany6Fql6SdVRqkbDamczxIYobciGYilhAEpMMAqxzNLfPbhuJWqEA0bKlmoa65zvX3E7+ViMMWAeXogFL69sGFmc34gFQRkkBBEv6lVZnYapYPf+wU98/a67rrsoGwA+ITKAByyZQNSJpkSlRNaV0ZMCoNgHogmBpESkAEHJc/l9anbJWYObnhsc2q2hilijPurpRKnHEFiMMCDOpeuL9WPFD7Gmi+z8jInNp5zhoQYBK0pcDGEGNq5Gx+aMSSdxCnAeRZuuym/6S/HF56IZx4t4hpQdVokAouGliIZZ0WEDOtjnDLkkymYf2dR/9Q9W/Piy5d6LMKlYAJ4cODGSSvSgrI+84zgxIDIGYC1aEVYiB0/A1PlTrv+JFkoUiAjYms5ffLv02+8HVRbgQIOhWNKnv3v8hz/vfQy2AEyYRlTt4ZgtlAxCgRQf/XWYJCXbKJQ3SIyomsTk8j0P/+e4GccpuLzEEkgAqEJVFUQw9AYt6CBvFOfZemdstu6WezfOndx42XsXeF9iMGCEHEhUGeBX261K4L0RVWYlAQAST4kxYFVR8akGkyIISAALChusLwlDxSg7QiKZWlSPIwUBBHgCeTEEYQjUEiftrXHrxiBKkRSNzScUhi5QKYWBLT56jzvnYzxqqlMxAASkCVsCBS9HGFVHh0BxGKWGJ2Z1Rr3xBVtV+7lbHr5vU5sxkXg3bKFklM1r+Kon60wINgpSFYaAWQMQiCRNMOpFNCEvcFAV+Jgl5gBqGESiCg9VUSEkkJjUgxlgBxIVAANProz7OjQwRD5wNorJk4UaDgJ0tA+suYeBwDn2CRtiG/bm9aGW3V+8/ZHrfrFqIPavk8YfjouRtVoCx4kaw1RIwku/ce+0b140p7kKAImBhFA5OOwRmdiETpnIE7xXEgRQ6wGCZQV0JM3lBGSIEhCMGIJjJVajJCAx6oVARj2UoSBiKBHDlfqfWhVQKdC0khYp47Kjkd8fOPFKgeWhVb+pX/pPSDUUie9Zt/2Pa7c8+Xz75j2DUvCh9i05YfbbZo17E4pVKz5WEydODXmVdMA79xYv/dpdXbGqqipDLcNjJBa+XIMOxtjvOQlY4UFKYCWAHAMEBwUIrBR4A1iUMxZvWNgbB6iCFRZg8kY18IgMrFGCwHo1RKWdm/T5p0KuJh+QHyo0NdRf8pk4CsnHUEShSXa05NatIGMGi4VLr7v953c8+vzunDFBpq4hsY07O/vehGqeiXwSzxhfv2husw7lAjLOw9TVr35q7+d/+GcigsYgIWE6wFzLtrQTo/8wNDmxTEhUI1VS8uVoQmDw8BFYRwKBB1SJWViJhB2LAUgNDMiK+pGs0SsA9G1YmerZDZtOrHElb+csyi6+MDXzxKIzMM6zC13c9/Bv1BVGpdPf+vQ5n7vi/UeMrkok1iRmj/aOwpshdxDU+bG15uar3j15TLYUa0CeXDGorb357r/+cPXmqLYWvpiYSGHoleuYhHynm7/ezTHGQGNL+dArlF+9upIO/5BEqZwsDv954IGyGghIFc4wdGigsHY1oshonPG5oomqFyxRCmre/oECZwQp4yQTVLmnnyi1Pk6gD71j3vGTsu27B0bV8IJ5zX6gd0f73jdJDyLNF4pzm7I/vvLdVVyK1RpNSATVE6750YMr128zmVCGw+errM/tDWu+l1/URY0+SASBqj2spJ+IDrRKFoKKqIK5sPlJs3WTjdJC4oqJnXLcqBOWEVPN209LzTme8kNCaWcRFLq6H/4dE3b05q++eYUv+aXzJ93wscXLlkx810mzXkePOixAAZmw6N07jh5//SdOc6W8mEChZE1fAS07ezWIrC9AvL46P5AsFx/DhJv8CWpqvMKzvr5GRjTiguV8/AC3ZRCUynm4Av2P/57jIQNlsTFCE6V71jzQ+cBPutf8NkqnDfJFyzHHQSqdX/ugdO24/rdPbt/Z01ifvfzsJcdOarr/Wx995wkzgNKbsIqBIgNvmb1PPrV83rb2ru/8al1Y22BcTo2VKKvqDVw5nLyqbPFiNRX8tHTcLNtzbrCupMkbFhFJCQxADVnXv2/oqdWZKF1kBOJt2iYvbhi8YSNT3mttyGoz1awl8mp9pr64/0ffvulXLROgcul5806Y0pQ4Z9kIvLIxb4IFaZEAIVK23sv1Hzl1+aKpcW7QWIYoqTciDimQedXDixIULH4wqPt64S2P0qyIIpU3rrJ68l4NQEMb19iO9ohtlMAZRyVHvj+tuZTjKhlg1+OKcVUMaGTD0gY7+Ssbpb+P3/aWIy49/62xeEOWoAp2CA7bggRqoAICBARFACRAOf8gIZ9i88Mrz1l6xW0vtBeitEWcxDYw8CBmJVYAWl7RSNWIVaKASy9h0r/mF95ou8ZacmWxYsTkBCzwFvBkhH0oiYAcK5GY8sLlDQwAsDrVEND+J+4N3BCbrJDGgJ84yzWPo9h7TnsespqqKnYVtz1fpYWWaPy/DS7ZRUeMmWxvumJ5fWASL+VXSa9b5R/yq/ITMog1AbySA4NFWZVBxHCiE2ujn1x91tlX3d4V28BYI14NA4kdXo5IYQAoOcekLmAZCg212DnX7N33sz2lOVModqXAhiQKJvZEKmCjatlHLIGDWlEvRkxUjkxKPoYE6shEpc5tpdb1DYEtmYDEZaS29sqvpqYtQjIADiACSXuO937vimfXrP5i8dTHgyOb+3Zde6w/elytE7UsHrDE/MbkDiVWEg+AIkgV1EKHRfiyOEPMiZdFM8Z897JlnOQTYy08iwCe1Ek5vA7r2pJYx+qNhE6NMfI011//m7XrX2gLbaQuVhCgyijXk8LiWcAJ4FisgmJrAYCchynLvAQU1q9N7+nwoQE4LkHmHB3OWKgaIqyToNqF9c6qiWqGlnzimvyyR2huje/9fN3TS1vvLjy60jJ5JfP3tI7XjUFSVgZgoQwJODEWJS9xWcJQZSgZLnn//pOPvvqiRTLQ54O0ZTUmHTOpCsqJMkAwVpjIOmOYSX1QnzVXf/gdK9e2/vahZ9hGxOo9BAJyABis1rMyUaBByYpLpdMKKMQ6Cl3gOARk8KkVgRYSriXAqbOLz2SkRUSEvFeWxAbp1c+3nXfLhscwY1yp89/Tq86rfizItfVsWgmAVVXtGwfE4klJFflSQYq5odj7/p7xDamAyCkASypWXQDnvXzhgyddeNrMpLOt4Mj3DdaktCmbwbAcjUQClOC9xEi8FKVv4KQpo+c2Za+6+Mw9ff1fufOh7qHYGCYpF56QOKGc+GLBxfnCQO9gwxF1x5/sAaUALMqeVQDC6Pqc82Gc53g/1TTUHbs8AYSSmBAY64399l1Pvefzv3+2tWNuU/9/VK/4UPyMG/AFKQX1owCwJPwPtJoOidBbB4RQzJveFKZSga0amx39r5ecFpSbZGU3UzDBK1Ii379seWOW1m/pqI8aP37hyaOqQvFadnDL3FAbRMgHlFJnZyxp/upHl6oXhv/02YsffHLb9bevOn3BjKVvmcmwUA3HTY2PXeRSNYzEZSc1L7/ATJvHXonYc8wAa5gAY87/7N6+YmHTQ1pMZ865nJqmcCIcBAF43Qt7v3jrww+u2czpqg+9a/5/XDS/6v6hwftektGzqk8+t+msS+HhbVDuxrzhroZAmFSKTCC1ooYNAXBFNSGBlCAgrzAk7JWYQFwUjZgIUF8UThF5BpxDTz4GKykbQbY2CkAiQmAVYctdA/k7H3hi30DxzAWzFh41OQCAvHcMKZqgWsh6LVolz5FCy30S9QRjgHxh/16riMZMAdgD67Z0fOf3a3/zp+ehevKJ0688d/47508HnBNIz16TjkzVaKh4goNEag5I6OnwAB0sRKoqFEQCIsVwF0tIBbAKBTzEEkPLUj0fMIm80pdFlZSobOFe1BgGsHlPz71rnukr5I6aPH7RnOlHNGdfeTceYMHLTbpXPE/r3tzKDZt/tapl3YadNdXh8sWzLl52/NuPnRQB8E6IiaVcCYsK/U1yLc+sUPxt4n8UEIa7xcMKKjFUyx2Gvz2xDguYI4ITDSs7agABJdAQROWu1d9e1EjzZSQEkCoE3rABsLVr4C8btmzfsd87jG7KTp/UPK4521hbU5dJpy0ZaMmjP3adQ4V9XYUX2/Y/veWlp7bu3bqrJ5Dg+KOPWL54xrK3TJveXAMA4rwS2AAwiAECDIjKT0RQgGTkzfHhupiUtXX1w70XGKgHIGRG8CspCSAEU+5+E1gBUlIiOFAJSCtYUW7w6IFmSRAtKx0q5crKK7MoWwBcArbu6np+e/sLbft3d+W6c/FAUfIlFYEkxVJcjJ0joqp0alxz0+wpjSceNeEtU8aNrY3KN18Sb0WZVZkETCAz0rSlkU6GQsttJwXpoezndQA5KERVRxRmIoYqyBEYsBAFiyhDE8Oh96pIrLFeACgbiCcIyCqgKkxcLjHLvS4BGOLACjKqhiBEzsMC0ARQNgGPZHAeyJWSfDHJ5ZM4FseUYq1Nm3RVJops6sCFRSQRMSJMBAsoQ0AKkKhhL8REBKiKQpUMQ1lKRExsQeYwXcwXYVKHSJGKkBg2BYSAqAoRA+wlMWwBQErg1PDTqQNFr/0KXl5DJQEHr5T5SyQGduQEda9VD6iIMvNwhBIIlFgIEQARJaZXB151AB3MQtXT4QLyKs+82LG7eyjKVJfy+WkTmrp6B7sHCw21mROOHJeC6ynIXzfvnz1x1ORRwTN7ir19gyfPbXq2bSAgM21i7YNPbu3sLp66eHZDRBtb9/XFTlxp6oTm/sGh3lxRvJ89ualryHV09VdbnX/MlLaOvra93elMdmgwf+y0UZMa03lPG7Z19g4U6zPh/LkTSOXZ1hcnTBrfVJ1q3dXTPVg4ac5460qPbdnXUTD1ARbMHV0T8P6cPrDu+ZqG6rOOn9rem3t6R486nzYy7YgxO3ftmz1jItS37+6iMNrd2Z+uqhoY6Dtq2phpo+sP5WLm2muvPZQic8eK9V/9+cM3r2jd1747CdOX33DPrn2DP777kY4Czjh2yr3rt55z2c1szBkLZnzpV3/5zFfvvPi9i2/45cMbXty3Y3//9beu2dzRe8sf1iyZN/Psq3+x/oU9rS9sRZj+7E33r21p29S6ZfSYMdfc8tCTT225/7GWNc91JN59/bbVP/7TppZtO2ZOm3jk+FFdxeQ9l9/U+lL3HSufbW3vX3rCtA9efdOR0yfMHN943r//7sbbV5yzdEFVxpzyyR9sbRu8c9XGJ7btOHPhURde++sNLbtvvW9dnm1SKpx/zZ0v7RvYvmN7WFN/7lW3jx5bHxjzv75xh63O3nDHqtv/uKGlZfMx05pnTGimQ+8Deu1RSryq/uKxXWPOvzFWfXTr/vqzvzqk+qXbV8/5yHdV9dPfvXfuJ3+6+DM/FdUrbn0IJ37h2396+tM/uO/iHz249Jqff+jr95RUb7x77drNHWMvuOGhHQOq+vS+wbHnXP/Y9h5VHUh04gdueKBl95odA+HSL/eV3P3Pdo0679t78rFXr+r6C6Wx7/van5/b96fWzpp3faVtwF30jbvXPd/W3jM46+N3zLrk1h/dvymn2nDW1za05+/c2Dn+7G88/tyu2nddt6Wga1p33nL/2p+s2jj3n7/fr6qqD7fstadft+zqn/3+qbYp//y9nOrK5/aMOu97z3SXRNU5dygOh8ykHVMIhL6Y8YNGlQHR5JM3rnj8uRf/57lvS1TXPr/3Uxec8rNf/2VLRz7w5tijZrds3t1TcBPq+PTlCy758m37O7u/+amzo5pU3vNnv3bX1Fq3dNliTtVf/o27m7Pukg+dVVNf9807/5IvugvPOKY2NHFcCslFvsgIFZGHOGNzpdIx42qyUfGlPfvfd9Lc42ZNvHXFU8c001vnHbX6yS0XLJsXWPPl2x7Z0dFx0bmLCiJVVeGe3f17dnQeN3XC2j25rV2l915x21GT0osXHjd72lgXNqxp2VOdClNAqC7SfJUWCQHDAebwarHQlwB4cIxAQKQiFDQ316VDG+fyO3vjl/b07t6da98/sH77PqXivJnV6TQ/tqkjIpy7aOa93/x4Jl196qU/3fTC7rrQnL7wyPefvmDiqKoE8WmnHPORs06c2VRlioNjm7LNDZlCd5cCFkJwMYeKqCzMGZUqBKEN8lrVlM28660zQsITrW27+kutHbmn23r7egtp68Y3ZMdX267e3hwZAwTM3/3zpk/+YFVA0lyNf3n3wvecfEJoTSo0px8/8YGHN0VcTjfUYkTYPLQixIdWhRVADOQFnuBFOC5ce/7CM+fP+POGnX/e2O4S3b+rLTC8etPOzlIchrpw3ox9L7RrmDn/S79+Ydue733uPO9ybfu6iyRnLpn+3lOOntyYdkODC2eOP/2EubWZ1MBg/v0nH3XFBSfd93TPkCDNlPM2ESonBKSSJNRf0lUbX2JwY0NWpDQo+si2XudpoGf/ru7i+rauRM0/nTn3o+972x8f296YCnt7BlJBcuqS4wWWJdGAT50/68Q5EwHqHcydOn/Krq7BzlzRAUXlQR86JYD8oTkculil0ADZUKY2BqFKOjDjG2v6+wsTaszOanmupfW8d8z70WXLbnvwmd89sOGIaRNrI7vsmClHzq5tzMaTFs+98bYHfrLq2dMWzznluFn/ee9aKea91JNg0qjsl75z1+eS4sfOP2P6pFFxIRfVpaaPNoWhQio00+tsBl4RAgbiZo5Nf+WXf+TC4L995G2jUsyI2tu7TZy79ZoPzp3YcOYVt2zb/OK00VW5/FAU2THVpelj6886Y+HFX/plfXXt7HH11Rnjk8Kpl9/SnHbnLTtxckM0dUzdBxZPe/zFTgHqrJ88KopAgDIcDqG6vs4OM6ewceJycdKYiRLV7nzSUBWVvBQKRSKKorDaoKQoFGI1ltg0pLhrqGgt10VRZ2+uu1CcOa6BoR2DSW06iCx70a58rN7HonWZlDiXCU1gg97BXG0m7YiH8sVRaavWlrch9uZLQ3GcrUrXRwFUFFSK/UCcNFYFCuovOAONFdXp0BD3DuaashlmfmFv7+iGGqPKRgfzsRcOGFWRLXppzIRJ7HoT11CVYu96C642kwq4XC0Eb6AWO+y9zoSX903RKz76L84sSkz4vzH+flfjZYLlA/1bZnBgojC8X6z8MRENn0GvmOEVWcVBM7/qzANOxoF0Djy5vMvnEJ8ffDm8vDHoNS/3325BlX9FqACqjAqgCqAKoAqgCqAKoAqgCqDKqACqAKoAqgCqAKoAqgCqAKoAqowKoAqgCqAKoAqgCqAKoAqgyjh4/B+EFltidJC56wAAAABJRU5ErkJggg==" },
  { id: "amana", label: "AMANA", kind: "tel", value: "+22788961209", display: "+227 88 96 12 09", color: "#2FA84F", logo: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAIAAABt+uBvAAAU6ElEQVR42u2ceZwU1bXHz7m3qnqbhZ4NhmU21mF12MElIKsao6gxamLME7OYuCZqFs3TRD8v5oVnxPhM1KdRREVUfAZwA6OyCAzLwAzDNgzMwjDM3jPT093Vde8574/uGQaMCSD48t6n7x/zme6uqlv1rXPOPed3qhuZGRLj84dIIEgASgBKAEoASgBKAEoASgBKjASgBKAEoASgBKAEoASgBKDESABKAEoASgBKAEoASgBKAEqMBKB/MIwvbaZYhxtPZxdiYmYGQABExNif/+uAGJiZGRgAYpeEgL3RMMQ+5h5oCBDbhpgjyna0MqRwG25DyJOIMrAmQkCBXxIsPFsPLxATAwsU+LeshAkYGAFQ/L2r6gh3banadfDY4UPtde3hEAL6LG9mUkqOP3tIZv7QrJw0X+pJ9oWIAsU/NSDN+jgXhprgscr2mor2qv3t1ccizYFIR1BHHFZEjAhSGF5h+aTX5/L1c/kHJGUN8PXL92X382VmuNM8pgUMe1urCtPyWroCzV1t1W3HKhoO7ztWdbC1NtDVaVhyWGbOrMFTLhg8ISc9u5sUE5NEcS5s6gsBIqb43dO8ual8de3H6+q3VXYdbbc7bIoysBSmAEAAIQRzHCExEGhNpICYyEDplq4Uy5flShuSkpdmJb11eM0LX3n00vwLTpruWHtLcU3puoodHx0qPhJozPFnLxgzY8GY2YXZBfFbRVqcbUxnDkiRNoQEguWH3n927xvFLbvDFBEoGFADATMCCwCJkjkeX7RAYo0MElBKaUnTEpZEwUyKla0dW9mI6JYuBPHqjN9dmnu+ox2BggEECtHrysvqDi7dvmrZjndqWusn5Y37wbSvX3venCSPN4ZJCvm/CYgBYia9taH058VPrGvaJZFBoCLtN1KHpeSMTM3LSx2Q5c7M9KR4DbcACUAOOe3RUKvd3my31wcbqkLHqrvqj4WaO6JdCpSB0mu4vdIDwAxocxQJl1306Ny883vsNBb+iVkK0R3U6d3y9X/cuHx12V/TkzPvmfntW6ZdnZHsP4uYzgRQ7Iz/VP76L7YutiEqhADNUzLHXJ0/e2b2lGGpg4Q8pcWxM9J1NNywL1Czp72yrKViZ8ueA51HNBIwmcJEhhSR9PacxdMGjGPmkyIxMTNTD4LSI/seXvvcG1vfTk3NuH/mLbdeeF2S26uJpBBfNqCYZz249T9/XfpsmpXa6QQnpY96oOj7lww6v3v5Yn18mYee7AeBuVc2JODkYPHi3pXLKv8yxF+Q4+s/yNd3QFJmptufbvkzvH0AEZnhs8GFtGYGFDEQGypLfrji4bL9W8cNm/rYFfdcPHwKMX3R7IlPZyjSzPyHXa/As6Ozln7Fem7CTzc9bkdtZiYmRUqRdlSUiU7akUg7mujE9xUpR0eVVoqU0iriOJ83rxONRElrIubjRyBmHX9NmrTSipkjUfveFYvgh8PgrnEPrf5j7GP9mfM59SFOy7Mkim2Ne3+2Y3G62x+wg4+Ov/PRqXcapqmZkFmiUA0V7R88QYjA1Htfu7OpY9vrjDEziufVTuBYV8lfUEgJKIV0GQaR1qSD1dtb331MAxOpmIHrtiPB9xczItDxw2qAjrVPdGx8ngEEgEShiUS4/bc+fGXhkx7L+9DqRf+y9P5INCoQ6cTzOVe1GDM8svNpDSroBL83dMHd592oSCODRAHMDGiXvsefPG0HGxkx7k/MAMDBZlr/nIraEHufCABUxSbYvpJOPBsUknet5k0vqHA7okRgABCeZPr46VDxchYSSB/39y1v8KGtGHNfJhTC3v9xw6pF1w8ZvfKWJ9NS+7+w6bUrn/tJR6hToKAzWq/FaQXmfa1VG47tMKWV7e374IQfMXN3ys8ghLK7VMk7oqNV7VjJ0H23Y4AC9XB4uzq8BQCAiAEIwNmzhhsrWSuIB2AGIVVXQJWuxdaGaOn72G0yDChdydEVvwzX7YZejNCbipa3O9AJRcre/qbpdDatfXrW0PFv3rSoT5/s98vXXPX8PV12KBZPzhkgYAAobd3bqbrCTvSS7AsyvH0IuhcXIga0d75L4RaYfoOz8UWlIj2XzQC6vkIoO1r6jorVHUJGA3VcWazDAR2ojcdCTQRgb3+DtC2KFqh1f9akIbYMMbMwBXNo6e2RUDugiNMnHfdlJkB0Kou5di/M+B7ueivYXj9j+OTnvv6g6Un68MCGm1/5FQLQuQMUc5c2u5OBAfQIf26vahMA0WGOrnvOGHKR+2sPUMPh6J6/MiKQBkQC0HVlnJSu9q1z2o+BNBggWraGu1rYiVBTVfwKhVDacda/ZI69xHXF/bq2LFy5hVEAACJypBPm3iGUDi+9w0E4PnX3UqMA1IY/Y9+h3iseRDvMJStt5quKZt8/cyFIY/nO1Y+ve1kKcbrB6JQBIQCA1/LEA0uvYAlEgCJ6eIs+utu68EZ3SpYsnBn95DkVK9RRACk6Ugbn34SkVNk7AECkneJlMHqOSBuka8rjtoBoH1inWw5b069zZwwyhky2P3mq25eQle1OL3Df/Kzeuarrg8VaSO7tMNK0m6vU7o/cF37b5U4xJ17jbFgCOqqZfznve9PyxguBv/rg2eqWo3iawUic8nYIAMNT8ryGm4DL26sR4joGIBCA3rBE9BtupPWHziZz/OVUVeLU7Y55mW5vokCDa/xXjWEXOpuXM6Cq2w01u63Zt2FGvq7ZwQCAQgM461/A3HHClwnBJll0Ge3faDdUAHDMviAc8GQPN6/7nfPWI+HyNYyI2olbEKLz6TLhTTFzz8POJjl6NrfWqn3rAVFIec9F3yKU7cHWpzetQIDTMqJT1YMECgAemz5scMqgskDFx/VbW8Mdfk8ys0YU4eZD0f0bDCfY+ZsLkQmEJexOZ/MyuPoRBtANe5FZZhbgxKudzcsi7XXRnSuhT7Y7pyjSr8ApfU9pZQpp1++Fg5sEcPDhaYBaSLcR6XKKX4PLH4g7lJDI7LvoZqrdbb94K/5iHbp9wBoAdFcb7VpNocaORbMFEUsXUDha/Kp71CwAmFs4dVD6wCNNtSt2r/vXed91mRafsnR3GoKZZvKYru8Ou+qOTY9WhY4srVh9x9jrFZGQUm96HUEbNz0lUYLWYLidPR8625aHL77V5e9vV5dBcobl8UP+5Eh6bnjtE7B/iznxKgNA9h8TWb9EtdfLtEHOhiXgSXV941FkYmIwXWrXKrVleXTunSjNuJ8jStK+a38TOlJqL7lNR4OShQIOlbwNgXr3t/6AriQkDYbLqS1T7z1mHy13DRiV5PaNSM+pba6uCzYcDTQUZOYQ8ymm16eRBwkUxHTT0CvHZ4zSzE+WL20INhtC2uF2u3ipOfla36j53pFzvGPmewtnuC+5FzRHt72hAammRPTLRxRoGHLqtbD+ZQy1WpOvQQAxoFAoR7QddeyQU/y6mH6jd+Qc76h5vjHzfSNmuubfC6FAdMdKcvmAKW5HRJbpsm5+RjdXYs1O9KQQoFr/vBh5kbdogW/kHO/o+Z4RM72zb+MUf3TjSzGVxRIGACulItFoLwX4rAJCQAbwWK7F0+5LlZ7K8NG7Nz0KKJxdqyDYYU67EUmDVkAE2pHeFGPC1bTpFa0i0FpnDixCAAHgOu9ykCYUTJV9hwKwkZ4jfKmqpcrZtRKJ3FOuQ9JA8YOYqf3E2EudjUs42oWGFa/phADSrswCz/WPg+OgO0nXlvDRcjnju4IJtANEqB0DhXXBLWrHW9TZZJM60FIDwvRYVh9vKnQrvGc/k5YoFOkpfccumnSfyfB67UcP71zi27QcCy9wZxUgIkgDhAAhJbB5wQ2qtTa05TVorYXsIQjAWrmzBnP+RFk4UwKA1mC42N8/VPaOve4FOWau2acfIICIH0QAWxfdTDW7Ivs2kNbasbvPWkrS3sKZxtw7VGdT6JPnRfZoV8EkBgBpghAgDAT2TL7ODget8veXlW2oOHYQEQvT8/qlpp+6f52h3KFYGygf2/nifdseNyzX7/tcdOuUW1VWjgTEblGCAYic0O61ZnZhdM/HrrGzXP5BQBqE7Di40Z1ZYKVmA5NGYe9bz0AoTZGU5soejgy9q3ZHRe3da43c89ShbVbBRMvfH3rKembHDgUPb3b7Mjhqe4dMBibopYo4xLTvo2Ou1GlLH2gIt1E4sOSbi26c/NW41HcuqvmTyvrHSl6U/3We9dL0p8vfjmXCmvQ/3Ff3Lsl7V/zMOl6yn+ogYvW336eocpi5xY5Oe3wh/rgI7h77lcULlXJOt7KXDz300JmUcIia9fTsolzPgDW1H79ZtQq0mNF/khDCISV7bmOvOqBnYUVmRABAYtZMRBqY400vRETURLFGWI/oAxCTB/AkSSim6kIsp0dkiKsfQggpRHFV6VXP3La9fi8IHJic8d8Ln0jzpZ5w5HOqSTOwZjJQflq389ZNvy5tLPlaweWLp/88LyU7dqLy73ZjGLh3pGTitq5AVWudz0wa3j+vp0KOZb2xfLT7unqEgp5SON5c7BEYj7Qee3L9q09sfC2MGpxobmq/txcuHjdwhGaSp9kj+qJtH81aomwNBx4peeb3ZS/18aQumnTXwhHXAP69ThkzA/PWw+UfHdzUGO462Fxd1d7Y0NnU0FZ31djLHpi7cEBqZmaSH09TMO2IdBVXl6/YueaN3WuaOlvAcoMdmjlk2p+vfyg3Y+DphZ6z2heL35aNR0oeLHnqw7qPi/pO+LcJt8/POb8HIsIJ7b3YpGV1+y9/5o6ahgrwpQICSBOlyVEbUGT5UvqnZOWkZOb4s/LSc7KTMzOT/X5XcpLltSwTUTCwUk7QDrWFO2oDDQeaa/YfO7SrobKyrQ6UA1KA1n19mffNuPGumTcJKc5Ynz47ndUedwOGlVXrHi195tPGnVMyin4y9sYrci62TKO7F6J7mtHELBBbOwMLnv/xuqpt7iR/xLEBwRAGAjjaAe0AadA6rm4LE6RhStOQEgUAAzHZ2mGtQGmAWBoZ98WhGbnfHD9v4eSrB6b3i/XBz7j7imfxe/PE1NOJX3d021N7lr93ZKPflXRV7pzrBs+blDWmx9Vi3kfEpjTaw53Xv/DTd/es9aRkhaNRsEOADCAAEaQAIQEFoIyr/szABMjAFP8fNBAACI8ndURazvTcUfMLp188dIrX7TkrzR886z8soJlEN6aGrpa3D69dUfPXPYHDfV3+qX2L5g6YPjlrdF9f2gmKtRO9e8W/3zB+Xoqnz4GG2tqO+qPBxqNtzY1dzS2hYNAOd0XDipSOrVAohBBuy+zj8vg9/kGpWQVp2cMz88YPGjE4I9c0zLPbZcVz9MsLmgmAJcbvXksosKl++4cNO8pbD3apYJYvqzA5b5S/YKg/f6C3b6Yn1ZTW5+VptnJsZSvtKE0AjCikFJa0vJZbfMY6FKlYvDtbDWg8pz9NwcDEBIC9F9eWcKCio2pfW/WhjtqWaJtgSDGT+7rSClJzJmaMzvD5AePR5KR289/Mcok5/tzIuXnM4wsA4uN66/FmDorujC62ViEiAhMDEmtG7F2O9FAMq7BDWjBbhtuUBsaO051ncndtwd1nDCh6Cg4EBkToKVBiqWlsA+jesqd8P32CZw6IAHTsRnMsNWYDEJkJkQAksRYoAJC0FhKJpBAOKSGM7t2JQQCAIDYEEnAsTVbxFJlYaWmYFG/DAgEQgIxZC2kWkrur7dhFR5WyDIMBNIBgzSgBQDJpFDGDjKWUqJXsjlPnDBCzBuzc/iaVrBJWss7Kw7Za7OqwJi5wF301tHmZ8Kaao+Z2vvkzz+RvWHkTOzc+b42Zz4Eme/MyY/KVULGZ2+o5fyI3HoBAvRh1CTVV0qFio3+hNfWGyEd/Ep2NKiXbM+d2EekIffAfCKbvsvtUsCXactg7cm5w7eI+l/08fHCz88nzINE16wey/5jwznd11XbPvNucLSv4yC4aNQvbjxredO/0b3btXBVlJSs3c1sTpw/yzv6hJyUTTiyJz5rccdynSLlHzCAkMW6OOW4+aQdGXRw9UkLMoe1vUM0uECgNK/TSHXZnEwcao9vesje+6L30XqtfYfTQZhwwyhw6nev2iiHnu4afj801xoQrVWs1WG5j2AUMnDzvTneffjrSwQhG/sSOt36pPCnu/EmRA+v1rnfICelQQKf1hYFjVHVpV/FyY9BI95zvC1+aOrKD+g93F84y+g2PLP+Z01ytq7b5+g0xcsezaSbNuc2KLaB4bvSg48KQNKykdGFarlFzLCCULmg7knT5A6HS9+SQ6SocECggPQcHjrNf/YmRlucaNUe01kVevsuuKcGOBu4KqOYabjvKwWY0vJiURtXl5qRrvKn9RCQsc4pcKVkSQERD1qBxngu/Q6bHlzVYGi7dXG3kFKn2emlaIhIBd4rMnSAqNlt9h0ZW/y5U+j53tUJHM5qWEEJMXhB88wGUljt7NNidZv4EV3KG7FU2nzNAzABgN1VSoEWa7uj+9bJvDjTsD21+VR1YL1jrqu120yFoqk667reqZgfpoAoGjKv/lfrmYlc79C9Mmnu7yQ6mD3QXXQmNBznULJOSaec7Gjh6eLNMzopNoatKMBQMVWxOmnoDkApuWCrsoG5vjO7doGvLxcBRVL5WdbWp2lK7tgwyC6zUdLBSXNNvANKRvR+6L/0pmoKbDmoAdXCL7JPNwHCay/8Zyh2AqDuaMXuYlZlvB+rdI+cKr9+u3ZMy+0fe0XOdaERYXpE+0Nu/kP25mFekN77MTVW+S+5hEkZmvpmeq4JtWLdHtdRof7bMzDMLZ+jWeiN/UtSJeEbOkJYXEJ22o+rgFmPwZN+QabqzRTmR1Au/g9nDVEcjpg30jLuMQgEzZyxYLnXwU++s2w13MlWV6LpSzBwiXMmeQWPBP9AcdJ7wD7CJvCNmStMFX3I1z93y5fFGChH0lIUnrdDdm8UTgBMbt9hr+899nzR8Jjk8fvCeFf+EyY+f5JecKDJwr8Sn52XsiYOYaHP8014d2p5E5riQxoAIxCDECcIYd5egPWlRT4LTDQEAAWJTICACa453NPnEbOgE0e6fJZP+fzAS39VIAEoASgBKAEoASgBKAEoASowEoASgBKAEoASgBKAEoASgxEgASgBKAEoASgBKAEoASgBKjASgfzT+BwZ24k1gk73EAAAAAElFTkSuQmCC" },
  // pas de fichier de logo fourni : le nom est écrit. Numéro et titulaire confirmés par Kotchami Ogougbe le 28 décembre 2026
  { id: "momo",  label: "MTN MoMo", kind: "tel", value: "+2290162066638", display: "+229 01 62 06 66 38", color: "#E0A800", logo: null, word: "MoMo", country: "BJ", owner: "Kotchami M.F. Ogougbe" },
];

/* ===================== PARTAGE · INSTALLATION · MÉMOIRE LOCALE ===================== */
const APP_URL = "https://chimie.kotchami.com/";
const APP_VERSION = "217";   // numéro de construction interne (cache, fichiers)
   // anciennes versions : 94 → 0.94.0
const APP_SEMVER = "0.99.44";   // version affichée (MAJEUR.MINEUR.CORRECTIF)
const STORE_KEY = "cq:v1";

/* Lien profond : ?z=26&q=3&n=30&l=ar&mode=defi — ouvre l'atome partagé tel quel (élément, ion, isotope). */
function readDeepLink() {
  const out = {};
  try {
    const p = new URLSearchParams(window.location.search);
    const z = parseInt(p.get("z"), 10);
    if (z >= 1 && z <= 118) {
      out.z = z;
      const b = chargeBounds(z);
      const q = parseInt(p.get("q"), 10);
      out.q = Number.isFinite(q) ? clamp(q, b.min, b.max) : 0;
      const n = parseInt(p.get("n"), 10);
      out.n = Number.isFinite(n) && n >= 0 && n <= 300 ? n : null;
    }
    const l = p.get("l");
    if (l === "fr" || l === "en" || l === "ar") out.lang = l;
    if (p.get("mode") === "defi") out.mode = "defi";
    if (p.get("mode") === "jeu") out.mode = "jeu";
    if (p.get("mode") === "labo") out.mode = "labo";
    if (p.get("mode") === "mol") out.mode = "mol";
    if (p.get("mode") === "nuc") out.mode = "nuc";
  } catch (e) {}
  return out;
}
const DEEP = readDeepLink();

/* Version Play Store (application Android, lancée avec ?source=play) : la section Soutien est masquée
   pour respecter les règles de paiement de Google Play. Le site web, lui, la garde. */
const IS_PLAY = (() => {
  try {
    const p = new URLSearchParams(window.location.search);
    if (p.get("source") === "play" || String(document.referrer || "").indexOf("android-app://") === 0) {
      try { window.sessionStorage.setItem("cq:play", "1"); } catch (e) {}
      return true;
    }
    return window.sessionStorage.getItem("cq:play") === "1";
  } catch (e) { return false; }
})();

/* Mémoire locale (langue, progression) — tout est protégé : le stockage peut être bloqué (navigation privée…). */
function loadStore() {
  try {
    const s = JSON.parse(window.localStorage.getItem(STORE_KEY) || "{}");
    return s && typeof s === "object" ? s : {};
  } catch (e) { return {}; }
}
const STORED = loadStore();
function detectLang() {
  try {
    const l = (navigator.language || "fr").slice(0, 2).toLowerCase();
    return l === "ar" || l === "en" ? l : "fr";
  } catch (e) { return "fr"; }
}

/* Copie fiable : API moderne, sinon ancienne méthode (vieux navigateurs, contextes restreints). */
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
  try {
    const ta = document.createElement("textarea");
    ta.value = t; ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none;";
    document.body.appendChild(ta);
    ta.select(); ta.setSelectionRange(0, t.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return !!ok;
  } catch (e) { return false; }
}

/* --- QR code : généré dans l'app (aucun service externe, fonctionne hors connexion) --- */
function qrMatrix(text) {
  const q = qrcode(0, "M");            // niveau de correction M : bon compromis taille / robustesse
  q.addData(text);
  q.make();
  const n = q.getModuleCount();
  const rows = [];
  for (let r = 0; r < n; r++) {
    const row = [];
    for (let c = 0; c < n; c++) row.push(q.isDark(r, c));
    rows.push(row);
  }
  return rows;
}
const QR_QUIET = 4;                    // zone calme réglementaire : 4 modules
function QrCode({ text, label }) {
  const m = useMemo(() => qrMatrix(text), [text]);
  const n = m.length, s = n + QR_QUIET * 2;
  // Chaque module mesure un nombre ENTIER de pixels : un QR étiré à une taille fractionnaire donne des modules
  // de largeurs inégales, que certains lecteurs (surtout sur les écrans à faible densité) lisent moins bien.
  const [vw, setVw] = useState(() => (typeof window !== "undefined" ? window.innerWidth : 390));
  useEffect(() => {
    const on = () => setVw(window.innerWidth);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  const cell = Math.max(3, Math.floor(Math.min(240, Math.floor(vw * 0.72) - 20) / s));
  const px = cell * s;
  let d = "";
  for (let r = 0; r < n; r++) {
    let c = 0;
    while (c < n) {
      if (m[r][c]) {
        let e = c;
        while (e < n && m[r][e]) e++;
        d += `M${c + QR_QUIET} ${r + QR_QUIET}h${e - c}v1h-${e - c}z`;
        c = e;
      } else c++;
    }
  }
  return (
    <svg className="cq-qr" width={px} height={px} viewBox={`0 0 ${s} ${s}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect width={s} height={s} fill="#ffffff" />
      <path d={d} fill="#0b1430" />
    </svg>
  );
}

/* Affiche QR (PNG 1080×1350) à partager ou à imprimer. */
function roundRectPath(x, cx, cy, w, h, r) {
  x.beginPath();
  x.moveTo(cx + r, cy);
  x.arcTo(cx + w, cy, cx + w, cy + h, r);
  x.arcTo(cx + w, cy + h, cx, cy + h, r);
  x.arcTo(cx, cy + h, cx, cy, r);
  x.arcTo(cx, cy, cx + w, cy, r);
  x.closePath();
}
async function makePoster({ url, lang, headline, scanLine, tagline }) {
  const m = qrMatrix(url);
  const W = 1080, H = 1350;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const x = cv.getContext("2d");
  try { await document.fonts.ready; } catch (e) {}
  const serif = '"Cormorant Garamond", Georgia, "Times New Roman", serif';
  const sans = '"Space Grotesk", "Segoe UI", Roboto, Arial, sans-serif';
  const rtl = lang === "ar";
  const spaced = (px) => { try { x.letterSpacing = px; } catch (e) {} };

  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#16224d"); g.addColorStop(0.45, "#0c1430"); g.addColorStop(1, "#070b1c");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = "rgba(216,177,90,.55)"; x.lineWidth = 3;
  roundRectPath(x, 40, 40, W - 80, H - 80, 38); x.stroke();

  x.textAlign = "center"; x.textBaseline = "alphabetic";
  x.direction = rtl ? "rtl" : "ltr";
  x.fillStyle = "#e8c46a"; x.font = `600 38px ${serif}`; spaced("14px");
  x.fillText("KOTCHAMI", W / 2 + 7, 150);
  spaced("0px");
  x.fillStyle = "#ffffff"; x.font = `600 104px ${serif}`;
  x.fillText("Chemistry Quest", W / 2, 275);
  x.fillStyle = "#cfe0ff"; x.font = `400 40px ${sans}`;
  x.fillText(headline, W / 2, 352, W - 160);
  x.direction = "ltr";

  const ms = Math.floor(600 / (m.length + QR_QUIET * 2));
  const qrSize = ms * (m.length + QR_QUIET * 2);
  const tile = qrSize + 44, tx = Math.round((W - tile) / 2), ty = 400;
  x.fillStyle = "#ffffff"; roundRectPath(x, tx, ty, tile, tile, 34); x.fill();
  const ox = tx + 22 + QR_QUIET * ms, oy = ty + 22 + QR_QUIET * ms;
  x.fillStyle = "#0b1430";
  for (let r = 0; r < m.length; r++)
    for (let c = 0; c < m.length; c++)
      if (m[r][c]) x.fillRect(ox + c * ms, oy + r * ms, ms, ms);

  x.direction = rtl ? "rtl" : "ltr";
  x.fillStyle = "#eaf0fb"; x.font = `500 44px ${sans}`;
  x.fillText(scanLine, W / 2, ty + tile + 84, W - 160);
  x.direction = "ltr";
  x.fillStyle = "#e8c778"; x.font = `500 46px ${sans}`;
  x.fillText("chimie.kotchami.com", W / 2, ty + tile + 150);
  x.fillStyle = "#cdab63"; x.font = `italic 500 36px ${serif}`;
  x.fillText(tagline + " · Soli Deo Gloria", W / 2, H - 84, W - 140);
  return new Promise((resolve) => cv.toBlob((b) => resolve(b), "image/png"));
}
/* Partage direct du PNG quand l'appareil le permet (WhatsApp, etc.), sinon téléchargement. */
async function deliverPoster(blob) {
  try {
    const file = new File([blob], "chemistry-quest-qr.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: "Chemistry Quest" });
      return "shared";
    }
  } catch (e) {
    if (e && e.name === "AbortError") return "cancel";
  }
  const u = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = u; a.download = "chemistry-quest-qr.png";
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(u), 5000);
  return "saved";
}

/* --- Appareil de l'utilisateur : pour afficher le bon mode d'emploi d'installation --- */
function detectPlatform() {
  const nav = typeof navigator !== "undefined" ? navigator : {};
  const ua = nav.userAgent || "";
  const iPadDesktop = /Macintosh/.test(ua) && nav.maxTouchPoints > 1;   // iPadOS se présente comme un Mac
  const ios = /iPhone|iPad|iPod/.test(ua) || iPadDesktop;
  const android = /Android/i.test(ua);
  const os = ios ? "ios" : android ? "android" : /Windows/i.test(ua) ? "windows" : /CrOS/.test(ua) ? "chromeos"
    : /Macintosh/.test(ua) ? "mac" : /Linux/.test(ua) ? "linux" : "other";
  const edge = /Edg(e|A|iOS)?\//.test(ua);
  const firefox = /Firefox|FxiOS/.test(ua);
  const samsung = /SamsungBrowser/.test(ua);
  const opera = /OPR\/|Opera/.test(ua);
  const chrome = !edge && !opera && !samsung && /Chrome|CriOS/.test(ua);
  const safari = !chrome && !edge && !firefox && !opera && !samsung && /Safari/.test(ua);
  const browser = edge ? "edge" : samsung ? "samsung" : firefox ? "firefox" : opera ? "opera"
    : chrome ? "chrome" : safari ? "safari" : "other";
  let standalone = false;
  try {
    standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || nav.standalone === true;
  } catch (e) {}
  return { os, browser, standalone };
}
const DEVICE_NAMES = { ios: "iPhone / iPad", android: "Android", windows: "Windows", mac: "Mac", linux: "Linux", chromeos: "Chromebook" };
const BROWSER_NAMES = { chrome: "Chrome", edge: "Edge", safari: "Safari", firefox: "Firefox", samsung: "Samsung Internet", opera: "Opera" };

function installGuide(p, lang) {
  const t = (fr, en, ar) => T3(lang, fr, en, ar);
  const { os, browser } = p;
  if (os === "ios") return [
    t("Ouvre cette page dans Safari.", "Open this page in Safari.", "افتح هذه الصفحة في متصفّح Safari."),
    t("Touche le bouton Partager (le carré avec une flèche vers le haut).", "Tap the Share button (the square with an arrow pointing up).", "اضغط على زر المشاركة (المربّع الذي يخرج منه سهم إلى الأعلى)."),
    t("Choisis « Sur l'écran d'accueil », puis « Ajouter ».", "Choose “Add to Home Screen”, then “Add”.", "اختر «إضافة إلى الشاشة الرئيسية» ثم «إضافة»."),
  ];
  if (os === "android") {
    if (browser === "firefox") return [
      t("Ouvre le menu ⋮ de Firefox.", "Open the Firefox ⋮ menu.", "افتح قائمة ⋮ في Firefox."),
      t("Touche « Installer ».", "Tap “Install”.", "اضغط على «تثبيت»."),
      t("Confirme : l'icône apparaît sur ton écran d'accueil.", "Confirm: the icon appears on your home screen.", "أكّد: ستظهر الأيقونة على شاشتك الرئيسية."),
    ];
    if (browser === "samsung") return [
      t("Ouvre le menu ≡ de Samsung Internet.", "Open the Samsung Internet ≡ menu.", "افتح قائمة ≡ في Samsung Internet."),
      t("Touche « Ajouter la page à », puis « Écran d'accueil ».", "Tap “Add page to”, then “Home screen”.", "اضغط «إضافة الصفحة إلى» ثم «الشاشة الرئيسية»."),
      t("Confirme avec « Ajouter ».", "Confirm with “Add”.", "أكّد بالضغط على «إضافة»."),
    ];
    return [
      t("Touche le bouton « Installer » ci-dessus, s'il s'affiche.", "Tap the “Install” button above, if it is shown.", "اضغط على زر «تثبيت» أعلاه إن ظهر."),
      t("Sinon, ouvre le menu ⋮ du navigateur.", "Otherwise, open the browser ⋮ menu.", "وإلا افتح قائمة ⋮ في المتصفّح."),
      t("Choisis « Installer l'application » (ou « Ajouter à l'écran d'accueil »).", "Choose “Install app” (or “Add to Home screen”).", "اختر «تثبيت التطبيق» (أو «إضافة إلى الشاشة الرئيسية»)."),
    ];
  }
  // ordinateurs : Windows, Mac, Linux, Chromebook
  if (browser === "safari") return [
    t("Dans Safari 17 ou plus récent, ouvre le menu « Fichier ».", "In Safari 17 or newer, open the “File” menu.", "في Safari 17 أو أحدث، افتح قائمة «ملف»."),
    t("Choisis « Ajouter au Dock ».", "Choose “Add to Dock”.", "اختر «إضافة إلى Dock»."),
    t("Confirme : l'application s'ouvre dans sa propre fenêtre.", "Confirm: the app opens in its own window.", "أكّد: سيُفتح التطبيق في نافذته الخاصة."),
  ];
  if (browser === "firefox" && os === "windows") return [
    // Firefox pour Windows gère les applications web depuis la version 143 (source : support.mozilla.org)
    t("Dans Firefox 143 ou plus récent, clique sur le bouton d'application web qui apparaît dans la barre d'adresse.", "In Firefox 143 or newer, click the web app button that appears in the address bar.", "في Firefox 143 أو أحدث، اضغط على زر تطبيق الويب الذي يظهر في شريط العنوان."),
    t("Firefox l'installe : elle apparaît dans la barre des tâches et dans le menu Démarrer.", "Firefox installs it: it appears on the taskbar and in the Start menu.", "يثبّته Firefox: سيظهر في شريط المهام وفي قائمة «ابدأ»."),
    t("Si Windows propose de l'épingler à la barre des tâches, accepte.", "If you are asked to pin it to the taskbar, accept.", "إذا عُرض عليك تثبيته في شريط المهام، فوافق."),
  ];
  if (browser === "firefox") return [
    t("Firefox ne permet pas encore d'installer une application web sur ce système.", "Firefox cannot yet install web apps on this system.", "لا يتيح Firefox بعدُ تثبيت تطبيقات الويب على هذا النظام."),
    t("Ouvre cette page avec Chrome ou Edge (ou Safari sur Mac) pour l'installer.", "Open this page with Chrome or Edge (or Safari on Mac) to install it.", "افتح هذه الصفحة بمتصفّح Chrome أو Edge (أو Safari على ماك) لتثبيتها."),
    t("Ou ajoute-la simplement à tes favoris (Ctrl + D, ou ⌘ + D sur Mac).", "Or simply bookmark it (Ctrl + D, or ⌘ + D on Mac).", "أو أضفها إلى المفضّلة (Ctrl + D، أو ⌘ + D على ماك)."),
  ];
  if (browser === "edge") return [
    t("Regarde à droite de la barre d'adresse : clique sur l'icône d'installation (un écran avec une flèche).", "Look at the right end of the address bar: click the install icon (a screen with an arrow).", "انظر إلى يمين شريط العنوان: اضغط على أيقونة التثبيت (شاشة عليها سهم)."),
    t("Ou ouvre le menu « … », choisis « Applications », puis « Installer ce site en tant qu'application ».", "Or open the “…” menu, choose “Apps”, then “Install this site as an app”.", "أو افتح قائمة «…» واختر «التطبيقات» ثم «تثبيت هذا الموقع كتطبيق»."),
    t("Confirme : l'application s'ouvre dans sa propre fenêtre.", "Confirm: the app opens in its own window.", "أكّد: سيُفتح التطبيق في نافذته الخاصة."),
  ];
  return [
    t("Regarde à droite de la barre d'adresse : clique sur l'icône d'installation (un écran avec une flèche).", "Look at the right end of the address bar: click the install icon (a screen with an arrow).", "انظر إلى يمين شريط العنوان: اضغط على أيقونة التثبيت (شاشة عليها سهم)."),
    t("Sinon, ouvre le menu ⋮ et cherche l'entrée « Installer… » (souvent sous « Enregistrer et partager »).", "Otherwise, open the ⋮ menu, choose “Cast, save, and share”, then “Install page as app…”.", "وإلا افتح قائمة ⋮ وابحث عن خيار «تثبيت…» (غالبًا ضمن «حفظ ومشاركة»)."),
    t("Confirme : l'application s'ouvre dans sa propre fenêtre.", "Confirm: the app opens in its own window.", "أكّد: سيُفتح التطبيق في نافذته الخاصة."),
  ];
}

const ICONS = {
  copy: <><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
  check: <polyline points="20 6 9 17 4 12" />,
  phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />,
  mail: <><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></>,
  share: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" /></>,
  download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></>,
  phoneDevice: <><rect x="5" y="2" width="14" height="20" rx="2.5" /><line x1="12" y1="18" x2="12.01" y2="18" /></>,
  chat: <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />,
  send: <><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></>,
  qr: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1" /></>,
  heart: <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />,
  refresh: <><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></>,
};
function Icon({ name, size = 18 }) {
  return (
    <svg className="cq-ico" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>
  );
}

/* ===================== Énergie du noyau et désintégrations =====================
   Énergie de liaison B : énergie libérée quand les nucléons s'assemblent (et qu'il faudrait
   fournir pour les séparer). Valeurs mesurées (AME) pour quelques noyaux ; sinon estimation
   par la formule semi-empirique de Weizsäcker (précise à ~1 % au-delà de A ≈ 20). */
/* B_MEASURED : data/isotopes.js, source unique partagée avec le jeu. */
function semfB(Z, N) {
  const A = Z + N;
  if (A < 2) return 0;
  const pair = (Z % 2 === 0 && N % 2 === 0) ? 1 : (Z % 2 === 1 && N % 2 === 1) ? -1 : 0;
  return 15.75 * A - 17.8 * Math.pow(A, 2 / 3) - 0.711 * Z * (Z - 1) / Math.cbrt(A)
       - 23.7 * (A - 2 * Z) * (A - 2 * Z) / A + pair * 11.18 / Math.sqrt(A);
}
function bindingOf(Z, N) {
  const k = `${Z}-${Z + N}`;
  if (B_MEASURED[k] !== undefined) return { B: B_MEASURED[k], measured: true };
  return { B: semfB(Z, N), measured: false };
}
// Z le plus stable pour un nombre de masse A (vallée de stabilité)
const zStable = (A) => A / (1.98 + 0.0155 * Math.pow(A, 2 / 3));
// Mode de désintégration le plus probable (simplifié) : null si le noyau est stable
function decayModeOf(Z, N, natural, radioactive) {
  const A = Z + N;
  if (A < 2) return null;
  if (natural && !radioactive) return null;
  if (Z >= 84 && N <= 1.6 * Z) return "alpha";
  const ns = Object.keys(NATURAL_ABUND[Z] || {}).map((a) => +a - Z);
  if (ns.length && !(natural && radioactive)) {
    if (N > Math.max(...ns)) return "bminus";
    if (N < Math.min(...ns)) return "bplus";
  }
  return Z < zStable(A) ? "bminus" : "bplus";
}
const DECAY_DAUGHTER = { bminus: [1, -1], bplus: [-1, 1], alpha: [-2, -2] };
const fmtMeV = (x, lang) => (Math.abs(x) >= 100 ? x.toFixed(0) : x.toFixed(1)).replace(".", lang === "en" ? "." : ",");

function BindingCurve({ Z, N }) {
  const W = 300, H = 190, x0 = 30, y0 = 10, w = 258, h = 150;
  const X = (a) => x0 + (a / 240) * w, Y = (b) => y0 + h - (b / 9.5) * h;
  let d = "";
  for (let A = 12; A <= 240; A += 2) {
    const z = zStable(A);   // courbe lissée : vallée de stabilité, sans le terme d'appariement
    const bb = (15.75 * A - 17.8 * Math.pow(A, 2 / 3) - 0.711 * z * (z - 1) / Math.cbrt(A) - 23.7 * (A - 2 * z) * (A - 2 * z) / A) / A;
    d += (d ? "L" : "M") + X(A).toFixed(1) + " " + Y(bb).toFixed(1);
  }
  const light = Object.keys(B_MEASURED).map((k) => { const [z, a] = k.split("-").map(Number); return [a, B_MEASURED[k] / a]; }).filter(([a]) => a < 20);
  const A = Z + N, me = A >= 2 ? bindingOf(Z, N).B / A : 0;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="cq-nz-svg" role="img" dir="ltr" aria-label="B/A">
      <rect x={x0} y={y0} width={w} height={h} className="cq-nz-frame" />
      {[2, 4, 6, 8].map((b) => <line key={b} x1={x0} x2={x0 + w} y1={Y(b)} y2={Y(b)} className="cq-nz-grid" />)}
      <path d={d} className="cq-be-curve" />
      {light.map(([a, b], i) => <circle key={i} cx={X(a)} cy={Y(b)} r="2.2" className="cq-be-pt" />)}
      <circle cx={X(56)} cy={Y(492.254 / 56)} r="3" className="cq-be-fe" />
      <text x={X(56)} y={Y(492.254 / 56) - 7} className="cq-nz-eqlbl" textAnchor="middle">Fe</text>
      {me > 0 && <><circle cx={X(A)} cy={Y(me)} r="6" className="cq-nz-you-ring" /><circle cx={X(A)} cy={Y(me)} r="3.2" className="cq-nz-you" /></>}
      {[0, 60, 120, 180, 240].map((a) => <text key={a} x={X(a)} y={y0 + h + 12} className="cq-nz-tick" textAnchor="middle">{a}</text>)}
      {[0, 4, 8].map((b) => <text key={b} x={x0 - 5} y={Y(b) + 3.5} className="cq-nz-tick" textAnchor="end">{b}</text>)}
      <text x={x0 + w} y={y0 + h + 24} className="cq-nz-ax" textAnchor="end">A →</text>
      <text x={x0 + w - 4} y={y0 + h - 8} className="cq-nz-ax" textAnchor="end">B/A (MeV)</text>
    </svg>
  );
}

function NuclearPanel({ Z, N, natural, radioactive, L, lang, lastDecay }) {
  const A = Z + N;
  const { B, measured } = bindingOf(Z, N);
  const mode = decayModeOf(Z, N, natural, radioactive);
  const fire = (kind) => {
    try { window.dispatchEvent(new CustomEvent("cq:nuclear", { detail: { kind, mode } })); } catch (e) {}
    try { document.querySelector("svg.cq-atom").scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {}
  };
  // comparaison : une liaison chimique ordinaire libère environ 4 eV (1 MeV = 1 000 000 eV)
  const chem = B > 0 ? Math.round((B * 1e6) / 4 / 1000) * 1000 : 0;
  const loc = lang === "ar" ? "ar-u-nu-latn" : lang === "en" ? "en-US" : "fr-FR";
  return (
    <details className="cq-nz cq-nrg">
      <summary>{L.nrgTitle}</summary>
      <div className="cq-nrg-body">
        {A < 2 && <p className="cq-nz-txt">{L.nrgSingle}</p>}
        {A >= 2 && B <= 0 && <p className="cq-nz-txt">{L.nrgUnbound}</p>}
        {A >= 2 && B > 0 && (
          <>
            <p className="cq-nrg-big" dir="ltr"><b>{measured ? "" : "≈ "}{fmtMeV(B, lang)} MeV</b> <span>· {fmtMeV(B / A, lang)} MeV / {L.nrgPerNucleon}</span></p>
            <p className="cq-nz-txt">{L.nrgExplain}{chem >= 1 && <> {L.nrgChemA} <b dir="ltr">{chem.toLocaleString(loc)}</b> {L.nrgChemB}</>}</p>
            <p className="cq-nrg-src">{measured ? L.nrgMeasured : (A < 20 ? L.nrgEstimLight : L.nrgEstim)}</p>
          </>
        )}
        <BindingCurve Z={Z} N={N} />
        <p className="cq-nz-txt">{L.nrgCurve}</p>
        <div className="cq-nrg-btns">
          {A >= 2 && B > 0 && <button type="button" className="cq-lab-go" onClick={() => fire("form")}>✦ {L.nrgForm}</button>}
          {mode && <button type="button" className="cq-anim-btn cq-nrg-decay" onClick={() => fire("decay")}>☢ {L.nrgDecay}</button>}
        </div>
        {mode ? <p className="cq-nz-txt">{L["dec_" + mode]} {L.nrgRandom}</p> : (A >= 2 && <p className="cq-nz-txt">{L.nrgStable}</p>)}
        {lastDecay && <p className="cq-nrg-last" dir="auto">☢ {lastDecay}</p>}
      </div>
    </details>
  );
}

/* ===================== LABO : activités guidées =====================
   Chaque activité suit la démarche scientifique : question → prédiction → expérience
   (l'élève manipule l'atome avec les commandes habituelles) → observation → explication.
   L'objectif est vérifié en direct sur l'état réel de l'atome (Z, neutrons N, charge q). */


// Labo du tableau périodique : familles, périodes et liens entre les familles


/* ===================== RÉACTIONS NUCLÉAIRES : fusion, fission, désintégration =====================
   Module évolutif : les noyaux et les réactions sont des DONNÉES. Ajouter une réaction = ajouter
   une ligne dans un tableau, sans toucher au moteur d'animation ni au calcul d'énergie.
   Énergie libérée Q = Σ B(produits) − Σ B(réactifs) (énergies de liaison ; B = 0 pour p et n). */
const NUC = {   // noyaux et particules disponibles
  p: { z: 1, n: 0 }, n: { z: 0, n: 1 }, d: { z: 1, n: 1 }, t: { z: 1, n: 2 }, he3: { z: 2, n: 1 }, he4: { z: 2, n: 2 },
  li6: { z: 3, n: 3 }, li7: { z: 3, n: 4 }, c12: { z: 6, n: 6 }, n14: { z: 7, n: 7 }, o16: { z: 8, n: 8 }, fe56: { z: 26, n: 30 },
  u235: { z: 92, n: 143 }, pu239: { z: 94, n: 145 }, b11: { z: 5, n: 6 }, n15: { z: 7, n: 8 },
  "e+": { lep: "e⁺" }, "e-": { lep: "e⁻" }, nu: { lep: "ν" }, anu: { lep: "ν̄" }, g: { lep: "γ" },
};

// identifiant d'un noyau (z, n) : celui de NUC s'il existe, sinon une entrée créée à la volée

// textes du bilan de fusion corrigé (Master Update 005, art. 63 à 65)

// courbe d'Aston interactive : valeurs mesurées (AME2020 jusqu'à A = 20, puis quelques noyaux lourds mesurés)


const nucMeasured = (id) => { const k = NUC[id]; return !k || k.lep || k.z + k.n < 2 || bindingOf(k.z, k.n).measured; };
const SUPN = (x) => String(x).split("").map((d) => SUPDIG[+d]).join("");
function nucLabel(id) {
  const k = NUC[id];
  if (!k) return id;
  if (k.lep) return k.lep;
  if (id === "n") return "n";
  if (id === "p") return "p";
  return SUPN(k.z + k.n) + ELEMENTS[k.z - 1][0];
}
// réactions de fusion connues (valeurs de Q calculées à partir des énergies de liaison mesurées)
const FUSION_REACTIONS = [
  { in: ["p", "p"], out: ["d", "e+", "nu"], Q: 0.42, key: "pp" },
  { in: ["d", "p"], out: ["he3", "g"], key: "dp" },
  { in: ["he3", "he3"], out: ["he4", "p", "p"], key: "he3he3" },
  { in: ["d", "t"], out: ["he4", "n"], key: "dt" },
  { in: ["d", "d"], out: ["he3", "n"], key: "dd" },
  { in: ["he4", "he4", "he4"], out: ["c12", "g"], key: "3a" },
  { in: ["c12", "he4"], out: ["o16", "g"], key: "ca" },
  { in: ["li7", "p"], out: ["he4", "he4"], key: "li7p" },
];
const FISSION_CHANNELS = [
  { target: "u235", out: [[56, 85], [36, 56]], nOut: 3, key: "u235a" },
  { target: "u235", out: [[54, 86], [38, 56]], nOut: 2, key: "u235b" },
  { target: "pu239", out: [[54, 80], [40, 63]], nOut: 3, key: "pu239" },
];
const DECAYS = [   // [Z, N, mode, clé d'usage]
  [6, 8, "bminus", "c14"], [1, 2, "bminus", "h3"], [19, 21, "bminus", "k40"], [27, 33, "bminus", "co60"],
  [53, 78, "bminus", "i131"], [55, 82, "bminus", "cs137"], [9, 9, "bplus", "f18"],
  [86, 136, "alpha", "rn222"], [88, 138, "alpha", "ra226"], [92, 146, "alpha", "u238"], [94, 145, "alpha", "pu239"],
];


// Amas de nucléons dessiné à plat (protons et neutrons mêlés), centré sur (0,0)




// Scène animée : réactifs → (éclair) → produits


/* ===================== Constructeur de noyaux 3D ===================== */
// Positions des nucléons : empilement compact (réseau cubique à faces centrées), couches de plus en plus éloignées
const NB_POS = [];
(function () {
  const pts = [], s = Math.SQRT1_2;
  for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) for (let k = -7; k <= 7; k++)
    if ((i + j + k) % 2 === 0) pts.push([i * s, j * s, k * s]);
  const h = (p) => Math.sin(p[0] * 12.9898 + p[1] * 78.233 + p[2] * 37.719) * 0.001;   // départage stable
  pts.sort((a, b) => (Math.hypot(...a) + h(a)) - (Math.hypot(...b) + h(b)));
  for (let q = 0; q < 260; q++) NB_POS.push(pts[q]);
})();
const NB_MAX = 250;
function nbCenter(A) {   // positions des A premiers nucléons, recentrées
  const P = NB_POS.slice(0, A), c = [0, 0, 0];
  P.forEach((p) => { c[0] += p[0] / A; c[1] += p[1] / A; c[2] += p[2] / A; });
  return P.map((p) => [p[0] - c[0], p[1] - c[1], p[2] - c[2]]);
}
function nbMix(z, n) {   // protons et neutrons répartis régulièrement, couche après couche
  const out = [], A = z + n; let pc = 0;
  for (let k = 0; k < A; k++) { const want = Math.round(((k + 1) * z) / A); if (want > pc) { out.push("p"); pc++; } else out.push("n"); }
  return out;
}
const M_P = 1.007276, M_N = 1.008665;
const QCOL = ["#FF6B6B", "#5FD38B", "#6FA8FF"];   // charges de couleur

function Nucleus3D({ types, quarks, zoom, label }) {
  const gRef = useRef(null), svgRef = useRef(null);
  const rot = useRef({ R: matMul(rotX(-0.35), rotY(0.5)), drag: null, vis: true });
  const pos = useMemo(() => nbCenter(types.length), [types.length]);
  useEffect(() => {
    let raf, last = 0; const r = rot.current;
    const ext = Math.max(0.6, ...pos.map((p) => Math.hypot(p[0], p[1], p[2])));
    const scale = Math.min(58, 104 / (ext + 0.55)) * zoom;
    const rad = 0.53 * scale;
    let io;
    try { io = new IntersectionObserver((e) => { r.vis = e[0].isIntersecting; }); svgRef.current && io.observe(svgRef.current); } catch (e) {}
    const draw = (now) => {
      raf = requestAnimationFrame(draw);
      if (!r.vis || (now - last < 33 && !r.drag)) return;
      last = now;
      if (!r.drag) r.R = matMul(rotY(0.006), r.R);
      const R = r.R, g = gRef.current;
      if (!g) return;
      const items = pos.map((p, i) => ({ i, x: (R[0] * p[0] + R[1] * p[1] + R[2] * p[2]) * scale, y: (R[3] * p[0] + R[4] * p[1] + R[5] * p[2]) * scale, z: R[6] * p[0] + R[7] * p[1] + R[8] * p[2] }));
      items.sort((a, b) => a.z - b.z);
      let s = "";
      for (const it of items) {
        if (Math.abs(it.x) > 200 + rad || Math.abs(it.y) > 140 + rad) continue;
        const isP = types[it.i] === "p", rr = rad * (1 + it.z * 0.05);
        const X = it.x.toFixed(1), Y = it.y.toFixed(1);
        if (!quarks) { s += `<circle cx="${X}" cy="${Y}" r="${rr.toFixed(1)}" fill="url(#nb-${isP ? "p" : "n"})"/>`; continue; }
        s += `<circle cx="${X}" cy="${Y}" r="${rr.toFixed(1)}" fill="${isP ? "#E85A47" : "#8C9AB4"}" fill-opacity="0.22" stroke="${isP ? "#FF9A8A" : "#C3CCDC"}" stroke-opacity="0.7" stroke-width="1"/>`;
        const fl = isP ? ["u", "u", "d"] : ["u", "d", "d"], qr = rr * 0.3;
        for (let k = 0; k < 3; k++) {
          const a = -Math.PI / 2 + k * 2.094 + it.i * 0.7, qx = it.x + Math.cos(a) * rr * 0.45, qy = it.y + Math.sin(a) * rr * 0.45;
          s += `<circle cx="${qx.toFixed(1)}" cy="${qy.toFixed(1)}" r="${qr.toFixed(1)}" fill="${QCOL[k]}"/>`;
          if (qr > 5.5) s += `<path d="${QUARK_GLYPH[fl[k]]}" transform="translate(${qx.toFixed(1)} ${qy.toFixed(1)}) scale(${(qr / 6.5).toFixed(2)})" fill="none" stroke="#0b1020" stroke-width="1.3" stroke-linecap="round"/>`;
        }
      }
      g.innerHTML = s;
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); try { io && io.disconnect(); } catch (e) {} };
  }, [pos, types, quarks, zoom]);
  const down = (e) => { rot.current.drag = { x: e.clientX, y: e.clientY }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) {} };
  const move = (e) => { const r = rot.current; if (!r.drag) return; const dx = e.clientX - r.drag.x, dy = e.clientY - r.drag.y; r.R = matMul(rotX(-dy * 0.01), matMul(rotY(dx * 0.01), r.R)); r.drag = { x: e.clientX, y: e.clientY }; };
  const up = () => { rot.current.drag = null; };
  return (
    <svg ref={svgRef} viewBox="-180 -125 360 250" className="cq-m3 cq-nb3" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="img" aria-label={label}>
      <defs>
        <radialGradient id="nb-p" cx="36%" cy="32%" r="72%"><stop offset="0%" stopColor="#FFC2B6" /><stop offset="45%" stopColor="#E85A47" /><stop offset="100%" stopColor="#6A1A10" /></radialGradient>
        <radialGradient id="nb-n" cx="36%" cy="32%" r="72%"><stop offset="0%" stopColor="#F3F6FC" /><stop offset="45%" stopColor="#8C9AB4" /><stop offset="100%" stopColor="#2E3850" /></radialGradient>
      </defs>
      <g ref={gRef} />
    </svg>
  );
}

// Réactions du réacteur où intervient un noyau donné (n === null : n'importe quel isotope de l'élément z)
function rxLinks(z, n) {
  const hit = (k) => k && !k.lep && k.z === z && (n === null || k.n === n);
  const out = [];
  FUSION_REACTIONS.forEach((r) => {
    if ([...r.in, ...r.out].some((id) => hit(NUC[id])))
      out.push({ label: r.in.map(nucLabel).join(" + ") + " → " + r.out.filter((id) => !NUC[id].lep || id === "n").map(nucLabel).join(" + "), to: { tab: "fusion", picks: [...r.in] } });
  });
  FISSION_CHANNELS.forEach((c, i) => {
    const t = NUC[c.target];
    if (hit(t) || c.out.some(([fz, fn]) => fz === z && (n === null || fn === n)))
      out.push({ label: "n + " + nucLabel(c.target) + " → " + c.out.map(([fz, fn]) => SUPN(fz + fn) + ELEMENTS[fz - 1][0]).join(" + "), to: { tab: "fission", fis: i } });
  });
  DECAYS.forEach(([dz, dn, mode], i) => {
    if (dz === z && (n === null || dn === n)) out.push({ label: "☢ " + SUPN(dz + dn) + ELEMENTS[dz - 1][0] + " (" + MODE_SYM[mode] + ")", to: { tab: "decay", dec: i } });
  });
  return out;
}
// Noms des couleurs conventionnelles (code CPK) des éléments du constructeur de molécules
const CPK_NAME = {
  H: { fr: "blanc", get en() { return __cqT("core-217", "en", 159); }, get ar() { return __cqT("core-217", "ar", 159); } }, C: { fr: "gris foncé (parfois noir)", get en() { return __cqT("core-217", "en", 160); }, get ar() { return __cqT("core-217", "ar", 160); } },
  N: { fr: "bleu", get en() { return __cqT("core-217", "en", 161); }, get ar() { return __cqT("core-217", "ar", 161); } }, O: { fr: "rouge", get en() { return __cqT("core-217", "en", 162); }, get ar() { return __cqT("core-217", "ar", 162); } }, S: { fr: "jaune", get en() { return __cqT("core-217", "en", 163); }, get ar() { return __cqT("core-217", "ar", 163); } },
  P: { fr: "orange", get en() { return __cqT("core-217", "en", 164); }, get ar() { return __cqT("core-217", "ar", 164); } }, F: { fr: "vert clair", get en() { return __cqT("core-217", "en", 165); }, get ar() { return __cqT("core-217", "ar", 165); } }, Cl: { fr: "vert", get en() { return __cqT("core-217", "en", 166); }, get ar() { return __cqT("core-217", "ar", 166); } },
  Br: { fr: "rouge brun", get en() { return __cqT("core-217", "en", 167); }, get ar() { return __cqT("core-217", "ar", 167); } }, I: { fr: "violet", get en() { return __cqT("core-217", "en", 168); }, get ar() { return __cqT("core-217", "ar", 168); } },
};
/* ===================== Carnet de découvertes (sans limite, gardé sur l'appareil) ===================== */
const CARNET_KEY = "cq:carnet";
function carnetLoad() { try { const c = JSON.parse(localStorage.getItem(CARNET_KEY)); if (c && c.mols && c.nucs) return c; } catch (e) {} return { mols: [], nucs: [] }; }
function carnetAdd(kind, entry) {
  const c = carnetLoad();
  if (c[kind].some((x) => x.k === entry.k && (!x.k2 || !entry.k2 || x.k2 === entry.k2))) return false;
  c[kind].unshift(entry); c[kind] = c[kind].slice(0, 300);
  try { localStorage.setItem(CARNET_KEY, JSON.stringify(c)); } catch (e) {}
  try { window.dispatchEvent(new CustomEvent("cq:carnet", { detail: entry.k })); } catch (e) {}
  return true;
}
function Carnet({ L, lang, kind, onOpen }) {
  const [c, setC] = useState(carnetLoad), [fresh, setFresh] = useState(null), [open, setOpen] = useState(false);
  useEffect(() => {
    const h = (e) => { setC(carnetLoad()); setFresh(e.detail); setTimeout(() => setFresh(null), 4000); };
    window.addEventListener("cq:carnet", h); return () => window.removeEventListener("cq:carnet", h);
  }, []);
  const list = c[kind], nNew = kind === "mols" ? list.filter((x) => !x.lib).length : list.filter((x) => x.s !== "stable").length;
  return (
    <section className="cq-links cq-carnet">
      <button type="button" className="cq-carnet-h" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        📓 {L.cnTitle} <b dir="ltr">{list.length}</b> <span className="cq-support-chev" aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>
      {fresh && list[0] && list[0].k === fresh && <p className="cq-mol-status ok" aria-live="polite">✨ {L.cnNew}</p>}
      {open && (
        <>
          <p className="cq-links-intro">{kind === "mols" ? L.cnMolIntro.replace(RX_N, plN(nNew)) : L.cnNucIntro.replace(RX_N, plN(nNew))}</p>
          <div className="cq-links-row">
            {list.length === 0 && <span className="cq-links-none">{L.cnEmpty}</span>}
            {list.map((x) => kind === "mols"
              ? <button key={x.k} type="button" className="cq-link-chip" onClick={() => onOpen(x)}><b dir="ltr">{x.f}</b>{x.lib && MOLLIB[x.lib] ? " " + (MOLLIB[x.lib].n[lang] || MOLLIB[x.lib].n.fr) : " ◐"}</button>
              : <button key={x.k} type="button" dir="ltr" className="cq-link-chip" onClick={() => onOpen(x)}>{x.s === "stable" ? "" : "☢ "}{SUPN(x.z + x.n)}{ELEMENTS[x.z - 1][0]}</button>)}
          </div>
          {list.length > 0 && <div className="cq-rx-row"><button type="button" className="cq-anim-btn" onClick={() => { { try { const k = carnetLoad(); k[kind] = []; localStorage.setItem(CARNET_KEY, JSON.stringify(k)); } catch (e) {} setC(carnetLoad()); } }}>{L.cnClear}</button></div>}
        </>
      )}
    </section>
  );
}

// Molécules de la bibliothèque qui contiennent un élément
const molsWith = (sy) => Object.values(MOLLIB).filter((x) => molCounts(x.m)[sy]);
const NB_PRESETS = [[1, 0], [1, 1], [1, 2], [2, 2], [3, 4], [6, 6], [6, 8], [8, 8], [26, 30], [92, 146]];
function nbStatus(Z, N) {
  const A = Z + N;
  if (A === 0) return { k: "empty" };
  if (Z === 0) return { k: A === 1 ? "freeN" : "noZ" };
  if (A === 1) return { k: "stable", B: 0 };
  const B = bindingOf(Z, N).B, meas = bindingOf(Z, N).measured;
  // énergie de séparation d'un nucléon ; sources homogènes pour les noyaux moyens et lourds
  const bOf = (z, n) => (z + n < 2 ? { B: 0, measured: true } : bindingOf(z, n));
  const sep = (z2, n2) => { const m1 = bOf(Z, N), m2 = bOf(z2, n2); return A > 40 && m1.measured !== m2.measured ? semfB(Z, N) - semfB(z2, n2) : m1.B - m2.B; };
  if (B <= 0) return { k: "unbound", B, meas };
  if (N > 0 && sep(Z, N - 1) < 0) return { k: "dripN", B, meas };
  if (Z > 1 && sep(Z - 1, N) < 0) return { k: "dripP", B, meas };
  const nat = !!(NATURAL_ABUND[Z] && NATURAL_ABUND[Z][A] !== undefined);
  const radio = isRadio(Z) || !!HALF_LIFE[Z + "-" + A];
  if (nat && !radio) return { k: "stable", B, meas };
  if (nat && radio) return { k: "natRadio", B, meas, mode: Z >= 84 ? "alpha" : null };
  return { k: "radio", B, meas, mode: decayModeOf(Z, N, false, false) };
}
const MODE_SYM = { alpha: "α", bminus: "β⁻", bplus: "β⁺" };

// Noyau en vraie 3D (moteur WebGL) ; repli sur la vue SVG si WebGL est absent
function nucModel(types, quarks, ex) {
  const pos = nbCenter(types.length), atoms = [];
  types.forEach((t, i) => {
    const p = pos[i].map((v, k) => v + Math.sin((i + 1) * (12.9898 + k * 7.31)) * 0.09);   // léger désordre : un noyau n'est pas un cristal
    pos[i] = p;
    atoms.push({ x: p[0] * ex, y: p[1] * ex, z: p[2] * ex, el: t, color: t === "p" ? "#E85A47" : "#A9B4C8", vdw: 0.5, ball: 0.5, op: quarks ? 0.3 : 1, jit: 1 });
  });
  if (quarks) types.forEach((t, i) => {
    const p = pos[i], fl = t === "p" ? ["u", "u", "d"] : ["u", "d", "d"];
    // triangle de trois quarks dans une orientation propre à chaque nucléon
    const a1 = i * 2.39996, a2 = i * 1.3;
    const nx = Math.cos(a1) * Math.sin(a2), ny = Math.sin(a1) * Math.sin(a2), nz = Math.cos(a2);
    let ux = -ny, uy = nx, uz = 0; const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
    const vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
    for (let k = 0; k < 3; k++) {
      const th = (k * 2 * Math.PI) / 3, r = 0.22;
      atoms.push({ x: p[0] * ex + r * (Math.cos(th) * ux + Math.sin(th) * vx), y: p[1] * ex + r * (Math.cos(th) * uy + Math.sin(th) * vy), z: p[2] * ex + r * (Math.cos(th) * uz + Math.sin(th) * vz),
        el: fl[k], color: QCOL[k], vdw: 0.12, ball: 0.12, follow: i, jit: 1.4, q: k });
    }
  });
  return { atoms, bonds: [] };
}
function Nucleus3DGL({ types, quarks, zoom, label, L, lang }) {
  const box = useRef(null), vw = useRef(null);
  const [st, setSt] = useState(() => (canWebGL() ? "loading" : "fail"));
  const [ex, setEx] = useState(1), [jitOn, setJitOn] = useState(true), [auto, setAuto] = useState(true), [sel, setSel] = useState(null);
  const model = useMemo(() => nucModel(types, quarks, ex), [types, quarks, ex]);
  const modelRef = useRef(model); modelRef.current = model;
  const sig = types.length + (quarks ? "q" : "");
  useEffect(() => {
    if (st === "fail") return;
    let alive = true;
    loadCQ3D().then((lib) => {
      if (!alive || !box.current) return;
      if (!lib.supported()) { setSt("fail"); return; }
      try {
        vw.current = lib.create(box.current, { onSelect: (s) => setSel(s), lowPower: lowPowerDevice(), onLost: () => setSt("fail"), style: "spacefill", margin: 1.45 });
        vw.current.setModel(modelRef.current, "spacefill"); setSt("ok");
      } catch (e) { setSt("fail"); }
    }).catch(() => { if (alive) setSt("fail"); });
    return () => { alive = false; if (vw.current) { try { vw.current.dispose(); } catch (e) {} vw.current = null; } };
  }, [st === "fail"]);
  const lastSig = useRef(sig), zoomRef = useRef(zoom); zoomRef.current = zoom;
  useEffect(() => {
    if (!vw.current) return;
    if (lastSig.current === sig) { vw.current.updatePositions(model); vw.current.recenter(); if (zoomRef.current !== 1) vw.current.setZoomLevel(zoomRef.current); }   // vue éclatée : on déplace seulement
    else { vw.current.setModel(model, "spacefill"); if (zoomRef.current !== 1) vw.current.setZoomLevel(zoomRef.current); setSel(null); lastSig.current = sig; }
  }, [model]);
  useEffect(() => { if (vw.current) vw.current.setJitter(jitOn, quarks ? 0.035 : 0.05); }, [jitOn, quarks, st]);
  useEffect(() => { if (vw.current) vw.current.setAutoRotate(auto); }, [auto, st]);
  useEffect(() => { if (vw.current) vw.current.setZoomLevel(zoom); }, [zoom]);
  if (st === "fail") return <Nucleus3D types={types} quarks={quarks} zoom={zoom} label={label} />;
  let info = null;
  if (sel && sel.kind === "atom" && model.atoms[sel.id]) {
    const a = model.atoms[sel.id];
    info = a.el === "p" ? L.n3P : a.el === "n" ? L.n3N : (a.el === "u" ? L.n3U : L.n3D) + " " + L.n3Color.replace("{c}", L["n3C" + a.q]);
  }
  return (
    <div className="cq-gl-wrap">
      <div className="cq-gl" ref={box} role="img" aria-label={label}>
        {st === "loading" && <div className="cq-gl-load">{L.g3Loading}</div>}
      </div>
      <div className="cq-gl-bar">
        <button type="button" className="cq-anim-btn" onClick={() => vw.current && vw.current.recenter()}>◎ {L.g3Center}</button>
        <button type="button" className="cq-anim-btn" onClick={() => { vw.current && vw.current.reset(); }}>⟲ {L.g3Reset}</button>
        <button type="button" className={"cq-orb-btn" + (auto ? " on" : "")} aria-pressed={auto} onClick={() => setAuto((x) => !x)}>↻ {L.g3Auto}</button>
        <button type="button" className={"cq-orb-btn" + (jitOn ? " on" : "")} aria-pressed={jitOn} onClick={() => setJitOn((x) => !x)}>〰 {L.n3Jit}</button>
      </div>
      <label className="cq-bc-sl"><span>{L.n3Ex}{lang === "fr" ? " :" : ":"} <b dir="ltr">×{ex.toFixed(1).replace(".", lang === "en" ? "." : ",")}</b></span>
        <input type="range" min="1" max="2.4" step="0.1" value={ex} onChange={(ev) => setEx(+ev.target.value)} aria-label={L.n3Ex} /></label>
      <p className="cq-rx-hint">{L.n3Hint}</p>
      {info && (
        <div className="cq-gl-info" aria-live="polite"><p className="cq-nz-txt">{info}</p>
          <button type="button" className="cq-gl-x" onClick={() => { setSel(null); vw.current && vw.current.select(null); }} aria-label={L.g3Close}>✕</button></div>
      )}
    </div>
  );
}

function NucleusBuilder({ L, lang, onLoad, init, onReact }) {
  const [types, setTypes] = useState(() => (init && init[0] + init[1] > 0 && init[0] + init[1] <= NB_MAX ? nbMix(init[0], init[1]) : nbMix(6, 6)));
  const [msg, setMsg] = useState(null);
  const [quarks, setQuarks] = useState(false);
  const [zoom, setZoom] = useState(1);
  const Z = types.filter((t) => t === "p").length, N = types.length - Z, A = Z + N;
  const name = (z) => (z >= 1 && z <= 118 ? NM(z, lang) : "—");
  const change = (kind, d) => {
    const before = Z;
    let t = types.slice();
    if (d > 0) { if (t.length >= NB_MAX || (kind === "p" && Z >= 118)) return; t.push(kind); }
    else {
      let i = t.lastIndexOf(kind);
      if (i < 0) return;
      const j = t.length - 1; [t[i], t[j]] = [t[j], t[i]]; t.pop();
    }
    setTypes(t);
    const zA = t.filter((x) => x === "p").length;
    if (kind === "p") setMsg(zA >= 1 && before >= 1 ? L.nbMsgP.replace("{a}", name(before)).replace("{b}", name(zA)) : null);
    else setMsg(zA >= 1 ? L.nbMsgN.replace("{b}", name(zA)).replace("{x}", name(zA) + "-" + t.length) : null);
  };
  const st = nbStatus(Z, N);
  useEffect(() => {
    if (Z < 1 || !["stable", "natRadio", "radio"].includes(st.k)) return;
    const tm = setTimeout(() => carnetAdd("nucs", { k: Z + "-" + N, z: Z, n: N, s: st.k }), 1500);
    return () => clearTimeout(tm);
  }, [Z, N, st.k]);
  const B = st.B || 0, dm = B / U_MEV;
  const mass = Z * M_P + N * M_N - dm;
  const fm = (x, d) => x.toFixed(d).replace(".", lang === "en" ? "." : ",");
  const sym = Z >= 1 ? ELEMENTS[Z - 1][0] : "n";
  const stTxt = {
    empty: L.nbEmpty, freeN: L.nbFreeN, noZ: L.nbNoZ, unbound: L.nbUnbound, dripN: L.nbDripN, dripP: L.nbDripP,
    stable: L.nbStable, natRadio: L.nbNatRadio, radio: L.nbRadio,
  }[st.k];
  const stCls = st.k === "stable" ? "ok" : st.k === "natRadio" || st.k === "radio" ? "hyp" : "bad";
  const heavyQ = A > 60;
  return (
    <div className="cq-nb">
      <p className="cq-lab-intro">{L.nbIntro}</p>
      <div className="cq-rx-row"><span className="cq-orb-lab">{L.nbPresets}</span>
        {NB_PRESETS.map(([z, n]) => (
          <button key={z + "-" + n} type="button" dir="ltr" className={"cq-orb-btn" + (z === Z && n === N ? " on" : "")}
                  onClick={() => { setTypes(nbMix(z, n)); setMsg(null); if (z + n > 60) setQuarks(false); }}>{SUPN(z + n)}{ELEMENTS[z - 1][0]}</button>
        ))}
      </div>
      <div className="cq-nb-ctl">
        <div className="cq-nb-grp cq-nb-p">
          <span className="cq-nb-cnt"><b>{Z}</b> {L.nbProtons}</span>
          <button type="button" className="cq-nb-btn" onClick={() => change("p", -1)} disabled={Z === 0} aria-label={L.nbRemP}>−</button>
          <button type="button" className="cq-nb-btn" onClick={() => change("p", 1)} disabled={A >= NB_MAX || Z >= 118} aria-label={L.nbAddP}>+</button>
        </div>
        <div className="cq-nb-grp cq-nb-n">
          <span className="cq-nb-cnt"><b>{N}</b> {L.nbNeutrons}</span>
          <button type="button" className="cq-nb-btn" onClick={() => change("n", -1)} disabled={N === 0} aria-label={L.nbRemN}>−</button>
          <button type="button" className="cq-nb-btn" onClick={() => change("n", 1)} disabled={A >= NB_MAX} aria-label={L.nbAddN}>+</button>
        </div>
      </div>
      {A > 0 ? <Nucleus3DGL types={types} quarks={quarks && !heavyQ} zoom={zoom} label={`${A} ${sym}`} L={L} lang={lang} /> : <div className="cq-nb-void">{L.nbEmpty}</div>}
      <div className="cq-rx-row cq-nb-view">
        <button type="button" className={"cq-orb-btn" + (quarks && !heavyQ ? " on" : "")} aria-pressed={quarks && !heavyQ} disabled={heavyQ} onClick={() => setQuarks((q) => !q)}>{L.nbQuarks}</button>
        <span className="cq-orb-lab">{L.nbZoom}</span>
        {[1, 1.7, 2.6].map((zm) => (
          <button key={zm} type="button" className={"cq-orb-btn" + (zoom === zm ? " on" : "")} onClick={() => setZoom(zm)}>×{String(zm).replace(".", lang === "en" ? "." : ",")}</button>
        ))}
      </div>
      <p className="cq-rx-hint">{heavyQ ? L.nbQuarksHeavy : quarks ? L.nbQuarksNote : L.nbDrag}</p>
      {msg && <p className="cq-nb-msg" aria-live="polite">{msg}</p>}
      <div className="cq-nb-id">
        <p className="cq-nb-big" dir="ltr"><sup>{A}</sup><sub>{Z}</sub>{sym}</p>
        <div>
          <p className="cq-mol-name">{Z >= 1 ? `${name(Z)}-${A}` : A === 1 ? L.nbNeutron1 : "—"}</p>
          <p className={"cq-mol-status " + stCls}>{stTxt}{st.mode ? " " + (MODE_SYM[st.mode] || "") : ""}</p>
        </div>
      </div>
      {A > 0 && (
        <div className="cq-mol-tiles" dir="ltr">
          <span><b>{Z}</b><i>{L.nbProtons}</i></span>
          <span><b>{N}</b><i>{L.nbNeutrons}</i></span>
          <span><b>{A}</b><i>{L.nbMassNum}</i></span>
          <span><b>+{Z} e</b><i>{L.nbCharge}</i></span>
          {Z >= 1 && <span><b>{N === 0 ? "—" : fm(N / Z, 2)}</b><i>N / Z</i></span>}
          {A >= 2 && B > 0 && <span><b>{st.meas ? "" : "≈ "}{fmtMeV(B, lang)} MeV</b><i>{L.nbB}</i></span>}
          {A >= 2 && B > 0 && <span><b>{fm(B / A, 2)} MeV</b><i>{L.nbBA}</i></span>}
          {A >= 2 && B > 0 && <span><b>{fm(dm, 4)} u</b><i>{L.nbDefect}</i></span>}
          {Z >= 1 && <span><b>{fm(mass, A > 99 ? 2 : 4)} u</b><i>{L.nbMassNuc}</i></span>}
        </div>
      )}
      {A >= 2 && B > 0 && <p className="cq-nz-txt">{L.nbEmc2}</p>}
      {Z >= 1 && (
        <div className="cq-rx-row">
          <button type="button" className="cq-anim-btn" onClick={() => onLoad(Z, N)}>{L.rxSeeAtom}</button>
        </div>
      )}
      {onReact && Z >= 1 && (() => {
        const lk = rxLinks(Z, N);
        return lk.length > 0 && (
          <div className="cq-links-row"><span className="cq-orb-lab">{L.lnkRx}</span>
            {lk.map((x, i) => <button key={i} type="button" dir="ltr" className="cq-link-chip" onClick={() => onReact(x.to)}>{x.label}</button>)}
          </div>
        );
      })()}
      <p className="cq-nrg-src">{L.nbModel}</p>
    </div>
  );
}

/* ===================== Barrière coulombienne et effet tunnel ===================== */








/* ===================== Réaction en chaîne (fission) ===================== */
// Modèle pédagogique par générations : chaque neutron s'échappe (fuite), est capturé par les barres de
// contrôle, est absorbé sans fission, ou provoque une nouvelle fission qui libère 2 ou 3 neutrons.

   // probabilité de fission d'un neutron resté dans le cœur



// Vue globale : nombre de fissions par génération, à partir de 100 fissions

// Vue microscopique : arbre d'une chaîne qui part d'une seule fission







/* ===================== Fission en 3D (animation pédagogique, modèle de la goutte) ===================== */



/* Démarche scientifique (P015) : hypothèse FACULTATIVE avant l'expérience, comparaison après le résultat.
   Jamais de note ni de « mauvaise réponse » : une prédiction qui ne se vérifie pas est un indice.
   Rien ne quitte l'appareil ; l'élève peut garder la comparaison dans son carnet d'expériences (cq:notes). */

/* M5-P015b — hypothèse demandée par l'enseignant, pour une séance : la liste des activités concernées vit dans sessionStorage
   (elle s'efface quand l'application est fermée) et ne vaut que sur l'appareil où elle est réglée (vue classe projetée). Facultative par défaut. */
const HY_REQ = "cq:hy:req", HY_ACTS = ["fusion", "hstates", "dissolve", "evap", "sep", "chr"];
const hyReqList = () => { try { const v = JSON.parse(sessionStorage.getItem(HY_REQ) || "[]"); return Array.isArray(v) ? v.filter((x) => HY_ACTS.includes(x)) : []; } catch (e) { return []; } };

const hyReqSet = (list) => { try { sessionStorage.setItem(HY_REQ, JSON.stringify(list)); } catch (e) {} try { window.dispatchEvent(new Event("cq-hyreq")); } catch (e) {} };
const HY_REQ_TXT = {
  fr: { req: "demandée par ton enseignant", reqMsg: "Ton enseignant demande une hypothèse pour cette activité. « Je ne sais pas » est une réponse acceptée.", gate: "Formule d'abord ton hypothèse (ou « Je ne sais pas ») : le résultat s'affichera ensuite.",
    tTitle: "Hypothèse avant l'expérience", tIntro: "Facultative par défaut. Coche les activités où tu la demandes pour cette séance. « Je ne sais pas » reste toujours accepté.", tNote: "Ce réglage ne vaut que sur cet appareil (par exemple la vue classe projetée) et s'efface quand l'application est fermée. Les hypothèses restent sur l'appareil, rien n'est envoyé.", tAll: "Toutes", tNone: "Aucune",
    acts: { fusion: "Fusion nucléaire (réacteur)", hstates: "États de l'hydrogène", dissolve: "Paillasse du sel : dissolution", evap: "Paillasse du sel : évaporation", sep: "Séparer un mélange", chr: "Chromatographie d'une feuille" } },
  get en() { return __cqT("core-217", "en", 169); },
  get ar() { return __cqT("core-217", "ar", 169); },
};
// lecture réactive du réglage (mis à jour quand l'enseignant le change dans le même écran)



// opts : [{ k, t }] ; outcome : { id, k, t } (k null = indécidable) ; resetKey : change de question → on repart de zéro






/* ===================== Laboratoire de réactions chimiques : estérification ===================== */



       // constantes d'équilibre (ordres de grandeur classiques : 67 %, 60 %, 5 %)


// Modèle : A + B ⇌ E + W, vitesse k(T, catalyseur) × (a·b − e·w/K) ; équation intégrée pas à pas sur 10 heures




// Vue moléculaire : liaisons rompues (rouge) et formées (vert), avec l'oxygène marqué ¹⁸O de l'alcool


// Vue microscopique : les molécules du mélange réagissent dans les deux sens (équilibre dynamique)


/* ===================== Contrôleur d'animation (réutilisable) ===================== */
// Lecture, pause, retour à l'étape précédente, étape suivante, vitesse, boucle et curseur de progression avec repères.


/* ===================== Estérification en 3D ===================== */
// Squelettes : chaîne de l'acide (après le carbone du groupe carboxyle) et groupe alkyle de l'alcool (arbre : parent de chaque carbone)



// repère orthonormé construit sur trois points (pour superposer deux géométries)

// transformation rigide qui envoie le triplet (a,b,c) sur (A,B,C)







/* ===================== Titrage acide-base : l'élève verse lui-même ===================== */







/* ===================== Laboratoire des conditions : température et pression ===================== */
          // eau liquide (Harned et Owen)
   // équation d'Antoine




/* ===================== Nature des solutions : acide, base, neutre ; fort ou faible ===================== */




/* ===================== Oxydoréduction : lame de métal et pile ===================== */




/* ===================== Cinétique chimique : collisions, température et énergie d'activation, concentration ===================== */




// Simulation de collisions : σ² ∝ T ; fraction efficace des collisions ≈ e^(−Ea/σ²) (collisions pondérées par le flux, 2D)






/* ===================== Enzymes : site actif, saturation et inhibition, température et pH ===================== */



// activité selon la température : Arrhenius (Ea = 50 kJ/mol) × fraction non dénaturée 1/(1 + e^((T−Tm)/w))
   // optimums du modèle ≈ 41 °C et ≈ 79 °C (Taq : 75-80 °C)






/* ===================== Équilibres chimiques : équilibre dynamique, Q et K, principe de Le Chatelier ===================== */



// K = 54 et calcul exact de l'équilibre : EQUILIBRIUM ENGINE 001 (engines/equilibrium-game.js), source unique partagée avec la campagne 13

// Haber : log10 Kp (½N₂ + 3/2 H₂ ⇌ NH₃, atm⁻¹) selon Gillespie et Beattie ; fraction molaire de NH₃ pour un mélange 1 : 3




/* ===================== Métabolisme : respiration cellulaire, fermentation, photosynthèse ===================== */
// Étapes pour 1 glucose : [id, lieu, ATP, NADH, FADH2, CO2, carbones encore dans les molécules]





/* ===================== Thermodynamique chimique : enthalpie, entropie, énergie libre ===================== */
// énergies de liaison, réactions et ΔH/ΔS standard : THERMO ENGINE 001 (engines/thermo-game.js), source unique partagée avec la campagne 12







/* ===================== Chimie appliquée : traitement de l'eau, éléments du quotidien ===================== */




/* ===================== Jeu : fertiliser un champ de mil au Sahel ===================== */
// Apports (kg d'éléments par hectare) : N, P, K, matière organique (MO), coût en pièces ; slow = part libérée la saison suivante








/* ===================== Son : musique générative originale et effets sonores (Web Audio, aucun fichier, hors connexion) ===================== */
// Chaque ambiance est composée en direct par l'application : accords, arpèges, cloches et basse, uniquement en modes majeurs ou lumineux.
const AU_AMB = {
  mol: { bpm: 88, chords: [[48, 55, 59, 64, 71], [52, 55, 59, 62, 67], [53, 57, 60, 64, 71], [55, 59, 62, 64, 69]], pad: "triangle", arp: 0.7, pluck: "triangle", bell: 0.12, bass: 1, cut: 1500 },
  cosmos: { bpm: 60, chords: [[50, 57, 62, 64, 69], [55, 59, 62, 66, 71], [47, 54, 57, 62, 66], [57, 61, 64, 69, 71]], pad: "sine", arp: 0, pluck: "sine", bell: 0.3, bass: 0.5, cut: 1100 },
  vivant: { bpm: 76, chords: [[53, 57, 60, 65, 67], [50, 57, 60, 65, 69], [58, 62, 65, 69, 72], [48, 55, 60, 62, 67]], pad: "sine", arp: 0.55, pluck: "sine", bell: 0.08, bass: 0.7, cut: 1300 },
  focus: { bpm: 70, chords: [[55, 59, 62, 66, 69], [55, 59, 62, 66, 69], [48, 55, 59, 64, 67], [48, 55, 59, 64, 67]], pad: "sine", arp: 0.25, pluck: "sine", bell: 0, bass: 0.6, cut: 900, pulse: 1 },
  wonder: { bpm: 72, chords: [[48, 55, 60, 64, 67], [47, 55, 59, 62, 67], [45, 52, 57, 60, 64], [41, 53, 57, 60, 67]], pad: "triangle", arp: 0.35, pluck: "sine", bell: 0.3, bass: 0.8, cut: 1700 },
  // « Crystal Kingdom » (direction artistique du cahier) : cloches claires, nappes sinusoïdales, tempo lent ; accords majeurs et lydiens
  crystal: { bpm: 66, chords: [[50, 57, 62, 66, 69], [52, 59, 64, 68, 71], [47, 54, 59, 63, 66], [50, 57, 62, 64, 69]], pad: "sine", arp: 0.45, pluck: "sine", bell: 0.45, bass: 0.4, cut: 2400 },
  adventure: { bpm: 104, chords: [[50, 57, 62, 66, 69], [45, 52, 57, 61, 64], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62]], pad: "triangle", arp: 0.9, pluck: "triangle", bell: 0.1, bass: 1, cut: 1900, pulse: 1 },
};
const AU_KEY = "cq:audio";
// Thème principal de Chemistry Quest : cinq notes montantes (degrés 1-5-3-6-8 de la gamme majeure), toujours joué sur l'accord de départ.
const AU_THEME = [[0, 0, 1.4], [7, 0.5, 1.2], [4, 1, 1.2], [9, 1.5, 1.6], [12, 2.5, 2.6]];
// Ambiance associée à chaque espace et atelier (choix automatique)
const AU_CTX = { explore: "wonder", mol: "mol", nuc: "cosmos", defi: "adventure", path: "adventure", atom: "wonder", table: "wonder", inv: "focus",
  struct: "mol", rx: "adventure", sol: "focus", bio: "vivant", nat: "vivant", app: "vivant", jeu: "mol", atlas: "wonder", crystal: "crystal" };
const AU = (() => {
  let ctx = null, master, musicBus, sfxBus, ambGain, LAY = null, cur = null, narr = false, delay, fb, timer = null, step = 0, nextT = 0, amb = null, live = false, duckN = 0;
  let layers = { atmosphere: 1, harmony: 1, rhythm: 1, orchestration: 1 };
  let ctxAmb = null, pending = null, themeNext = false, sleepT = null, sleepEnd = 0;
  const lastSfx = {};
  let prefs = { music: false, sfx: false, mv: 0.5, sv: 0.6, amb: "mol", auto: true, profile: "custom", adapt: true, mix: { master: 1, amb: 0.6, voice: 1, sonif: 0.6 } };
  try { const p = JSON.parse(localStorage.getItem(AU_KEY) || "null"); if (p) { const n = normPrefs(p); prefs = { ...prefs, ...p, profile: n.profile, adapt: n.adapt, mix: { ...n.mix } }; } } catch (e) {}
  // vue « bus » des préférences pour AUDIO ENGINE 001 (les volumes musique et effets restent mv et sv, comme avant)
  const P = () => ({ ...prefs, mix: { ...prefs.mix, music: prefs.mv, sfx: prefs.sv } });
  const gMusic = () => busGain(P(), "music", narr) * 1.8 * (duckN ? 0.3 : 1), gSfx = () => busGain(P(), "sfx") * 1.2;
  const dbg = (k, v) => { try { if (localStorage.getItem("cq:audio:debug") === "1") { const D = (window.__cqAudio = window.__cqAudio || { log: [] }); D.log.push([k, v, Math.round(performance.now())]); D.layers = { ...layers }; D.narr = narr; D.ctx = !!ctx; D.live = live; } } catch (e) {} };
  const emit = () => window.dispatchEvent(new CustomEvent("cq:audio", { detail: { ...prefs, now: amb || eff(), sleepEnd } }));
  const save = () => { try { localStorage.setItem(AU_KEY, JSON.stringify(prefs)); } catch (e) {} emit(); };
  const eff = () => (prefs.auto && ctxAmb ? ctxAmb : prefs.amb);
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function init() {
    if (ctx) return true;
    try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC(); } catch (e) { return false; }
    master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = gSfx(); sfxBus.connect(master);
    // couches synchronisées : harmonie (nappes), rythme (basse, pulsation), orchestration (thème) ; l'atmosphère (arpèges, cloches) passe par le bus d'ambiance
    ambGain = ctx.createGain(); ambGain.gain.value = clamp01(prefs.mix.amb / 0.6); ambGain.connect(musicBus);
    LAY = {}; for (const k of ["atmosphere", "harmony", "rhythm", "orchestration"]) { LAY[k] = ctx.createGain(); LAY[k].gain.value = layers[k]; LAY[k].connect(k === "atmosphere" ? ambGain : musicBus); }
    // écho doux (moins coûteux qu'une réverbération) pour donner de l'espace
    delay = ctx.createDelay(1.5); delay.delayTime.value = 0.36; fb = ctx.createGain(); fb.gain.value = 0.32;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2200;
    delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(musicBus);
    document.addEventListener("visibilitychange", () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else if (prefs.music || prefs.sfx) ctx.resume().catch(() => {}); });
    return true;
  }
  function voice(type, f, t, dur, peak, att, rel, dest, cut, detune) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; if (detune) o.detune.value = detune;
    let out = o; if (cut) { const fl = ctx.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = cut; o.connect(fl); out = fl; }
    out.connect(g); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + att); g.gain.setValueAtTime(peak, t + Math.max(att, dur - rel)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(dest || cur || musicBus); if (!dest) g.connect(delay);
    o.start(t); o.stop(t + dur + 0.05);
  }
  // le thème, joué en clochettes douces (fondamentale + partiel inharmonique, comme un carillon)
  function theme(t, key, beat, vol, dest) {
    AU_THEME.forEach(([m, b, d]) => { const f = hz(key + 24 + m), tt = t + b * beat;
      voice("sine", f, tt, d, vol, 0.006, d * 0.95, dest); voice("sine", f * 2.76, tt, d * 0.4, vol * 0.18, 0.004, d * 0.35, dest); voice("triangle", f / 2, tt, d * 0.8, vol * 0.25, 0.02, d * 0.7, dest, 1200); });
  }
  // passage d'un univers à l'autre : un balayage ascendant très doux, comme une porte qui s'ouvre
  function door(t, key) { [0, 4, 7, 11, 14, 19].forEach((m, i) => voice("sine", hz(key + 36 + m), t + i * 0.07, 1.6, 0.012, 0.01, 1.5)); }
  function schedule() {
    while (nextT < ctx.currentTime + 0.7) {
      let s = step % 32;
      if (pending && s % 8 === 0) {   // changement d'ambiance au début d'une mesure : pas de coupure
        amb = pending; pending = null; step = 0; s = 0; themeNext = true; door(nextT, AU_AMB[amb].chords[0][0]); emit();
      }
      const A = AU_AMB[amb]; if (!A) return; const st = 60 / A.bpm / 2;   // croche
      const bar = Math.floor(s / 8), ch = A.chords[bar], t = nextT, barLen = st * 8;
      if (s % 8 === 0) {   // nappe d'accord (harmonie) et basse (rythme)
        cur = LAY.harmony; ch.slice(1).forEach((m, i) => { voice(A.pad, hz(m), t, barLen + 1.2, 0.028, 1.2, 1.4, null, A.cut, (i % 2 ? 6 : -6)); });
        cur = LAY.rhythm; if (A.bass) voice("sine", hz(ch[0] - 12), t, barLen * 0.9, 0.06 * A.bass, 0.05, 0.6);
      }
      // le thème revient au début du cycle (à l'ouverture, puis tous les quatre cycles), sur l'accord de départ
      const themeHere = s === 0 && (themeNext || step % 128 === 0 && step > 0);
      cur = LAY.orchestration; if (themeHere) { theme(t + st * 2, A.chords[0][0], st * 2, themeNext ? 0.03 : 0.02); themeNext = false; }
      cur = LAY.rhythm; if (A.pulse && s % 2 === 0) voice("sine", hz(ch[0]), t, 0.25, 0.018, 0.005, 0.2);
      cur = LAY.atmosphere;
      if (!(bar === 0 && step % 128 < 8) && A.arp && Math.random() < A.arp) { const n = ch[1 + ((s * 3 + Math.floor(Math.random() * 2)) % 4)] + 12; voice(A.pluck, hz(n), t, 0.9, 0.035, 0.006, 0.85, null, 3200); }
      if (A.bell && Math.random() < A.bell / 4) { const n = ch[1 + Math.floor(Math.random() * 4)] + 24; voice("sine", hz(n), t, 2.2, 0.02, 0.004, 2.1); voice("sine", hz(n) * 2.76, t, 0.8, 0.006, 0.003, 0.75); }
      cur = null; nextT += st; step++;
    }
  }
  // couches : nouvelle valeur au début de la mesure suivante (transition sur le temps musical, jamais en plein milieu)
  function setLayers(l) { if (!l) return; const same = Object.keys(l).every((k) => layers[k] === l[k]); if (same) return; layers = { ...layers, ...l }; dbg("layers", { ...layers });
    if (!ctx || !LAY) return; const A = AU_AMB[amb] || AU_AMB.mol, st = 60 / A.bpm / 2, at = live ? Math.max(ctx.currentTime, nextT + ((8 - (step % 8)) % 8) * st) : ctx.currentTime;
    for (const k in layers) LAY[k].gain.setTargetAtTime(layers[k], at, 0.6); }
  function startMusic() {
    if (!init()) return; ctx.resume().catch(() => {});
    if (live) { if (eff() !== amb) pending = eff(); return; }
    amb = eff(); pending = null; step = 0; nextT = ctx.currentTime + 0.1; live = true; themeNext = true;
    musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setTargetAtTime(gMusic(), ctx.currentTime, 0.8);
    if (!timer) timer = setInterval(() => { if (live && ctx.state === "running") schedule(); }, 200);
    emit();
  }
  function stopMusic() { live = false; pending = null; if (ctx) musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.4); if (timer) { clearInterval(timer); timer = null; } }
  // effets sonores : courts, doux, avec une petite variation de hauteur pour ne pas lasser
  const SFX = {
    bond: [[76, 0, 0.12], [83, 0.06, 0.18]], step: [[79, 0, 0.25]], react: [[72, 0, 0.3], [76, 0.08, 0.3], [79, 0.16, 0.5]],
    success: [[72, 0, 0.5], [76, 0.09, 0.5], [79, 0.18, 0.5], [84, 0.27, 0.9]], soft: [[69, 0, 0.35], [72, 0.12, 0.45]],
    discover: [[88, 0, 0.4], [91, 0.06, 0.4], [96, 0.12, 0.5], [93, 0.2, 0.6]], transition: [[67, 0, 0.35]],
  };
  function noise(t, dur, peak, type, freq) {
    const len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, type === "lowpass" ? 3 : 1.5);
    const src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = buf; fl.type = type; fl.frequency.value = freq; g.gain.value = peak;
    src.connect(fl); fl.connect(g); g.connect(sfxBus); src.start(t);
  }
  function sfx(name) {
    if (!prefs.sfx) return; if (!init()) return; ctx.resume().catch(() => {});
    if (name === "boom") { const t = ctx.currentTime + 0.01; noise(t, 1.2, 0.55, "lowpass", 420); voice("sine", 55, t, 0.9, 0.25, 0.005, 0.85, sfxBus); duck(1600); return; }
    if (name === "fizz") { noise(ctx.currentTime + 0.01, 2.2, 0.08, "highpass", 4000); return; }
    // grande étape : le thème de Chemistry Quest lui-même, en signature de réussite
    if (name === "milestone") { dbg("sfx", name); theme(ctx.currentTime + 0.02, 60, 0.2, 0.08, sfxBus); duck(2400); return; }
    if (!SFX[name]) return;
    const now = performance.now(); if (lastSfx[name] && now - lastSfx[name] < 140) return; lastSfx[name] = now; dbg("sfx", name);
    const tr = [0, 2, -3, 5][Math.floor(Math.random() * 4)], t = ctx.currentTime + 0.01;
    SFX[name].forEach(([m, d, dur]) => { voice("sine", hz(m + tr), t + d, dur, 0.09, 0.004, dur * 0.9, sfxBus); voice("triangle", hz(m + tr + 12), t + d, dur * 0.6, 0.015, 0.004, dur * 0.5, sfxBus); });
    if (name === "success") duck(1400);
  }
  function duck(ms) { if (!ctx || !live) return; duckN++; musicBus.gain.setTargetAtTime(gMusic(), ctx.currentTime, 0.15);
    setTimeout(() => { duckN = Math.max(0, duckN - 1); if (!duckN && live) musicBus.gain.setTargetAtTime(gMusic(), ctx.currentTime, 0.6); }, ms); }
  function regain() { if (!ctx) return; sfxBus.gain.value = gSfx(); if (ambGain) ambGain.gain.setTargetAtTime(clamp01(prefs.mix.amb / 0.6) * (narr ? 0.25 : 1), ctx.currentTime, 0.2); if (live) musicBus.gain.setTargetAtTime(gMusic(), ctx.currentTime, 0.2); }
  function sleep(min) {
    if (sleepT) { clearTimeout(sleepT); sleepT = null; } sleepEnd = 0;
    if (min > 0) { sleepEnd = Date.now() + min * 60000;
      sleepT = setTimeout(() => { sleepT = null; sleepEnd = 0; if (ctx && live) musicBus.gain.setTargetAtTime(0, ctx.currentTime, 4); setTimeout(() => api.set({ music: false }), 9000); }, min * 60000); }
    emit();
  }
  const api = {
    prefs: () => ({ ...prefs }), now: () => (live ? pending || amb : eff()), sleepEnd: () => sleepEnd,
    set(p) { const was = { ...prefs }; prefs = { ...prefs, ...p, mix: { ...prefs.mix, ...(p.mix || {}) } }; if (!p.profile && ("mv" in p || "sv" in p || "mix" in p || "music" in p || "sfx" in p)) prefs.profile = "custom"; save(); dbg("prefs", { music: prefs.music, sfx: prefs.sfx, profile: prefs.profile });
      if (prefs.music && !live) startMusic();
      else if (prefs.music && live && eff() !== (pending || amb)) pending = eff();
      if (!prefs.music && was.music) { stopMusic(); if (sleepT) sleep(0); }
      regain(); },
    // profils (AUDIO ENGINE 001) : immersion, concentration, cinématique, classe, relaxation, silence
    profile(name) { const q = applyProfile(normPrefs(P()), name); if (q.profile !== name) return; api.set({ profile: name, music: q.music, sfx: q.sfx, adapt: q.adapt, mv: q.mix.music, sv: q.mix.sfx, mix: { master: q.mix.master, amb: q.mix.amb, voice: q.mix.voice, sonif: q.mix.sonif } }); },
    layers: setLayers, layerState: () => ({ ...layers }), busPrefs: P,
    // narration (aucune narration n'est encore fournie) : musique et ambiance passent à 25 % le temps de la voix
    narrate(on) { narr = !!on; dbg("narrate", narr); regain(); },
    // valeurs calculées des bus (contrôle par les tests ; aucune écoute ni mesure du son réel)
    gains: () => ({ music: gMusic(), sfx: gSfx(), amb: clamp01(prefs.mix.amb / 0.6) * (narr ? 0.25 : 1), ctx: !!ctx, state: ctx ? ctx.state : "none", live }),
    // l'application signale l'espace ou l'atelier ouvert ; la musique suit si le choix automatique est activé
    context(k) { const a = AU_CTX[k]; if (!a || a === ctxAmb) return; ctxAmb = a;
      if (live && prefs.auto && eff() !== (pending || amb)) pending = eff(); emit(); },
    // écouter le thème pour tester le son, même si tout est coupé
    test() { if (!init()) return false; ctx.resume().catch(() => {}); theme(ctx.currentTime + 0.05, 60, 0.22, 0.05, master); return true; },
    sleep, sfx, duck,
    resumeIfWanted() { if (prefs.music && !live) startMusic(); },
  };
  return api;
})();
const cqSfx = (n) => { try { AU.sfx(n); } catch (e) {} };
try { if (localStorage.getItem("cq:audio:debug") === "1") window.__cqAU = AU; } catch (e) {}   // seulement pour les tests locaux
// événements du jeu → AUDIO ENGINE 001 → lecteur. Un refus ou une absence d'audio ne bloque jamais la mission.


const cqCtx = (k) => { try { AU.context(k); } catch (e) {} };
const AU_TXT = {
  fr: { sn: { bond: "liaison", react: "réaction", success: "réussite", discover: "découverte", milestone: "grande étape" }, btn: "Son", title: "Musique et sons", music: "Musique de fond", sfx: "Effets sonores", mv: "Volume de la musique", sv: "Volume des effets", amb: "Ambiance",
    ambs: { mol: "Exploration moléculaire", cosmos: "Voyage dans l'univers", vivant: "Chimie du vivant", focus: "Concentration", wonder: "Émerveillement", crystal: "Royaume des cristaux", adventure: "Aventure scientifique" },
    master: "Volume général", ambV: "Ambiance (arpèges et cloches)", voice: "Narration", sonif: "Sonification", none: "aucun contenu pour l'instant", adapt: "Musique adaptative", adaptT: "Dans le jeu, la musique s'allège pendant la construction (sans rythme) et s'enrichit à la réussite ; les couches changent au début d'une mesure.",
    prof: "Profil", profs: { immersion: "Immersion", concentration: "Concentration", cinematic: "Cinématique", classroom: "Classe", relaxation: "Détente", silence: "Silence", custom: "Personnalisé" },
    access: "Aucune information n'est donnée seulement par le son : chaque réussite, erreur ou indice est aussi écrit à l'écran.",
    auto: "Ambiance selon l'atelier", autoT: "La musique change doucement quand tu passes d'un univers à l'autre : molécules, vivant, réactions, noyau…", now: "En ce moment :",
    test: "▶ Écouter le thème", testT: "Le thème de Chemistry Quest : cinq notes qui reviennent dans toutes les ambiances et à chaque grande étape. Sert aussi à tester le haut-parleur.",
    sleep: "Arrêter la musique dans", sleepOff: "jamais", min: "min", left: "Arrêt dans",
    on: "Activée", off: "Coupée", note: "Musique originale composée en direct par l'application : aucun fichier à télécharger, rien à payer, fonctionne hors connexion. Tout est coupé par défaut et vos choix sont gardés sur cet appareil. La musique baisse un instant pendant les sons de réussite. Origine et licences : fichier AUDIO-CREDITS.md.", close: "Fermer" },
  get en() { return __cqT("core-217", "en", 170); },
  get ar() { return __cqT("core-217", "ar", 170); },
};
function SoundPanel({ lang, onClose }) {
  const T = AU_TXT[lang] || AU_TXT.fr; const [p, setP] = useState(AU.prefs()), [now, setNow] = useState(AU.now()), [se, setSe] = useState(AU.sleepEnd()), [, tick] = useState(0);
  const set = (q) => { AU.set(q); setP(AU.prefs()); };
  useEffect(() => { const k = (e) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k);
    const h = (e) => { setP(AU.prefs()); setNow(AU.now()); setSe(AU.sleepEnd()); }; window.addEventListener("cq:audio", h);
    const iv = setInterval(() => tick((x) => x + 1), 15000);
    return () => { window.removeEventListener("keydown", k); window.removeEventListener("cq:audio", h); clearInterval(iv); }; }, []);
  const sw = (on, f, lab) => <button type="button" role="switch" aria-checked={on} className={"cq-au-sw" + (on ? " on" : "")} onClick={f}><span>{lab}</span><b>{on ? T.on : T.off}</b></button>;
  const left = se ? Math.max(1, Math.ceil((se - Date.now()) / 60000)) : 0;
  return (
    <div className="cq-modal" onClick={onClose}>
      <div className="cq-modal-card cq-au-card" role="dialog" aria-modal="true" aria-label={T.title} onClick={(e) => e.stopPropagation()}>
        <div className="cq-au-head"><b>🎵 {T.title}</b><button type="button" className="cq-anim-btn" onClick={onClose} aria-label={T.close}>✕</button></div>
        <p className="cq-orb-lab">{T.prof}</p>
        <div className="cq-rx-row cq-wi-btns" role="radiogroup" aria-label={T.prof}>{Object.keys(AU_PROFILES).map((k) => <button key={k} type="button" role="radio" aria-checked={p.profile === k} data-au-profile={k} className={"cq-orb-btn" + (p.profile === k ? " on" : "")} onClick={() => { AU.profile(k); setP(AU.prefs()); }}>{T.profs[k]}</button>)}
          {p.profile === "custom" ? <span className="cq-orb-btn on" data-au-profile="custom" aria-current="true">{T.profs.custom}</span> : null}</div>
        <label className="cq-po-rot"><span>{T.master}</span><input type="range" min="0" max="1" step="0.05" data-au-mix="master" value={p.mix.master} onChange={(e) => set({ mix: { master: +e.target.value } })} aria-label={T.master} /><b dir="ltr">{Math.round(p.mix.master * 100)} %</b></label>
        <div className="cq-rx-row"><button type="button" className="cq-lab-go" onClick={() => AU.test()}>{T.test}</button></div>
        <p className="cq-nrg-src">{T.testT}</p>
        {sw(p.music, () => set({ music: !p.music }), T.music)}
        <label className="cq-po-rot"><span>{T.mv}</span><input type="range" min="0" max="1" step="0.05" value={p.mv} onChange={(e) => set({ mv: +e.target.value })} aria-label={T.mv} /><b dir="ltr">{Math.round(p.mv * 100)} %</b></label>
        <label className="cq-po-rot"><span>{T.ambV}</span><input type="range" min="0" max="1" step="0.05" data-au-mix="amb" value={p.mix.amb} onChange={(e) => set({ mix: { amb: +e.target.value } })} aria-label={T.ambV} /><b dir="ltr">{Math.round(p.mix.amb * 100)} %</b></label>
        {sw(p.adapt !== false, () => set({ adapt: p.adapt === false }), T.adapt)}
        {p.adapt !== false && <p className="cq-nrg-src">{T.adaptT}</p>}
        {sw(p.auto, () => set({ auto: !p.auto, music: true }), T.auto)}
        {p.auto && <p className="cq-nrg-src">{T.autoT} {p.music && <>· {T.now} <b>{T.ambs[now]}</b></>}</p>}
        <p className="cq-orb-lab">{T.amb}</p>
        <div className="cq-rx-row cq-wi-btns">{Object.keys(AU_AMB).map((k) => { const on = p.auto ? p.music && now === k : p.amb === k;
          return <button key={k} type="button" className={"cq-orb-btn" + (on ? " on" : "")} aria-pressed={on} onClick={() => set({ amb: k, auto: false, music: true })}>{T.ambs[k]}</button>; })}</div>
        {p.music && <><p className="cq-orb-lab">{T.sleep}{left ? <> · {T.left} <b dir="ltr">{left} {T.min}</b></> : null}</p>
          <div className="cq-rx-row cq-wi-btns">{[0, 15, 30, 60].map((m) => { const on = m === 0 ? !se : false;
            return <button key={m} type="button" className={"cq-orb-btn" + (on ? " on" : "")} aria-pressed={on} onClick={() => AU.sleep(m)}>{m === 0 ? T.sleepOff : <span dir="ltr">{m} {T.min}</span>}</button>; })}</div></>}
        {sw(p.sfx, () => { set({ sfx: !p.sfx }); if (!p.sfx) setTimeout(() => cqSfx("success"), 50); }, T.sfx)}
        <label className="cq-po-rot"><span>{T.sv}</span><input type="range" min="0" max="1" step="0.05" value={p.sv} onChange={(e) => set({ sv: +e.target.value })} aria-label={T.sv} /><b dir="ltr">{Math.round(p.sv * 100)} %</b></label>
        {p.sfx && <div className="cq-rx-row cq-wi-btns">{["bond", "react", "success", "discover", "milestone"].map((n) => <button key={n} type="button" className="cq-orb-btn" onClick={() => cqSfx(n)}>♪ {T.sn[n]}</button>)}</div>}
        {["voice", "sonif"].map((b) => <label key={b} className="cq-po-rot"><span>{T[b]} <small>({T.none})</small></span><input type="range" min="0" max="1" step="0.05" data-au-mix={b} value={p.mix[b]} onChange={(e) => set({ mix: { [b]: +e.target.value } })} aria-label={T[b]} /><b dir="ltr">{Math.round(p.mix[b] * 100)} %</b></label>)}
        <p className="cq-nrg-src">{T.access}</p>
        <p className="cq-nrg-src">{T.note}</p>
      </div>
    </div>
  );
}
/* ===================== Enquête : substance inconnue (Science Detective, première mission) ===================== */
// Propriétés réelles à 20 °C (ordres de grandeur des tables) : masse volumique (g/cm³), solubilité dans l'eau (g/L), ions en solution,
// pH d'une solution ou suspension, effervescence au vinaigre, aimant, conduction du solide, dureté de Mohs, couleur du trait, couleur de flamme.



// deux substances donnent-elles un résultat différent pour ce test ?





/* ===================== Protéines réelles en 3D : les quatre niveaux de structure (données Protein Data Bank) ===================== */
// Coordonnées : wwPDB (domaine public, CC0), entrées 1CRN et 2BEG, converties par scratch/pdb/gen.py (atomes lourds, modèle 1).
// Résidu : [chaîne, nom, numéro, structure secondaire H/E/C, premier atome, nombre d'atomes, Cα, O].



// préparation d'une entrée : modèle (atomes, liaisons) pour la visionneuse, résidus, ponts disulfure


/* ===================== Mon laboratoire : sauvegarde locale versionnée, export et import d'un fichier ===================== */
// Format du fichier (version 1) : { app, kind, format, appVersion, created, data: { "cq:…": "texte" } }.
// Toute évolution du format passe par bkMigrate, pour que les anciens fichiers restent lisibles.
const BK_FORMAT = 1, BK_UNDO = "cq:bk:before-import", BK_MAX = 3 * 1024 * 1024;
const bkKeys = () => { const k = []; try { for (let i = 0; i < localStorage.length; i++) { const x = localStorage.key(i); if (x && x.indexOf("cq:") === 0 && x.indexOf("cq:bk:") !== 0) k.push(x); } } catch (e) {} return k.sort(); };
const bkSnap = () => { const d = {}; bkKeys().forEach((k) => { try { d[k] = localStorage.getItem(k); } catch (e) {} }); return d; };
function bkMigrate(o) { return o; }   // format 1 : rien à convertir pour l'instant
// Le fichier enregistré est une page lisible (.html) qui contient aussi les données, dans un bloc JSON ; les anciens fichiers .json restent acceptés.
const BK_TAG = "cq-mon-laboratoire";
function bkCheck(txt) {
  if (txt.length > BK_MAX) return { err: "tooBig" };
  let o; try { o = JSON.parse(txt); } catch (e) {
    const m = txt.match(new RegExp('<script[^>]*id="' + BK_TAG + '"[^>]*>([\\s\\S]*?)</script>'));
    try { o = m ? JSON.parse(m[1]) : null; } catch (e2) { o = null; }
    if (!o) return { err: "bad" };
  }
  if (!o || o.app !== "chemistry-quest" || o.kind !== "mon-laboratoire" || typeof o.data !== "object" || !o.data) return { err: "bad" };
  if (!(o.format >= 1)) return { err: "bad" };
  if (o.format > BK_FORMAT) return { err: "newer" };
  o = bkMigrate(o);
  const data = {}; let n = 0;
  for (const k of Object.keys(o.data)) {
    const v = o.data[k];
    if (!/^cq:[A-Za-z0-9:_.-]{1,60}$/.test(k) || k.indexOf("cq:bk:") === 0 || typeof v !== "string" || v.length > 1024 * 1024) continue;   // on ignore ce qui ne ressemble pas à nos données
    data[k] = v; if (++n > 500) break;
  }
  if (!n) return { err: "bad" };
  return { data, n, ver: o.appVersion, created: o.created };
}
const BKR_TXT = {
  fr: { h: "Mon laboratoire", saved: "Enregistré le {d} · Chemistry Quest version {v}", els: "Éléments explorés", mols: "Molécules construites", nucs: "Noyaux étudiés", notes: "Notes d'expériences",
    paths: "Parcours commencés", other: "Autres données gardées", none: "rien pour l'instant", stable: "stable", radio: "radioactif", natRadio: "radioactif naturel", built: "molécule construite",
    hyp: "Hypothèse :", res: "Résultat :", concl: "Conclusion :", restore: "Pour retrouver ton laboratoire : ouvre Chemistry Quest, touche « 💾 Mon labo », puis « Ouvrir un fichier » et choisis ce fichier.",
    tech: "Données techniques (lues par l'application pour la restauration)", priv: "Ce fichier contient tes notes personnelles : garde-le en lieu sûr.", sign: "Un produit de KOTCHAMI RUCHE" },
  get en() { return __cqT("core-217", "en", 171); },
  get ar() { return __cqT("core-217", "ar", 171); },
};
// Page lisible « Mon laboratoire » : ce que l'élève a exploré, en clair, plus les données pour la restauration
function bkReport(o, lang) {
  const R = BKR_TXT[lang] || BKR_TXT.fr, D = o.data, esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const J = (k) => { try { return JSON.parse(D[k] || "null"); } catch (e) { return null; } };
  const st = J("cq:v1") || {}, carnet = J("cq:carnet") || {}, notes = J("cq:notes") || [];
  const dt = (() => { try { return new Date(o.created).toLocaleDateString(lang === "ar" ? "ar" : lang === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return o.created.slice(0, 10); } })();
  const vis = (Array.isArray(st.visited) ? st.visited : []).filter((z) => Number.isInteger(z) && z >= 1 && z <= 118).sort((a, b) => a - b);
  const mols = Array.isArray(carnet.mols) ? carnet.mols : [], nucs = Array.isArray(carnet.nucs) ? carnet.nucs : [];
  const paths = Object.keys(D).filter((k) => k === "cq:path" || k.indexOf("cq:path:") === 0).map((k) => ({ "cq:path": "💧", "cq:path:carbon": "🌱", "cq:path:salt": "🧂", "cq:path:plate": "🌾" }[k] || "•") + " " + k.replace("cq:path:", "").replace("cq:path", "water"));
  const known = ["cq:v1", "cq:carnet", "cq:notes", "cq:last"], other = Object.keys(D).filter((k) => known.indexOf(k) < 0 && k.indexOf("cq:path") !== 0);
  const sec = (title, n, body) => `<section><h2>${esc(title)} <span>${n}</span></h2>${n ? body : `<p class="none">${esc(R.none)}</p>`}</section>`;
  const json = JSON.stringify(o).replace(/</g, "\\u003c");
  return `<!DOCTYPE html><html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(R.h)} · Chemistry Quest</title>
<style>:root{color-scheme:dark}body{margin:0;background:#0b1430;color:#e6ecf8;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}main{max-width:760px;margin:0 auto;padding:22px 16px 40px}
h1{margin:0;font-size:28px}h1 b{color:#f2b519}.meta{color:#9fb0d6;margin:4px 0 18px}section{background:#121f4a;border:1px solid #ffffff14;border-radius:14px;padding:12px 14px;margin:12px 0}
h2{margin:0 0 8px;font-size:18px;color:#f2c94c}h2 span{display:inline-block;min-width:22px;padding:0 7px;border-radius:10px;background:#f2b51933;color:#ffe08a;font-size:14px;text-align:center}
.chips{display:flex;flex-wrap:wrap;gap:6px}.chip{background:#0b1430;border:1px solid #ffffff1c;border-radius:9px;padding:3px 8px;font-size:14px}.chip b{color:#7fd3ff;margin-inline-end:4px}
ul{margin:0;padding-inline-start:20px}li{margin:3px 0}.f{color:#9fb0d6}.note{border-top:1px solid #ffffff14;padding-top:8px;margin-top:8px}.note:first-child{border:0;margin:0;padding:0}.note i{color:#9fb0d6;font-style:normal}
.none{color:#7d8bb0;margin:0}.restore{background:#16306e;border-color:#6fe3ff55}details{color:#7d8bb0;font-size:13px}.sign{text-align:center;color:#b89a55;font-size:13px;margin-top:22px;letter-spacing:.08em}</style></head><body><main>
<h1>Chemistry <b>Quest</b> · ${esc(R.h)}</h1><p class="meta">${esc(R.saved.replace("{d}", dt).replace("{v}", o.appVersion || "?"))}</p>
<section class="restore"><p style="margin:0">${esc(R.restore)}</p></section>
${sec(R.els, vis.length, `<div class="chips">${vis.map((z) => `<span class="chip"><b>${esc(ELEMENTS[z - 1][0])}</b>${esc(NM(z, lang))}</span>`).join("")}</div>`)}
${sec(R.mols, mols.length, `<ul>${mols.map((x) => { const lib = x.lib && MOLLIB[x.lib]; return `<li>${esc(lib ? lib.n[lang] || lib.n.fr : R.built)} <span class="f" dir="ltr">${esc(x.f || "")}</span></li>`; }).join("")}</ul>`)}
${sec(R.nucs, nucs.length, `<div class="chips">${nucs.map((x) => `<span class="chip"><b dir="ltr">${esc((ELEMENTS[x.z - 1] || ["?"])[0])}-${(x.z || 0) + (x.n || 0)}</b>${esc(x.z >= 1 && x.z <= 118 ? NM(x.z, lang) : "")} · ${esc(R[x.s] || x.s || "")}</span>`).join("")}</div>`)}
${sec(R.notes, notes.length, notes.map((x) => `<div class="note"><i>${esc(x.d || "")}</i><br><b>${esc(x.q || "")}</b><br>${esc(R.hyp)} ${esc(x.h || "")}<br>${esc(R.res)} ${esc(x.r || "")}<br>${esc(R.concl)} ${esc(x.c || "")}</div>`).join(""))}
${sec(R.paths, paths.length, `<div class="chips">${paths.map((x) => `<span class="chip">${esc(x)}</span>`).join("")}</div>`)}
${other.length ? `<details><summary>${esc(R.other)} (${other.length})</summary><p dir="ltr">${other.map(esc).join(", ")}</p></details>` : ""}
<details><summary>${esc(R.tech)}</summary><p>${esc(R.priv)}</p></details>
<p class="sign">${esc(R.sign)} · Soli Deo Gloria</p></main>
<script type="application/json" id="${BK_TAG}">${json}</script></body></html>`;
}
const BK_TXT = {
  fr: { btn: "Mon labo", title: "Mon laboratoire", intro: "Tes progrès, ton carnet, tes notes, tes parcours et tes réglages sont gardés sur cet appareil. Enregistre-les dans un fichier pour les protéger ou les retrouver sur un autre appareil. Ce fichier s'ouvre comme une page lisible : éléments explorés, molécules, noyaux, notes.",
    have: "éléments gardés sur cet appareil", exp: "⬇ Enregistrer mon laboratoire", share: "↗ Envoyer le fichier", imp: "⬆ Ouvrir un fichier", none: "Rien à enregistrer pour l'instant : explore d'abord un peu !",
    done: "Fichier prêt.", bad: "Ce fichier n'est pas un fichier « Mon laboratoire » de Chemistry Quest.", tooBig: "Ce fichier est trop volumineux.", newer: "Ce fichier vient d'une version plus récente de l'application : mets d'abord l'application à jour.",
    found: "Fichier valide : {n} éléments, enregistré le {d} (version {v}).", warn: "L'import remplace les données du même type sur cet appareil. Une copie de l'état actuel est gardée pour pouvoir revenir en arrière.", go: "Importer", cancel: "Annuler",
    impOk: "Import terminé. L'application se recharge…", undo: "↺ Revenir à l'état d'avant l'import", undoOk: "État d'avant l'import rétabli. L'application se recharge…",
    priv: "Le fichier reste chez toi : rien n'est envoyé sur Internet. Garde-le en lieu sûr, il contient tes notes personnelles.", close: "Fermer" },
  get en() { return __cqT("core-217", "en", 172); },
  get ar() { return __cqT("core-217", "ar", 172); },
};
function BackupPanel({ lang, onClose }) {
  const T = BK_TXT[lang] || BK_TXT.fr, fileRef = useRef(null);
  const [n] = useState(() => bkKeys().length), [msg, setMsg] = useState(null), [pend, setPend] = useState(null), [busy, setBusy] = useState(false);
  const hasUndo = (() => { try { return !!localStorage.getItem(BK_UNDO); } catch (e) { return false; } })();
  const [cnOpen, setCnOpen] = useState(false);
  useEffect(() => { const k = (e) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  const make = () => {
    const o = { app: "chemistry-quest", kind: "mon-laboratoire", format: BK_FORMAT, appVersion: APP_SEMVER, created: new Date().toISOString(), data: bkSnap() };
    const base = "chemistry-quest-mon-laboratoire-" + o.created.slice(0, 10);
    return { name: base + ".html", blob: new Blob([bkReport(o, lang)], { type: "text/html" }), jname: base + ".json", jblob: new Blob([JSON.stringify(o, null, 1)], { type: "application/json" }) };
  };
  const doExport = () => {
    const { name, blob } = make(), url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    setMsg(T.done); cqSfx("success");
  };
  const shareOk = (n, t) => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File(["x"], n, { type: t })] })); } catch (e) { return false; } };
  const canShare = shareOk("x.html", "text/html") || shareOk("x.json", "application/json");
  const doShare = async () => { const f = make(), html = shareOk("x.html", "text/html");   // la page lisible si le téléphone sait la partager, sinon le fichier de données
    try { await navigator.share({ files: [html ? new File([f.blob], f.name, { type: "text/html" }) : new File([f.jblob], f.jname, { type: "application/json" })], title: T.title }); } catch (e) {} };
  const onFile = (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return;
    if (f.size > BK_MAX) { setMsg(T.tooBig); return; }
    const r = new FileReader(); r.onload = () => { const c = bkCheck(String(r.result || "")); if (c.err) { setPend(null); setMsg(T[c.err]); } else { setMsg(null); setPend(c); } }; r.readAsText(f);
  };
  const doImport = () => {
    if (!pend || busy) return; setBusy(true);
    try { localStorage.setItem(BK_UNDO, JSON.stringify(bkSnap())); Object.keys(pend.data).forEach((k) => localStorage.setItem(k, pend.data[k])); setMsg(T.impOk); }
    catch (e) { setMsg(T.bad); setBusy(false); return; }
    setTimeout(() => window.location.reload(), 1200);
  };
  const doUndo = () => {
    try { const old = JSON.parse(localStorage.getItem(BK_UNDO) || "{}"); bkKeys().forEach((k) => localStorage.removeItem(k)); Object.keys(old).forEach((k) => localStorage.setItem(k, old[k])); localStorage.removeItem(BK_UNDO); setMsg(T.undoOk); } catch (e) {}
    setTimeout(() => window.location.reload(), 1200);
  };
  const dt = (s) => { try { return new Date(s).toLocaleDateString(lang === "ar" ? "ar" : lang === "en" ? "en-GB" : "fr-FR"); } catch (e) { return "?"; } };
  return (
    <div className="cq-modal" onClick={onClose}>
      <div className="cq-modal-card cq-au-card" role="dialog" aria-modal="true" aria-label={T.title} onClick={(e) => e.stopPropagation()}>
        <div className="cq-au-head"><b>💾 {T.title}</b><button type="button" className="cq-anim-btn" onClick={onClose} aria-label={T.close}>✕</button></div>
        <p className="cq-nz-txt">{T.intro}</p>
        <p className="cq-orb-lab"><b dir="ltr">{n}</b> {T.have}</p>
        <div className="cq-rx-row">
          <button type="button" className="cq-lab-go" onClick={doExport} disabled={!n}>{T.exp}</button>
          {canShare && n > 0 && <button type="button" className="cq-anim-btn" onClick={doShare}>{T.share}</button>}
          <button type="button" className="cq-anim-btn" onClick={() => fileRef.current && fileRef.current.click()}>{T.imp}</button>
          <input ref={fileRef} type="file" accept=".html,.htm,.json,text/html,application/json" hidden onChange={onFile} />
        </div>
        {!n && <p className="cq-nrg-src">{T.none}</p>}
        {pend && <div className="cq-mv-info"><p>{T.found.replace(RX_N, plN(pend.n)).replace("{d}", dt(pend.created)).replace("{v}", pend.ver || "?")}</p><p className="cq-nrg-src">{T.warn}</p>
          <div className="cq-rx-row"><button type="button" className="cq-lab-go" onClick={doImport} disabled={busy}>{T.go}</button><button type="button" className="cq-anim-btn" onClick={() => setPend(null)}>{T.cancel}</button></div></div>}
        {msg && <p className="cq-nz-txt" role="status">{msg}</p>}
        {hasUndo && !pend && <div className="cq-rx-row"><button type="button" className="cq-anim-btn" onClick={doUndo}>{T.undo}</button></div>}
        <p className="cq-nrg-src">{T.priv}</p>
        <div className="cq-cn-sep"><button type="button" className="cq-anim-btn" aria-expanded={cnOpen} onClick={() => setCnOpen(!cnOpen)}>{({ fr: "🖨 Carnet à imprimer (PDF)", get en() { return __cqT("core-217", "en", 173); }, get ar() { return __cqT("core-217", "ar", 173); } })[lang] || "🖨 PDF"} {cnOpen ? "▴" : "▾"}</button></div>
        {cnOpen && <LazyCarnetPanel lang={lang} />}
      </div>
    </div>
  );
}
/* ===================== KOTCHAMI SEARCH ENGINE 001 : recherche universelle (moteur dans engines/search.js) =====================
   Accessible partout (bouton 🔍 de l'en-tête, Ctrl + K, ou « / »). Tout est cherché sur l'appareil, hors connexion.
   Pour qu'un nouvel atelier soit retrouvé, il suffit de l'ajouter au registre KS_KW (identifiant, destination, mots-clés). */
const KS_TXT = {
  fr: { btn: "Rechercher", title: "Rechercher dans Chemistry Quest", ph: "Élément, molécule, formule, atelier…", hint: "Exemples : fer, Fe3+, H2O, C6H12O6, titrage, Niger, uranium au Niger, comparer deux éléments.",
    none: "Aucun résultat.", recent: "Recherches récentes", clear: "Effacer l'historique", close: "Fermer", local: "Tout est cherché sur cet appareil, même hors connexion ; rien n'est envoyé.",
    types: { element: "Élément", ion: "Ion", molecule: "Molécule", place: "Atelier", tool: "Outil", def: "Définition", notion: "Notion", action: "Action", country: "Pays", geo: "Carte des ressources" }, countrySub: "ouvrir la carte mondiale des ressources minérales", actSub: "le constructeur s'ouvre ; touche ensuite l'atome qui recevra le groupe", geoSub: "{e}, {c} : carte mondiale, pays sélectionné", approx: "orthographe approchée",
    fNo: "Formule reconnue : {f}. Aucune espèce de la bibliothèque ne lui correspond pour l'instant.", ionOf: "ion de l'élément {e}", n: "{n} résultat(s)" },
  get en() { return __cqT("core-217", "en", 174); },
  get ar() { return __cqT("core-217", "ar", 174); },
};
// registre des destinations : chaque atelier déclare son identifiant, où il mène et ses mots-clés (FR, EN ; l'arabe utilise l'intitulé)




/* ===================== Dictionnaire interactif (KOTCHAMI KNOWLEDGE ENGINE 001) : ouvert par-dessus l'écran en cours, sans perdre le contexte ===================== */
const LX_TXT = {
  fr: { btn: "Dictionnaire", title: "Dictionnaire de Chemistry Quest", ph: "Chercher une notion…", n: "{n} notions", back: "← Retour", close: "Fermer", level: "Niveau d'explication", notYet: "pas encore rédigé",
    fbLevel: "Ce niveau n'est pas encore rédigé : voici le niveau « {l} ».", fbLang: "Cette fiche n'est pas encore disponible dans cette langue : texte affiché en {l}.",
    pre: "À connaître avant", rel: "Notions liées", go: "Ouvrir l'atelier", status: "Statut", version: "Version", hist: "Historique", rev: "Relectures", noRev: "Aucune relecture humaine enregistrée pour l'instant.",
    src: "Sources de vérification", srcNote: "Ces références servent à vérifier ; le texte des fiches est une rédaction originale.", syn: "Autres noms", cur: "Programmes nationaux : non renseignés ici (le contenu de la fiche est universel).", none: "Aucune notion trouvée.", open: "📖 Ouvrir le dictionnaire de chimie", see: "Voir la fiche",
    lv: { decouverte: "Découverte", college: "Collège", lycee: "Lycée", universite: "Université", enseignant: "Enseignant", exploration: "Exploration avancée" },
    st: { brouillon: "Brouillon", "verif-auto": "Vérification automatisée effectuée", relecture: "En cours de relecture humaine", "relu-sci": "Relu scientifiquement", "relu-peda": "Relu pédagogiquement", "valide-specialiste": "Validé par un spécialiste compétent", "a-actualiser": "À actualiser" },
    stNote: { "verif-auto": "Format, liens et sources contrôlés automatiquement ; le contenu n'a pas encore été relu par une personne." },
    dom: { matiere: "Matière", atome: "Atome", noyau: "Noyau", particules: "Particules", electrons: "Électrons", liaison: "Liaisons", quantite: "Quantité de matière", solutions: "Solutions", "acides-bases": "Acides et bases", reactions: "Réactions", redox: "Oxydoréduction", organique: "Chimie organique", vivant: "Chimie du vivant" } },
  get en() { return __cqT("core-217", "en", 175); },
  get ar() { return __cqT("core-217", "ar", 175); },
};



// ouvrir une fiche depuis n'importe quel atelier, sans quitter l'écran en cours
const cqLex = (id) => { try { window.dispatchEvent(new CustomEvent("cq:lex", { detail: { id: id || null } })); } catch (e) {} };

// texte arabe : chaque passage en écriture latine (formule, symbole, unité) est isolé, pour garder son ordre de lecture

// une parenthèse ouverte dans le texte arabe et fermée dans une formule (ou l'inverse) reste hors de l'isolement LTR, pour être tournée correctement








// « Uranium au Niger » : un élément de la carte des ressources et un pays dans la même requête


// intention « ajouter un méthyle » (fr/en/ar) : verbe d'ajout + nom de groupe → action dans le constructeur





/* ===================== Passeport scientifique : les exploits (gardés sur l'appareil, calculés à partir des données existantes) ===================== */
const EX_TXT = {
  fr: { btn: "Passeport", title: "Passeport scientifique", close: "Fermer",
    intro: "Tes exploits sont calculés à partir de ce que tu as fait dans Chemistry Quest sur cet appareil. Ils attestent surtout ce que tu as compris : activités réussies, prédictions justes, défis résolus.",
    sum: "{a} paliers atteints sur {b}", go: "Continuer →", redo: "Refaire →", allDone: "Tous les paliers atteints", next: "Prochain palier : {x}",
    fam: { explore: "Explorer", atom: "Comprendre l'atome et le tableau", light: "Lumière et spectres", chem: "Construire", path: "Relier les notions" },
    toast: "Nouveau palier : {t} ({x})", see: "Voir", opt: "Afficher un petit message quand un palier est atteint",
    honest: "Ce passeport reste uniquement sur cet appareil : rien n'est envoyé. Ce n'est pas un diplôme : il résume ce que tu as fait ici, et les données d'un appareil peuvent être modifiées. Pour ne pas le perdre, enregistre « Mon laboratoire » (💾).",
    ex: {
      table: { t: "Explorateur du tableau", d: "{n} éléments explorés sur 118.", w: "Exploit d'exploration : il compte les éléments que tu as ouverts, pas ce que tu as compris." },
      journey: { t: "Voyage jusqu'aux quarks", d: "Aller du grain de sel (ou d'un atome) jusqu'aux quarks, dans le voyage de l'infiniment petit.", w: "Exploit d'exploration : il compte le voyage, pas ce que tu en retiens. À chaque étape, la taille est donnée avec son statut : mesurée, estimée ou ordre de grandeur." },
      families: { t: "Chasseur de familles", d: "{n} défi(s) du grand écran réussi(s) sur {t}.", w: "Retrouver tous les éléments d'une famille ou d'une période montre que tu sais où ils se placent dans le tableau." },
      atomLab: { t: "Bâtisseur d'atomes", d: "{n} activité(s) guidée(s) réussie(s) sur {t} (Labo → Atome).", w: "Tu as prédit, expérimenté, puis compris ce qui fixe l'identité d'un atome, ses isotopes et ses ions." },
      tableLab: { t: "Architecte du tableau", d: "{n} activité(s) guidée(s) réussie(s) sur {t} (Labo → Tableau).", w: "Tu as compris comment le tableau est organisé : périodes, familles, et l'idée de Mendeleïev." },
      balmer: { t: "Raies visibles de l'hydrogène", d: "{n} raie(s) visible(s) retrouvée(s) sur {t}, en faisant redescendre l'électron de l'hydrogène (modèle de Bohr).", w: "Les seuls sauts de l'hydrogène qui donnent une lumière visible finissent au niveau 2 : c'est la série de Balmer. Les retrouver toi-même montre que tu relies les niveaux d'énergie à la couleur de la lumière." },
      ions: { t: "Ions à un seul électron", d: "{n} ion(s) à un électron essayé(s), comme He⁺ ou Li²⁺.", w: "Le modèle de Bohr ne donne les bons niveaux que pour un seul électron. Pour faire sauter l'électron d'un autre élément, il faut d'abord lui retirer tous les autres : c'est ce que tu as fait." },
      molCh: { t: "Défis moléculaires", d: "{n} défi(s) réussi(s) sur {t} (Molécules).", w: "Tu as construit la molécule demandée en respectant les règles de liaison du modèle." },
      mols: { t: "Carnet de molécules", d: "{n} molécule(s) différente(s) construite(s).", w: "Chaque molécule de ton carnet a été construite par toi. Valide dans le modèle ne veut pas dire qu'elle existe dans la nature : le carnet le précise." },
      sep: { t: "Séparer un mélange", d: "{n} mélange(s) séparé(s) sur {t} (Expérimenter → Chimie).", w: "Tu as choisi des opérations dans le bon ordre, chacune fondée sur une propriété : aimantation, solubilité, taille des grains, densité ou volatilité." },
      chroma: { t: "Chromatographie", d: "{n} mission(s) réussie(s) sur {t} (Expérimenter → Chimie).", w: "Tu sais préparer une plaque, mesurer un Rf, identifier un corps par comparaison et choisir un solvant qui sépare mieux." },
      nucs: { t: "Explorateur des noyaux", d: "{n} noyau(x) différent(s) étudié(s).", w: "Tu as construit des noyaux et vu lesquels sont stables et lesquels sont radioactifs." },
      paths: { t: "Voyageur des parcours", d: "{n} parcours terminé(s) sur {t}.", w: "Un parcours relie plusieurs ateliers autour d'une question concrète." },
      pred: { t: "Prédictions justes", d: "{n} prédiction(s) juste(s) du premier coup, sur {t} étapes de parcours.", w: "À chaque étape, tu réponds avant de voir l'explication, et ta première réponse est la seule qui compte." },
    } },
  get en() { return __cqT("core-217", "en", 176); },
  get ar() { return __cqT("core-217", "ar", 176); },
};


const exGet = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
/* ===================== Profils d'expérience et récompenses facultatives (option D) ===================== */
const PF_KEY = "cq:profile", RW_KEY = "cq:rewards", QS_KEY = "cq:quest";
// action scientifique réelle signalée aux missions (voir engines/quest.js) ; enregistrée sur l'appareil, même hors mode Quest
const qsGet = () => { try { const v = JSON.parse(localStorage.getItem(QS_KEY) || "null"); return v && v.done ? v : questEmpty(); } catch (e) { return questEmpty(); } };
const cqQ = (k, d) => { try { const s0 = qsGet(), r = questApply(s0, { k, ...(d || {}) });
  // on enregistre aussi les fiches lues (elles comptent pour l'étape « trois notions »), même quand aucune étape ne se coche
  if (r.newly.length || r.state.lex.length !== s0.lex.length) localStorage.setItem(QS_KEY, JSON.stringify(r.state));
  if (r.newly.length) window.dispatchEvent(new CustomEvent("cq:quest", { detail: r })); } catch (e) {} };
const pfGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const pfNow = () => { const p = profileOf(pfGet(PF_KEY)), r = pfGet(RW_KEY); return { profile: p, rewards: rewardsOn(p, r), gems: gemsOn(p, r) }; };
const pfSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} try { window.dispatchEvent(new CustomEvent("cq:profile")); } catch (e) {} };
function usePf() { const [v, setV] = useState(pfNow); useEffect(() => { const h = () => setV(pfNow()); window.addEventListener("cq:profile", h); return () => window.removeEventListener("cq:profile", h); }, []); return v; }
const PF_TXT = {
  fr: { btn: "Profil", title: "Profil d'expérience", intro: "Le même contenu scientifique pour tous ; seuls la présentation et les éléments ludiques changent. Tout reste sur cet appareil.",
    p: { science: ["🔬 Scientifique", "Interface sobre : recherche, expériences et outils, sans message de récompense."], pedago: ["🎓 Pédagogique", "Progression, exercices, passeport scientifique et messages discrets de palier."],
      quest: ["💎 Quest", "En plus : des missions, un défi du jour facultatif et des gemmes de savoir (une par palier atteint et par mission terminée)."], teacher: ["🧑‍🏫 Enseignant", "Récompenses désactivées par défaut, accès direct aux outils de classe."],
      immersive: ["🎮 Immersive", "Chemistry Quest Immersive sera une application à part, en préparation : rien à choisir ici pour l'instant."] },
    rw: "Récompenses facultatives (messages de palier, passeport, gemmes)", rwNote: "Désactivées, elles ne s'affichent plus ; tes progrès restent enregistrés et reviennent si tu les réactives.",
    eth: "Les récompenses ne valorisent que la compréhension, l'exploration et les défis réussis : jamais le temps passé ni les clics, aucune pénalité d'absence, aucun classement, rien à acheter.",
    tools: "Outils de classe", cls: "Vue classe (projection)", studio: "Studio de démonstration", close: "Fermer", on: "choisi", na: "bientôt",
    gems: "💎 {n} gemmes de savoir", gemsNote: "Une gemme par palier atteint, par mission terminée et par trophée du jeu. Elles ne s'achètent pas, ne s'échangent pas et ne bloquent l'accès à aucun contenu.", gemToast: " · +1 💎" },
  get en() { return __cqT("core-217", "en", 177); },
  get ar() { return __cqT("core-217", "ar", 177); },
};
const QS_TXT = {
  fr: { title: "🧭 Missions", intro: "Chaque étape est une vraie action scientifique ; une mission terminée rapporte une gemme. Rien n'est minuté.", go: "Y aller", done: "Mission accomplie · +1 💎", all: "{a} mission(s) sur {b} accomplie(s)",
    daily: "Défi du jour (facultatif)", dailyNote: "Une étape au choix de la date ; aucune série à tenir, aucune pénalité si tu ne le fais pas.", dailyAll: "Toutes les étapes sont faites : bravo !", toast: "🧭 Mission accomplie : {t} · +1 💎",
    m: { noyau: ["Du noyau aux quarks", "Descendre de l'atome jusqu'aux constituants du proton."], vivant: ["Chimiste du vivant", "Former les quatre liaisons des molécules du vivant."], monde: ["Ressources du monde", "Relier les éléments chimiques aux pays où on les trouve."],
      batisseur: ["Bâtisseur de molécules", "Travailler avec plusieurs espèces et vérifier une molécule."], lexique: ["Explorateur du dictionnaire", "Lire des notions, changer de niveau, suivre les liens."] },
    s: { "noyau.visit": "Ouvrir la fiche d'un élément", "noyau.quarks": "Voyager dans l'atome jusqu'aux quarks", "noyau.lex": "Lire la fiche « Quark » du dictionnaire",
      "vivant.pep": "Former une liaison peptidique (deux acides aminés)", "vivant.est": "Former une liaison ester (un acide et un alcool)", "vivant.gly": "Former une liaison glycosidique (deux oses)", "vivant.pde": "Former une liaison phosphodiester (deux nucléotides)",
      "monde.country": "Choisir un pays sur la carte des ressources", "monde.combo": "Chercher « un élément + un pays » (par exemple « Uranium au Niger ») et ouvrir le résultat 🗺", "monde.lex": "Lire la fiche « Élément chimique »",
      "batisseur.ws3": "Réunir au moins trois espèces dans l'espace de travail", "batisseur.dup": "Dupliquer une espèce", "batisseur.valid": "Afficher une molécule répertoriée qui passe toutes les vérifications",
      "lexique.three": "Lire trois notions différentes", "lexique.lycee": "Choisir le niveau « Lycée » dans une fiche", "lexique.rel": "Suivre le lien vers une notion liée" } },
  get en() { return __cqT("core-217", "en", 178); },
  get ar() { return __cqT("core-217", "ar", 178); },
};
// où aller pour chaque étape (« lex » : ouvrir le dictionnaire sur une fiche)

// message discret quand une mission vient d'être terminée (mode Quest, récompenses actives)
function QuestToast({ lang }) {
  const [t, setT] = useState(null);
  useEffect(() => { let tm; const h = (e) => { const c = e.detail && e.detail.completed; if (!c || !c.length || !pfNow().gems) return; const Q = QS_TXT[lang] || QS_TXT.fr;
      setT(Q.toast.replace("{t}", Q.m[c[0]][0])); clearTimeout(tm); tm = setTimeout(() => setT(null), 3600); };
    window.addEventListener("cq:quest", h); return () => { window.removeEventListener("cq:quest", h); clearTimeout(tm); }; }, [lang]);
  return t ? <div className="cq-ex-toast cq-qs-toast" role="status" aria-live="polite"><span>{t}</span></div> : null;
}

// réglage enseignant de M5-P015b (profil Enseignant, panneau des profils)
function HyReqSettings({ lang }) {
  const H = HY_REQ_TXT[lang] || HY_REQ_TXT.fr, [list, setList] = useState(hyReqList), put = (l) => { setList(l); hyReqSet(l); };
  return <fieldset className="cq-hyreq-set" data-hyreqset="1"><legend className="cq-orb-lab">🤔 {H.tTitle}</legend><p className="cq-nrg-src">{H.tIntro}</p>
    {HY_ACTS.map((a) => <label key={a} className="cq-ex-opt"><input type="checkbox" data-hyreq-act={a} checked={list.includes(a)} onChange={(e) => put(e.target.checked ? [...list, a] : list.filter((x) => x !== a))} /> {H.acts[a]}</label>)}
    <div className="cq-rx-row"><button type="button" className="cq-orb-btn" data-hyreq-all="1" onClick={() => put([...HY_ACTS])}>{H.tAll}</button><button type="button" className="cq-orb-btn" data-hyreq-none="1" onClick={() => put([])}>{H.tNone}</button></div>
    <p className="cq-nrg-src">{H.tNote}</p></fieldset>;
}
function ProfilePanel({ lang, onClose, onClass, onStudio }) {
  const T = PF_TXT[lang] || PF_TXT.fr, pf = usePf();
  useEffect(() => { const k = (e) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  return <div className="cq-modal" onClick={onClose}>
    <div className="cq-modal-card cq-pf-card" role="dialog" aria-modal="true" aria-label={T.title} onClick={(e) => e.stopPropagation()}>
      <div className="cq-au-head"><b>🎛 {T.title}</b><button type="button" className="cq-anim-btn" onClick={onClose} aria-label={T.close}>✕</button></div>
      <p className="cq-nz-txt">{T.intro}</p>
      <div className="cq-pf-list" role="radiogroup" aria-label={T.title}>{PROFILES.map((p) => { const on = pf.profile === p.id, [t, d] = T.p[p.id];
        return <button key={p.id} type="button" role="radio" aria-checked={on} disabled={!p.available} className={"cq-pf-opt" + (on ? " on" : "")} onClick={() => { pfSet(PF_KEY, p.id); pfSet(RW_KEY, null); }}>
          <b>{t}{on ? " · " + T.on : !p.available ? " · " + T.na : ""}</b><span>{d}</span></button>; })}</div>
      <label className="cq-ex-opt cq-pf-rw"><input type="checkbox" checked={pf.rewards} onChange={(e) => pfSet(RW_KEY, e.target.checked ? "on" : "off")} /> {T.rw}</label>
      <p className="cq-nrg-src">{T.rwNote}</p><p className="cq-nrg-src">{T.eth}</p>
      {pf.profile === "teacher" && <HyReqSettings lang={lang} />}
      {pf.profile === "teacher" && <><p className="cq-orb-lab">{T.tools}</p><div className="cq-rx-row">
        <button type="button" className="cq-orb-btn" onClick={() => { onClose(); onClass(); }}>{T.cls}</button><button type="button" className="cq-orb-btn" onClick={() => { onClose(); onStudio(); }}>{T.studio}</button></div></>}
    </div></div>;
}
const EX_SEEN = "cq:ex:seen", EX_TOAST = "cq:ex:toast";
const exToastOn = () => { try { return localStorage.getItem(EX_TOAST) !== "off"; } catch (e) { return true; } };
/* Message discret quand un palier est atteint (désactivable dans le passeport). Les listes du Labo ne sont lues
   que si ce module est déjà chargé : sans elles, les exploits qui en dépendent attendent, sans faux message. */
function ExToast({ lang, onOpen }) {
  const [q, setQ] = useState([]);
  useEffect(() => {
    let tm = null;
    const run = () => { clearTimeout(tm); tm = setTimeout(() => {
      const M = window.__cqLabs, ids = { balmer: EX_BALMER, ...(M && M.exIds ? M.exIds(lang) : {}) };
      const r = exploitUpdate(exGet(EX_SEEN), computeExploits(exploitMetrics(exGet, ids)));
      try { localStorage.setItem(EX_SEEN, JSON.stringify(r.seen)); } catch (e) {}
      if (r.gained.length && exToastOn() && pfNow().rewards) { setQ((o) => [...o, ...r.gained].slice(-4)); cqSfx("milestone"); }
    }, 400); };
    run();
    const ev = ["cq:ex", "cq:carnet", "cq:labs"]; ev.forEach((x) => window.addEventListener(x, run));
    return () => { clearTimeout(tm); ev.forEach((x) => window.removeEventListener(x, run)); };
  }, [lang]);
  useEffect(() => { if (!q.length) return; const t = setTimeout(() => setQ((o) => o.slice(1)), 3200); return () => clearTimeout(t); }, [q]);
  if (!q.length) return null;
  const T = EX_TXT[lang] || EX_TXT.fr, g = q[0], X = T.ex[g.id];
  return <div className="cq-ex-toast" role="status" aria-live="polite"><span>🏅 {T.toast.replace("{t}", X ? X.t : g.id).replace("{x}", g.tier)}{pfNow().gems ? (PF_TXT[lang] || PF_TXT.fr).gemToast : ""}</span>
    <button type="button" className="cq-anim-btn" onClick={() => { setQ([]); onOpen(); }}>{T.see}</button></div>;
}

/* ===================== Reprendre là où on s'était arrêté ===================== */
const LAST_KEY = "cq:last";
const cqLast = (nav, label, lang) => { try { localStorage.setItem(LAST_KEY, JSON.stringify({ nav, label, lang, t: Date.now() })); } catch (e) {} };
const RS_TXT = { fr: { resume: "Reprendre là où tu t'étais arrêté", go: "Reprendre" }, get en() { return __cqT("core-217", "en", 179); }, get ar() { return __cqT("core-217", "ar", 179); } };
/* ===================== Les éléments sur Terre : carte mondiale de la production minière documentée ===================== */
// Données : production minière par pays, telle que publiée par chaque source, avec année et source. Aucune valeur n'est estimée par Chemistry Quest.
// « W » = la source ne publie pas le chiffre (confidentialité). Clé = numéro atomique.

const GW = {
  3: { u: "t", y: 2025, e: 1, s: "mcs26", w: 290000, p: { AU: 92000, CN: 62000, CL: 56000, ZW: 28000, AR: 23000, BR: 12000, ML: 9400, CA: 5600, PT: 380, US: "W" } },
  13: { u: "kt", y: 2025, e: 1, s: "mcs26", w: 440000, p: { GN: 150000, AU: 97000, CN: 87000, BR: 33000, IN: 25000, ID: 10000, JM: 6200, RU: 5700, SA: 5700, KZ: 4800, TR: 3800, VN: 3800, GR: 960, US: "W" } },
  15: { u: "kt", y: 2025, e: 1, s: "mcs26", w: 250000, p: { CN: 110000, MA: 36000, US: 20000, RU: 14000, JO: 12000, SA: 10000, EG: 5500, BR: 5000, PE: 4800, TN: 3300, VN: 3000, SN: 2800, AU: 2500, IL: 2400, ZA: 2200, DZ: 2000, KZ: 1900, TG: 1600, IN: 1500, TR: 1200, FI: 980, UZ: 950, SY: 800, MX: 450 },
    x: { NE: { st: "pend" } } },
  25: { u: "kt", y: 2025, e: 1, s: "mcs26", w: 20000, p: { ZA: 7600, GA: 5000, GH: 2000, AU: 1600, BR: 800, IN: 790, CN: 700, CI: 350 } },
  26: { u: "kt", y: 2025, e: 1, s: "mcs26", w: 1600000, p: { AU: 600000, BR: 260000, IN: 190000, CN: 180000, IR: 61000, RU: 50000, ZA: 42000, CA: 41000, UA: 32000, US: 24000, SE: 18000, PE: 14000, CL: 12000, KZ: 11000, TR: 11000, MR: 9300, MX: 4800 } },
  27: { u: "t", y: 2025, e: 1, s: "mcs26", w: 310000, p: { CD: 230000, ID: 44000, RU: 7700, MG: 3900, AU: 3700, PH: 3700, CA: 3500, PG: 2800, CN: 2000, CU: 2000, TR: 1900, US: 300 } },
  28: { u: "t", y: 2025, e: 1, s: "mcs26", w: 3900000, p: { ID: 2600000, PH: 270000, RU: 200000, CA: 140000, NC: 140000, CN: 120000, BR: 70000, AU: 45000, US: 10000 } },
  29: { u: "kt", y: 2025, e: 1, s: "mcs26", w: 23000, p: { CL: 5300, CD: 3200, PE: 2700, CN: 1800, RU: 1300, US: 1000, ZM: 940, AU: 730, ID: 710, KZ: 710, MX: 690, CA: 500, PL: 410, IN: 23 } },
  30: { u: "kt", y: 2025, e: 1, s: "mcs26", w: 13000, p: { CN: 4100, PE: 1500, AU: 1100, IN: 870, MX: 780, US: 670, BO: 500, RU: 430, KZ: 360, SE: 230 } },
  47: { u: "t", y: 2025, e: 1, s: "mcs26", w: 26000, p: { MX: 6300, PE: 3600, CN: 3400, BO: 1500, CL: 1400, PL: 1300, RU: 1200, US: 1100, AU: 1000, AR: 800, IN: 800, KZ: 630, CA: 400, SE: 400 },
    x: { NE: { st: "doc", v: 120, vu: "kg", y: 2019, e: 1, s: "myb19" } } },
  79: { u: "t", y: 2025, e: 1, s: "mcs26", w: 3300, p: { CN: 380, RU: 310, AU: 280, CA: 200, US: 160, GH: 150, MX: 140, KZ: 130, UZ: 130, PE: 110, ID: 90, ZA: 90, BR: 80 },
    x: { NE: { st: "doc", v: 1000, vu: "kg", y: 2019, e: 1, s: "myb19" } } },
  92: { u: "tU", y: 2024, e: 0, s: "wna", w: 60213, p: { KZ: 23270, CA: 14309, NA: 7333, AU: 4598, UZ: 4000, RU: 2738, CN: 1600, NE: 962, IN: 500, UA: 288, US: 260, ZA: 200 } },
};

const GW_TXT = {
  fr: { tab: "Les éléments sur Terre", mapBtn: "Voir sur la carte du monde", intro: "Choisis un élément : la carte colore chaque pays selon sa production minière documentée. Touche un pays pour voir le chiffre, l'année et la source.",
    el: "Élément", cmp: "Comparer avec", none: "aucun", views: { world: "Monde", africa: "Afrique", americas: "Amériques", europe: "Europe", asia: "Asie", oceania: "Océanie", niger: "Niger" },
    leg: { s4: "plus de 20 % de la production mondiale", s3: "de 5 à 20 %", s2: "de 1 à 5 %", s1: "moins de 1 %, ou chiffre non publié", doc: "production documentée par une autre source", pend: "signalé, en attente de vérification", none: "pas de chiffre par pays dans nos sources" },
    only: "seulement", both: "les deux",
    lvlT: "Niveaux de confiance", lvl: ["A : production ou présence directement documentée.", "B : gisement ou indice identifié par des travaux fiables (couche à venir).", "C : potentiel géologique ou estimation indirecte (couche à venir).", "D : données insuffisantes ou zone non étudiée."],
    gray: "Gris ne veut pas dire absent : presque tous les éléments existent partout dans la croûte terrestre, en faible concentration. Gris veut dire que nos sources ne donnent pas de chiffre pour ce pays.",
    others: "Autres pays, non détaillés par la source", rank: "Classement des producteurs", share: "de la production mondiale", est: "estimation", src: "Source", lic: { pd: "domaine public", cite: "chiffres cités avec leur source" },
    sel: "Touche un pays sur la carte ou dans le classement.", prod: "Production minière", world: "Production mondiale", wNote: "producteur, mais la source ne publie pas le chiffre", noC: "Aucun chiffre pour ce pays dans nos sources (niveau D).",
    pendT: "Signalé, en attente de vérification : la source doit être vérifiée avant d'afficher ce pays comme gisement.", lvlL: "Niveau",
    u: { t: "t", kt: "milliers de t", tU: "t d'uranium", kg: "kg" }, mapSrc: "Fond de carte, capitales et villes : Natural Earth (domaine public).",
    what: { 3: "lithium contenu dans les minerais et les saumures", 13: "bauxite, le minerai de l'aluminium", 15: "roche phosphatée, matière première des engrais", 25: "manganèse contenu", 26: "fer contenu dans le minerai", 27: "cobalt contenu", 28: "nickel contenu", 29: "cuivre contenu", 30: "zinc contenu", 47: "argent contenu", 79: "or contenu", 92: "uranium contenu" },
    note: { 3: "On l'extrait de roches (spodumène, surtout en Australie) ou de saumures de déserts salés (Chili, Argentine).", 13: "La carte montre le minerai. L'aluminium métal est produit ensuite, souvent loin des mines, avec beaucoup d'électricité.",
      15: "Le Maroc possède de loin les plus grandes réserves de phosphate du monde.", 25: "Indispensable à l'acier ; l'Afrique du Sud et le Gabon en produisent plus de la moitié.", 26: "Le fer est l'un des éléments les plus abondants de la croûte terrestre.",
      27: "Le cobalt est surtout un coproduit : on le récupère en exploitant le cuivre (Congo) ou le nickel (Indonésie).", 28: "L'Indonésie produit à elle seule environ les deux tiers du nickel mondial.", 29: "Le Chili produit près d'un quart du cuivre mondial.",
      30: "Le zinc protège l'acier de la rouille (galvanisation).", 47: "Une grande partie de l'argent est un coproduit des mines de plomb, de zinc, de cuivre ou d'or.", 79: "Les réserves d'or sont faibles par rapport à ce qui a déjà été extrait au cours de l'histoire.", 92: "Le Niger produit de l'uranium depuis 1971, dans la région d'Arlit." },
    ne: { 15: "Un gisement de phosphate est signalé dans la région de Tahoua. Il sera affiché comme gisement quand une source vérifiée sera intégrée.", 47: "Argent récupéré comme coproduit de la mine d'or de Samira Hill (estimation 2019).",
      79: "Or de la mine de Samira Hill (ouest de Niamey) et de l'orpaillage artisanal, dont la production est mal connue (estimation 2019).", 92: "Mines d'Arlit (SOMAÏR) et d'Akouta (COMINAK) en production en 2019 ; mine d'Azelik à l'arrêt (USGS, 2019)." } },
  get en() { return __cqT("core-217", "en", 180); },
  get ar() { return __cqT("core-217", "ar", 180); },
};


/* ===================== Caméra indépendante d'un dessin SVG (KOTCHAMI : carte, puis autres espaces) =====================
   Pincer, Ctrl + molette, double appui ou boutons : seule la vue du dessin change, jamais la taille de l'interface.
   Un doigt fait défiler la page tant que la vue n'est pas agrandie ; une fois agrandie, il déplace la vue. */



// la carte retrouve son élément, sa comparaison, sa région et son pays quand on y revient pendant la session

// boîte principale de chaque pays (territoires lointains écartés), calculée une fois : cadrage et noms sur la carte





/* ===================== Plein écran : n'importe quel atelier en plein écran (API Fullscreen, avec repli CSS) ===================== */


/* ===================== Électrons en action : les électrons de valence pendant les réactions (modèle de Lewis animé) ===================== */
// Chaque scénario : atomes (identifiant → élément), étapes. A : positions (x, y, charge) ; E : emplacement de chaque électron.
// Emplacements : "X@θ" = autour de l'atome X, direction θ (degrés) ; "X-Y" = doublet de liaison (":k" deuxième liaison, "~f" décalé vers Y).
// Un électron est nommé « atome d'origine.n » : sa couleur suit son atome d'origine. ar : flèches [électrons, cible, "f" doublet | "h" un électron].





// étapes complètes (chaque étape hérite de la précédente)









/* ===================== Énergie des réactions : réactions spectaculaires et comparaisons ===================== */
// ΔH par mole d'équation (kJ), masse de réactifs correspondante (g), seuil d'allumage (0-100), vitesse du front, couleurs, type d'effet

// Énergie libérée par kilogramme (MJ/kg), ordres de grandeur







/* ===================== Atelier des équations : équilibrer en manipulant les molécules ===================== */



// couleurs des métaux (convention CPK/Jmol), les autres viennent de MCOL




/* ===================== Équations : voir chaque réactif et chaque produit dans toutes les représentations ===================== */





/* ===================== Atelier des liaisons : construire une molécule électron par électron ===================== */







/* ===================== Forme des molécules (VSEPR) ===================== */
// Directions idéales des domaines électroniques (y vertical)

// [liés, non liants] → forme, angle idéal, exemple [formule, atome central, atome lié, angle mesuré]







/* ===================== Polarité : liaisons, molécules, expériences ===================== */
   // échelle de Pauling

// molécules : atome central, atomes liés (dans l'ordre des directions VSEPR), doublets non liants, moment dipolaire mesuré (D)










/* ===================== Forces entre molécules ===================== */




// simulation Lennard-Jones 2D (unités réduites) avec thermostat et légère pesanteur



/* ===================== Biochimie : acides aminés, pH et peptides ===================== */
// [code1, code3, classe, masse molaire (g/mol), pKa α-COOH, pKa α-NH3+, pKa chaîne latérale (ou null), type du groupe latéral ("a" acide | "b" basique), essentiel, chaîne R (neutre, chargée)]
// pKa : valeurs usuelles des acides aminés libres à 25 °C (tables de biochimie de référence) ; elles varient de quelques dixièmes selon les sources.




// charge d'un groupe ionisable : acide (0 → −1) ou base (+1 → 0), loi de Henderson-Hasselbalch









/* ===================== Protéines en 3D : hélice α, feuillet β, dénaturation, ponts disulfure ===================== */









/* ===================== Vivant : nucléotides, ADN, ARN et code génétique ===================== */
// Masses molaires des nucléosides monophosphates (ribo, forme acide, g/mol) ; désoxy = −16,00 ; chaque phosphate en plus ≈ +79,98



   // code génétique standard, ordre U C A G








/* ===================== Charges, loi de Coulomb, liaison ionique et liaison métallique ===================== */








/* ===================== Ions dans l'eau (conductivité) et ions dans les nerfs ===================== */


// conductivité en µS/cm ; eau salée : loi de Kohlrausch étendue Λ = Λ° − A·√c/(1+√c), Λ° = 126,4 S·cm²/mol, A = 82 (NaCl, 25 °C ; écart < 2 % avec les tables de 0,01 à 1 mol/L)




// Potentiel de membrane : équation de Goldman-Hodgkin-Katz (37 °C, 61,5 mV par décade)
const NV_C = { K: [4, 140], Na: [145, 12], Cl: [110, 10] };



/* ===================== Visionneuse moléculaire : une molécule, plusieurs représentations ===================== */
// Modèle 3D (ångströms, hydrogènes explicites) construit à partir d'un graphe de la bibliothèque : géométrie idéalisée

// Géométries expérimentales (molécules isolées, phase gazeuse ; valeurs de référence NIST CCCBDB) : distances en Å, angles en degrés


// moments dipolaires mesurés (debye, phase gazeuse) ; 0 : nul par symétrie


// Charges partielles : méthode de Gasteiger-Marsili (égalisation partielle des électronégativités orbitalaires, 1980)








/* ===================== Phénomènes naturels : cycles du carbone et de l'azote ===================== */
// Réservoirs (GtC) : ordres de grandeur du GIEC (AR6, chap. 5) ; atmosphère : 419 ppm en 2023 × 2,124 GtC/ppm

// Flux : [id, de, vers, valeur GtC/an, humain ?]




// Scénarios : émissions E(t) en GtC/an. Chaque tonne émise décroît selon la réponse impulsionnelle du modèle de Berne
// (Joos et al. 2013, valeurs du GIEC AR5) ; l'excès actuel (≈ 300 GtC au-dessus de 1750) décroît selon une loi calée sur 2014-2023.




// Azote : états (nombre d'oxydation) et transformations possibles



// Cycles « à suivre » : eau, phosphore, soufre (états, positions, nombres d'oxydation éventuels, transformations)






/* ===================== Isomérie et stéréochimie ===================== */
// Familles d'isomères de constitution : [clé, formule brute, [[clé du nom, type, éb. °C, atomes, liaisons]]]









/* ===================== Vivant : lipides, auto-assemblage et membrane ===================== */
// acides gras : [clé, nombre de C, doubles liaisons cis (positions), fusion °C]










/* ===================== Vivant : glucides et énergie (ATP) ===================== */








/* ===================== Vivant : molécules actives (vitamines, neurotransmetteurs, médicaments) ===================== */




/* ═══ MATTER EXPLORER 001 — le granite multidirectionnel (version illustrée) ═══
   Navigation descendante (roche → minéral → unité → élément), ascendante (fil d'Ariane), latérale (autres constituants),
   transversale (le même élément dans d'autres minéraux), comparative et quantitative. Les calculs viennent d'engines/matter.js. */










// schémas de principe : tétraèdres vus de dessus (triangles), cations (disques), couche d'octaèdres (losanges)


/* Paillasse du grain de sel : un échantillon persistant (sur l'appareil seulement) qui garde masse, composition et historique.
   Tous les nombres viennent d'engines/sample.js et des données sourcées de knowledge/matiere-sel.json. */
   // masse du bécher virtuel (g) : objet fictif de la paillasse, pas une donnée scientifique




/* Modèle 3D du sel gemme (Production 001 du cahier Update 003) : positions calculées par engines/crystal.js à partir du paramètre de maille
   et du motif du groupe Fm-3m ; affichage par la visionneuse three.js (viewer3d.js, fonction lattice). */

   // couleurs conventionnelles (palette CPK/Jmol) : chlore vert, sodium violet

/* Bibliothèque de cristaux (P002) : diamant, graphite, quartz α. Positions calculées par engines/crystal.js (CRYSTAL ENGINE 002)
   à partir des paramètres de maille et des coordonnées publiés ; visionneuse three.js (viewer3d.js, fonction lattice). */


   // palette CPK (Jmol), sauf Ca : vert pâle en CPK comme F, affiché en bleu pour les distinguer
const CL_SRC = { fe: "R. W. G. Wyckoff, Crystal Structures 1 (1963) — a at 298 K (AMCSD 0011214)", cu: "E. A. Owen, E. L. Yates, Philosophical Magazine 15, 472 (1933) — a at 291 K", mg: "M. E. Straumanis, Journal of Applied Physics 20, 726 (1949)", diamond: "M. E. Straumanis, E. Z. Aka, J. Am. Chem. Soc. 73, 5643 (1951) — a at 20 °C (AMCSD 0014082)", graphite: "P. Trucano, R. Chen, Nature 258, 136 (1975)", quartz: "L. Levien, C. T. Prewitt, D. J. Weidner, American Mineralogist 65, 920 (1980) — 1 atm" };

Object.assign(CL_SRC, { cscl: "a = 412.3 pm, most cited value (411.9 pm is also reported); reference measurement at 298 K: V. Ganesan, K. S. Girirajan, Pramana – J. Phys. 27, 469 (1986), not consulted directly", zns: "B. J. Skinner, American Mineralogist 46, 1399 (1961) — synthetic sphalerite (AMCSD 0000110)", caf2: "M. Schreyer et al., Journal of Applied Crystallography 47, 659 (2014) (COD 2300449)", ions: "ionic radii: R. D. Shannon, Acta Crystallographica A32, 751 (1976)" });




const a2 = (v) => (Number.isInteger(v) ? String(v) : String(v).replace(".", ","));


/* ===================== Séparer un mélange (engines/separation.js) ===================== */



// contenu dessiné : couches dans l'ordre réel (solides au fond, eau, huile au-dessus) ; hauteurs proportionnelles aux masses calculées


// schéma du montage de la dernière opération : les deux produits sont dessinés avec leur contenu calculé



/* ===================== Chromatographie sur couche mince (engines/chroma.js) ===================== */


// plaque dessinée en millimètres réels du modèle : 1 unité = 1 mm ; la règle part de la ligne de départ






// Journal des versions, affiché dans « Nouveautés »

/* Le bouton « Nouveautés » reste dans le cœur ; la liste (le journal, volumineux) n'est chargée qu'à l'ouverture.
   Avant 0.99.28-dev.6, le bouton seul suffisait à télécharger tous les laboratoires (≈ 940 Ko) dès le démarrage. */


/* ===================== Enquête historique : l'expérience de Rutherford (Geiger et Marsden, 1909-1913) ===================== */
   // n : atomes par fm³







/* ===================== Enquête : pourquoi l'hydrogène n'émet-il que certaines couleurs ? (Bohr, 1913) ===================== */
                 // niveaux d'énergie de l'hydrogène (eV), modèle de Bohr (engines/hydrogen.js)
   // longueur d'onde du photon dans le vide (nm)






/* ===================== Le parcours des modèles de l'atome ===================== */



/* ===================== « Et si… ? » — expériences de pensée ===================== */
// Données mesurées : rayon de Bohr 52,9 pm, rayon de charge du proton 0,841 fm ;
// or : rayon atomique 144 pm, rayon de charge du noyau 5,44 fm. Températures d'ébullition sous 1 bar.
   // ≈ 63 000 et ≈ 26 500


  // extrapolation à la période 2 ≈ −93 °C





/* ===================== Orbitales de l'hydrogène : calcul exact de l'équation de Schrödinger ===================== */
// ψnlm = Rnl(r)·Ylm(θ,φ). La densité |ψ|² des états (n, l, m) ne dépend pas de φ : une coupe dans un plan contenant l'axe z suffit.
// Unités : rayon de Bohr a0 = 52,9 pm. Les constantes de normalisation se simplifient (on rapporte tout au maximum).
   // engines/hydrogen.js

// nom usuel de l'orbitale réelle (cos mφ) : pz, px, dz², dxz, dx²−y²… ; pour f, le nom des combinaisons est moins courant

// tirage au sort de positions selon |ψ|², ψ réelle = R(r)·P_l^m(cos θ)·cos(mφ) ; renvoie positions (z vertical → y de la scène) et couleurs (signe)




/* ═══ Laboratoire des états de l'hydrogène (cahier Update 004, Production A) ═══
   Un seul état scientifique (n, l ou ionisé) partagé par le diagramme, la fiche de l'état, les actions et le journal ;
   tous les nombres viennent d'engines/hstates.js (hydrogène seulement). */






/* ===================== Parcours guidé : le fil de l'eau, de l'atome aux propriétés ===================== */

const PATH_STEPS = [
  { k: "atom", nav: { space: "explore", z: 8 } },
  { k: "lewis", nav: { space: "labo", lab: { which: "chem", chem: "lw" } } },
  { k: "shape", nav: { space: "labo", lab: { which: "chem", chem: "vs", vs: { n: 2, m: 2, f: "H₂O" } } } },
  { k: "polar", nav: { space: "labo", lab: { which: "chem", chem: "po", sub: "mol" } } },
  { k: "forces", nav: { space: "labo", lab: { which: "chem", chem: "fm", sub: "sim" } } },
  { k: "ice", nav: { space: "labo", lab: { which: "chem", chem: "fm", sub: "ice" } } },
  { k: "dissolve", nav: { space: "labo", lab: { which: "chem", chem: "po", sub: "exp" } } },
  { k: "react", nav: { space: "mol", mol: "ethene" } },
];
const PATH_TXT = {
  fr: { tab: "Parcours", title: "Le fil de l'eau : de l'atome aux propriétés", intro: "Un parcours en 8 étapes qui relie les ateliers entre eux : on part de l'atome d'oxygène et on arrive à la glace qui flotte, au sel qui se dissout et à une réaction. À chaque étape : ouvre l'atelier, observe, puis réponds.",
    open: "Ouvrir l'atelier", back: "Revenir au parcours", step: "Étape", ok: "Exact.", ko: "Pas tout à fait : la bonne réponse est encadrée en vert.", reset: "Recommencer le parcours",
    end: "Parcours terminé ! Tu as suivi un fil continu : les électrons de l'oxygène décident de ses liaisons, les liaisons et les doublets décident de la forme, la forme décide de la polarité, la polarité décide des forces entre molécules, et ces forces expliquent les propriétés : ébullition, glace qui flotte, dissolution. Puis la matière se transforme par des réactions.",
    s: {
      atom: { t: "L'atome d'oxygène", d: "Ouvre l'atome d'oxygène (Z = 8) et observe la répartition de ses électrons.", q: "Combien d'électrons l'oxygène a-t-il sur sa couche externe ?", o: ["6", "8", "2"], e: "2 électrons sur la première couche, 6 sur la deuxième : ce sont ses 6 électrons de valence. Il lui en manque 2 pour en avoir 8." },
      lewis: { t: "Les liaisons", d: "Dans l'atelier des liaisons, construis H₂O électron par électron.", q: "Dans H₂O, combien de doublets non liants porte l'oxygène ?", o: ["2", "0", "4"], e: "L'oxygène partage 2 électrons (2 liaisons O–H) et garde 4 électrons en 2 doublets non liants : il est entouré de 8 électrons." },
      shape: { t: "La forme", d: "Observe la forme de l'eau en 3D (2 atomes liés, 2 doublets non liants).", q: "Quelle est la forme de la molécule d'eau ?", o: ["coudée (≈ 104,5°)", "linéaire (180°)", "triangulaire plane (120°)"], e: "4 domaines électroniques se placent en tétraèdre ; seuls les 2 hydrogènes sont des atomes : la molécule est coudée, et les doublets non liants resserrent l'angle." },
      polar: { t: "La polarité", d: "Dans l'atelier Polarité, choisis H₂O et additionne les flèches.", q: "La molécule d'eau est-elle polaire ?", o: ["oui", "non", "seulement quand elle est chaude"], e: "L'oxygène est plus électronégatif que l'hydrogène, et la forme coudée empêche les deux flèches de se compenser : l'eau est polaire (1,85 D)." },
      forces: { t: "Les forces entre molécules", d: "Dans l'atelier Forces, compare l'eau et H₂S en changeant la température.", q: "L'eau (18 g/mol) bout à 100 °C et H₂S (34 g/mol) à −60 °C. Pourquoi ?", o: ["l'eau forme des liaisons hydrogène", "l'eau est plus lourde", "l'eau contient de l'oxygène gazeux"], e: "H₂S est même plus lourd, mais l'eau forme des liaisons hydrogène, beaucoup plus fortes : il faut plus d'énergie pour séparer ses molécules." },
      ice: { t: "La glace flotte", d: "Compare l'eau liquide et la glace.", q: "Pourquoi la glace flotte-t-elle sur l'eau ?", o: ["son réseau de liaisons hydrogène est ouvert, donc moins dense", "elle contient de l'air", "elle est plus froide, donc plus légère"], e: "Dans la glace, chaque molécule fait 4 liaisons hydrogène dans un réseau hexagonal ouvert : 0,917 g/cm³ contre 1,000 g/cm³ pour l'eau liquide." },
      dissolve: { t: "La dissolution", d: "Dans les expériences de polarité, essaie le sel dans l'eau puis dans le cyclohexane.", q: "Pourquoi le sel se dissout-il dans l'eau mais pas dans l'huile ?", o: ["les molécules d'eau, polaires, entourent et séparent les ions", "le sel fond dans l'eau", "l'huile est trop épaisse"], e: "Les côtés δ− de l'eau entourent Na⁺, les côtés δ+ entourent Cl⁻ : les ions se séparent. Un solvant apolaire ne peut pas le faire." },
      react: { t: "Transformer la matière", d: "Dans l'atelier des molécules (éthène chargé), ouvre « Réactions » et fais réagir l'éthène avec H₂O.", q: "Quel type de réaction transforme éthène + eau en éthanol ?", o: ["une addition", "une substitution", "une combustion"], e: "La double liaison C=C s'ouvre et H et OH s'y fixent : c'est une addition. C'est ainsi qu'on fabrique de l'éthanol industriel." },
    } },
  get en() { return __cqT("core-217", "en", 181); },
  get ar() { return __cqT("core-217", "ar", 181); },
};
const pathLoad = () => { try { return JSON.parse(localStorage.getItem(PATH_KEY)) || {}; } catch (e) { return {}; } };


// Deuxième parcours : du carbone à la vie
const PATH2_STEPS = [
  { k: "c", nav: { space: "explore", z: 6 } },
  { k: "ch4", nav: { space: "labo", lab: { which: "chem", chem: "lw", lw: "ch4" } } },
  { k: "tet", nav: { space: "labo", lab: { which: "chem", chem: "vs", vs: { n: 4, m: 0, f: "CH₄" } } } },
  { k: "iso", nav: { space: "labo", lab: { which: "chem", chem: "iso", sub: "con" } } },
  { k: "chi", nav: { space: "labo", lab: { which: "chem", chem: "iso", sub: "chi" } } },
  { k: "aa", nav: { space: "labo", lab: { which: "chem", chem: "aa", sub: "aa" } } },
  { k: "prot", nav: { space: "labo", lab: { which: "chem", chem: "aa", sub: "lev" } } },
  { k: "dna", nav: { space: "labo", lab: { which: "chem", chem: "na", sub: "ds" } } },
  { k: "atp", nav: { space: "labo", lab: { which: "chem", chem: "gl", sub: "atp" } } },
];
const PATH2_TXT = {
  fr: { title: "Du carbone à la vie", intro: "Un parcours en 9 étapes : pourquoi le carbone, avec ses 4 liaisons, peut construire des molécules sans fin, jusqu'aux protéines, à l'ADN et à l'énergie des cellules.",
    end: "Parcours terminé ! Le carbone forme 4 liaisons orientées en tétraèdre ; il s'enchaîne, se ramifie et se replie en isomères innombrables, parfois chiraux. Avec l'hydrogène, l'oxygène, l'azote, le phosphore et le soufre, il construit les acides aminés, les protéines, l'ADN, les sucres, les graisses et l'ATP : la chimie du vivant.",
    s: {
      c: { t: "L'atome de carbone", d: "Ouvre l'atome de carbone (Z = 6) et regarde sa couche externe.", q: "Combien d'électrons de valence le carbone possède-t-il ?", o: ["4", "6", "2"], e: "2 électrons sur la première couche, 4 sur la deuxième : il lui en manque 4 pour avoir 8, il forme donc 4 liaisons." },
      ch4: { t: "Quatre liaisons", d: "Dans l'atelier des liaisons, construis le méthane CH₄.", q: "Combien de liaisons le carbone forme-t-il dans CH₄ ?", o: ["4", "2", "6"], e: "Chacun de ses 4 électrons célibataires s'associe à celui d'un hydrogène : 4 doublets liants, l'octet est complet." },
      tet: { t: "Le tétraèdre", d: "Regarde CH₄ en 3D : 4 atomes liés, aucun doublet non liant.", q: "Quel est l'angle entre deux liaisons C–H ?", o: ["109,5°", "90°", "120°"], e: "Les 4 doublets s'écartent au maximum : ils pointent vers les sommets d'un tétraèdre, à 109,5° les uns des autres. C'est la forme de base de toute la chimie organique." },
      iso: { t: "Les isomères", d: "Dans l'atelier Isomères, choisis C₅H₁₂.", q: "Combien de molécules différentes ont la formule C₅H₁₂ ?", o: ["3", "1", "5"], e: "Pentane, 2-méthylbutane et 2,2-diméthylpropane : mêmes atomes, chaînes différentes, propriétés différentes. Le nombre d'isomères explose quand la chaîne s'allonge." },
      chi: { t: "La chiralité", d: "Observe CHBrClF et son image dans un miroir.", q: "Un carbone lié à quatre groupes différents est…", o: ["asymétrique : la molécule est chirale", "plan", "instable"], e: "La molécule et son image miroir ne sont pas superposables, comme nos deux mains. Le vivant choisit presque toujours une seule des deux formes." },
      aa: { t: "Les acides aminés", d: "Dans l'atelier Acides aminés, observe la charpente commune.", q: "Quel atome central porte le groupe amine, le groupe carboxyle, un H et la chaîne R ?", o: ["le carbone α", "un azote", "un oxygène"], e: "Le carbone α porte quatre groupes différents (sauf dans la glycine) : il est chiral, et les protéines n'utilisent que la forme L." },
      prot: { t: "Les protéines", d: "Observe l'hélice α, puis chauffe-la.", q: "Quand une protéine est dénaturée par la chaleur, qu'est-ce qui reste intact ?", o: ["la séquence (liaisons peptidiques)", "l'hélice α", "toutes les liaisons hydrogène"], e: "Les liaisons hydrogène, faibles, se rompent ; les liaisons peptidiques, covalentes, restent. La séquence est conservée, mais la forme et la fonction sont perdues." },
      dna: { t: "L'ADN", d: "Dans l'atelier ADN / ARN, écris une séquence et regarde le brin complémentaire.", q: "Combien de liaisons hydrogène relient G et C ?", o: ["3", "2", "1"], e: "G≡C : 3 liaisons hydrogène, A=T : 2. C'est cette complémentarité qui permet de copier l'information." },
      atp: { t: "L'énergie", d: "Dépense et recharge des ATP.", q: "Quelle molécule sert de « monnaie d'énergie » dans la cellule ?", o: ["l'ATP", "le glucose", "l'ADN"], e: "Le glucose est le carburant, mais c'est l'ATP qui transporte l'énergie là où elle est utilisée : ATP → ADP + phosphate." },
    } },
  get en() { return __cqT("core-217", "en", 182); },
  get ar() { return __cqT("core-217", "ar", 182); },
};
// Troisième parcours : le sel et les ions
const PATH3_STEPS = [
  { k: "na", nav: { space: "explore", z: 11 } },
  { k: "cl", nav: { space: "explore", z: 17 } },
  { k: "ion", nav: { space: "labo", lab: { which: "chem", chem: "cb", sub: "ion" } } },
  { k: "coul", nav: { space: "labo", lab: { which: "chem", chem: "cb", sub: "coul" } } },
  { k: "crys", nav: { space: "labo", lab: { which: "chem", chem: "cb", sub: "ion" } } },
  { k: "dis", nav: { space: "labo", lab: { which: "chem", chem: "po", sub: "exp" } } },
  { k: "aq", nav: { space: "labo", lab: { which: "chem", chem: "cb", sub: "aq" } } },
  { k: "rest", nav: { space: "labo", lab: { which: "chem", chem: "lp", sub: "nrv" } } },
  { k: "ap", nav: { space: "labo", lab: { which: "chem", chem: "lp", sub: "nrv" } } },
];
const PATH3_TXT = {
  fr: { title: "Le sel et les ions : du cristal aux nerfs", intro: "Un parcours en 9 étapes : comment le sodium et le chlore échangent un électron, forment un cristal, se dissolvent dans l'eau, conduisent le courant et portent les messages de nos nerfs.",
    end: "Parcours terminé ! Le sodium cède un électron, le chlore le capte : les ions Na⁺ et Cl⁻ s'attirent selon la loi de Coulomb et s'empilent en cristal. L'eau, polaire, les sépare ; libres de bouger, ils conduisent le courant. Dans notre corps, les mêmes ions, répartis de part et d'autre des membranes, créent une tension et transmettent l'influx nerveux.",
    s: {
      na: { t: "L'atome de sodium", d: "Ouvre l'atome de sodium (Z = 11) et regarde sa couche externe.", q: "Combien d'électrons le sodium a-t-il sur sa couche externe ?", o: ["1", "7", "11"], e: "2 + 8 + 1 : un seul électron sur la troisième couche. En le perdant, le sodium garde une couche externe complète de 8 électrons." },
      cl: { t: "L'atome de chlore", d: "Ouvre l'atome de chlore (Z = 17).", q: "Combien d'électrons manque-t-il au chlore pour compléter sa couche externe ?", o: ["1", "7", "2"], e: "2 + 8 + 7 : il en a 7, il lui en manque 1. Il capte facilement un électron." },
      ion: { t: "Le transfert d'électron", d: "Dans l'atelier Charges et cristaux, ouvre « Liaison ionique ».", q: "Que forment le sodium et le chlore en réagissant ?", o: ["des ions Na⁺ et Cl⁻ qui s'attirent", "une molécule où ils partagent un doublet", "un alliage"], e: "Le sodium cède son électron au chlore : Na⁺ et Cl⁻ portent des charges opposées et s'attirent. C'est la liaison ionique." },
      coul: { t: "La force entre les ions", d: "Avec la loi de Coulomb, fais varier la distance entre deux charges opposées.", q: "Si la distance entre deux charges double, la force…", o: ["est divisée par 4", "est divisée par 2", "ne change pas"], e: "F est proportionnelle à 1/r² : distance × 2, force ÷ 4. Très proches dans le cristal, les ions s'attirent très fort." },
      crys: { t: "Le cristal", d: "Fais tourner le cristal de sel en 3D.", q: "Combien d'ions de charge opposée entourent chaque ion dans le sel ?", o: ["6", "2", "12"], e: "Chaque Na⁺ est entouré de 6 Cl⁻, et chaque Cl⁻ de 6 Na⁺. Il n'y a pas de molécule NaCl isolée : c'est un empilement géant d'ions." },
      dis: { t: "La dissolution", d: "Dans les expériences de polarité, mets le sel dans l'eau puis dans le cyclohexane.", q: "Quelle partie de la molécule d'eau se tourne vers l'ion Na⁺ ?", o: ["l'oxygène (δ−)", "les hydrogènes (δ+)", "aucune : l'eau ne s'oriente pas"], e: "Na⁺ attire le côté négatif de l'eau, l'oxygène ; Cl⁻ attire les hydrogènes. Entourés d'eau, les ions quittent le cristal : ils sont hydratés." },
      aq: { t: "Le courant dans l'eau", d: "Dans « Ions dans l'eau », teste l'eau pure, l'eau sucrée et l'eau salée.", q: "Pourquoi l'eau salée conduit-elle le courant, et pas l'eau sucrée ?", o: ["elle contient des ions libres de se déplacer", "le sel est un métal", "l'eau sucrée est trop épaisse"], e: "Le sel se sépare en ions mobiles ; le sucre reste en molécules neutres. Dans un liquide, le courant est un déplacement d'ions." },
      rest: { t: "Les ions dans les nerfs", d: "Dans l'atelier Lipides, ouvre « Ions et nerfs » et observe le tableau des concentrations.", q: "Au repos, quel ion est le plus concentré à l'intérieur de la cellule ?", o: ["K⁺", "Na⁺", "Cl⁻"], e: "Dedans, beaucoup de K⁺ (≈ 140 mmol/L) ; dehors, beaucoup de Na⁺ (≈ 145 mmol/L). La membrane laisse surtout fuir K⁺ : l'intérieur devient négatif (≈ −70 mV)." },
      ap: { t: "L'influx nerveux", d: "Envoie un stimulus, puis bloque les canaux Na⁺ et recommence.", q: "Pendant l'influx nerveux, quel ion entre en premier dans la cellule ?", o: ["Na⁺", "K⁺", "Cl⁻"], e: "Les canaux Na⁺ s'ouvrent : Na⁺ entre et l'intérieur devient positif. Puis K⁺ sort et la tension redescend. Le message nerveux est une vague d'ions qui avance le long du nerf." },
    } },
  get en() { return __cqT("core-217", "en", 183); },
  get ar() { return __cqT("core-217", "ar", 183); },
};
// Quatrième parcours : du CO₂ à notre assiette
const PATH4_STEPS = [
  { k: "air", nav: { space: "labo", lab: { which: "chem", chem: "cy", sub: "c" } } },
  { k: "photo", nav: { space: "labo", lab: { which: "chem", chem: "cy", sub: "c" } } },
  { k: "glu", nav: { space: "labo", lab: { which: "chem", chem: "gl", sub: "glu" } } },
  { k: "starch", nav: { space: "labo", lab: { which: "chem", chem: "gl", sub: "poly" } } },
  { k: "atp", nav: { space: "labo", lab: { which: "chem", chem: "gl", sub: "atp" } } },
  { k: "n2", nav: { space: "labo", lab: { which: "chem", chem: "cy", sub: "n" } } },
  { k: "cowpea", nav: { space: "labo", lab: { which: "chem", chem: "cy", sub: "n" } } },
  { k: "aa", nav: { space: "labo", lab: { which: "chem", chem: "aa", sub: "aa" } } },
  { k: "pep", nav: { space: "labo", lab: { which: "chem", chem: "aa", sub: "pep" } } },
  { k: "back", nav: { space: "labo", lab: { which: "chem", chem: "cy", sub: "co2" } } },
];
const PATH4_TXT = {
  fr: { title: "Du CO₂ à notre assiette", intro: "Un parcours en 10 étapes : comment le carbone de l'air et l'azote fixé dans le sol deviennent le mil, le niébé et les protéines de notre repas, puis retournent dans l'air.",
    end: "Parcours terminé ! La plante capte le CO₂ de l'air et, avec la lumière, en fait du glucose, stocké en amidon. Nos cellules brûlent ce glucose pour fabriquer de l'ATP et rejettent le CO₂. L'azote de l'air, fixé par les bactéries du niébé, entre dans les acides aminés, reliés en protéines. Chaque atome de notre repas a déjà fait le tour du monde, et il repartira.",
    s: {
      air: { t: "Le carbone de l'air", d: "Dans l'atelier Cycles, onglet Carbone, touche le réservoir « Atmosphère ».", q: "D'où vient le carbone qui constitue une plante de mil ?", o: ["du CO₂ de l'air", "des minéraux du sol", "de l'eau de pluie"], e: "Presque toute la matière sèche d'une plante vient du CO₂ de l'air ; le sol apporte l'eau et quelques minéraux (azote, phosphore, potassium…)." },
      photo: { t: "La photosynthèse", d: "Touche l'échange « Photosynthèse ».", q: "Quel gaz la photosynthèse rejette-t-elle ?", o: ["le dioxygène O₂", "le dioxyde de carbone CO₂", "le diazote N₂"], e: "6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂ : l'oxygène que nous respirons vient de la photosynthèse, et ses atomes viennent de l'eau." },
      glu: { t: "Le glucose", d: "Dans Glucides et ATP, observe le glucose en chaîne ouverte puis en cycle.", q: "Combien d'atomes de carbone le glucose contient-il ?", o: ["6", "12", "5"], e: "C₆H₁₂O₆ : six carbones. Dans l'eau, il se referme surtout en un cycle de cinq carbones et un oxygène." },
      starch: { t: "L'amidon des grains", d: "Ouvre « Polysaccharides ».", q: "Sous quelle forme le mil stocke-t-il le glucose dans ses grains ?", o: ["l'amidon", "la cellulose", "l'ATP"], e: "L'amidon est une longue chaîne de glucoses que nos enzymes savent couper. La cellulose, faite elle aussi de glucose, forme les parois des cellules et nous ne la digérons pas." },
      atp: { t: "L'énergie du repas", d: "Ouvre « ATP et énergie ».", q: "Que produit la respiration cellulaire, à partir du glucose, pour faire fonctionner la cellule ?", o: ["de l'ATP", "de l'amidon", "du diazote"], e: "C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O libère l'énergie, récupérée sous forme d'ATP : environ 30 ATP par glucose." },
      n2: { t: "L'azote de l'air", d: "Dans l'onglet Azote, regarde l'atome sous forme N₂.", q: "Pourquoi les plantes ne peuvent-elles pas utiliser directement l'azote de l'air ?", o: ["la triple liaison N≡N est très difficile à casser", "l'air ne contient presque pas d'azote", "l'azote est toxique pour elles"], e: "L'air contient 78 % de N₂, mais la triple liaison N≡N est l'une des plus solides de la chimie : il faut une enzyme spéciale ou un procédé industriel pour la rompre." },
      cowpea: { t: "Le niébé", d: "Choisis « Fixation par des bactéries ».", q: "Comment le niébé enrichit-il le sol en azote ?", o: ["des bactéries de ses racines fixent l'azote de l'air", "il absorbe l'azote de la pluie", "ses feuilles captent l'azote par photosynthèse"], e: "Les bactéries Rhizobium, logées dans les nodosités des racines, transforment N₂ en ammoniac grâce à la nitrogénase. Après la récolte, le sol est plus riche pour le mil." },
      aa: { t: "Les acides aminés", d: "Dans l'atelier Acides aminés, observe la charpente commune.", q: "Dans un acide aminé, où se trouve l'azote ?", o: ["dans le groupe amine –NH₂", "dans le groupe carboxyle –COOH", "dans la chaîne carbonée seulement"], e: "Chaque acide aminé porte un groupe amine –NH₂ et un groupe carboxyle –COOH sur le même carbone α ; c'est par là que l'azote du sol entre dans nos protéines." },
      pep: { t: "Les protéines", d: "Dans « Peptides », relie plusieurs acides aminés.", q: "Quand deux acides aminés se relient par une liaison peptidique, que libèrent-ils ?", o: ["une molécule d'eau", "du dioxygène", "du dioxyde de carbone"], e: "Le –COOH de l'un réagit avec le –NH₂ de l'autre : c'est une condensation, qui libère H₂O. La digestion fait l'inverse : une hydrolyse." },
      back: { t: "Retour à l'air", d: "Dans « Bilan du CO₂ », regarde ce que devient le carbone émis.", q: "Que devient le carbone du glucose que nous mangeons ?", o: ["nous l'expirons sous forme de CO₂", "il reste pour toujours dans notre corps", "il devient de l'azote"], e: "Par la respiration, il retourne à l'air sous forme de CO₂, où une plante pourra le capter à nouveau : le cycle est bouclé." },
    } },
  get en() { return __cqT("core-217", "en", 184); },
  get ar() { return __cqT("core-217", "ar", 184); },
};
const PATHS = { water: { steps: PATH_STEPS, key: "cq:path", txt: (lang) => PATH_TXT[lang] || PATH_TXT.fr, icon: "💧" }, carbon: { steps: PATH2_STEPS, key: "cq:path:carbon", txt: (lang) => ({ ...(PATH_TXT[lang] || PATH_TXT.fr), ...(PATH2_TXT[lang] || PATH2_TXT.fr) }), icon: "🌱" }, salt: { steps: PATH3_STEPS, key: "cq:path:salt", txt: (lang) => ({ ...(PATH_TXT[lang] || PATH_TXT.fr), ...(PATH3_TXT[lang] || PATH3_TXT.fr) }), icon: "🧂" }, plate: { steps: PATH4_STEPS, key: "cq:path:plate", txt: (lang) => ({ ...(PATH_TXT[lang] || PATH_TXT.fr), ...(PATH4_TXT[lang] || PATH4_TXT.fr) }), icon: "🌾" } };

/* ===================== Révisions espacées des parcours (moteur : engines/learn.js) ===================== */
// Une question de parcours revient après 1, 3, 7, 16, 35 puis 90 jours. Seule la première réponse compte. Rien ne quitte l'appareil.





// première réponse à une question de parcours : elle entre dans la mémoire (appelé par PathRun avant l'enregistrement du parcours)



/* Missions du jeu : une mission réussie revient plus tard. Refaite sans indice et du premier essai, elle compte comme juste. */





/* ===================== KOTCHAMI DEEP ZOOM : voyage d'un grain de sel jusqu'aux quarks ===================== */
// Chaque niveau dit ce qui est observé, ce qui est un modèle et ce qui est une simplification de dessin.
// Tailles : NaCl (paramètre de maille 564 pm), Cl⁻ (rayon ionique 181 pm), noyau ³⁵Cl (R ≈ 1,2 × A^(1/3) fm),
// proton (rayon de charge 0,84 fm). Masses du modèle standard : Particle Data Group (2024), arrondies.


// [clé, symbole, masse, charge (en tiers), spin, colonne, génération ou ligne] — masses PDG 2024 arrondies


   // 2 chiffres significatifs pour une estimation

// petites illustrations (pas à l'échelle entre elles : chaque étape a sa barre d'échelle)

// Atomic Journey, étape 3 : zoom continu par puissances de dix (moteur réutilisable engines/zoom.js)





/* ===================== DÉFI GRAND ÉCRAN : chronomètre sur le tableau périodique ===================== */
// Les bonnes réponses sont calculées à partir des données de l'application (familles, périodes, groupes,
// état physique à 25 °C) : rien n'est saisi à la main, donc rien ne peut se contredire.








/* ===================== STUDIO ENSEIGNANT : séquences d'écrans ===================== */
// Une séquence = une liste d'écrans de l'application (élément + modèle, laboratoire, défi…) avec une consigne.
// Elle est gardée sur l'appareil et se partage par un lien (?seq=…) : rien ne passe par un serveur.
const ST_KEY = "cq:seqs";
const ST_TXT = {
  fr: { btn: "Séquence", title: "Studio enseignant", intro: "Prépare une séquence d'écrans pour ton cours : va sur l'écran voulu (un élément, un modèle d'atome, une enquête, un défi…), puis touche « Ajouter l'écran actuel ». En classe, déroule-la avec « suivant » ; une télécommande de présentation fonctionne aussi (touches page suivante et page précédente).",
    name: "Nom de la séquence", newSeq: "Nouvelle séquence", del: "Supprimer cette séquence", add: "Ajouter l'écran actuel", note: "Consigne (facultative)", play: "Lancer", link: "Copier le lien", copied: "Lien copié : ouvre-le sur l'ordinateur de la classe.", shareT: "Séquence Chemistry Quest",
    emptyHint: "Pour lancer la séquence, ajoute d'abord au moins un écran. Le plus simple : ferme le studio (✕). Une barre « Ajouter cet écran » reste alors en bas de l'écran : va sur chaque écran voulu (un élément, un modèle, une enquête…) et touche-la.",
    barLab: "Préparation", barAdd: "Ajouter cet écran", barOpen: "Ouvrir le studio", barHide: "Masquer la barre de préparation", barAdded: "Ajouté : {x}", barDup: "Cet écran est déjà le dernier de la séquence.",
    empty: "Aucun écran pour l'instant.", up: "Monter", down: "Descendre", remove: "Retirer", close: "Fermer", imported: "Séquence reçue par lien :", untitled: "Ma séquence", stop: "Terminer", prev: "Précédent", next: "Suivant", nStep1: "{n} écran", nSteps: "{n} écrans" },
  get en() { return __cqT("core-217", "en", 185); },
  get ar() { return __cqT("core-217", "ar", 185); },
};
function StPlayer({ lang, play, onGo, onStop }) {
  const T = ST_TXT[lang] || ST_TXT.fr, { seq, i } = play, n = seq.steps.length, s = seq.steps[i];
  useEffect(() => { const k = (e) => { const t = e.target && e.target.tagName; if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return;
      // télécommande de présentation : page suivante / précédente (et flèches quand aucun réglage n'a le focus)
      const free = !document.activeElement || document.activeElement === document.body;
      const fwd = e.key === "PageDown" || (free && e.key === (lang === "ar" ? "ArrowLeft" : "ArrowRight")), back = e.key === "PageUp" || (free && e.key === (lang === "ar" ? "ArrowRight" : "ArrowLeft"));
      if (fwd && i < n - 1) { e.preventDefault(); onGo(i + 1); }
      else if (back && i > 0) { e.preventDefault(); onGo(i - 1); }
      else if (e.key === "Escape") onStop(); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [i, n]);
  return (
    <div className="cq-stp" role="region" aria-label={seq.name}>
      {s.note && <p className="cq-stp-note">{s.note}</p>}
      <div className="cq-stp-bar">
        <button type="button" className="cq-anim-btn" disabled={!i} onClick={() => onGo(i - 1)} aria-label={T.prev}>{lang === "ar" ? "▶" : "◀"}</button>
        <span className="cq-stp-mid"><b dir="ltr">{i + 1} / {n}</b> <span>{s.label}</span></span>
        {i < n - 1 ? <button type="button" className="cq-anim-btn cq-stp-next" onClick={() => onGo(i + 1)}>{T.next} {lang === "ar" ? "◀" : "▶"}</button>
          : <button type="button" className="cq-anim-btn cq-stp-next" onClick={onStop}>✓ {T.stop}</button>}
        <button type="button" className="cq-anim-btn" onClick={onStop} aria-label={T.stop}>✕</button>
      </div>
    </div>);
}
const stLoad = () => { try { const a = JSON.parse(localStorage.getItem(ST_KEY) || "[]"); return Array.isArray(a) ? a.filter((s) => s && Array.isArray(s.steps)) : []; } catch (e) { return []; } };
const stSave = (a) => { try { localStorage.setItem(ST_KEY, JSON.stringify(a.slice(0, 30))); } catch (e) {} };
// Barre de préparation : après la fermeture du studio, ajoute l'écran courant à la séquence choisie, sans rouvrir le studio.
const ST_BAR_KEY = "cq:stbar";
function StBar({ lang, id, current, onOpen, onHide }) {
  const T = ST_TXT[lang] || ST_TXT.fr;
  const [ver, setVer] = useState(0), [msg, setMsg] = useState("");
  const seq = stLoad().find((s) => s.id === id);
  useEffect(() => { if (!msg) return; const k = setTimeout(() => setMsg(""), 2600); return () => clearTimeout(k); }, [msg, ver]);
  useEffect(() => { document.body.classList.add("cq-has-stbar"); return () => document.body.classList.remove("cq-has-stbar"); }, []);   // place en bas de page pour ne rien cacher
  if (!seq) return null;
  const add = () => { const a = stLoad(), s = a.find((x) => x.id === id); if (!s) return; const c = current(), last = s.steps[s.steps.length - 1];
    if (last && JSON.stringify(last.nav) === JSON.stringify(c.nav) && last.model === c.model) { setMsg(T.barDup); setVer((v) => v + 1); return; }
    s.steps.push({ ...c, note: "" }); stSave(a); setMsg(T.barAdded.replace("{x}", c.label)); setVer((v) => v + 1); };
  return (
    <div className="cq-stp cq-stbar" role="region" aria-label={T.barLab + " : " + seq.name}>
      {msg && <p className="cq-stp-note" role="status">{msg}</p>}
      <div className="cq-stp-bar">
        <span className="cq-stp-mid"><b>🎬 {T.barLab}</b> <span>{seq.name} · {(seq.steps.length === 1 && T.nStep1 ? T.nStep1 : T.nSteps).replace(RX_N, plN(seq.steps.length))}</span></span>
        <button type="button" className="cq-anim-btn cq-stp-next" onClick={add}>＋ {T.barAdd}</button>
        <button type="button" className="cq-anim-btn" onClick={onOpen}>{T.barOpen}</button>
        <button type="button" className="cq-anim-btn" onClick={onHide} aria-label={T.barHide}>✕</button>
      </div>
    </div>);
}
// lien : JSON → UTF-8 → base64 « url » (sans + / =)

const stDecode = (s) => { try { const t = atob(s.replace(/-/g, "+").replace(/_/g, "/")); const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(t, (c) => c.charCodeAt(0))));
  if (!o || !Array.isArray(o.steps)) return null;
  const steps = o.steps.filter((x) => x && x.nav && typeof x.nav.space === "string" && ["explore", "mol", "nuc", "labo", "defi"].includes(x.nav.space)).slice(0, 60)
    .map((x) => ({ nav: x.nav, model: MODEL_ORDER.includes(x.model) ? x.model : undefined, label: String(x.label || "").slice(0, 120), note: String(x.note || "").slice(0, 400) }));
  let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;   // même lien → même séquence (pas de doublon)
  return { id: "l" + (h >>> 0).toString(36), name: String(o.name || "").slice(0, 80), steps }; } catch (e) { return null; } };


/* ===================== SPECTRES D'ÉMISSION ===================== */
// Raies des atomes neutres (spectre « I ») entre 380 et 750 nm, longueurs d'onde dans l'air.
// Source : NIST, Handbook of Basic Atomic Spectroscopic Data (J. E. Sansonetti, W. C. Martin), tableaux « Strong Lines »,
// consultés en décembre 2026. Les intensités sont relatives À L'INTÉRIEUR d'un même élément (elles dépendent de la source).
// Potassium : le doublet 766,49 / 769,90 nm vient du tableau « Persistent Lines » du même ouvrage (hors de la fenêtre 380–750 nm,
// il est signalé à part).
// Format : [longueur d'onde en Å (air), intensité relative]



// couleur approchée d'une longueur d'onde (rendu écran : une approximation, l'œil et l'écran ne voient pas pareil)
const spcRGB = (nm) => { let r = 0, g = 0, b = 0;
  if (nm < 440) { r = -(nm - 440) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = -(nm - 645) / 65; } else { r = 1; }
  const f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (750 - nm) / 50 : 1;
  const c = (x) => Math.round(255 * Math.pow(Math.max(0, x * f), 0.8));
  return `rgb(${c(r)},${c(g)},${c(b)})`; };
// hydrogène, modèle de Bohr avec masse réduite : E_n = −E_i / n² ; λ (vide) = hc / ΔE (engines/hydrogen.js)

   // n = 1 en bas (axe coupé), n ≥ 2 à l'échelle
   // nm, transition n → 2 (série de Balmer)

// légende coupée en deux lignes au plus, au mot le plus proche du milieu



/* ===== Module « Tendances périodiques » (Periodic Explorer, phase 2) =====
   Une propriété, une période ou un groupe : graphique des valeurs, tendance générale expliquée à trois niveaux,
   exceptions détectées automatiquement dans les données et expliquées quand l'explication est établie.
   Les tendances sont présentées comme des tendances, jamais comme des lois sans exception. */




// explications des exceptions, par paire d'éléments consécutifs « Z1-Z2 » ; une paire absente reçoit l'explication générique





/* ===== Comparateur d'éléments (Periodic Explorer, phase 2) =====
   2 à 4 éléments : tableau des propriétés avec leur statut, histogramme, nuage de points aux axes choisis,
   lecture de la tendance quand les éléments sont dans un même groupe ou une même période, exports CSV, JSON (avec la
   fiche de métadonnées de chaque valeur) et PNG. Les graphiques portent leurs couleurs en attributs : l'export PNG
   reproduit exactement l'écran. */







const CMP_TXT = {
  fr: { tab: "Comparer", cmpWith: "Comparer avec d'autres éléments", intro: "Choisis de 2 à 4 éléments et compare leurs propriétés : tableau, histogramme, nuage de points. Chaque valeur garde son statut (≈ : estimée, prédite ou contestée).",
    el: "Élément", add: "Ajouter un élément", rm: "Retirer", presets: "Exemples :", pre: ["Groupe 1", "Halogènes", "Période 3", "Groupe 14"],
    prop: "Propriété", val: "Valeur", hi: "plus grande valeur", lo: "plus petite valeur", extra: { zeff: "Charge effective Z* (Slater)", shells: "Couches occupées", cfg: "Configuration électronique", pos: "Groupe · période", block: "Bloc" },
    bar: "Histogramme", line: "Courbe selon Z", scat: "Nuage de points", note: "Note (apparaît sur le graphique exporté)", notePh: "Ex. : le rayon diminue le long de la période", svg: "Graphique (SVG)", zAx: "numéro atomique Z", sel: "éléments choisis", x: "Axe horizontal", y: "Axe vertical", all: "Tous les éléments en arrière-plan", none: "—", unb: "pas d'anion stable",
    same: { group: "Ces éléments sont dans le même groupe ({g}).", period: "Ces éléments sont dans la même période ({p}).", mixed: "Ces éléments n'appartiennent ni au même groupe ni à la même période : la comparaison mêle plusieurs effets, à interpréter avec prudence." },
    trendOk: "Tendance générale pour cette propriété : elle {d} {w}. Ici, elle est respectée.", trendKo: "Tendance générale pour cette propriété : elle {d} {w}. Ici, exception : {x}. Le module « Tendances » l'explique.", noTrend: "Pas de tendance générale établie pour cette propriété dans ce sens.",
    rank: "Classement : {r}.", exp: "Exporter", csv: "Tableau (CSV)", json: "Données et sources (JSON)", png: "Graphique (PNG)", done: "Fichier prêt.",
    gpN: "groupe {g}", ppN: "période {p}", fBlock: "bloc f", sample: "Valeurs de l'application, avec leur statut ; détails et sources : fiche de chaque élément, « D'où viennent ces valeurs ? »." },
  get en() { return __cqT("core-217", "en", 186); },
  get ar() { return __cqT("core-217", "ar", 186); },
};
   // couleurs des éléments choisis (bleu, or, orange, vert), doublées par l'ordre et l'étiquette



/* ===== Laboratoire thermique : diagrammes de phases (Periodic Explorer, phase 3) =====
   Points mesurés (triple, critique, fusion et ébullition sous 1 atm) ; courbes interpolées entre eux, présentées comme un schéma.
   Données : data/phase.js ; calcul : engines/phase.js. */







/* ===== Voyage historique et laboratoire de Mendeleïev (Periodic Explorer, phase 3) =====
   Chaque jalon cite ses sources (vérifiées en décembre 2026). Aucune citation, motivation ou circonstance
   n'est ajoutée au-delà de ce que disent ces sources. Les comptes d'éléments connus viennent des dates de
   découverte des fiches (ELDATA, colonne 6 ; null = connu depuis l'Antiquité). */



/* Prédictions de 1871. Masses : « – = 44 », « – = 68 », « – = 72 » (Lente 2019 ; Foundations of Chemistry 2018).
   Masses volumiques prédites : tableaux de Wikipédia (seconde main) ; pour le germanium, valeur mesurée par Winkler (1887). */











// Phase 3, étape 1 : toutes les séries de l'hydrogène, calculées puis comparées aux raies mesurées (NIST), dans le même milieu






// Phase 3, étape 2 : émission et absorption de l'hydrogène (raies mesurées du NIST ; populations par la loi de Boltzmann)







/* ===================== CARNET IMPRIMABLE (PDF) ===================== */
// Une page claire au format A4, composée à partir des données gardées sur l'appareil, puis imprimée par le navigateur.
// Dans la fenêtre d'impression, « Enregistrer au format PDF » produit le fichier : aucune bibliothèque, l'arabe s'affiche
// correctement, et rien ne quitte l'appareil.







/* ===================== MOLÉCULES : moteur + constructeur =====================
   Moteur réutilisable (base de la future chimie organique) : une molécule est un graphe
   { atoms:[{el,x,y}], bonds:[{a,b,o}] } où les hydrogènes peuvent rester implicites.
   Tout le reste (formule, masse, familles, forme 3D, défis) est CALCULÉ à partir du graphe. */
const MCOL = { H: "#F2F4F8", C: "#5B6475", N: "#4F7DF2", O: "#E8483B", S: "#E8C547", P: "#F28C38", F: "#8EE06A", Cl: "#3FCF6E", Br: "#A0462E", I: "#8E4FCF" };

// Charge formelle q (atome.q) : elle change le nombre de liaisons possibles. Électrons de valence disponibles v = MVE − q ;
// règle de l'octet : v ≥ 4 → 8 − v liaisons (N⁺ : 4, O⁺ : 3, O⁻ : 1, C⁻ : 3), sinon v liaisons (C⁺ : 3, B⁻ : 4) ; H : 1 seulement s'il est neutre.
// Octet étendu (3e période et au-delà) : S peut former 2, 4 ou 6 liaisons (H₂S, SO₂, H₂SO₄, SF₆), P 3 ou 5 (PCl₃, PCl₅, H₃PO₄),
// Cl, Br et I 1, 3, 5 ou 7 (HClO₄ dessiné avec des doubles liaisons). On prend la plus petite valence qui convient aux liaisons
// déjà faites (comme les règles de valence de SMILES) : un atome seul reste donc H₂S, PH₃ ou HCl.

// Nombres d'oxydation : les électrons de chaque liaison vont à l'atome le plus électronégatif (Pauling, ELDATA) ;
// une liaison entre atomes identiques est partagée. Règle d'usage : face à un non-métal, l'hydrogène compte +1
// (P et H ont presque la même électronégativité : la convention donne P −3 dans PH₃). n.o. = charge + Σ (ordre × signe).




/* ---------- Géométrie 3D (VSEPR + relaxation douce) ---------- */

/* ---------- Bibliothèque : molécules simples (graphes 2D) ---------- */


/* ---------- Vue 3D (boules et bâtonnets) ---------- */
/* ===================== Moteur 3D (Three.js) chargé à la demande ===================== */
let CQ3D_P = null;
function loadCQ3D() {
  if (window.CQ3D) return Promise.resolve(window.CQ3D);
  if (!CQ3D_P) CQ3D_P = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "viewer3d.js?v=" + APP_VERSION; s.async = true;
    s.onload = () => (window.CQ3D ? res(window.CQ3D) : rej(new Error("cq3d")));
    s.onerror = () => { CQ3D_P = null; rej(new Error("load")); };
    document.head.appendChild(s);
  });
  return CQ3D_P;
}
const canWebGL = () => { try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"))); } catch (e) { return false; } };
const lowPowerDevice = () => { try { return (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2; } catch (e) { return false; } };
// Longueurs de liaison de référence (Å), valeurs moyennes usuelles




// Vue 3D : mesures, aide aux gestes





/* ---------- Constructeur 2D ---------- */
/* ===================== Atelier des molécules : édition directe et réactions ===================== */
// Groupes à greffer sur l'atome sélectionné

// Moteur de réactions (règles d'enseignement, simplifiées) : chaque réaction transforme le graphe de la molécule




/* ===================== Représentations d'une même molécule ===================== */


// Formule semi-développée en une ligne (molécules sans cycle) : chaîne la plus longue, ramifications entre parenthèses
// formule semi-développée : une molécule, ou plusieurs fragments séparés (« H₂O + 6 CH₄ »)








// Indications de plausibilité (simplifiées) : elles n'affirment pas qu'un composé existe


// Directions libres autour d'un atome (en 2D) pour placer H et doublets

// contexte d'un signalement (M5-EVO) : activité, identifiant, réglages ou dernière réponse ; jamais de note, d'hypothèse ni de donnée personnelle

// Signaler une erreur / suggérer : message préparé, envoyé par la messagerie de l'utilisateur (rien n'est collecté)
function Feedback({ L, ctx }) {
  const [open, setOpen] = useState(false);
  const text = `${L.fbIntro}\n\n[Chemistry Quest v${APP_SEMVER} · ${ctx}]\n`;
  return (
    <div className="cq-fb">
      <button type="button" className="cq-fb-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>💬 {L.fbBtn}</button>
      {open && (
        <div className="cq-fb-box">
          <p>{L.fbNote}</p>
          <div className="cq-rx-row">
            <a className="cq-anim-btn" href={`https://wa.me/22788961209?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a className="cq-anim-btn" href={`mailto:kotchamiogougbe@gmail.com?subject=${encodeURIComponent("Chemistry Quest — " + L.fbBtn)}&body=${encodeURIComponent(text)}`}>E-mail</a>
          </div>
        </div>
      )}
    </div>
  );
}

const MFAM_KEYS = ["alkane", "cycloalkane", "alkene", "alkyne", "aromatic", "alcohol", "phenol", "ether", "aldehyde", "ketone", "acid", "ester", "amine", "amide", "nitrile", "halide", "thiol", "sulfide", "inorganic"];
// emblème de Chemistry Quest (hexagone, orbite, noyau, étincelle), généré par brand/gen_brand.py
const CQ_EMBLEM = "<defs><linearGradient id=\"hdg\" x1=\"0\" y1=\"0\" x2=\"0.3\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff1b8\"/><stop offset=\".28\" stop-color=\"#ffd447\"/><stop offset=\".55\" stop-color=\"#f2b519\"/><stop offset=\".8\" stop-color=\"#c98a0c\"/><stop offset=\"1\" stop-color=\"#ffd85a\"/></linearGradient> <linearGradient id=\"hdgl\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#cdeeff\" stop-opacity=\".34\"/><stop offset=\".6\" stop-color=\"#5fb6ff\" stop-opacity=\".14\"/><stop offset=\"1\" stop-color=\"#2d7cff\" stop-opacity=\".24\"/></linearGradient> <linearGradient id=\"hdlq\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffe680\"/><stop offset=\".35\" stop-color=\"#ffc425\"/><stop offset=\"1\" stop-color=\"#d98d06\"/></linearGradient> <radialGradient id=\"hdeg\" cx=\".36\" cy=\".32\" r=\".75\"><stop offset=\"0\" stop-color=\"#fffbe2\"/><stop offset=\".45\" stop-color=\"#ffd54a\"/><stop offset=\"1\" stop-color=\"#b97800\"/></radialGradient> <radialGradient id=\"hdeb\" cx=\".36\" cy=\".32\" r=\".75\"><stop offset=\"0\" stop-color=\"#f1fdff\"/><stop offset=\".45\" stop-color=\"#4cc3ff\"/><stop offset=\"1\" stop-color=\"#0b5fd6\"/></radialGradient> <radialGradient id=\"hdgw\" cx=\".5\" cy=\".5\" r=\".5\"><stop offset=\"0\" stop-color=\"#3f8dff\" stop-opacity=\".55\"/><stop offset=\".6\" stop-color=\"#1d5ad8\" stop-opacity=\".18\"/><stop offset=\"1\" stop-color=\"#1d5ad8\" stop-opacity=\"0\"/></radialGradient> <clipPath id=\"hdb\"><path d=\"M109.5 76 V100 L90 145 Q86 154 94 154 H146 Q154 154 150 145 L130.5 100 V76 Z\"/></clipPath> <filter id=\"hdf\" x=\"-50%\" y=\"-50%\" width=\"200%\" height=\"200%\"><feGaussianBlur stdDeviation=\"2.2\"/></filter></defs><ellipse cx=\"120\" cy=\"124\" rx=\"40\" ry=\"94\" transform=\"rotate(0 120 124)\" pathLength=\"1\" fill=\"none\" stroke=\"url(#hdg)\" stroke-width=\"9\"/><ellipse cx=\"120\" cy=\"124\" rx=\"108\" ry=\"34\" transform=\"rotate(20 120 124)\" pathLength=\"1\" fill=\"none\" stroke=\"url(#hdg)\" stroke-width=\"9\"/><ellipse cx=\"120\" cy=\"124\" rx=\"108\" ry=\"34\" transform=\"rotate(-24 120 124)\" pathLength=\"1\" fill=\"none\" stroke=\"url(#hdg)\" stroke-width=\"9\"/><g transform=\"translate(120 113) scale(1.13) translate(-120 -113)\"><path d=\"M109.5 76 V100 L90 145 Q86 154 94 154 H146 Q154 154 150 145 L130.5 100 V76 Z\" fill=\"#0a1c52\" opacity=\".55\"/><path d=\"M109.5 76 V100 L90 145 Q86 154 94 154 H146 Q154 154 150 145 L130.5 100 V76 Z\" fill=\"url(#hdgl)\"/><g clip-path=\"url(#hdb)\"><g><path d=\"M60 122 C84 115 100 128 118 122 S146 116 180 123 V174 H60 Z\" fill=\"url(#hdlq)\"/></g></g><path d=\"M109.5 76 V100 L90 145 Q86 154 94 154 H146 Q154 154 150 145 L130.5 100 V76 Z\" fill=\"none\" stroke=\"#a9e2ff\" stroke-width=\"3.2\" stroke-linejoin=\"round\"/><path d=\"M105 70 H135 Q136.5 70 136.5 73 Q136.5 76 133 76 H107 Q103.5 76 103.5 73 Q103.5 70 105 70 Z\" fill=\"#cfefff\" opacity=\".9\"/></g><circle cx=\"120.00\" cy=\"30.00\" r=\"12.5\" fill=\"url(#hdeg)\"/><circle cx=\"18.98\" cy=\"85.97\" r=\"12.5\" fill=\"url(#hdeb)\"/><circle cx=\"220.43\" cy=\"163.08\" r=\"12.5\" fill=\"url(#hdeb)\"/><circle cx=\"27.61\" cy=\"174.14\" r=\"12.5\" fill=\"url(#hdeg)\"/>";
const CQ_WORDMARK = "<defs><linearGradient id=\"hwg\" x1=\"0\" y1=\"0\" x2=\"0.3\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff1b8\"/><stop offset=\".28\" stop-color=\"#ffd447\"/><stop offset=\".55\" stop-color=\"#f2b519\"/><stop offset=\".8\" stop-color=\"#c98a0c\"/><stop offset=\"1\" stop-color=\"#ffd85a\"/></linearGradient></defs><path d=\"M33 14.82Q40.25 14.82 44.74 18.65Q49.24 22.48 49.82 29.09H38.92Q38.16 26.59 36.16 25.29Q34.16 23.98 31.26 23.98Q26.68 23.98 23.31 27.14Q19.95 30.31 19.02 35.58Q18.73 37.21 18.73 38.43Q18.73 42.49 20.99 44.86Q23.26 47.24 27.2 47.24Q30.04 47.24 32.51 45.91Q34.97 44.57 36.65 42.08H47.56Q44.66 48.69 38.8 52.49Q32.94 56.29 25.69 56.29Q20.47 56.29 16.59 54.26Q12.7 52.23 10.61 48.52Q8.52 44.81 8.52 39.88Q8.52 37.67 8.93 35.58Q9.97 29.55 13.42 24.82Q16.88 20.1 21.98 17.46Q27.08 14.82 33 14.82Z M86.48 33.61Q86.48 35.24 86.13 37.09L82.76 56H72.9L76.04 38.43Q76.21 37.44 76.21 36.69Q76.21 34.25 74.85 32.92Q73.48 31.58 71.05 31.58Q68.15 31.58 66.18 33.38Q64.2 35.18 63.62 38.43V38.31L60.49 56H50.57L58.17 13.08H68.09L65.48 27.93Q67.39 25.78 70.18 24.53Q72.96 23.29 76.21 23.29Q80.97 23.29 83.72 26.01Q86.48 28.74 86.48 33.61Z M122.9 35.82Q122.9 37.73 122.61 39.24Q122.38 40.57 121.91 42.08H99.47Q99.41 42.43 99.41 43.18Q99.41 45.73 100.8 47.07Q102.19 48.4 104.51 48.4Q108.23 48.4 110.2 45.27H120.75Q118.67 50.2 113.97 53.33Q109.27 56.46 103.41 56.46Q97.15 56.46 93.41 52.98Q89.67 49.5 89.67 43.53Q89.67 41.73 90.01 39.82Q90.88 34.77 93.61 31Q96.34 27.23 100.4 25.2Q104.46 23.17 109.27 23.17Q115.53 23.17 119.22 26.56Q122.9 29.96 122.9 35.82ZM112.98 35.93Q112.98 33.61 111.53 32.36Q110.08 31.12 107.7 31.12Q105.15 31.12 103.21 32.66Q101.27 34.19 100.4 37.03H112.87Q112.98 36.22 112.98 35.93Z M182.41 33.73Q182.41 35.24 182.06 37.09L178.7 56H168.84L171.97 38.43Q172.08 37.85 172.08 36.86Q172.08 34.42 170.72 33.15Q169.36 31.87 166.92 31.87Q164.02 31.87 162.05 33.58Q160.08 35.29 159.56 38.43L156.42 56H146.56L149.7 38.43Q149.81 37.85 149.81 36.86Q149.81 34.42 148.45 33.15Q147.09 31.87 144.65 31.87Q141.75 31.87 139.78 33.58Q137.81 35.29 137.28 38.43V38.14L134.15 56H124.23L129.92 23.64H139.84L139.14 27.75Q141 25.67 143.63 24.48Q146.27 23.29 149.35 23.29Q153.06 23.29 155.64 24.85Q158.22 26.42 159.32 29.38Q161.47 26.65 164.66 24.97Q167.85 23.29 171.33 23.29Q176.55 23.29 179.48 26.04Q182.41 28.8 182.41 33.73Z M191.34 15.86Q191.34 13.25 193.37 11.4Q195.4 9.54 198.3 9.54Q200.62 9.54 201.95 10.79Q203.29 12.04 203.29 14.01Q203.29 16.56 201.26 18.42Q199.23 20.27 196.39 20.27Q194.07 20.27 192.7 19.02Q191.34 17.78 191.34 15.86ZM200.68 23.64 194.99 56H185.08L190.76 23.64Z M201.66 46.84Q201.66 46.43 201.78 45.39H211.35Q211.23 47.18 212.42 48.26Q213.61 49.33 215.82 49.33Q217.67 49.33 218.89 48.63Q220.11 47.94 220.11 46.66Q220.11 45.44 218.8 44.72Q217.5 43.99 214.48 42.95Q211.35 41.91 209.23 40.89Q207.12 39.88 205.61 37.96Q204.1 36.05 204.1 33.15Q204.1 30.31 205.78 28.02Q207.46 25.72 210.51 24.45Q213.55 23.17 217.56 23.17Q221.56 23.17 224.52 24.48Q227.47 25.78 229.1 28.1Q230.72 30.42 230.72 33.32L230.66 34.19H221.67Q221.79 32.45 220.63 31.41Q219.47 30.36 217.32 30.36Q215.64 30.36 214.57 31.06Q213.5 31.76 213.5 32.97Q213.5 34.25 214.92 35.09Q216.34 35.93 219.35 36.98Q222.49 38.02 224.54 39.03Q226.6 40.05 228.08 41.88Q229.56 43.7 229.56 46.43Q229.56 49.56 227.68 51.82Q225.79 54.09 222.51 55.27Q219.24 56.46 215.06 56.46Q211.23 56.46 208.19 55.25Q205.14 54.03 203.4 51.85Q201.66 49.68 201.66 46.84Z M246.85 44.86Q246.79 45.15 246.79 45.62Q246.79 46.66 247.4 47.13Q248.01 47.59 249.4 47.59H252.94L251.43 56H246.38Q236.64 56 236.64 47.82Q236.64 46.6 236.93 44.75L239.25 31.87H235.3L236.75 23.64H240.7L242.09 15.75H252.01L250.62 23.64H257.11L255.66 31.87H249.17Z M282.23 23.29 280.37 33.79H277.64Q273.93 33.79 271.79 35.38Q269.64 36.98 268.94 40.98L266.28 56H256.36L262.04 23.64H271.96L270.92 29.49Q273.18 26.59 276.11 24.94Q279.04 23.29 282.23 23.29Z M293.71 23.64 297.65 43.88 308.67 23.64H319.4L290.69 71.37H280.02L290.35 54.9L282.69 23.64Z\" fill=\"#f4f8ff\" stroke=\"#7cc4ff\" stroke-width=\"0.80\" stroke-opacity=\".5\"/><g><path d=\"M110.37 112.34 117.62 123.44H104.79L100.63 116.06Q98.34 116.43 95.8 116.43Q90.28 116.43 86.09 114.14Q81.91 111.85 79.62 107.69Q77.32 103.54 77.32 98.14Q77.32 90.52 80.61 84.53Q83.89 78.55 89.75 75.2Q95.61 71.86 103.05 71.86Q108.63 71.86 112.85 74.12Q117.06 76.38 119.36 80.5Q121.65 84.63 121.65 89.96Q121.65 97.21 118.68 103.07Q115.7 108.93 110.37 112.34ZM97.41 106.64Q101.5 106.64 104.6 104.53Q107.7 102.42 109.41 98.86Q111.11 95.29 111.11 91.14Q111.11 86.67 108.63 84.13Q106.15 81.59 101.69 81.59Q97.6 81.59 94.47 83.7Q91.33 85.81 89.63 89.31Q87.92 92.81 87.92 97.03Q87.92 101.49 90.4 104.06Q92.88 106.64 97.41 106.64Z M163.56 81.4 157.49 116H146.89L147.69 111.29Q145.65 113.58 142.7 114.98Q139.76 116.37 136.41 116.37Q131.2 116.37 128.22 113.43Q125.25 110.48 125.25 105.21Q125.25 103.23 125.56 101.62L129.15 81.4H139.69L136.41 100.19Q136.22 101.18 136.22 102.11Q136.22 104.72 137.68 106.11Q139.14 107.51 141.74 107.51Q144.72 107.51 146.79 105.74Q148.87 103.97 149.55 100.69L152.96 81.4Z M200.64 94.42Q200.64 96.47 200.33 98.08Q200.08 99.51 199.59 101.12H175.59Q175.53 101.49 175.53 102.3Q175.53 105.03 177.02 106.45Q178.51 107.88 180.99 107.88Q184.95 107.88 187.06 104.53H198.35Q196.11 109.8 191.09 113.15Q186.07 116.5 179.81 116.5Q173.11 116.5 169.11 112.78Q165.11 109.06 165.11 102.67Q165.11 100.75 165.49 98.7Q166.42 93.31 169.33 89.28Q172.24 85.25 176.58 83.08Q180.92 80.91 186.07 80.91Q192.77 80.91 196.7 84.53Q200.64 88.16 200.64 94.42ZM190.04 94.55Q190.04 92.07 188.49 90.73Q186.94 89.4 184.4 89.4Q181.67 89.4 179.59 91.05Q177.51 92.69 176.58 95.73H189.91Q190.04 94.86 190.04 94.55Z M202.13 106.2Q202.13 105.77 202.25 104.65H212.48Q212.36 106.58 213.63 107.72Q214.9 108.87 217.26 108.87Q219.24 108.87 220.54 108.13Q221.84 107.38 221.84 106.02Q221.84 104.72 220.45 103.94Q219.05 103.17 215.83 102.05Q212.48 100.93 210.22 99.85Q207.96 98.76 206.34 96.72Q204.73 94.67 204.73 91.57Q204.73 88.53 206.53 86.08Q208.33 83.64 211.58 82.27Q214.84 80.91 219.12 80.91Q223.39 80.91 226.56 82.3Q229.72 83.7 231.45 86.18Q233.19 88.66 233.19 91.76L233.13 92.69H223.52Q223.64 90.83 222.4 89.71Q221.16 88.6 218.87 88.6Q217.07 88.6 215.92 89.34Q214.78 90.08 214.78 91.39Q214.78 92.75 216.3 93.65Q217.81 94.55 221.04 95.66Q224.39 96.78 226.59 97.87Q228.79 98.95 230.37 100.9Q231.95 102.86 231.95 105.77Q231.95 109.12 229.94 111.54Q227.92 113.95 224.42 115.22Q220.91 116.5 216.45 116.5Q212.36 116.5 209.1 115.19Q205.85 113.89 203.99 111.57Q202.13 109.24 202.13 106.2Z M250.43 104.1Q250.36 104.41 250.36 104.9Q250.36 106.02 251.02 106.51Q251.67 107.01 253.15 107.01H256.94L255.32 116H249.93Q239.51 116 239.51 107.26Q239.51 105.96 239.82 103.97L242.3 90.21H238.09L239.64 81.4H243.85L245.34 72.97H255.94L254.46 81.4H261.4L259.85 90.21H252.91Z\" fill=\"url(#hwg)\"/><path d=\"M85.6 148.0 C152.6 126.0 241.9 122.0 312.6 124.0 C241.9 127.0 158.2 134.0 85.6 148.0 Z\" fill=\"url(#hwg)\"/></g>";   // « Chemistry Quest » vectorisé (Poppins 700 italique, SIL OFL)
const CQ_WORDMARK_VB = "0 0 325 154";
   // molécule en cours de construction, retrouvée à la prochaine visite (et dans « Mon laboratoire »)



/* Exercice : trouver les carbones asymétriques d'une molécule de la bibliothèque */



// espace de travail gardé sur l'appareil (une ou plusieurs espèces), ou null s'il est vide ou illisible


// Constructeur, phase 1 suite : sélection multiple d'espèces, points d'attache, vérification à plusieurs niveaux

/* ===================== Liaisons du vivant : condensation (mode réaction, bilan conservé) =====================
   Liaison peptidique : –COOH (espèce A) + H–N< (espèce B) → –CO–N< + H₂O. Liaison ester : –COOH (A) + H–O–C (B, alcool) → –CO–O–C + H₂O.
   L'eau libérée devient une espèce à part dans l'espace : aucun atome n'est supprimé en silence. Les groupes α (acides aminés) sont choisis en priorité. */


// groupes carboxyle d'une espèce : [C, O hydroxyle]


// ose cyclique : cycle de 5 ou 6 atomes contenant un seul oxygène ; carbone anomérique = carbone du cycle voisin de cet O et porteur d'un –OH


// –OH choisi en touchant le dessin : l'oxygène lui-même, ou le carbone qui le porte

// –OH en 3′ d'un furanose (nucléotide, nucléoside) : C4′ = carbone du cycle voisin de O4′ qui porte C5′ ; C3′ = son autre voisin dans le cycle



/* ===================== Chemistry Quest Game (Production Mission 001) : espace « Jeu » =====================
   Moteurs : engines/game.js (missions, vérification, progression) et engines/molecule.js (science) ; éditeur : MolEditor de l'atelier.
   Progression sur l'appareil seulement (clé cq:game), reprise par le fichier « Mon labo ». */
const GM_NAV = { fr: "🎮 Jeu", get en() { return __cqT("core-217", "en", 187); }, get ar() { return __cqT("core-217", "ar", 187); } };

// textes de la campagne 2 « Les cristaux » (fusionnés avec GM_TXT par gmT)

// textes de la campagne 3 « Les métaux »
















   // campagnes ouvertes sur la carte du jeu (préférence d'affichage, sur cet appareil)





/* Écran de victoire commun aux missions (molécules et cristaux) */
// Missions « Réactions » (REACTION ENGINE 001) : équilibrer en changeant les coefficients, puis calculer masses et quantités de matière
// texte arabe mêlé de formules : chaque expression latine (formule, nombre et unité) est isolée dans un <bdi dir="ltr"> pour rester d'un seul tenant
   // Δ, Σ, ½, ≈ et le tiret des liaisons (H–Cl) restent dans le bloc de gauche à droite
// parenthèses : un bloc de gauche à droite ne garde une parenthèse que si sa jumelle est dans le même bloc ; sinon elle reste dans le texte arabe,
// où elle s'affiche correctement (ex. « (بالـ eV) » : seul « eV » est isolé). Vérifié par la campagne 17 (0.99.33-dev.3).
// pluriel des compteurs (arabe) : engines/plural.js — texte.replace(RX_N, plN(nombre))




// ligne « Données » des missions sans données rédigées : valeurs lues dans les moteurs (engines/given.js), jamais recopiées


/* Détour : après trois vérifications sans réussir, le jeu propose de refaire d'abord la mission qui prépare celle-ci (moteur : learnDetour).
   L'élève peut refuser : rien n'est reproposé pour cette mission pendant sept jours. Table à relire par un enseignant. */





// après la mission d'appui : retour proposé à celle qui résistait


/* Vue 3D d'une mission cristalline (visionneuse three.js partagée avec la bibliothèque de cristaux). Aucune aide qui donne la réponse :
   pas de surlignage des voisins, pas de valeurs affichées. */
   // palette CPK (Jmol)
   // rayons d'affichage (Å) proportionnels aux rayons ioniques de Shannon (Na⁺ 102 pm, Cl⁻ 181 pm), divisés par 2






/* ===================== Atlas des substances (GRAND MASTER 001, tranche P1) =====================
   Une fiche par identité scientifique stable : l'identifiant de MOLLIB est le même pour l'atlas, l'atelier (Lab) et le jeu.
   On n'affiche que ce qui est sûr : noms, formule, masse molaire calculée (masses atomiques standard), grandeurs calculées à partir de la structure.
   Aucune propriété expérimentale n'est affichée tant qu'elle n'est pas sourcée. */




/* ===================== Défi moléculaire entre élèves (moteur : engines/defi.js) ===================== */
// Le lien contient seulement la molécule et le choix des indices : ni nom, ni texte libre. Les défis ne comptent ni dans le jeu ni dans le passeport.
const DEFI_IN = (() => { try { const m = /[?&]mdefi=([A-Za-z0-9_.-]{1,1500})/.exec(window.location.search); return m ? defiParse(m[1]) : null; } catch (e) { return null; } })();

// valeur d'un indice, écrite dans la langue de celui qui la lit





export default function ChemistryQuest() {
  const [Z, setZ] = useState(DEEP.z || 6); // on démarre sur le carbone, cœur du vivant (ou l'atome du lien partagé)
  const elem = ELEMENTS[Z - 1];
  const [sym, name, A] = elem;
  const cat = catOf(Z);
  const color = CATS[cat].c;
  // Ion : la charge n'est valable que pour l'élément où elle a été fixée (pas de fausse réussite après un changement de Z)
  const [ion, setIon] = useState({ z: DEEP.z || 6, q: DEEP.z ? DEEP.q || 0 : 0 });
  const deepRef = useRef(DEEP.z ? DEEP : null);   // lien partagé : appliqué une seule fois, au premier rendu
  const charge = ion.z === Z ? ion.q : 0;
  const bounds = chargeBounds(Z);
  const changeCharge = (d) => setIon((prev) => {
    const cur = prev.z === Z ? prev.q : 0;
    const b = chargeBounds(Z);
    return { z: Z, q: Math.max(b.min, Math.min(b.max, cur + d)) };
  });
  const electrons = Z - charge;
  const shells = useMemo(() => shellsFor(Z, charge), [Z, charge]);
  const typicalN = A - Z;
  const [neutrons, setNeutrons] = useState(DEEP.z && DEEP.n !== null && DEEP.n !== undefined ? DEEP.n : typicalN);
  const [visited, setVisited] = useState(() => {
    const s = new Set(Array.isArray(STORED.visited) ? STORED.visited.filter((v) => Number.isInteger(v) && v >= 1 && v <= 118) : []);
    s.add(DEEP.z || 6);
    return s;
  });

  // Mode Défi
  const [mode, setMode] = useState(DEFI_IN ? "mol" : DEEP.mode === "jeu" ? "jeu" : DEEP.mode === "defi" ? "defi" : DEEP.mode === "labo" ? "labo" : DEEP.mode === "mol" ? "mol" : DEEP.mode === "nuc" ? "nuc" : "explore"); // 'explore' | 'mol' | 'nuc' | 'labo' | 'defi'
  // Passerelles entre espaces : la cible (molécule, noyau, réaction…) est lue par le module à son ouverture
  const [navK, setNavK] = useState(0);
  const navRef = useRef(DEFI_IN ? { space: "mol", mol: { defi: DEFI_IN } } : {});
  const [lastBuild, setLastBuild] = useState(DEEP.mode === "nuc" ? "nuc" : "mol");
  // Désintégration observée : message « X → Y »
  const [lastDecay, setLastDecay] = useState("");
  // Labo : activités réussies (gardées sur l'appareil uniquement)
  const [labDone, setLabDone] = useState(() => new Set(Array.isArray(STORED.lab) ? STORED.lab.filter((x) => typeof x === "string").slice(0, 50) : []));
  const [partie, setPartie] = useState(null);   // catégorie choisie
  const [challenge, setChallenge] = useState(null);
  const [solved, setSolved] = useState(false);
  const [hintShown, setHintShown] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [done, setDone] = useState(0);

  // Langue (FR / EN)
  // Priorité : lien partagé > dernier choix mémorisé > langue de l'appareil
  const [lang, setLang] = useState(() => window.__cqLangFail ? "fr" : DEEP.lang || (STORED.lang === "fr" || STORED.lang === "en" || STORED.lang === "ar" ? STORED.lang : detectLang()));
  // changer de langue : le paquet de textes (anglais, arabe) est chargé d'abord ; hors connexion sans paquet, on reste
  const pickLang = (l) => { ensureLang(l).then(() => setLang(l), () => {}); };
  // thème : sombre (identité KOTCHAMI, par défaut), clair, ou automatique
  const [theme, setTheme] = useState(() => { const t = thStored(); thApply(t); return t; }), [, setThTick] = useState(0);
  useEffect(() => {
    thApply(theme); try { localStorage.setItem(TH_KEY, theme); } catch (e) {}
    if (theme !== "auto" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: light)"), h = () => { thApply("auto"); setThTick((x) => x + 1); };
    if (mq.addEventListener) mq.addEventListener("change", h); else if (mq.addListener) mq.addListener(h);
    return () => { if (mq.removeEventListener) mq.removeEventListener("change", h); else if (mq.removeListener) mq.removeListener(h); };
  }, [theme]);
  const nextTheme = { dark: "light", light: "auto", auto: "dark" }[theme];
  // affichage classe (vidéoprojecteur) : texte agrandi, contraste renforcé, boutons secondaires masqués
  const [classView, setClassView] = useState(() => { try { return /[?&]classe=1\b/.test(window.location.search); } catch (e) { return false; } });
  useEffect(() => { document.documentElement.classList.toggle("cq-class", classView); }, [classView]);
  const toggleClass = () => { const on = !classView; setClassView(on);
    try { if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (e) {} };
  const [cqzOpen, setCqzOpen] = useState(false);
  // studio enseignant : séquence reçue par lien (?seq=…), panneau, lecteur
  const [stIncoming] = useState(() => { try { const m = window.location.search.match(/[?&]seq=([A-Za-z0-9_-]+)/); if (!m) return null; const sq = stDecode(m[1]);
    // le lien a servi : on le retire de l'adresse (un rechargement ne rouvre pas le studio)
    try { window.history.replaceState(null, "", window.location.pathname + window.location.search.replace(/[?&]seq=[A-Za-z0-9_-]+/, "").replace(/^&/, "?") + window.location.hash); } catch (e) {}
    return sq; } catch (e) { return null; } });
  const [stOpen, setStOpen] = useState(() => !!stIncoming), [play, setPlay] = useState(null);   // play : { seq, i }
  const [stBar, setStBar] = useState(() => { try { return localStorage.getItem(ST_BAR_KEY); } catch (e) { return null; } });   // séquence en préparation (barre « Ajouter cet écran »)
  const L = I18N[lang];
  const isEN = lang === "en";
  const m3 = (fr, en, ar) => (lang === "ar" ? ar : lang === "en" ? en : fr);
  const catL = (k) => m3(CATS[k].l, CATS[k].le, CATS[k].la);
  const dispName = NM(Z, lang);

  // Accessibilité : la balise <html> doit refléter la langue active (lecteurs d'écran, RTL natif)
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  // Définitions repliables (anti-encombrement)
  const [showDefs, setShowDefs] = useState(false);

  // Soutien : on révèle (et copie) le numéro au toucher d'un logo
  const [revealed, setRevealed] = useState(null);
  const [supportOpen, setSupportOpen] = useState(false);   // les moyens de soutien n'apparaissent qu'après un clic
  const [copiedKey, setCopiedKey] = useState("");          // "support" | "link" : retour visuel après une copie
  const flashCopied = (key) => {
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((k) => (k === key ? "" : k)), 2200);
  };
  const pickSupport = (m) => setRevealed((cur) => (cur && cur.id === m.id ? null : m));
  const copySupport = async () => {
    if (revealed && (await copyText(revealed.value))) flashCopied("support");
  };

  // Installation : événement natif quand le navigateur le propose, sinon mode d'emploi adapté à l'appareil
  // (index.html garde l'événement dans window.__cqInstallEvt s'il est arrivé avant le démarrage de l'application)
  const [installEvt, setInstallEvt] = useState(() => (typeof window !== "undefined" && window.__cqInstallEvt) || null);
  const [platform] = useState(() => detectPlatform());
  const [standalone, setStandalone] = useState(platform.standalone);
  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setInstallEvt(e); };
    const onInstalled = () => { setInstallEvt(null); setStandalone(true); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  const doInstall = async () => {
    if (!installEvt) return;
    try { installEvt.prompt(); await installEvt.userChoice; } catch (e) {}
    window.__cqInstallEvt = null;       // l'événement ne peut servir qu'une fois
    setInstallEvt(null);
  };

  // Fenêtre « Partager / Installer »
  const [panel, setPanel] = useState(null);                // null | "share" | "install"
  const pf = usePf(), [pfOpen, setPfOpen] = useState(false);
  const [soundOpen, setSoundOpen] = useState(false), [auOn, setAuOn] = useState(() => { const q = AU.prefs(); return q.music || q.sfx; });
  useEffect(() => {   // musique choisie lors d'une visite précédente : elle ne démarre qu'au premier geste (règle des navigateurs)
    const h = (e) => { const q = e.detail; setAuOn(q.music || q.sfx); }; window.addEventListener("cq:audio", h);
    const g = () => { AU.resumeIfWanted(); window.removeEventListener("pointerdown", g); }; window.addEventListener("pointerdown", g);
    return () => { window.removeEventListener("cq:audio", h); window.removeEventListener("pointerdown", g); };
  }, []);
  useEffect(() => { if (mode !== "labo") cqCtx(mode); if (mode === "mol" || mode === "nuc") cqLast({ space: mode }, L.spBuild, lang); if (mode !== "explore" && resume) setResume(null); }, [mode]);
  useEffect(() => watchDrawings(), []);
  const [bkOpen, setBkOpen] = useState(false), [exOpen, setExOpen] = useState(false), [srOpen, setSrOpen] = useState(false), [lxOpen, setLxOpen] = useState(null);
  useEffect(() => { const h = (e) => setLxOpen({ id: (e.detail && e.detail.id) || null, k: Date.now() }); window.addEventListener("cq:lex", h); return () => window.removeEventListener("cq:lex", h); }, []);
  // recherche universelle : Ctrl + K (ou Cmd + K), ou « / » hors d'un champ de saisie
  useEffect(() => { const k = (e) => { const tg = e.target, typing = tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName));
    if (((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) || (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) { e.preventDefault(); setSrOpen(true); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  // le texte caché pour les moteurs de recherche ne doit pas être relu par les lecteurs d'écran une fois l'application affichée
  useEffect(() => { try { const s = document.querySelector(".seo"); if (s) s.setAttribute("aria-hidden", "true"); } catch (e) {} }, []);
  // proposer de reprendre le dernier atelier, sauf si l'app a été ouverte par un lien précis
  const [resume, setResume] = useState(() => { try { if (DEEP.z || DEEP.mode || DEFI_IN) return null; const o = JSON.parse(localStorage.getItem(LAST_KEY) || "null");
    return o && o.nav && o.nav.space && Date.now() - o.t < 60 * 86400000 ? o : null; } catch (e) { return null; } });   // la musique suit l'espace ouvert
  const [shareKind, setShareKind] = useState("app");       // "app" | "defi" | "atom"
  const [posterState, setPosterState] = useState("");      // "" | "busy" | "saved" | "shared"
  const closePanel = () => setPanel(null);
  const openPanel = (which) => { setPanel(which); setPosterState(""); };
  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  // Mises à jour : signaux envoyés par le service worker (voir entry.jsx)
  const [toast, setToast] = useState("");                  // "" | "update" | "offline"
  useEffect(() => {
    const onUpdate = () => setToast("update");
    const onOffline = () => {
      setToast((t) => (t === "update" ? t : "offline"));
      setTimeout(() => setToast((t) => (t === "offline" ? "" : t)), 5000);
    };
    window.addEventListener("cq:update-ready", onUpdate);
    window.addEventListener("cq:offline-ready", onOffline);
    if (window.__cqUpdateReady) onUpdate();                // le signal est parfois arrivé avant le montage
    return () => {
      window.removeEventListener("cq:update-ready", onUpdate);
      window.removeEventListener("cq:offline-ready", onOffline);
    };
  }, []);

  // Recherche d'un élément (nom, symbole ou numéro)
  const [query, setQuery] = useState("");

  const startDefi = () => { setMode("defi"); setPartie(null); setChallenge(null); };
  // Un défi déjà réussi par l'atome affiché au moment où il apparaît ne rapporterait des points sans rien faire :
  // on en tire un autre (jusqu'à 15 essais) tant que l'atome courant le satisfait.
  const freshChallenge = (id) => {
    const gen = catGen(id);
    const metNow = (c) => (c.ion ? c.check(Z, neutrons, charge) : charge === 0 && c.check(Z, neutrons, 0));
    let c = gen(lang);
    for (let i = 0; i < 15 && metNow(c); i++) c = gen(lang);
    return c;
  };
  const selectPartie = (id) => {
    setPartie(id); setChallenge(freshChallenge(id));
    setSolved(false); setHintShown(false);
  };
  const backToMenu = () => { setPartie(null); setChallenge(null); setSolved(false); };
  const nextChallenge = () => {
    setChallenge(freshChallenge(partie));
    setSolved(false); setHintShown(false);
  };

  // Vérification en direct du défi courant
  useEffect(() => {
    if (mode !== "defi" || !challenge || solved) return;
    // Les défis « atome » exigent un atome neutre ; les défis « ion » lisent la charge
    const ok = challenge.ion
      ? challenge.check(Z, neutrons, charge)
      : charge === 0 && challenge.check(Z, neutrons, 0);
    if (ok) {
      setSolved(true); cqSfx("success");
      setScore((s) => s + (hintShown ? 5 : 10));
      setStreak((k) => k + 1);
      setDone((d) => d + 1);
    }
  }, [Z, neutrons, charge, mode, challenge, solved, hintShown]);

  // Propriétés physico-chimiques de l'élément courant
  const [mass, mp, bp, dens, en, state, dy, who] = ELDATA[Z - 1];
  const STATE_COLOR = { solide: "#9FB0C8", liquide: "#7FD3E8", gaz: "#E8C778", "?": "#6A7894" };
  const stLabel = state === "?" ? L.undetermined : L.states[state];
  const dec = (x) => (lang === "en" ? String(x) : String(x).replace(".", ","));   // virgule décimale en français et en arabe
  const fmtT = (v) => (v === null ? "—" : `${dec(v)} °C`);
  const fmtDens = (v) =>
    v === null ? "—" : state === "gaz" ? `${dec(+(v * 1000).toPrecision(3))} g/L (0 °C)` : `${dec(v)} g/cm³`;
  const fmtEN = (v) => (v === null ? "—" : dec(v));
  const whoDisp = who === "Connu depuis l'Antiquité" ? L.antiquity : lang === "ar" && ELDISC_AR[Z] ? ELDISC_AR[Z] : who;
  const discovery =
    dy === null ? (whoDisp || "—") : `${dy}${whoDisp ? " · " + whoDisp : ""}`;

  // À chaque changement d'élément : neutrons = isotope courant + mémoire d'exploration
  useEffect(() => {
    const d = deepRef.current;
    if (d && d.z === Z) {          // premier rendu d'un lien partagé : on garde l'ion et l'isotope reçus
      deepRef.current = null;
      setNeutrons(d.n !== null && d.n !== undefined ? d.n : A - Z);
      setIon({ z: Z, q: d.q || 0 });
    } else {
      setNeutrons(A - Z);
      setIon({ z: Z, q: 0 });
    }
    setVisited((s) => { const n = new Set(s); n.add(Z); return n; }); cqQ("visit");
  }, [Z, A]);

  // Mémoire locale : langue et exploration survivent à la fermeture (silencieux si le stockage est bloqué)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify({ lang, visited: Array.from(visited), lab: Array.from(labDone) })); exPing();
    } catch (e) {}
  }, [lang, visited, labDone]);

  // Le lien partagé a été lu : on nettoie l'adresse pour qu'un simple rechargement ne rejoue pas l'ancien état
  useEffect(() => {
    try {
      if (window.location.search) window.history.replaceState(null, "", window.location.pathname + window.location.hash);
    } catch (e) {}
  }, []);

  // Fenêtre ouverte : Échap pour fermer, défilement de la page figé, focus sur la fenêtre
  const panelRef = useRef(null);
  useEffect(() => {
    if (!panel) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") setPanel(null); };
    window.addEventListener("keydown", onKey);
    const t = setTimeout(() => { if (panelRef.current) panelRef.current.focus(); }, 30);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      clearTimeout(t);
    };
  }, [panel]);

  const pos = gridPos(Z);
  const period = periodOf(Z);
  const placeLabel = [
    `${L.period} ${period}`,
    ...(pos && pos.r <= 7 ? [`${L.group} ${pos.c}`] : []),
    L.blockTpl.replace("{b}", blockOf(Z)),
  ].join(" · ");
  const config = shells.map((c, i) => `(${SHELL_LETTERS[i]})${c}`).join(" ");
  const cfg = configTokens(Z, charge);
  const isIsotope = neutrons !== typicalN;

  // Notation isotopique : A (nucléons) en haut, Z en bas, charge en exposant du symbole
  const massNo = Z + neutrons;
  const fmtNum = (v) => (lang === "fr" ? String(v).replace(".", ",") : String(v));
  const abundV = (NATURAL_ABUND[Z] || {})[massNo];
  const halfV = HALF_LIFE[Z + "-" + massNo];
  const isoLabel = isIsotope ? L.isotope : isRadio(Z) ? L.refIsotope : L.commonIsotope;
  const nLost = Math.abs(charge);
  const ionDesc = charge > 0
    ? L[nLost === 1 ? "lost1" : nLost === 2 ? "lost2" : nLost > 10 ? "lost11" : "lostN"].replace(RX_N, plN(nLost))
    : charge < 0
      ? L[nLost === 1 ? "gained1" : nLost === 2 ? "gained2" : nLost > 10 ? "gained11" : "gainedN"].replace(RX_N, plN(nLost))
      : L.ionNeutral;
  const isoNoble = charge !== 0 && NOBLE_BY_E[electrons]
    ? L.isoTpl.replace("{s}", SY(electrons)).replace(RX_N, plN(electrons)) : null;
  const isCommonIon = charge !== 0 && COMMON_IONS.some(([z, q]) => z === Z && q === charge);

  const jump = (z) => setZ(Math.max(1, Math.min(118, z)));
  const scrollTo = (sel, block) => setTimeout(() => { try { document.querySelector(sel).scrollIntoView({ behavior: "smooth", block: block || "start" }); } catch (e) {} }, 120);
  // afficher un atome précis (Z, N) dans l'espace Explorer
  const loadAtom = (z, n) => {
    if (z === Z) { setNeutrons(n); setIon({ z, q: 0 }); } else { deepRef.current = { z, n, q: 0 }; jump(z); }
  };
  const [pathRet, setPathRet] = useState(null);
  const go = (t) => {
    navRef.current = t; setNavK((k) => k + 1);
    setPathRet(t.path !== undefined ? t.path : null);
    if (t.space === "explore") { setMode("explore"); if (t.n !== undefined) loadAtom(t.z, t.n); else if (t.z) { if (t.q) { const b = chargeBounds(t.z), q = Math.max(b.min, Math.min(b.max, t.q));
      if (t.z === Z) setIon({ z: t.z, q }); else deepRef.current = { z: t.z, n: null, q }; }   // la charge est appliquée au changement d'élément
      jump(t.z); } scrollTo("svg.cq-atom", "center"); return; }
    if (t.space === "mol" || t.space === "nuc") setLastBuild(t.space);
    setMode(t.space); scrollTo(".cq-modes");
  };
  const nav = navRef.current;
  const stCurrent = () => {
    if (mode === "explore") { const m = LAST_MODEL.v;
      return { nav: { space: "explore", z: Z, ...(isIsotope ? { n: neutrons } : {}) }, model: m, label: SY(Z) + " · " + NM(Z, lang) + (isIsotope ? " " + (Z + neutrons) : "") + " · " + L[MODEL_KEYS[m][0]] }; }
    if (mode === "labo") { try { const o = JSON.parse(localStorage.getItem(LAST_KEY) || "null"); if (o && o.nav && o.nav.space === "labo") return { nav: o.nav, label: o.label }; } catch (e) {} return { nav: { space: "labo" }, label: L.spExp }; }
    if (mode === "defi") return { nav: { space: "defi" }, label: L.spDefi };
    if (mode === "mol") { try { const o = JSON.parse(localStorage.getItem(LAST_KEY) || "null"); if (o && o.nav && o.nav.space === "mol" && o.nav.mol && MOLLIB[o.nav.mol]) return { nav: o.nav, label: o.label }; } catch (e) {} }
    return { nav: { space: mode }, label: L.spBuild };
  };
  const stShow = (seq, i) => { const s = seq.steps[i]; if (!s) return; setPlay({ seq, i }); go(s.nav);
    if (s.model && s.nav.space === "explore") { LAST_MODEL.v = s.model; setTimeout(() => { try { window.dispatchEvent(new CustomEvent("cq:model", { detail: s.model })); } catch (e) {} }, 80); } };

  // --- Partage : le lien reprend la langue courante et, pour « cet atome », l'élément, l'ion et l'isotope affichés ---
  const buildShareUrl = (kind) => {
    const p = [];
    if (kind === "atom") {
      p.push("z=" + Z);
      if (charge !== 0) p.push("q=" + charge);
      if (isIsotope) p.push("n=" + neutrons);
    }
    if (kind === "defi") p.push("mode=defi");
    p.push("l=" + lang);
    return APP_URL + "?" + p.join("&");
  };
  const shareUrl = buildShareUrl(shareKind);
  const atomShareName = `${dispName} (${sym}${chargeStr(charge)})`;
  const shareText = shareKind === "atom" ? L.shareMsgAtom.replace("{a}", atomShareName)
    : shareKind === "defi" ? L.shareMsgDefi : L.shareMsgApp;
  const shareTo = (net) => {
    const u = encodeURIComponent(shareUrl), t = encodeURIComponent(shareText);
    const href = net === "whatsapp" ? `https://wa.me/?text=${encodeURIComponent(shareText + " " + shareUrl)}`
      : net === "telegram" ? `https://t.me/share/url?url=${u}&text=${t}`
      : net === "facebook" ? `https://www.facebook.com/sharer/sharer.php?u=${u}`
      : `mailto:?subject=${encodeURIComponent("Chemistry Quest")}&body=${encodeURIComponent(shareText + "\n\n" + shareUrl)}`;
    if (net === "email") window.location.href = href;          // mailto : pas d'onglet vide
    else window.open(href, "_blank", "noopener");
  };
  const nativeShare = async () => {
    try { await navigator.share({ title: "Chemistry Quest", text: shareText, url: shareUrl }); } catch (e) {}
  };
  const copyShareLink = async () => { if (await copyText(shareUrl)) flashCopied("link"); };
  const savePoster = async () => {
    setPosterState("busy");
    try {
      const blob = await makePoster({
        url: shareUrl, lang, headline: L.posterHeadline, scanLine: L.posterScan,
        tagline: "L'empreinte des passeurs",   // signature de la marque : la même dans toutes les langues
      });
      const r = await deliverPoster(blob);
      setPosterState(r === "shared" ? "shared" : r === "saved" ? "saved" : "");
    } catch (e) { setPosterState(""); }
  };

  // --- Recherche d'un élément ---
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  const results = useMemo(() => {
    const q = norm(query);
    if (!q) return [];
    const out = [];
    for (let z = 1; z <= 118 && out.length < 6; z++) {
      const e = ELEMENTS[z - 1];
      const names = [e[1], NM(z, "fr"), NM(z, "en"), NM(z, "ar")].map(norm);
      const hit = String(z) === q || norm(e[0]) === q || names.some((n) => n.startsWith(q))
        || (q.length >= 3 && names.some((n) => n.includes(q)));
      if (hit) out.push(z);
    }
    return out;
  }, [query]);
  const pickResult = (z) => { jump(z); setQuery(""); };

  // Fin d'une désintégration animée : l'atome devient le noyau « fils »
  useEffect(() => {
    const h = (e) => {
      const mode = e.detail && e.detail.mode, dd = DECAY_DAUGHTER[mode];
      if (!dd) return;
      const z2 = Z + dd[0], n2 = neutrons + dd[1];
      if (z2 < 1 || z2 > 118 || n2 < 0) return;
      setLastDecay(`${NM(Z, lang)} ${Z + neutrons} → ${NM(z2, lang)} ${z2 + n2} (${mode === "alpha" ? "α" : mode === "bminus" ? "β⁻" : "β⁺"})`);
      deepRef.current = { z: z2, n: n2, q: 0 };
      jump(z2);
    };
    window.addEventListener("cq:decayed", h);
    return () => window.removeEventListener("cq:decayed", h);
  }, [Z, neutrons, lang]);

  return (
    <div className={"cq-root" + (lang === "ar" ? " cq-rtl" : "")} dir={lang === "ar" ? "rtl" : "ltr"}>
      <style>{CSS}</style>
      <div className="cq-stars" aria-hidden="true" />

      <header className="cq-header">
        <svg className="cq-logo cq-logo-emb" viewBox="0 0 240 240" role="img" aria-label="Chemistry Quest" dangerouslySetInnerHTML={{ __html: CQ_EMBLEM }} />
        <div className="cq-head-txt">
          <div className="cq-eyebrow">{L.eyebrow}</div>
          <h1 className="cq-title" aria-label="Chemistry Quest"><svg className="cq-wm" viewBox={CQ_WORDMARK_VB} aria-hidden="true" dangerouslySetInnerHTML={{ __html: CQ_WORDMARK }} /></h1>
        </div>
        <div className="cq-head-ctl">
        <button type="button" className="cq-lang-btn cq-lx-btn" onClick={() => cqLex(null)} aria-haspopup="dialog" aria-label={(LX_TXT[lang] || LX_TXT.fr).btn} title={(LX_TXT[lang] || LX_TXT.fr).btn}>📖</button>
        <button type="button" className="cq-lang-btn cq-sr-btn" onClick={() => setSrOpen(true)} aria-haspopup="dialog" aria-label={(KS_TXT[lang] || KS_TXT.fr).title + " (Ctrl + K)"} title={(KS_TXT[lang] || KS_TXT.fr).title + " (Ctrl + K)"}>🔍</button>
        <div className="cq-lang" role="group" aria-label="Language">
          <button className={"cq-lang-btn" + (lang === "fr" ? " on" : "")}
                  onClick={() => pickLang("fr")}>FR</button>
          <button className={"cq-lang-btn" + (lang === "en" ? " on" : "")}
                  onClick={() => pickLang("en")}>EN</button>
          <button className={"cq-lang-btn" + (lang === "ar" ? " on" : "")}
                  onClick={() => pickLang("ar")}>ع</button>
        </div>
        <button type="button" className="cq-lang-btn cq-theme-btn" onClick={() => { thApply(nextTheme); setTheme(nextTheme); }}
                title={(THM_TXT[lang] || THM_TXT.fr)[theme]} aria-label={(THM_TXT[lang] || THM_TXT.fr)[theme] + " → " + (THM_TXT[lang] || THM_TXT.fr)[nextTheme]}>{THM_ICON[theme]}</button>
        </div>
      </header>

      <p className="cq-lede">{L.lede}</p>

      {/* BARRE D'ACTIONS : installer · partager */}
      <div className="cq-actions">
        {!standalone && (
          <button className="cq-act cq-act-gold" onClick={() => (installEvt ? doInstall() : openPanel("install"))}>
            <Icon name="download" size={16} /><span>{L.install}</span>
          </button>
        )}
        <button className="cq-act" onClick={() => openPanel("share")}>
          <Icon name="qr" size={16} /><span>{L.share}</span>
        </button>
        <button className="cq-act" onClick={() => setBkOpen(true)} aria-haspopup="dialog">
          <span aria-hidden="true">💾</span><span>{(BK_TXT[lang] || BK_TXT.fr).btn}</span>
        </button>
        {pf.rewards && <button className="cq-act" onClick={() => setExOpen(true)} aria-haspopup="dialog">
          <span aria-hidden="true">🏅</span><span>{(EX_TXT[lang] || EX_TXT.fr).btn}</span>
        </button>}
        <button className="cq-act cq-pf-btn" onClick={() => setPfOpen(true)} aria-haspopup="dialog">
          <span aria-hidden="true">🎛</span><span>{(PF_TXT[lang] || PF_TXT.fr).btn} · {(PF_TXT[lang] || PF_TXT.fr).p[pf.profile][0].replace(/^\S+\s/, "")}</span>
        </button>
        <button className={"cq-act" + (auOn ? " cq-act-on" : "")} onClick={() => setSoundOpen(true)} aria-haspopup="dialog">
          <span aria-hidden="true">{auOn ? "🎵" : "🔇"}</span><span>{(AU_TXT[lang] || AU_TXT.fr).btn}</span>
        </button>
        <button className="cq-act" onClick={() => setStOpen(true)} aria-haspopup="dialog">
          <span aria-hidden="true">🎬</span><span>{(ST_TXT[lang] || ST_TXT.fr).btn}</span>
        </button>
        <button className="cq-act" onClick={toggleClass} aria-pressed={classView}>
          <span aria-hidden="true">📽</span><span>{(CLS_TXT[lang] || CLS_TXT.fr).on}</span>
        </button>
      </div>
      {stOpen && <LazyStudioPanel lang={lang} current={stCurrent} incoming={stIncoming} onClose={(id) => { setStOpen(false); if (id) { setStBar(id); try { localStorage.setItem(ST_BAR_KEY, id); } catch (e) {} } }} onPlay={(seq) => { setStOpen(false); stShow(seq, 0); }} />}
      {stBar && !stOpen && !play && <StBar key={stBar} lang={lang} id={stBar} current={stCurrent} onOpen={() => setStOpen(true)} onHide={() => { setStBar(null); try { localStorage.removeItem(ST_BAR_KEY); } catch (e) {} }} />}
      {play && <StPlayer lang={lang} play={play} onGo={(i) => stShow(play.seq, i)} onStop={() => setPlay(null)} />}
      {classView && <button type="button" className="cq-class-exit" onClick={toggleClass}>✕ {(CLS_TXT[lang] || CLS_TXT.fr).off}</button>}
      {soundOpen && <SoundPanel lang={lang} onClose={() => setSoundOpen(false)} />}
      {bkOpen && <BackupPanel lang={lang} onClose={() => setBkOpen(false)} />}
      {pfOpen && <ProfilePanel lang={lang} onClose={() => setPfOpen(false)} onClass={() => { if (!classView) toggleClass(); }} onStudio={() => setStOpen(true)} />}
      {exOpen && <LazyPassportPanel lang={lang} onClose={() => setExOpen(false)} onNav={(t) => { setExOpen(false); if (t.model) { LAST_MODEL.v = t.model; go(t); setTimeout(() => { try { window.dispatchEvent(new CustomEvent("cq:model", { detail: t.model })); } catch (e) {} }, 60); } else go(t); }} />}
      {!play && !classView && <ExToast lang={lang} onOpen={() => setExOpen(true)} />}
      {!play && !classView && <QuestToast lang={lang} />}
      {lxOpen && <LazyLexiconPanel key={lxOpen.k} lang={lang} L3T={(l) => I18N[l] || I18N.fr} init={lxOpen.id} onClose={() => setLxOpen(null)} onNav={(t) => { setLxOpen(null); go(t); }} />}
      {srOpen && <LazySearchPanel lang={lang} L3T={(l) => I18N[l] || I18N.fr} onClose={() => setSrOpen(false)} onNav={(t) => { setSrOpen(false); go(t); }}
        onTool={(id) => { setSrOpen(false); if (id === "profile") setPfOpen(true); else if (id === "passport") setExOpen(true); else if (id === "backup") setBkOpen(true); else if (id === "share") openPanel("share"); else if (id === "studio") setStOpen(true);
          else if (id === "defs") { setShowDefs(true); scrollTo(".cq-defs", "start"); } }} />}
      {resume && <div className="cq-resume" role="region" aria-label={(RS_TXT[lang] || RS_TXT.fr).resume}>
        <span>↩ {(RS_TXT[lang] || RS_TXT.fr).resume}{resume.lang === lang && resume.label ? <>{lang === "fr" ? " : " : ": "}<b>{resume.label}</b></> : null}</span>
        <button type="button" className="cq-lab-go" onClick={() => { const r = resume; setResume(null); go(r.nav); }}>{(RS_TXT[lang] || RS_TXT.fr).go}</button>
        <button type="button" className="cq-anim-btn" aria-label="✕" onClick={() => setResume(null)}>✕</button></div>}

      {/* BANDEAU : nouvelle version / prête hors connexion */}
      {toast && (
        <div className={"cq-toast" + (toast === "update" ? " cq-toast-update" : "")} role="status" aria-live="polite">
          <span>{toast === "update" ? L.updateReady : L.offlineReady}</span>
          {toast === "update" && (
            <button className="cq-toast-btn" onClick={() => window.location.reload()}>
              <Icon name="refresh" size={14} />{L.updateBtn}
            </button>
          )}
        </div>
      )}

      {/* SÉLECTEUR DE MODE */}
      <nav className="cq-modes" aria-label={L.spNav}>
        <button className={"cq-mode" + (mode === "explore" ? " on" : "")} aria-current={mode === "explore" ? "page" : undefined}
                onClick={() => setMode("explore")}>{L.explore}</button>
        <button className={"cq-mode" + (mode === "mol" || mode === "nuc" ? " on" : "")} aria-current={mode === "mol" || mode === "nuc" ? "page" : undefined}
                onClick={() => setMode(lastBuild)}>{L.spBuild}</button>
        <button className={"cq-mode" + (mode === "labo" ? " on" : "")} aria-current={mode === "labo" ? "page" : undefined}
                onClick={() => setMode("labo")}>{L.spExp}</button>
        <button className={"cq-mode" + (mode === "defi" ? " on" : "")} aria-current={mode === "defi" ? "page" : undefined}
                onClick={startDefi}>{L.spDefi}</button>
        <button className={"cq-mode" + (mode === "jeu" ? " on" : "")} aria-current={mode === "jeu" ? "page" : undefined} data-mode="jeu"
                onClick={() => setMode("jeu")}>{GM_NAV[lang] || GM_NAV.fr}</button>
      </nav>
      <div className="cq-rand"><button type="button" className="cq-link-chip" onClick={() => {
        const r = Math.random(), ids = Object.keys(MOLLIB), z = 1 + Math.floor(Math.random() * 118);
        if (r < 0.4) go({ space: "explore", z });
        else if (r < 0.7) go({ space: "mol", mol: ids[Math.floor(Math.random() * ids.length)] });
        else if (r < 0.9) { const zz = 1 + Math.floor(Math.random() * 83), ks = Object.keys(NATURAL_ABUND[zz] || {}); go({ space: "nuc", nuc: [zz, ks.length ? +ks[Math.floor(Math.random() * ks.length)] - zz : zz] }); }
        else go({ space: "labo", lab: { which: Math.random() < 0.5 ? "chem" : "nuc", tab: ["fusion", "fission", "chain", "decay"][Math.floor(Math.random() * 4)] } });
      }}>🎲 {L.rndBtn}</button></div>
      {(mode === "mol" || mode === "nuc") && (
        <div className="cq-subnav" role="tablist" aria-label={L.spBuild}>
          <button type="button" role="tab" aria-selected={mode === "nuc"} className={"cq-lab-tab" + (mode === "nuc" ? " on" : "")}
                  onClick={() => { setMode("nuc"); setLastBuild("nuc"); }}>⚛ {L.buildNuc}</button>
          <button type="button" role="tab" aria-selected={mode === "mol"} className={"cq-lab-tab" + (mode === "mol" ? " on" : "")}
                  onClick={() => { setMode("mol"); setLastBuild("mol"); }}>⬡ {L.buildMol}</button>
        </div>
      )}
      {mode === "explore" && <p className="cq-sp-hint">{L.spHintExplore}</p>}
      {mode === "labo" && <p className="cq-sp-hint">{L.spHintExp}</p>}

      {/* CONSTRUIRE : noyau */}
      {mode === "nuc" && (
        <section className="cq-lab" aria-labelledby="cq-nb-h">
          <div className="cq-lab-head"><h2 id="cq-nb-h" className="cq-lab-h">{L.nbTitle}</h2></div>
          <NucleusBuilder key={"nb" + navK} L={L} lang={lang} init={nav.nuc}
                          onLoad={(z, n) => go({ space: "explore", z, n })}
                          onReact={(id) => go({ space: "labo", lab: { which: "nuc", tab: id.tab, picks: id.picks, dec: id.dec, fis: id.fis } })} />
          <Carnet L={L} lang={lang} kind="nucs" onOpen={(x) => go({ space: "nuc", nuc: [x.z, x.n] })} />
        </section>
      )}

      {/* MOLÉCULES : constructeur, bibliothèque, forme 3D, défis */}
      {mode === "jeu" && <LazyGameSpace key={"gm" + navK} lang={lang} onEq={() => go({ space: "labo", lab: { which: "chem", chem: "eq" } })} onMol={(id) => go({ space: "mol", mol: id })} onAtlas={(id) => go({ space: "atlas", atlas: id })} onLab={(c) => go({ space: "labo", lab: { which: "chem", chem: "mat", sub: c === "nacl" ? { id: "u.rocksalt" } : { crys: c } } })} />}
      {mode === "atlas" && <LazyAtlasSpace key={"at" + navK} lang={lang} init={nav && nav.atlas} onNav={go} />}
      {mode === "mol" && <LazyMoleculeLab key={"ml" + navK} L={L} lang={lang} labDone={labDone} setLabDone={setLabDone} init={nav.mol}
                                      onAtom={(z) => go({ space: "explore", z })} />}
      {mode === "mol" && <Carnet L={L} lang={lang} kind="mols" onOpen={(x) => go({ space: "mol", mol: x.m })} />}

      {/* LABO : activités guidées (question → prédiction → expérience → explication) */}
      {mode === "labo" && (
        <LazyLabPanel key={"lp" + navK} L={L} lang={lang} state={{ Z, N: neutrons, q: charge }} labDone={labDone} setLabDone={setLabDone}
                  init={nav.lab} onBuild={(z, n) => go({ space: "nuc", nuc: [z, n] })} onMol={(id) => go({ space: "mol", mol: id })}
                  onModel={(m, z) => { LAST_MODEL.v = m; go({ space: "explore", z }); setTimeout(() => { try { window.dispatchEvent(new CustomEvent("cq:model", { detail: m })); } catch (e) {} }, 60); }}
                  onLoad={(z, n) => { loadAtom(z, n); scrollTo("svg.cq-atom", "center"); }}
                  startAt={(z) => { jump(z); setNeutrons(ELEMENTS[z - 1][2] - z); setIon({ z, q: 0 }); }} onNav={go} />
      )}
      {pathRet !== null && (
        <div className="cq-path-ret">
          <button type="button" onClick={() => go({ space: "labo", lab: { which: "path", pid: pathRet.id } })}>{PATHS[pathRet.id].icon} {(PATH_TXT[lang] || PATH_TXT.fr).step} <span dir="ltr">{pathRet.i + 1}/{PATHS[pathRet.id].steps.length}</span> · {(PATH_TXT[lang] || PATH_TXT.fr).back}</button>
          <button type="button" className="cq-path-x" aria-label="✕" onClick={() => setPathRet(null)}>✕</button>
        </div>
      )}

      {/* RECHERCHE (mode explorer seulement : en défi, trouver l'élément fait partie du jeu) */}
      {mode !== "defi" && (
        <div className="cq-search">
          <input className="cq-search-in" type="search" inputMode="search" autoComplete="off" spellCheck="false"
                 value={query} onChange={(e) => setQuery(e.target.value)}
                 onKeyDown={(e) => { if (e.key === "Enter" && results.length) pickResult(results[0]); if (e.key === "Escape") setQuery(""); }}
                 placeholder={L.searchPh} aria-label={L.searchLabel} />
          {query.trim() !== "" && (
            <ul className="cq-search-list" role="listbox" aria-label={L.searchLabel}>
              {results.length === 0 && <li className="cq-search-none">{L.searchNone}</li>}
              {results.map((z) => (
                <li key={z} role="option" aria-selected="false">
                  <button className="cq-search-item" onClick={() => pickResult(z)}>
                    <span className="cq-search-sym" style={{ color: thc(CATS[catOf(z)].c) }} dir="ltr">{ELEMENTS[z - 1][0]}</span>
                    <span className="cq-search-name">{NM(z, lang)}</span>
                    <span className="cq-search-z">{z}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* MENU DES CATÉGORIES */}
      {mode === "defi" && !partie && (cqzOpen
        ? <div className="cq-lab"><div className="cq-lab-head"><h2 className="cq-lab-h">{(CLS_TXT[lang] || CLS_TXT.fr).quiz}</h2><button type="button" className="cq-anim-btn" onClick={() => setCqzOpen(false)}>✕</button></div><LazyClassQuiz lang={lang} /></div>
        : <button type="button" className="cq-partie cq-cqz-open" onClick={() => setCqzOpen(true)}><span className="cq-partie-label">{(CLS_TXT[lang] || CLS_TXT.fr).quiz}</span><span className="cq-partie-desc">{(CLS_TXT[lang] || CLS_TXT.fr).quizD}</span></button>)}
      {mode === "defi" && !partie && !cqzOpen && (
        <div className="cq-parties">
          {CATEGORIES.map((c) => (
            <button key={c.id} className="cq-partie" onClick={() => selectPartie(c.id)}>
              <span className="cq-partie-label">{c.label[lang]}</span>
              <span className="cq-partie-desc">{c.desc[lang]}</span>
            </button>
          ))}
        </div>
      )}

      {/* CARTE DE DÉFI */}
      {mode === "defi" && partie && challenge && (
        <div className={"cq-quest" + (solved ? " solved" : "")}>
          <div className="cq-quest-head">
            <button className="cq-quest-back" onClick={backToMenu}>{L.categories}</button>
            <span className="cq-quest-stats"><b>{score}</b> {L.pts} · {L.serie} {streak}</span>
          </div>
          <div className="cq-quest-cat">{catLabel(partie, lang)} · {L.defiN} {done + 1}</div>
          <div className="cq-quest-prompt">{challenge.prompt}</div>
          {solved ? (
            <div className="cq-quest-foot">
              <span className="cq-quest-win">{L.correct}</span>
              <button className="cq-quest-next" onClick={nextChallenge}>{L.next}</button>
            </div>
          ) : (
            <div className="cq-quest-foot">
              {hintShown
                ? <span className="cq-quest-hint">{challenge.hint}</span>
                : <button className="cq-quest-hintbtn" onClick={() => setHintShown(true)}>{L.needHint}</button>}
            </div>
          )}
        </div>
      )}

      <div className="cq-cols">
      <div className="cq-left">
      {/* SCÈNE PRINCIPALE */}
      <div className="cq-stage">
        <AtomView key={Z} Z={Z} neutrons={neutrons} charge={charge} color={color} lang={lang} onNav={go} />

        <div className="cq-id" style={{ "--cc": color , "--cc-t": thc(color)}}>
          <div className="cq-id-sym" dir="ltr">{sym}{charge !== 0 && <sup className="cq-id-charge">{chargeStr(charge)}</sup>}</div>
          <div className="cq-id-main">
            <div className="cq-id-name">{dispName}</div>
            <span className="cq-badge">{catL(cat)}</span>
          </div>
          <div className="cq-id-z">
            <span className="cq-z-num">{Z}</span>
            <span className="cq-z-lab">{L.atomicNumber}</span>
          </div>
        </div>
      </div>

      {/* COMPTEURS */}
      <div className="cq-counts">
        <div className="cq-count"><b style={{ color: thc("#E8C778") }}>{Z}</b> {L.protons}</div>
        <div className="cq-count"><b style={{ color: thc("#9FB0C8") }}>{neutrons}</b> {L.neutrons}</div>
        <div className="cq-count"><b style={{ color: thc("#7FD3E8") }}>{electrons}</b> {L.electrons}</div>
      </div>
      </div>

      <div className="cq-right">
      {/* CONFIGURATION */}
      <div className="cq-info">
        <div className="cq-info-row">
          <span className="cq-info-lab">{L.configuration}</span>
          <span className="cq-config">{config}</span>
        </div>
        <div className="cq-info-row">
          <span className="cq-info-lab">{L.place}</span>
          <span>{placeLabel}</span>
        </div>
        <div className="cq-info-row cq-cfg-row">
          <span className="cq-info-lab">{L.subConfig}</span>
          <div className="cq-cfg" dir="ltr">
            {cfg.condensed && (
              <div className="cq-cfg-line">
                <i className="cq-cfg-tag">{L.condensed}</i>
                <span className="cq-tok cq-tok-core">[{cfg.condensed.core}]</span>
                <ConfigLine tokens={cfg.condensed.rest} />
              </div>
            )}
            <div className="cq-cfg-line">
              {cfg.condensed && <i className="cq-cfg-tag">{L.fullCfg}</i>}
              <ConfigLine tokens={cfg.full} />
            </div>
          </div>
        </div>
        <div className="cq-cfg-sub">
          {charge === 0 && (isConfigException(Z) || isConfigPredicted(Z)) && (
            <div className="cq-cfg-note">
              {isConfigException(Z) ? L.cfgExc : L.cfgPred}
            </div>
          )}
          {charge > 0 && Z >= 21 && <div className="cq-cfg-note">{L.cfgCation}</div>}
          <div>{L.cfgHint}</div>
        </div>
        <details className="cq-qdet">
          <summary>{L.quantTitle}</summary>
          <QuantumBoxes Z={Z} charge={charge} lang={lang} />
        </details>
        <div className="cq-info-row cq-ion-row">
          <span className="cq-info-lab">{L.ionLab}</span>
          <div className="cq-ion">
            {charge !== 0 && (
              <div className="cq-ion-head">
                <span className="cq-mono cq-ion-sym" dir="ltr">{sym}<sup>{chargeStr(charge)}</sup></span>
                {isCommonIon && <span className="cq-ion-tag">{L.commonIon}</span>}
              </div>
            )}
            <div>{ionDesc}</div>
            {isoNoble && <div className="cq-ion-note cq-ion-noble">{isoNoble}</div>}
            {charge >= 4 && <div className="cq-ion-note">{L.highCation}</div>}
            {charge <= -3 && <div className="cq-ion-note">{L.highAnion}</div>}
          </div>
        </div>
        <div className="cq-info-row cq-iso-row">
          <span className="cq-info-lab">{L.nucleus}</span>
          <div className="cq-iso-wrap">
            <div className="cq-iso-head">
              <span className="cq-iso" dir="ltr" aria-label={`${NM(Z, lang)}-${massNo}`}>
                <span className="cq-iso-nums"><span>{massNo}</span><span>{Z}</span></span>
                <span className="cq-iso-sym">{sym}{charge !== 0 && <sup>{chargeStr(charge)}</sup>}</span>
              </span>
              <span className="cq-iso-name">
                <i>{isoLabel}</i>
                <b>{NM(Z, lang)}-{massNo}</b>
              </span>
            </div>
            <NZChart Z={Z} N={neutrons} natural={abundV !== undefined} radioactive={!!halfV} L={L} />
            <NuclearPanel Z={Z} N={neutrons} natural={abundV !== undefined} radioactive={!!halfV} L={L} lang={lang} lastDecay={lastDecay} />
            <div className="cq-iso-sub">
              {abundV !== undefined && (
                <div>{L.abund} : <b>{fmtNum(abundV)}{" "}%</b></div>
              )}
              {halfV && <div>{L.halfLife} : <b>{halfV[lang]}</b></div>}
              {abundV === undefined && !halfV && (
                <div>{isRadio(Z) ? L.radioIso : L.unstableIso}</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* FICHE DÉTAILLÉE */}
      <div className="cq-sheet" style={{ "--cc": color , "--cc-t": thc(color)}}>
        <div className="cq-sheet-head">
          <span className="cq-sheet-title">{L.sheet} · {dispName}</span>
          <span className="cq-state">
            <i style={{ background: STATE_COLOR[state] }} />
            <span className="cq-state-w">{stLabel}</span> {L.at25}
          </span>
        </div>
        <div className="cq-sheet-grid">
          <div className="cq-tile">
            <span className="cq-tile-lab">{NO_STD_W(Z) ? (MASS_TXT[lang] || MASS_TXT.fr).num : L.atomicMass}</span>
            <span className="cq-tile-val" title={NO_STD_W(Z) ? (MASS_TXT[lang] || MASS_TXT.fr).why : undefined}>{NO_STD_W(Z) ? massTxt(Z, lang) : (lang === "en" ? String(mass) : String(mass).replace(".", ",")) + " u"}</span>
          </div>
          <div className="cq-tile">
            <span className="cq-tile-lab">{L.electroneg}</span>
            <span className="cq-tile-val">{en != null ? withStatus(Z, "en", fmtEN(en), lang) : fmtEN(en)}</span>
          </div>
          <div className="cq-tile">
            <span className="cq-tile-lab">{L.melting}</span>
            <span className="cq-tile-val">{mp !== null ? withStatus(Z, "melt", fmtT(mp), lang) : fmtT(mp)}{SUBLIM[Z] && mp !== null && <small className="cq-tile-note"> {(SUBLIM_TXT[lang] || SUBLIM_TXT.fr).press}</small>}</span>
          </div>
          <div className="cq-tile">
            <span className="cq-tile-lab">{SUBLIM[Z] ? (SUBLIM_TXT[lang] || SUBLIM_TXT.fr).sub : L.boiling}</span>
            <span className="cq-tile-val">{fmtT(bp)}</span>
          </div>
          <div className="cq-tile">
            <span className="cq-tile-lab">{L.density}</span>
            <span className="cq-tile-val">{dens !== null ? withStatus(Z, "dens", fmtDens(dens), lang) : fmtDens(dens)}</span>
          </div>
          {IE1[Z - 1] != null && <div className="cq-tile" title="NIST ASD">
            <span className="cq-tile-lab">{(PT_TXT[lang] || PT_TXT.fr).props.ie}</span>
            <span className="cq-tile-val">{(lang === "en" ? String(IE1[Z - 1]) : String(IE1[Z - 1]).replace(".", ","))} eV</span>
          </div>}
          {RVDW[Z - 1] != null && <div className="cq-tile" title="PubChem">
            <span className="cq-tile-lab">{(PT_TXT[lang] || PT_TXT.fr).props.rad}</span>
            <span className="cq-tile-val">{withStatus(Z, "rad", RVDW[Z - 1] + " pm", lang)}</span>
          </div>}
          <div className="cq-tile">
            <span className="cq-tile-lab">{L.family}</span>
            <span className="cq-tile-val" style={{ color }}>{catL(cat)}</span>
          </div>
        </div>
        <p className="cq-sheet-status">{(STATUS_TXT[lang] || STATUS_TXT.fr).legend}</p>
        <SheetMeta Z={Z} lang={lang} />
        {mode === "explore" && <div className="cq-rx-row"><button type="button" className="cq-link-chip" onClick={() => go({ space: "labo", lab: { which: "cmp", els: [Z] } })}>⚖ {(CMP_TXT[lang] || CMP_TXT.fr).cmpWith}</button></div>}
        <div className="cq-disc">
          <span className="cq-info-lab">{L.discovery}</span>
          <span>{discovery}</span>
        </div>
        {USAGE[Z] && <div className="cq-fact"><b>{L.realLife}</b> {m3(USAGE[Z], USAGE_EN[Z], USAGE_AR[Z])}.</div>}
        {CPK_NAME[sym] && <div className="cq-fact"><b><i className="cq-cpk-dot" style={{ background: MCOL[sym] }} />{L.cpkFiche}</b> {CPK_NAME[sym][lang] || CPK_NAME[sym].fr}. {L.cpkWhy}</div>}
        {GEO[Z] && <div className="cq-fact"><b>🌍 {L.where}</b> {m3(GEO[Z].fr, GEO[Z].en, GEO[Z].ar)}.{GW[Z] && <> <button type="button" className="cq-link-chip" onClick={() => go({ space: "labo", lab: { which: "chem", chem: "geo", sub: Z } })}>🗺 {(GW_TXT[lang] || GW_TXT.fr).mapBtn}</button></>}</div>}
        {TECH[Z] && <div className="cq-fact"><b>⚙ {L.techInterest}</b> {m3(TECH[Z].fr, TECH[Z].en, TECH[Z].ar)}.</div>}
        {NOTABLE_ISOTOPES[Z] && <div className="cq-fact"><b>⚛ {L.isotopesLabel}</b> {m3(NOTABLE_ISOTOPES[Z].fr, NOTABLE_ISOTOPES[Z].en, NOTABLE_ISOTOPES[Z].ar)}.</div>}
        {isRadio(Z) && <div className="cq-radio">☢ {L.radioactive}</div>}
        {SAVANTS[Z] && (
          <div className="cq-savant">★ {SAVANTS[Z][0]} — {m3(SAVANTS[Z][1], SAVANTS_EN[Z], SAVANTS_AR[Z])}</div>
        )}
        {NAMED_AFTER[Z] && (
          <div className="cq-savant">✦ {L.namedAfter} {m3(NAMED_AFTER[Z], NAMED_AFTER_EN[Z], NAMED_AFTER_AR[Z])}.</div>
        )}
        {NAMED_BIO[Z] && (
          <div className="cq-savant-bio">{m3(NAMED_BIO[Z], NAMED_BIO_EN[Z], NAMED_BIO_AR[Z])}</div>
        )}
        {DANGER[Z] && <div className="cq-danger">⚠ {m3(DANGER[Z], DANGER_EN[Z], DANGER_AR[Z])}</div>}
      </div>

      {/* PASSERELLES : chaque notion ouvre sur d'autres */}
      {mode === "explore" && (() => {
        const mols = molsWith(sym), rx = rxLinks(Z, null);
        return (
          <section className="cq-links" aria-labelledby="cq-links-h">
            <h2 id="cq-links-h" className="cq-links-h">{L.lnkTitle}</h2>
            <p className="cq-links-intro">{L.lnkIntro}</p>
            <div className="cq-links-row"><span className="cq-orb-lab">{L.lnkMols}</span>
              {mols.length ? mols.slice(0, 10).map((x) => (
                <button key={x.id} type="button" className="cq-link-chip" onClick={() => go({ space: "mol", mol: x.id })}>⬡ {x.n[lang] || x.n.fr}</button>
              )) : <span className="cq-links-none">{L.lnkNoMol}</span>}
            </div>
            <div className="cq-links-row"><span className="cq-orb-lab">{L.lnkNucleus}</span>
              <button type="button" className="cq-link-chip" dir="ltr" onClick={() => go({ space: "nuc", nuc: [Z, neutrons] })}>⚛ {SUPN(Z + neutrons)}{sym}</button>
            </div>
            {rx.length > 0 && (
              <div className="cq-links-row"><span className="cq-orb-lab">{L.lnkRx}</span>
                {rx.slice(0, 8).map((x, i) => <button key={i} type="button" dir="ltr" className="cq-link-chip" onClick={() => go({ space: "labo", lab: { which: "nuc", ...x.to } })}>{x.label}</button>)}
              </div>
            )}
          </section>
        );
      })()}

      {/* COMMANDES */}
      <div className="cq-controls">
        <div className="cq-ctrl-line">
          <button className="cq-btn" onClick={() => jump(Z - 1)} disabled={Z <= 1}
                  aria-label="-1">−</button>
          <button className="cq-btn cq-btn-gold" onClick={() => jump(Z + 1)}
                  disabled={Z >= 118}>+ {L.proton}</button>
          <button className="cq-btn" onClick={() => jump(Z + 1)} disabled={Z >= 118}
                  aria-label="+1">+</button>
        </div>

        <div className="cq-ctrl-line cq-ctrl-neutron">
          <span className="cq-ctrl-lab">{L.neutronsLab}</span>
          <button className="cq-btn cq-btn-sm" onClick={() => setNeutrons((n) => Math.max(0, n - 1))}
                  aria-label="-1">−</button>
          <span className="cq-neutron-val">{neutrons}</span>
          <button className="cq-btn cq-btn-sm" onClick={() => setNeutrons((n) => n + 1)}
                  aria-label="+1">+</button>
          {isIsotope && (
            <button className="cq-reset" onClick={() => setNeutrons(typicalN)}>{L.reset}</button>
          )}
        </div>

        <div className="cq-ctrl-line cq-ctrl-neutron cq-ctrl-electron">
          <span className="cq-ctrl-lab">{L.electronsLab}</span>
          <button className="cq-btn cq-btn-sm" onClick={() => changeCharge(1)}
                  disabled={charge >= bounds.max} aria-label={L.removeE}>−</button>
          <span className="cq-neutron-val">{electrons}</span>
          <button className="cq-btn cq-btn-sm" onClick={() => changeCharge(-1)}
                  disabled={charge <= bounds.min} aria-label={L.addE}>+</button>
          {charge !== 0 && (
            <button className="cq-reset" onClick={() => setIon({ z: Z, q: 0 })}>{L.neutralBtn}</button>
          )}
        </div>

        <label className="cq-slider-wrap">
          <span className="cq-ctrl-lab">{L.goTo}</span>
          <input type="range" min="1" max="118" value={Z}
                 onChange={(e) => jump(parseInt(e.target.value, 10))}
                 className="cq-slider" aria-label={L.goTo} />
          <span className="cq-mono cq-slider-z">Z {Z}</span>
        </label>
      </div>
      </div>
      </div>

      {/* DÉFINITIONS ESSENTIELLES */}
      <section className="cq-defs">
        <button className={"cq-defs-toggle" + (showDefs ? " open" : "")}
                onClick={() => setShowDefs((v) => !v)}
                aria-expanded={showDefs}>
          <span className="cq-defs-title">{L.defsTitle}</span>
          <span className="cq-defs-chev" aria-hidden="true">{showDefs ? "▾" : "▸"}</span>
        </button>
        {showDefs && (
          <>
            <div className="cq-defs-grid">
              {DEFINITIONS.map((d) => (
                <div key={d.id} className="cq-def">
                  <span className="cq-def-term">{m3(d.term.fr, d.term.en, d.term.ar)}</span>
                  <span className="cq-def-text">{m3(d.def.fr, d.def.en, d.def.ar)}</span>
                </div>
              ))}
            </div>
            <p className="cq-defs-note">{L.defsNote}</p>
            <button type="button" className="cq-link-chip cq-lx-open" onClick={() => cqLex(null)}>{(LX_TXT[lang] || LX_TXT.fr).open}</button>
          </>
        )}
      </section>

      {/* TABLEAU PÉRIODIQUE */}
      <section className="cq-map">
        <div className="cq-map-head">
          <h2 className="cq-map-title">{L.mapTitle}</h2>
          <span className="cq-progress">{visited.size} / 118 {L.explored}</span>
        </div>
        <p className="cq-map-hint">{L.mapHint}</p>
        <PeriodicTable Z={Z} onPick={(z) => {
          jump(z);
          // sur téléphone, le tableau est sous l'atome : on remonte vers l'atome choisi pour qu'il soit visible
          if (window.innerWidth < 900) setTimeout(() => { const el = document.querySelector(".cq-cols"); if (el) el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }, 30);
        }} lang={lang} onNav={go} />
      </section>

      {/* SOUTIEN (absent de la version Play Store) */}
      {!IS_PLAY && <section className="cq-support" aria-labelledby="cq-support-h">
        <div className="cq-support-heart" aria-hidden="true"><Icon name="heart" size={20} /></div>
        <h2 className="cq-support-title" id="cq-support-h">{L.supportTitle}</h2>
        <p className="cq-support-text">{L.supportText}</p>
        <button type="button" className={"cq-support-toggle" + (supportOpen ? " open" : "")} aria-expanded={supportOpen} aria-controls="cq-support-ways"
                onClick={() => { setSupportOpen((o) => !o); if (supportOpen) setRevealed(null); }}>
          <span>{supportOpen ? L.supportClose : L.supportOpen}</span>
          <span className="cq-support-chev" aria-hidden="true">▾</span>
        </button>
        {supportOpen && <div id="cq-support-ways" className="cq-support-ways">
        <div className="cq-support-pick">{L.supportPick}</div>
        <div className={"cq-support-logos" + (revealed ? " has-pick" : "")} role="group" aria-label={L.supportPick}>
          {SUPPORT.map((m) => (
            <button key={m.id} type="button"
                    className={"cq-logo-btn" + (revealed && revealed.id === m.id ? " on" : "")}
                    onClick={() => pickSupport(m)} style={{ "--mc": m.color, "--mc-t": thc(m.color), "--mc-soft": m.color + "22", "--mc-glow": m.color + "88" }}
                    aria-pressed={!!(revealed && revealed.id === m.id)}>
              {m.logo ? <img className="cq-logo-img" src={m.logo} alt="" width="56" height="56" /> : <span className="cq-logo-img cq-logo-word" aria-hidden="true">{m.word}</span>}
              <span className="cq-logo-name">{m.label}</span>
            </button>
          ))}
        </div>
        <div className={"cq-support-card" + (revealed ? " show" : "")} style={revealed ? { "--mc": revealed.color, "--mc-soft": revealed.color + "22", "--mc-glow": revealed.color + "66" } : undefined}
             aria-live="polite">
          {revealed ? (
            <>
              <div className="cq-sc-head">
                {revealed.logo && <img className="cq-sc-logo" src={revealed.logo} alt="" width="28" height="28" />}
                <span className="cq-sc-name">{revealed.label}{revealed.country === "BJ" ? " · " + L.supportBenin : ""}</span>
                <button type="button" className="cq-sc-hide" onClick={() => setRevealed(null)}>{L.supportHide}</button>
              </div>
              <button type="button" className="cq-sc-num" dir="ltr" onClick={copySupport}
                      aria-label={L.copyBtn + " " + (revealed.display || revealed.value)}>
                {revealed.display || revealed.value}
              </button>
              <button type="button" className={"cq-sc-copy" + (copiedKey === "support" ? " done" : "")} onClick={copySupport}>
                <Icon name={copiedKey === "support" ? "check" : "copy"} size={15} />
                <span>{copiedKey === "support" ? L.copiedShort : L.copyBtn}</span>
              </button>
              {revealed.owner && <div className="cq-sc-how">{L.supportOwner} <b dir="ltr">{revealed.owner}</b><br />{L.supportCheck}</div>}
              <div className="cq-sc-how">{L.supportHow}</div>
            </>
          ) : (
            <div className="cq-sc-hint">{L.supportHint}</div>
          )}
        </div>
        <div className="cq-support-thanks">{L.supportThanks}</div>
        </div>}
      </section>}

      {/* CONTACT */}
      <section className="cq-contact">
        <div className="cq-contact-title">{L.contactTitle}</div>
        <div className="cq-contact-line">{L.contactLine}</div>
        <div className="cq-contact-links">
          <Feedback L={L} ctx={`${mode} · Z=${Z}${neutrons !== typicalN ? " N=" + neutrons : ""}${charge ? " q=" + charge : ""} · ${lang}`} />
          <a className="cq-contact-link" href="tel:+22788961209">📞 +227 88 96 12 09</a>
          <a className="cq-contact-link" href="mailto:kotchamiogougbe@gmail.com">✉ kotchamiogougbe@gmail.com</a>
        </div>
      </section>

      <footer className="cq-footer">
        <div className="cq-foot-brand">Kotchami Ogougbe</div>
        <div className="cq-foot-sdg">Soli Deo Gloria</div>
        <a className="cq-foot-priv" href={`confidentialite.html#${lang}`}>{L.privacy}</a>
        <WhatsNew L={L} lang={lang} />
        <div className="cq-foot-ver" dir="ltr">v{APP_SEMVER}</div>
      </footer>

      {/* FENÊTRE : PARTAGER · INSTALLER */}
      {panel && (
        <div className="cq-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) closePanel(); }}>
          <div className={"cq-modal-card" + (panel === "share" ? " cq-modal-card--share" : "")} role="dialog" aria-modal="true" aria-label={panel === "share" ? L.shareTitle : L.installTitle}
               tabIndex={-1} ref={panelRef}>
            <div className="cq-modal-top">
              <div className="cq-tabs" role="tablist">
                <button role="tab" aria-selected={panel === "share"} className={"cq-tab" + (panel === "share" ? " on" : "")}
                        onClick={() => openPanel("share")}><Icon name="qr" size={15} />{L.tabShare}</button>
                <button role="tab" aria-selected={panel === "install"} className={"cq-tab" + (panel === "install" ? " on" : "")}
                        onClick={() => openPanel("install")}><Icon name="download" size={15} />{L.tabInstall}</button>
              </div>
              <button className="cq-modal-x" onClick={closePanel} aria-label={L.close}>×</button>
            </div>

            {panel === "share" && (
              <div className="cq-modal-body">
                <h2 className="cq-modal-title">{L.shareTitle}</h2>
                <div className="cq-chips" role="group">
                  {[["app", L.shareApp], ["defi", L.shareDefi], ["atom", `${L.shareAtom} · ${sym}${chargeStr(charge)}`]].map(([k, lab]) => (
                    <button key={k} className={"cq-chip" + (shareKind === k ? " on" : "")} aria-pressed={shareKind === k}
                            onClick={() => setShareKind(k)}>{lab}</button>
                  ))}
                </div>
                <div className="cq-share-grid">
                <div className="cq-share-qr">
                  <div className="cq-qr-tile"><QrCode text={shareUrl} label={L.shareQrLabel} /></div>
                  <p className="cq-qr-scan">{L.shareScan}</p>
                </div>
                <div className="cq-share-acts">
                <div className="cq-link-box" dir="ltr">{shareUrl}</div>
                <p className="cq-qr-note">{L.shareLangNote}</p>

                <div className="cq-share-row">
                  <button className={"cq-mb cq-mb-gold" + (copiedKey === "link" ? " done" : "")} onClick={copyShareLink}>
                    <Icon name={copiedKey === "link" ? "check" : "copy"} size={16} />
                    <span>{copiedKey === "link" ? L.linkCopied : L.copyLink}</span>
                  </button>
                  {canNativeShare && (
                    <button className="cq-mb" onClick={nativeShare}><Icon name="share" size={16} /><span>{L.shareNative}</span></button>
                  )}
                </div>
                <div className="cq-net-row">
                  <button className="cq-net cq-net-wa" onClick={() => shareTo("whatsapp")}><Icon name="chat" size={16} />WhatsApp</button>
                  <button className="cq-net cq-net-tg" onClick={() => shareTo("telegram")}><Icon name="send" size={16} />Telegram</button>
                  <button className="cq-net cq-net-fb" onClick={() => shareTo("facebook")}><b aria-hidden="true">f</b>Facebook</button>
                  <button className="cq-net cq-net-ml" onClick={() => shareTo("email")}><Icon name="mail" size={16} />E-mail</button>
                </div>
                <button className="cq-mb cq-mb-wide" onClick={savePoster} disabled={posterState === "busy"}>
                  <Icon name={posterState === "saved" || posterState === "shared" ? "check" : "download"} size={16} />
                  <span>{posterState === "saved" ? L.posterSaved : posterState === "shared" ? L.posterShared : L.posterBtn}</span>
                </button>
                </div>
                </div>
              </div>
            )}

            {panel === "install" && (
              <div className="cq-modal-body">
                <h2 className="cq-modal-title">{L.installTitle}</h2>
                <p className="cq-modal-intro">{L.installIntro}</p>
                <div className="cq-device">
                  <Icon name="phoneDevice" size={16} />
                  <span>{L.installDetected.replace("{d}", [DEVICE_NAMES[platform.os] || "", BROWSER_NAMES[platform.browser] || ""].filter(Boolean).join(" · "))}</span>
                </div>
                {standalone ? (
                  <div className="cq-install-done"><Icon name="check" size={18} />{L.installDone}</div>
                ) : (
                  <>
                    {installEvt && (
                      <button className="cq-mb cq-mb-gold cq-mb-wide" onClick={doInstall}>
                        <Icon name="download" size={16} /><span>{L.install}</span>
                      </button>
                    )}
                    <div className="cq-steps-title">{L.installSteps}</div>
                    <ol className="cq-steps">
                      {installGuide(platform, lang).map((s, i) => <li key={i}>{s}</li>)}
                    </ol>
                  </>
                )}
                <p className="cq-qr-note">{L.installEverywhere}</p>
                <button className="cq-mb cq-mb-wide" onClick={() => openPanel("share")}>
                  <Icon name="qr" size={16} /><span>{L.shareTitle}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const CSS = `
/* polices : fonts.css (fichiers intégrés à l'application) */

.cq-root{
  --navy0:#070f24; --navy1:#0c1838; --navy2:#142a52;
  --gold:#d8b15a; --gold-bright:#E8C778; --ink:#EAF0FB; --muted:#9FB0C8;
  position:relative; min-height:100vh; width:100%;
  margin:0 auto; max-width:720px; padding:22px 18px 40px;
  background:radial-gradient(120% 80% at 50% -10%, #16306044 0%, transparent 55%),
             linear-gradient(180deg, var(--navy1) 0%, var(--navy0) 100%);
  color:var(--ink);
  font-family:'Space Grotesk',system-ui,sans-serif;
  box-sizing:border-box; overflow:hidden;
}
.cq-root *{box-sizing:border-box;}

/* mise en page deux colonnes (paysage / ordinateur) */
.cq-cols{display:flex;flex-direction:column;}
.cq-left,.cq-right{min-width:0;}

.cq-stars{position:absolute; top:0; right:0; bottom:0; left:0; inset:0; pointer-events:none; opacity:.5;
  background-image:
    radial-gradient(1px 1px at 12% 18%, #fff7, transparent),
    radial-gradient(1px 1px at 80% 12%, #cfe3ff8a, transparent),
    radial-gradient(1px 1px at 30% 42%, #fff6, transparent),
    radial-gradient(1.5px 1.5px at 66% 30%, #ffe9b07a, transparent),
    radial-gradient(1px 1px at 90% 55%, #fff5, transparent),
    radial-gradient(1px 1px at 18% 70%, #fff5, transparent),
    radial-gradient(1.5px 1.5px at 50% 85%, #cfe3ff6a, transparent),
    radial-gradient(1px 1px at 74% 80%, #fff5, transparent);
}

.cq-header{display:flex; align-items:center; gap:13px; position:relative; z-index:1;}
.cq-logo{width:42px;height:42px;flex:none;border-radius:11px;
  display:grid;place-items:center;font-family:'Cormorant Garamond',serif;
  font-weight:700;font-size:24px;color:var(--gold-bright);
  background:linear-gradient(150deg,#1a2c54,#0a1430);
  border:1px solid #d8b15a44; box-shadow:0 0 18px #d8b15a22;}
.cq-eyebrow{font-size:11px;letter-spacing:.16em;text-transform:uppercase;
  color:var(--gold);font-weight:500;}
.cq-title{margin:1px 0 0;font-family:'Cormorant Garamond',serif;
  font-weight:600;font-size:30px;line-height:1;letter-spacing:.01em;color:#fff;}
.cq-lede{position:relative;z-index:1;margin:14px 2px 8px;color:var(--muted);
  font-size:14.5px;font-weight:300;}

/* mode défi */
.cq-modes{display:flex;gap:8px;margin:6px 2px 0;position:relative;z-index:1;}
.cq-mode{flex:1;padding:11px;border-radius:12px;font-family:'Space Grotesk',sans-serif;
  font-size:14px;font-weight:500;cursor:pointer;color:var(--muted);
  background:#ffffff09;border:1px solid #ffffff14;transition:all .15s;}
.cq-mode.on{color:#1a1304;background:linear-gradient(135deg,#E8C778,#d8b15a);
  border-color:transparent;font-weight:600;box-shadow:0 3px 14px #d8b15a33;}
.cq-modes{flex-wrap:wrap;}
.cq-subnav{display:flex;gap:8px;margin:8px 2px 0;position:relative;z-index:1;}
.cq-subnav .cq-lab-tab{flex:1;}
.cq-sp-hint{margin:6px 4px 0;font-size:12px;color:var(--muted);position:relative;z-index:1;}
.cq-links{margin:12px 2px 0;padding:12px 13px;border-radius:14px;position:relative;z-index:1;background:#ffffff07;border:1px solid #6FD3E833;}
.cq-links-h{margin:0;font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:600;color:#9FE6F5;}
.cq-links-intro{margin:2px 0 6px;font-size:12.5px;color:var(--muted);}
.cq-links-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0 2px;}
.cq-links-row .cq-orb-lab{flex-basis:100%;}
.cq-link-chip{padding:6px 10px;border-radius:999px;cursor:pointer;font-family:'Space Grotesk',sans-serif;font-size:12.5px;color:#dff6fb;background:#6FD3E814;border:1px solid #6FD3E844;max-width:100%;overflow-wrap:anywhere;text-align:start;}
.cq-link-chip:hover{background:#6FD3E826;}
.cq-link-chip:focus-visible{outline:2px solid #6FD3E8;outline-offset:2px;}
.cq-links-none{font-size:12.5px;color:var(--muted);}
.cq-quest{margin:12px 2px 0;padding:15px 16px;border-radius:16px;position:relative;z-index:1;
  background:linear-gradient(160deg,#1a2c5455,#0c193877);
  border:1px solid #d8b15a3a;box-shadow:0 0 22px #00000033;}
.cq-quest.solved{border-color:#54bf5e88;background:linear-gradient(160deg,#16361f88,#0c193877);}
.cq-quest-head{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:8px;}
.cq-quest-eyebrow{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);}
.cq-parties{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 2px 0;
  position:relative;z-index:1;}
.cq-partie{display:flex;flex-direction:column;gap:3px;text-align:left;padding:13px 14px;
  border-radius:14px;cursor:pointer;background:linear-gradient(160deg,#1a2c5444,#0c193866);
  border:1px solid #ffffff14;transition:transform .1s,border-color .15s,background .15s;}
.cq-partie:hover{transform:translateY(-2px);border-color:#d8b15a55;
  background:linear-gradient(160deg,#20366088,#0c193899);}
.cq-partie:active{transform:translateY(0);}
.cq-partie-label{font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:600;color:#fff;}
.cq-partie-desc{font-size:11.5px;color:var(--muted);line-height:1.25;}
.cq-quest-back{background:none;border:none;color:var(--gold);cursor:pointer;
  font-size:12.5px;font-family:inherit;padding:0;}
.cq-quest-cat{font-size:11px;letter-spacing:.12em;text-transform:uppercase;
  color:var(--gold);margin-bottom:6px;}
.cq-quest-stats{font-family:'Space Mono',monospace;font-size:12px;color:var(--muted);}
.cq-quest-stats b{color:#fff;font-size:14px;}
.cq-quest-prompt{font-family:'Cormorant Garamond',serif;font-size:22px;line-height:1.2;
  color:#fff;font-weight:600;}
.cq-quest-foot{margin-top:12px;display:flex;align-items:center;gap:10px;
  justify-content:space-between;flex-wrap:wrap;}
.cq-quest-win{color:#7ee08a;font-weight:600;font-size:15px;}
.cq-quest-next{padding:9px 15px;border-radius:11px;cursor:pointer;font-weight:600;
  color:#1a1304;background:linear-gradient(135deg,#E8C778,#d8b15a);border:none;
  font-family:'Space Grotesk',sans-serif;font-size:14px;box-shadow:0 3px 12px #d8b15a33;}
.cq-quest-hintbtn{background:none;border:none;color:var(--gold);cursor:pointer;
  font-size:13px;text-decoration:underline;font-family:inherit;padding:0;}
.cq-quest-hint{font-size:13.5px;color:#cfe0ff;font-style:italic;line-height:1.4;}

/* scène */
.cq-stage{position:relative;z-index:1;margin-top:6px;}
.cq-atom{width:100%;height:auto;max-height:52vh;display:block;overflow:hidden;
  animation:cq-enter .5s ease-out;transform-box:view-box;transform-origin:center;
  touch-action:pan-y;cursor:grab;-webkit-user-select:none;user-select:none;}
.cq-atom:active{cursor:grabbing;}
@keyframes cq-enter{from{opacity:.15;transform:scale(.9);}to{opacity:1;transform:scale(1);}}
.cq-orbit{fill:none;stroke:#9fb6e236;stroke-width:1.1;}
.cq-electron{fill:#bfe6ff;}
.cq-ehalo{pointer-events:none;}

/* contrôles de manipulation */
.cq-atom-controls{display:flex;align-items:center;justify-content:space-between;
  gap:10px;margin:-2px 6px 0;position:relative;z-index:1;}
.cq-hint{font-size:11px;color:var(--muted);font-weight:300;letter-spacing:.01em;}
.cq-zoom-grp{display:flex;gap:6px;}
.cq-zoom-btn{width:34px;height:34px;border-radius:9px;flex:none;
  display:grid;place-items:center;font-size:16px;line-height:1;
  color:var(--ink);background:#15264a;border:1px solid #ffffff1c;cursor:pointer;
  transition:background .15s,transform .08s;}
.cq-zoom-btn:hover{background:#1c3160;}
.cq-zoom-btn:active{transform:translateY(1px) scale(.96);}

/* légende des sous-couches */
.cq-sub-legend{display:flex;align-items:center;gap:10px;margin:8px 6px 0;
  position:relative;z-index:1;flex-wrap:wrap;}
.cq-sub-lab{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--gold);}
.cq-sub-chip{display:flex;align-items:center;gap:5px;font-family:'Space Mono',monospace;
  font-size:13px;color:#dfe8f7;}
.cq-sub-chip i{width:11px;height:11px;border-radius:50%;display:inline-block;
  box-shadow:0 0 6px currentColor;}
.cq-quark-note{font-size:11px;color:var(--muted);font-style:italic;}
.cq-nucleus{} /* battement appliqué par attribut transform, centré sur l'origine (0,0) */
.cq-nucleus-glow{pointer-events:none;}
.cq-hide-p .cq-proton,.cq-hide-n .cq-neutron,.cq-hide-e .cq-electron,.cq-hide-e .cq-ehalo,.cq-hide-o .cq-orbit,.cq-hide-o .cq-shell-lbl,.cq-hide-c .cq-clouds,.cq-hide-c .cq-orb>path{display:none!important;}
.cq-layers .cq-env-btn{min-height:32px;font-size:13px;}
.cq-pk .cq-env-btn{min-height:32px;font-size:13px;}
.cq-pk-tip{margin:0 2px 6px;}
.cq-pk-card{border:1px solid #ffffff22;border-radius:12px;padding:10px 12px;margin:4px 2px 10px;background:#ffffff08;}
.cq-pk-head{display:flex;align-items:center;gap:8px;font-size:15px;}
.cq-pk-x{margin-inline-start:auto;min-width:36px;min-height:36px;border-radius:50%;border:1px solid #ffffff33;background:transparent;color:inherit;font-size:20px;line-height:1;cursor:pointer;}
.cq-pk-dot{display:inline-block;width:14px;height:14px;border-radius:50%;}
.cq-zm-svg{width:100%;max-width:420px;height:auto;display:block;margin:6px auto;border-radius:14px;background:radial-gradient(circle at 50% 50%,#16244f,#070d22 80%);}
.cq-zm-ax.cq-zm-cmp{fill:#ffd166;font-size:max(8.5px,calc(11px*var(--u,1)));}
.cq-zm-ax{font-size:max(9px,calc(11px*var(--u,1)));fill:#cbd7ec;font-family:'Space Grotesk',sans-serif;}
.cq-zm-list{list-style:none;padding:0;margin:4px 0 8px;display:grid;gap:8px;font-size:13.5px;}
.cq-zm-list small{color:var(--muted);}
.cq-zm-src{font-size:12px;color:var(--muted);margin:6px 0;}.cq-zm-src summary{cursor:pointer;min-height:32px;display:flex;align-items:center;}
.cq-trip{margin:2px 2px 8px;}
.cq-bj{margin:4px 2px 12px;border:1px solid #ffffff1f;border-radius:12px;padding:2px 10px 6px;}
.cq-bj-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;}
.cq-bj-svg{width:100%;max-width:220px;height:auto;display:block;border-radius:12px;background:radial-gradient(circle at 50% 50%,#16244f,#070d22 80%);}
.cq-bj-lv{display:flex;flex-direction:column;gap:4px;}
.cq-bj-lv .cq-env-btn{font-size:12.5px;min-height:34px;justify-content:flex-start;background:transparent;border:1px solid #ffffff2e;color:inherit;border-radius:9px;padding:4px 10px;}
.cq-bj-lv .cq-env-btn.on{border-color:var(--gold-bright);color:var(--gold-bright);background:#ffffff0d;}
.cq-bj-ph{animation:cq-bj-ph 1.2s ease-out forwards;}
@keyframes cq-bj-ph{from{opacity:1;transform:translateX(0)}to{opacity:0;transform:translateX(40px)}}
@media (prefers-reduced-motion:reduce){.cq-bj-ph{animation:none;}}
.cq-mc-box{margin:4px 2px 12px;border:1px solid #ffffff1f;border-radius:12px;padding:0 10px;}
.cq-mc-box>summary{cursor:pointer;min-height:40px;display:flex;align-items:center;font-size:14px;font-weight:500;color:var(--gold);}
.cq-mc-pair{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
.cq-mc-pair figure{margin:0;min-width:0;}
.cq-mc-svg{width:100%;height:auto;display:block;background:radial-gradient(circle at 50% 45%,#16244f,#070d22 78%);border-radius:14px;}
.cq-mc-trans .cq-mc-svg{max-width:340px;margin:6px auto;}
.cq-mc-sel{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--muted);margin-bottom:4px;}
.cq-mc-sel select{min-height:36px;font-size:13px;max-width:100%;}
.cq-mc-trans{border-top:1px solid #ffffff14;margin-top:6px;padding-top:6px;}
.cq-mc-trans .cq-env-btn{font-size:13px;min-height:36px;margin:2px 0 6px;}
.cq-mc-trans .cq-pt-slider label{font-size:13px;}
.cq-hs-svg{width:100%;max-width:560px;height:auto;display:block;border-radius:12px;margin:6px 0;}
.cq-hs-reg{font-size:max(8px,calc(11px*var(--u,1)));fill:#cbd7ec;text-anchor:middle;font-family:'Space Grotesk',sans-serif;}
.cq-hs-name{font-size:max(7.5px,calc(11px*var(--u,1)));fill:#cbd7ec;font-family:'Space Grotesk',sans-serif;}
.cq-hs-ax{font-size:max(8px,calc(11px*var(--u,1)));fill:#9fb0c8;font-family:'Space Grotesk',sans-serif;}
.cq-hs-lane{cursor:pointer;}
.cq-ha-strip{width:100%;height:auto;display:block;margin:2px 0 6px;}
.cq-ha-ax{display:flex;justify-content:space-between;font-size:11px;color:#9fb0c8;padding:0 4px;}
.cq-hs-tab td,.cq-hs-tab th{white-space:nowrap;font-size:12.5px;}
.cq-pal-sw{display:inline-flex;gap:2px;margin-inline-end:6px;}.cq-pal-sw i{width:8px;height:8px;border-radius:50%;display:inline-block;}
.cq-pk-dl{display:grid;grid-template-columns:auto 1fr;gap:6px 10px;margin:8px 0;font-size:13.5px;line-height:1.45;}
.cq-pk-dl dt{color:var(--muted);font-size:12px;padding-top:1px;}
.cq-pk-dl dd{margin:0;}
.cq-pk-dl small{color:var(--muted);}
@media (max-width:380px){.cq-pk-dl{grid-template-columns:1fr;gap:2px;}.cq-pk-dl dd{margin-bottom:6px;}}
.cq-atom .cq-picked{stroke:#FFE39A!important;stroke-width:2.2!important;paint-order:stroke;}
.cq-layers{margin-top:6px;}
.cq-orb-warn{margin-top:2px;}
.cq-proton{fill:#E85A47;fill:url(#cq-gp);stroke:#3a0f08;stroke-width:.4;}
.cq-neutron{fill:#8C9AB4;fill:url(#cq-gn);stroke:#1a2536;stroke-width:.4;}
.cq-quark-u{fill:#F2A65A;stroke:#5a2a0a;stroke-width:.3;}
.cq-quark-d{fill:#5A8CF2;stroke:#0a1a40;stroke-width:.3;}
.cq-quark-lbl{fill:none;stroke:#0a0e1a;stroke-width:1.35;stroke-linecap:round;stroke-linejoin:round;
  pointer-events:none;}

/* carte d'identité */
.cq-id{display:flex;align-items:center;gap:14px;
  margin:8px 4px 0;padding:14px 16px;border-radius:16px;
  background:linear-gradient(160deg,#1a2c5444,#0c193866);
  border:1px solid #ffffff14;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);}
.cq-id-sym{font-family:'Cormorant Garamond',serif;font-weight:700;
  font-size:52px;line-height:.9;color:var(--cc);
  text-shadow:0 0 22px var(--cc);
  text-shadow:0 0 22px color-mix(in srgb,var(--cc) 45%,transparent);min-width:64px;flex:none;}
.cq-id-main{flex:1;}
.cq-id-name{font-family:'Cormorant Garamond',serif;font-size:26px;
  font-weight:600;line-height:1;color:#fff;margin-bottom:7px;}
.cq-badge{display:inline-block;font-size:11px;letter-spacing:.04em;
  padding:3px 9px;border-radius:20px;color:var(--cc);
  background:#ffffff14;border:1px solid var(--cc);
  background:color-mix(in srgb,var(--cc) 14%,transparent);
  border:1px solid color-mix(in srgb,var(--cc) 35%,transparent);}
.cq-id-z{text-align:center;}
.cq-z-num{display:block;font-family:'Space Mono',monospace;font-size:30px;
  font-weight:700;color:#fff;line-height:1;}
.cq-z-lab{font-size:9.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);}

/* compteurs */
.cq-counts{display:flex;gap:8px;margin:12px 2px 0;position:relative;z-index:1;}
.cq-count{flex:1;text-align:center;padding:9px 4px;border-radius:11px;
  background:#ffffff09;border:1px solid #ffffff10;font-size:12.5px;color:var(--muted);}
.cq-count b{display:block;font-family:'Space Mono',monospace;font-size:19px;margin-bottom:2px;}

/* infos */
.cq-info{margin:12px 2px 0;padding:13px 15px;border-radius:14px;
  background:#0a142e7a;border:1px solid #ffffff0f;position:relative;z-index:1;}
.cq-info-row{display:flex;justify-content:space-between;align-items:baseline;
  gap:12px;padding:5px 0;font-size:13.5px;border-bottom:1px solid #ffffff08;}
.cq-info-row:last-of-type{border-bottom:none;}
.cq-info-lab{font-size:11px;letter-spacing:.12em;text-transform:uppercase;
  color:var(--gold);flex:none;}
.cq-config{font-family:'Space Mono',monospace;font-size:13px;color:#cfe0ff;
  text-align:right;}
.cq-mono{font-family:'Space Mono',monospace;font-size:13px;color:#cfe0ff;}
.cq-mono sup{font-size:9px;}
.cq-cfg-row{flex-direction:column;align-items:flex-start;gap:5px;border-bottom:none;padding-bottom:2px;}
.cq-cfg{display:flex;flex-direction:column;gap:5px;max-width:100%;}
.cq-cfg-line{display:flex;flex-wrap:wrap;align-items:baseline;gap:3px 0;}
.cq-cfg-tag{font-style:normal;font-size:9.5px;letter-spacing:.12em;text-transform:uppercase;
  color:#8da0c4;margin-right:9px;}
.cq-tok{display:inline-block;margin-right:8px;font-family:'Space Mono',monospace;
  font-size:12.5px;white-space:nowrap;}
.cq-tok sup{font-size:9px;margin-left:1px;}
.cq-tok-core{color:#9FB0C8;}
.cq-cfg-sub{padding:2px 0 8px;border-bottom:1px solid #ffffff08;font-size:11.5px;
  line-height:1.45;color:#9fb0c8;}
.cq-cfg-note{color:var(--gold);margin-bottom:3px;}
.cq-rtl .cq-cfg-sub{text-align:right;}
.cq-id-charge{font-family:'Space Mono',monospace;font-size:.36em;font-weight:700;
  vertical-align:top;position:relative;top:.2em;margin-left:2px;letter-spacing:-.02em;}
.cq-ion-row,.cq-iso-row{flex-direction:column;align-items:flex-start;gap:6px;}
.cq-ion{display:flex;flex-direction:column;gap:4px;font-size:13px;color:#dbe6fb;max-width:100%;}
.cq-ion-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;}
.cq-ion-sym{font-size:17px;font-weight:700;color:#fff;}
.cq-ion-sym sup{font-size:11px;margin-left:1px;}
.cq-ion-tag{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:#0b1530;
  background:var(--gold);border-radius:999px;padding:2px 9px;}
.cq-ion-note{font-size:12px;line-height:1.4;color:var(--muted);}
.cq-ion-noble{color:#7FD3E8;}
.cq-iso-wrap{display:flex;flex-direction:column;gap:6px;max-width:100%;}
.cq-iso-head{display:flex;align-items:center;gap:14px;flex-wrap:wrap;}
.cq-iso{display:inline-flex;align-items:center;gap:3px;font-family:'Cormorant Garamond',serif;
  color:var(--cc,#fff);}
.cq-iso-nums{display:flex;flex-direction:column;align-items:flex-end;justify-content:space-between;
  font-family:'Space Mono',monospace;font-size:13px;font-weight:700;line-height:1.15;
  color:#cfe0ff;min-height:40px;}
.cq-iso-sym{font-size:44px;font-weight:700;line-height:1;color:#fff;}
.cq-iso-sym sup{font-family:'Space Mono',monospace;font-size:14px;color:#cfe0ff;
  vertical-align:top;position:relative;top:-2px;margin-left:1px;}
.cq-iso-name{display:flex;flex-direction:column;gap:2px;font-size:13px;}
.cq-iso-name i{font-style:normal;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);}
.cq-iso-name b{font-weight:600;color:#fff;}
.cq-iso-sub{display:flex;flex-direction:column;gap:2px;font-size:12.5px;color:#aebbd6;}
.cq-iso-sub b{color:#e7eefb;font-weight:600;}
.cq-rtl .cq-ion,.cq-rtl .cq-iso-wrap{text-align:right;}
.cq-qdet{padding:6px 0 8px;border-bottom:1px solid #ffffff08;}
.cq-qdet summary{cursor:pointer;list-style:none;font-size:12px;letter-spacing:.08em;
  text-transform:uppercase;color:var(--gold);padding:6px 0;display:flex;align-items:center;gap:8px;
  -webkit-tap-highlight-color:transparent;}
.cq-qdet summary::-webkit-details-marker{display:none;}
.cq-qdet summary::before{content:"▸";font-size:11px;transition:transform .15s;display:inline-block;}
.cq-qdet[open] summary::before{transform:rotate(90deg);}
.cq-rtl .cq-qdet summary::before{content:"◂";}
.cq-rtl .cq-qdet[open] summary::before{transform:rotate(-90deg);}
.cq-qdet summary:focus-visible{outline:2px solid var(--gold);outline-offset:2px;border-radius:4px;}
.cq-qbox{display:flex;flex-direction:column;gap:10px;padding:4px 0 2px;}
.cq-qhint{font-size:11.5px;color:#9fb0c8;line-height:1.45;}
.cq-qrows{display:flex;flex-direction:column;gap:7px;max-width:100%;}
.cq-qrow{display:flex;align-items:flex-start;gap:8px;}
.cq-qlab{flex:none;width:30px;padding-top:8px;font-family:'Space Mono',monospace;font-size:12.5px;font-weight:700;}
.cq-qboxes{display:flex;flex-wrap:wrap;gap:3px;min-width:0;}
.cq-qcell{display:flex;flex-direction:column;align-items:center;gap:1px;}
.cq-qbox-cell{display:flex;align-items:center;justify-content:center;width:min(42px,calc((100vw - 132px) / 7));height:34px;
  border:1.5px solid;border-radius:5px;background:#ffffff06;box-sizing:border-box;padding:0;min-width:24px;font:inherit;color:inherit;}
button.cq-qbox-cell{cursor:pointer;-webkit-tap-highlight-color:transparent;}
button.cq-qbox-cell:focus-visible{outline:2px solid #fff;outline-offset:2px;}
.cq-qarrow{box-sizing:border-box;width:min(19px,calc((100vw - 132px) / 15));height:30px;display:flex;
  align-items:center;justify-content:center;font-size:17px;font-weight:700;line-height:1;
  border-radius:4px;}
.cq-qarrow.on{background:#ffffff1f;box-shadow:0 0 0 1.5px currentColor;}
.cq-qml{font-family:'Space Mono',monospace;font-size:9.5px;color:#9fb0c8;}
.cq-qread{background:#ffffff0a;border:1px solid #ffffff12;border-radius:10px;padding:9px 11px;
  display:flex;flex-direction:column;gap:6px;}
.cq-qread-title{font-size:12px;color:#cfe0ff;line-height:1.5;}
.cq-qread-tok{font-family:'Space Mono',monospace;font-size:13px;font-weight:700;}
.cq-qread-tok sup{font-size:9px;}
.cq-rtl .cq-qread{text-align:right;}
.cq-rtl .cq-qnums{justify-content:flex-end;}
.cq-qnums{display:flex;flex-wrap:wrap;gap:4px 16px;font-family:'Space Mono',monospace;font-size:14px;color:#cfe0ff;}
.cq-qnums b{color:#fff;}
.cq-qnums sub{font-size:9.5px;}
.cq-qlegend{margin:0;padding:0 0 0 16px;display:flex;flex-direction:column;gap:2px;
  font-size:11.5px;line-height:1.45;color:#9fb0c8;}
.cq-rtl .cq-qlegend{padding:0 16px 0 0;}
.cq-qrules{display:flex;flex-direction:column;gap:4px;font-size:11.5px;line-height:1.45;color:#aebbd6;}
.cq-qconv{color:#8da0c4;font-style:italic;}
.cq-rtl .cq-qbox,.cq-rtl .cq-qrules{text-align:right;}
.cq-fact{margin-top:9px;padding-top:10px;border-top:1px solid #ffffff0d;
  font-family:'Cormorant Garamond',serif;font-style:italic;font-size:17px;
  line-height:1.35;color:#e7eefb;}
.cq-fact b{font-style:normal;color:var(--gold);font-family:'Space Grotesk',sans-serif;
  font-size:12px;letter-spacing:.04em;text-transform:uppercase;}
.cq-savant{margin-top:8px;font-size:13.5px;color:#cfe0ff;line-height:1.4;}
.cq-savant-bio{margin:3px 0 0 16px;font-size:12.5px;color:var(--muted);line-height:1.45;font-weight:300;font-style:italic;}
.cq-rtl .cq-savant-bio{margin:3px 16px 0 0;text-align:right;}
.cq-danger{margin-top:8px;font-size:13px;color:#f0a58f;line-height:1.4;font-weight:500;}

/* fiche détaillée */
.cq-sheet{margin:12px 2px 0;padding:14px 15px;border-radius:14px;position:relative;z-index:1;
  background:linear-gradient(165deg,#101f44a8,#0a142e9c);
  border:1px solid #ffffff10;
  box-shadow:inset 0 1px 0 #ffffff0a;}
.cq-sheet-head{display:flex;align-items:center;justify-content:space-between;
  gap:10px;margin-bottom:12px;flex-wrap:wrap;}
.cq-sheet-title{font-family:'Cormorant Garamond',serif;font-size:21px;font-weight:600;color:#fff;}
.cq-state{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--muted);}
.cq-state-w{text-transform:capitalize;}
.cq-state i{width:9px;height:9px;border-radius:50%;display:inline-block;
  box-shadow:0 0 7px currentColor;}
.cq-sheet-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
.cq-tile{padding:9px 11px;border-radius:10px;background:#ffffff08;
  border:1px solid #ffffff0d;}
.cq-tile-lab{display:block;font-size:10px;letter-spacing:.08em;text-transform:uppercase;
  color:var(--gold);margin-bottom:3px;}
.cq-tile-val{font-family:'Space Mono',monospace;font-size:15px;color:#eaf0fb;}
.cq-tile-note{font-family:'Space Grotesk',sans-serif;font-size:11px;color:var(--muted);}
.cq-sheet-status{margin:10px 0 0;font-size:11.5px;line-height:1.45;color:var(--muted);}
.cq-meta{margin:8px 0 0;font-size:12px;line-height:1.45;color:var(--muted);}
.cq-meta>summary{cursor:pointer;min-height:28px;display:flex;align-items:center;color:var(--ink);font-weight:600;}
.cq-meta-item{border-top:1px solid #ffffff1a;padding:8px 0;}
.cq-meta-item p{margin:2px 0;}
.cq-meta-item i{font-style:normal;color:var(--ink);opacity:.85;}
.cq-meta-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 10px;color:var(--ink);}
.cq-meta-def{font-style:italic;}
.cq-meta a{color:var(--gold-bright);overflow-wrap:anywhere;display:inline-block;max-width:100%;min-height:24px;padding:3px 0;line-height:18px;vertical-align:top;}
.cq-meta-date{display:inline-block;}
.cq-meta-rule{margin:6px 0 0;font-size:11px;}
.cq-disc{display:flex;flex-direction:column;gap:3px;margin-top:11px;
  padding-top:11px;border-top:1px solid #ffffff0d;font-size:13.5px;color:#cfe0ff;}

/* commandes */
.cq-controls{margin:14px 2px 0;position:relative;z-index:1;}
.cq-ctrl-line{display:flex;align-items:center;gap:9px;margin-bottom:11px;}
.cq-btn{font-family:'Space Grotesk',sans-serif;font-size:16px;font-weight:500;
  color:var(--ink);background:#15264a;border:1px solid #ffffff1c;border-radius:12px;
  padding:13px 16px;cursor:pointer;transition:transform .08s, background .15s, border-color .15s;
  min-width:52px;}
.cq-btn:hover:not(:disabled){background:#1c3160;border-color:#ffffff33;}
.cq-btn:active:not(:disabled){transform:translateY(1px) scale(.98);}
.cq-btn:disabled{opacity:.35;cursor:not-allowed;}
.cq-btn-gold{flex:1;font-weight:600;font-size:16.5px;color:#1a1304;
  background:linear-gradient(135deg,#E8C778,#d8b15a);border:none;
  box-shadow:0 4px 18px #d8b15a3a;letter-spacing:.01em;}
.cq-btn-gold:hover:not(:disabled){background:linear-gradient(135deg,#f2d488,#e0bb63);}
.cq-btn-sm{padding:8px 13px;min-width:42px;font-size:15px;}
.cq-ctrl-neutron{gap:10px;}
.cq-ctrl-lab{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);}
.cq-neutron-val{font-family:'Space Mono',monospace;font-size:17px;min-width:30px;
  text-align:center;color:#cfe0ff;}
.cq-reset{margin-inline-start:auto;min-height:28px;padding:4px 6px;background:none;border:none;color:var(--gold);
  font-size:12px;cursor:pointer;text-decoration:underline;font-family:inherit;}
.cq-slider-wrap{display:flex;align-items:center;gap:11px;margin-top:4px;}
.cq-slider{flex:1;-webkit-appearance:none;appearance:none;height:28px;border-radius:4px;
  background:linear-gradient(90deg,var(--gold),#3a4f7e) center/100% 4px no-repeat;outline:none;}
.cq-slider:focus-visible{outline:2px solid var(--gold-bright);outline-offset:2px;}
.cq-slider::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;
  border-radius:50%;background:#fff;border:3px solid var(--gold);cursor:pointer;
  box-shadow:0 0 10px #d8b15a88;}
.cq-slider::-moz-range-thumb{width:18px;height:18px;border-radius:50%;background:#fff;
  border:3px solid var(--gold);cursor:pointer;}
.cq-slider-z{min-width:42px;text-align:right;color:var(--gold-bright);}

/* tableau périodique */
.cq-map{margin:24px 2px 0;position:relative;z-index:1;}
.cq-map-head{display:flex;align-items:baseline;justify-content:space-between;}
.cq-map-title{margin:0;font-family:'Cormorant Garamond',serif;font-weight:600;
  font-size:22px;color:#fff;}
.cq-progress{font-family:'Space Mono',monospace;font-size:12px;color:var(--gold);}
.cq-map-hint{margin:2px 0 11px;font-size:12.5px;color:var(--muted);font-weight:300;}
.cq-dz-stage{position:relative;border-radius:16px;background:radial-gradient(circle at 50% 45%,#16244f,#070d22 75%);border:1px solid #ffffff1a;margin:8px 0;overflow:hidden;}
.cq-dz-art{transition:transform .32s ease,opacity .32s ease;}
.cq-dz-stage.in .cq-dz-art{transform:scale(2.6);opacity:0;}.cq-dz-stage.out .cq-dz-art{transform:scale(.4);opacity:0;}
.cq-dz-stage.in2 .cq-dz-art{animation:cqdzIn .38s ease;}.cq-dz-stage.out2 .cq-dz-art{animation:cqdzOut .38s ease;}
@keyframes cqdzIn{from{transform:scale(.35);opacity:0}to{transform:none;opacity:1}}
@keyframes cqdzOut{from{transform:scale(2.4);opacity:0}to{transform:none;opacity:1}}
.cq-dz-art{display:block;width:100%;max-height:300px;direction:ltr;}
.cq-dz-scale{position:absolute;inset-inline-start:10px;bottom:8px;font-family:'Space Mono',monospace;font-size:11px;color:#E8C778;background:#0008;padding:2px 8px;border-radius:8px;}
.cq-dz-tags{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0;}
.cq-dz-tag{font-size:11px;padding:2px 8px;border-radius:99px;border:1px solid;}
.cq-dz-tag.obs{color:#5fd39b;border-color:#5fd39b66;}.cq-dz-tag.mod{color:#8fb6ff;border-color:#8fb6ff66;}.cq-dz-tag.simp{color:#ffb86b;border-color:#ffb86b66;}.cq-dz-tag.est{color:#e7c35a;border-color:#e7c35a66;}
.cq-dz-glu path{stroke-dasharray:5 3;animation:cqdzGlu 1.2s linear infinite;}
@keyframes cqdzGlu{to{stroke-dashoffset:-16}}
.cq-dz-sea>g{animation:cqdzSea 2.6s ease-in-out infinite;}
@keyframes cqdzSea{0%,100%{opacity:0}40%,60%{opacity:1}}
.cq-dz-sm{display:grid;grid-template-columns:2fr 2fr 1.4fr;gap:6px;margin:6px 0;}
.cq-dz-col{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;align-content:start;}
.cq-dz-col.c2{grid-template-columns:repeat(2,minmax(0,1fr));}
.cq-dz-colh{grid-column:1/-1;font-size:12px;color:#E8C778;text-align:center;}
.cq-dz-p{display:flex;flex-direction:column;align-items:center;padding:6px 2px;border-radius:10px;background:#ffffff08;border:1px solid #ffffff1a;min-width:0;text-align:center;}
.cq-dz-col.c0 .cq-dz-p{border-color:#b28cff55;}.cq-dz-col.c1 .cq-dz-p{border-color:#5fd39b55;}.cq-dz-col.c2 .cq-dz-p{border-color:#ffb86b55;}
.cq-dz-sym{font-family:'Space Grotesk',sans-serif;font-size:20px;font-weight:700;color:#fff;line-height:1.25;}
.cq-dz-nm{font-size:10px;line-height:1.2;color:#c9d3ea;max-width:100%;text-align:center;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:break-word;}
.cq-dz-v{font-family:'Space Mono',monospace;font-size:9px;color:#9fb0d0;}
.cq-dz-tbl{overflow-x:auto;}.cq-dz-tbl table{width:100%;border-collapse:collapse;font-size:12px;}
.cq-dz-tbl th,.cq-dz-tbl td{border-bottom:1px solid #ffffff1a;padding:6px;text-align:start;vertical-align:top;}
.cq-dz-tbl th{color:#E8C778;font-weight:600;}
@media (max-width:560px){.cq-dz-sm{grid-template-columns:1fr;}.cq-dz-col.c2{grid-template-columns:repeat(3,minmax(0,1fr));}}
@media (prefers-reduced-motion:reduce){.cq-dz-art,.cq-dz-glu path,.cq-dz-sea>g{animation:none!important;transition:none!important;}}
/* affichage classe (vidéoprojecteur) */
/* l'agrandissement n'a de sens que sur un grand écran projeté ; sur téléphone il écrasait la mise en page */
@media (min-width:900px){html.cq-class .cq-root{zoom:1.25;}}
html.cq-class .cq-root{padding-top:44px;}
html.cq-class .cq-actions,html.cq-class .cq-lede,html.cq-class .cq-support,html.cq-class .cq-contact,html.cq-class .cq-footer,html.cq-class .cq-carnet,html.cq-class .cq-sp-hint,html.cq-class .cq-resume{display:none!important;}
html.cq-class .cq-root{--muted:#cbd7ec;}
html.cq-class.cq-light .cq-root{--muted:#2c3a57;}
.cq-class-exit{position:absolute;top:8px;inset-inline-end:8px;z-index:60;padding:6px 12px;border-radius:999px;font:500 12px 'Space Grotesk',sans-serif;cursor:pointer;color:#E8C778;background:#0b1430e6;border:1px solid #E8C77866;}
/* défi grand écran */
.cq-cqz-open{width:100%;margin:10px 0 4px;border-color:#E8C77866!important;}
.cq-cqz-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:8px;}
.cq-cqz{background:radial-gradient(circle at 50% 0%,#16244f,#070d22 80%);border-radius:16px;padding:10px;}
.cq-cqz:fullscreen{padding:3vh 3vw;overflow:auto;}
.cq-cqz:fullscreen .cq-cqz-grid{width:min(100%,calc((100vh - 190px) * 1.75));margin:0 auto;}
.cq-cqz-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;}
.cq-cqz-q{margin:0;font-size:clamp(16px,2.4vw,34px);color:#fff;font-weight:500;}
.cq-cqz-q b{color:#E8C778;}
.cq-cqz-stats{display:flex;gap:12px;font-family:'Space Mono',monospace;font-size:clamp(12px,1.5vw,22px);color:#cbd7ec;}
.cq-cqz-stats .bad{color:#ff8a7a;}
.cq-cqz-time{color:#E8C778;}
.cq-cqz-grid{display:grid;grid-template-columns:repeat(18,minmax(0,1fr));grid-template-rows:repeat(7,auto) 8px repeat(2,auto);gap:clamp(1px,.3vw,4px);}
.cq-cqz-cell{aspect-ratio:1;min-width:0;padding:0;border-radius:clamp(2px,.4vw,7px);border:1px solid #ffffff22;background:#ffffff0d;color:#dfe6f5;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Space Grotesk',sans-serif;line-height:1;}
.cq-cqz-cell b{font-size:clamp(8px,1.6vw,28px);font-weight:600;}
.cq-cqz-cell small{font-size:clamp(5px,.7vw,12px);opacity:.6;}
.cq-cqz-cell.on{background:var(--c);border-color:#fff;color:#0b1020;animation:cqzOk .35s ease;}
.cq-cqz-cell.bad{background:#e85a47;color:#fff;animation:cqzBad .3s ease;}
.cq-cqz-cell.miss{outline:2px dashed var(--c);}
@keyframes cqzOk{from{transform:scale(1.35)}to{transform:none}}
@keyframes cqzBad{0%,100%{transform:none}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
.cq-cqz-done{font-size:clamp(15px,2vw,28px);color:#fff;text-align:center;margin:10px 0 4px;}
@media (prefers-reduced-motion:reduce){.cq-cqz-cell{animation:none!important;}}
/* studio enseignant */
.cq-st{max-width:640px;max-height:88vh;overflow:auto;}
.cq-st-in{background:#E8C77822;border:1px solid #E8C77866;border-radius:10px;padding:8px 10px;margin:6px 0;color:#f3e3b5;}
.cq-st-lab{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--muted);margin:8px 0;}
.cq-st-name,.cq-st-note,.cq-st-sel{font:inherit;font-size:14px;color:var(--ink);background:#ffffff0d;border:1px solid #ffffff22;border-radius:8px;padding:7px 9px;}
.cq-st-note{width:100%;resize:vertical;font-size:13px;margin-top:4px;}
.cq-st-list{list-style:none;padding:0;margin:8px 0;display:flex;flex-direction:column;gap:8px;}
.cq-st-step{background:#ffffff08;border:1px solid #ffffff18;border-radius:12px;padding:8px;}
.cq-st-row{display:flex;align-items:center;gap:6px;}
.cq-st-n{font-family:'Space Mono',monospace;color:#E8C778;min-width:22px;}
.cq-st-label{flex:1;min-width:0;font-size:14px;}
.cq-st-empty{color:var(--muted);font-size:13px;}
.cq-st-msg{font-size:12.5px;color:#9FE6F5;word-break:break-all;}
.cq-stp{position:fixed;left:50%;transform:translateX(-50%);bottom:10px;z-index:55;width:min(760px,94vw);display:flex;flex-direction:column;gap:6px;}
.cq-stp-note{margin:0;padding:10px 14px;border-radius:14px;background:#0b1430f0;border:1px solid #E8C77866;color:#fff;font-size:clamp(15px,1.8vw,24px);box-shadow:0 6px 24px #0008;}
.cq-stp-bar{display:flex;align-items:center;gap:6px;padding:6px;border-radius:999px;background:#0b1430f0;border:1px solid #ffffff2a;box-shadow:0 6px 24px #0008;}
.cq-stp-mid{flex:1;min-width:0;font-size:13px;color:#dfe6f5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.cq-stp-mid b{color:#E8C778;margin-inline-end:6px;}
body.cq-has-stbar{padding-bottom:130px;}
@media (max-width:620px){.cq-stp-bar{flex-wrap:wrap;border-radius:16px;justify-content:center;}.cq-stp-mid{flex:1 1 100%;white-space:normal;text-align:center;padding:2px 6px 0;}}   /* petit écran : libellé entier sur sa propre ligne */
.cq-stp-next{color:#1a1304!important;background:linear-gradient(135deg,#E8C778,#d8b15a)!important;border-color:transparent!important;font-weight:600;}
/* spectres */
.cq-spc-els{flex-wrap:wrap;}
.cq-spc-els .cq-orb-btn small{opacity:.7;}
.cq-spc-box{background:#070d22;border-radius:12px;padding:8px 10px;margin:8px 0;border:1px solid #ffffff1a;}
.cq-spc-lab{margin:2px 0 4px;font-size:11.5px;color:#9fb0c8;}
.cq-spc-strip{display:block;width:100%;height:auto;direction:ltr;}
.cq-spc-dot{display:inline-block;width:11px;height:11px;border-radius:50%;vertical-align:middle;margin:0 3px;box-shadow:0 0 6px currentColor;}
.cq-spc-lv{display:block;width:100%;max-width:420px;margin:6px auto;background:#070d22;border-radius:12px;}
.cq-spc-bad{border-color:#e85a47!important;color:#ff8a7a!important;}
/* carnet imprimable */
.cq-cn-sep{border-top:1px solid #ffffff1a;margin-top:10px;padding-top:10px;}
.cq-cn-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
/* accessibilité : zones tactiles des curseurs */
.cq-root input[type=range]:not(.cq-slider){min-height:26px;}
.cq-carnet-h{min-height:32px;}
.cq-cell.is-active .cq-cell-mass,.cq-cell.is-active .cq-cell-z{color:#ffffff;opacity:1;}
@supports (width:1cqw){
  .cq-qrows{container-type:inline-size;}
  .cq-qbox-cell{width:min(42px,calc((100cqw - 62px) / 7));}
  .cq-qarrow{width:min(19px,calc((100cqw - 62px) / 15));}
}
.cq-lazy{min-height:140px;display:flex;align-items:center;justify-content:center;}
.cq-lazy-dot{width:28px;height:28px;border-radius:50%;border:3px solid #ffffff22;border-top-color:var(--gold-bright);animation:cqspin 1s linear infinite;}
@keyframes cqspin{to{transform:rotate(360deg)}}
.cq-ho-view{position:relative;max-width:360px;margin:8px auto;}
.cq-ho-view[hidden]{display:none;}
.cq-ho-3d{width:100%;max-width:420px;aspect-ratio:1;margin:8px auto;border-radius:12px;background:radial-gradient(#101c44,#050a1c);}
.cq-ho-cv{display:block;width:100%;aspect-ratio:1;border-radius:12px;image-rendering:auto;background:#000;}
.cq-ho-lab{position:absolute;left:10px;top:8px;color:#fff;font-size:14px;text-shadow:0 1px 3px #000;}
.cq-ho-axis{position:absolute;right:10px;top:8px;color:#ffffffaa;font-size:12px;}
.cq-pt-view{position:relative;overflow:hidden;touch-action:pan-y;border-radius:12px;user-select:none;-webkit-user-select:none;}
.cq-pt-view.is-zoomed{touch-action:none;background:#ffffff06;box-shadow:inset 0 0 0 1px #ffffff14;}
.cq-pt-prop select{min-width:0;max-width:100%;}
.cq-pt-view.is-zoomed.is-panx{touch-action:pan-y;}
.cq-ptable{position:absolute;left:0;top:0;transform-origin:0 0;display:grid;grid-template-columns:20px repeat(18,46px);
  grid-template-rows:20px repeat(7,46px) 14px repeat(2,46px);gap:4px;width:max-content;padding:2px;}
.cq-pt-lab{display:flex;align-items:center;justify-content:center;font-family:'Space Mono',monospace;font-size:10px;color:var(--muted);opacity:.85;}
.cq-pt-fref{display:flex;align-items:center;justify-content:center;font-family:'Space Mono',monospace;font-size:8px;color:var(--muted);border:1px dashed #ffffff26;border-radius:7px;}
.pt-l0 .cq-cell-head,.pt-l0 .cq-cell-radio,.pt-l0 .cq-pt-fref{visibility:hidden;}
.pt-l0 .cq-cell-sym{font-size:20px;}
.pt-l1 .cq-cell-mass{visibility:hidden;}
.pt-l1 .cq-cell-sym{font-size:18px;}
.cq-cell.is-dim{opacity:.18;filter:saturate(.3);}
.cq-cell.is-heat{background:var(--cc);border-color:color-mix(in srgb,var(--cc) 70%,#fff);}
.cq-cell.is-heat.is-light .cq-cell-sym,.cq-cell.is-heat.is-light .cq-cell-head,.cq-cell.is-heat.is-light .cq-cell-val{color:#0b1430;}
.cq-cell.is-na{background:repeating-linear-gradient(45deg,#1b2442 0 4px,#232e52 4px 8px);border-color:#ffffff1c;}
.cq-cell.is-est{border-style:dashed;border-color:#ffffffb0;}
.cq-cell.is-est.is-light{border-color:#0b1430c0;}
.cq-cell-est,.cq-cell-tag{position:absolute;bottom:2px;left:4px;font-size:9px;font-weight:700;line-height:1;color:inherit;opacity:.9;}
.cq-cell.is-heat .cq-cell-est,.cq-cell.is-heat .cq-cell-tag{color:#fff;}
.cq-cell.is-heat.is-light .cq-cell-est,.cq-cell.is-heat.is-light .cq-cell-tag{color:#0b1430;}
.cq-pt-vals .cq-cell-mass{visibility:hidden;}
.cq-cell-val{position:absolute;left:0;right:0;bottom:1px;text-align:center;font-size:8.5px;font-weight:700;line-height:1;white-space:nowrap;}
.cq-pt-vals .cq-cell-sym{transform:translateY(-5px);}
.cq-pt-vals .cq-cell-radio{display:none;}
.cq-leg-item i.cq-leg-na{background:repeating-linear-gradient(45deg,#1b2442 0 2px,#3a4570 2px 4px);}
.cq-leg-item i.cq-leg-est{background:#3a4468;border:1px dashed #ffffffb0;}
.cq-leg-tag{font-size:10px;}
.cq-cmp-pick{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 10px;align-items:center;}
.cq-cmp-slot{display:inline-flex;align-items:center;gap:6px;max-width:100%;}
.cq-cmp-slot>i{width:12px;height:12px;border-radius:50%;flex:none;}
.cq-cmp-slot select{min-height:32px;max-width:min(230px,70vw);font:inherit;font-size:13.5px;}
.cq-cmp-x{min-width:32px;min-height:32px;border-radius:8px;border:1px solid #ffffff2a;background:transparent;color:inherit;font-size:16px;cursor:pointer;}
.cq-cmp-wrap{overflow-x:auto;margin:6px 0;}
.cq-cmp-tab{border-collapse:collapse;font-size:12.5px;min-width:100%;}
.cq-cmp-tab th,.cq-cmp-tab td{padding:6px 8px;border-bottom:1px solid #ffffff14;text-align:start;vertical-align:top;}
.cq-cmp-tab thead th{white-space:nowrap;}
.cq-cmp-tab tbody th{font-weight:500;color:var(--muted);min-width:110px;}
.cq-cmp-tab td{white-space:nowrap;}
.cq-cmp-cfg{white-space:normal!important;min-width:110px;}
.cq-cmp-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-inline-end:5px;}
.cq-cmp-note{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--muted);margin:8px 0;}
.cq-cmp-note input{min-height:32px;font:inherit;font-size:13.5px;padding:4px 8px;border-radius:8px;border:1px solid #ffffff2a;background:#0e1838;color:#e6ecf8;max-width:100%;}
.cq-cmp-hi{color:#7ee0a1;}.cq-cmp-lo{color:#ff8a5c;}
.cq-hi-ms{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;}
.cq-hi-count{font-size:14px;margin:6px 0;}
.cq-hi-grid{display:grid;grid-template-columns:repeat(18,minmax(0,1fr));grid-template-rows:repeat(7,auto) 6px repeat(2,auto);gap:2px;max-width:640px;margin:6px 0;}
.cq-hi-cell{display:flex;align-items:center;justify-content:center;aspect-ratio:1;font-size:clamp(7px,1.6vw,11px);border-radius:3px;border:1px dashed #ffffff26;color:#ffffff40;line-height:1;overflow:hidden;}
.cq-hi-cell.k{background:#285fbd;border:1px solid #5fb4ff;color:#fff;}
.cq-hi-cell.h{background:#ffc94d;border-color:#ffe39a;color:#1a1200;font-weight:700;}
.cq-hi-grid .cq-hi-cell:not(.k).h{background:transparent;border:1.5px solid #ffc94d;color:#ffc94d;}
.cq-hi-leg{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:var(--muted);margin:4px 0 8px;}
.cq-hi-leg span{display:inline-flex;align-items:center;gap:5px;}
.cq-hi-leg i{display:inline-block;width:12px;height:12px;aspect-ratio:auto;}
.cq-hi-src ul{list-style:none;margin:0 0 6px;padding:0;display:grid;gap:6px;font-size:11.5px;}
.cq-hi-src li{display:block;text-align:start;}
.cq-hi-src a{color:#9fd0ff;display:inline-block;padding:5px 0;overflow-wrap:anywhere;}
.cq-hi-nb{border:1px solid #ffffff1a;border-radius:10px;padding:6px 10px;margin:8px 0;display:grid;gap:6px;}
.cq-hi-nb legend{font-size:12.5px;color:var(--muted);padding:0 4px;}
.cq-hi-nb label{display:flex;align-items:center;gap:6px;min-height:32px;font-size:14px;}
.cq-hi-nb label.off{opacity:.55;}
.cq-hi-nb input{width:18px;height:18px;}
.cq-hi-tab th,.cq-hi-tab td{white-space:normal!important;min-width:0!important;overflow-wrap:anywhere;hyphens:auto;}
.cq-hi-tab thead th{font-size:11.5px;}
.cq-hi-tab th small{display:block;font-weight:400;color:var(--muted);}
.cq-hi-tab td small{color:var(--muted);display:block;}
.cq-hi-tab{min-width:0!important;width:100%;table-layout:fixed;}
.cq-hi-na{color:var(--muted);font-style:italic;white-space:normal!important;}
.cq-ph-marks{list-style:none;margin:6px 0;padding:0;font-size:12.5px;display:grid;gap:2px;}
.cq-ph-marks i{font-style:normal;color:#fff;}
.cq-ph-state{display:flex;align-items:center;gap:8px;font-size:15px;margin:8px 0;}
.cq-ph-state>i{width:16px;height:16px;border-radius:50%;border:2px solid #fff;flex:none;}
.cq-tr-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:4px 0 8px;}
.cq-tr-ctl select{max-width:100%;min-height:30px;font:inherit;font-size:14px;}
.cq-tr-rule{margin:8px 0 4px;font-size:13.5px;}
.cq-tr-chart{max-width:640px;background:#0b1430;border:1px solid #ffffff1a;border-radius:12px;padding:6px;margin:6px 0;}
.cq-tr-chart svg{width:100%;height:auto;display:block;}
.cq-tr-grid{stroke:#ffffff14;}
.cq-tr-tick{fill:#9fb0d0;font-size:max(13px,calc(11px*var(--u,1)));}
.cq-tr-sym{fill:#e6ecf8;font-size:max(14px,calc(11px*var(--u,1)));font-weight:600;}
.cq-tr-seg{stroke:#5fb4ff;stroke-width:2;}
.cq-tr-seg.gap{stroke-dasharray:4 4;opacity:.6;}
.cq-tr-seg.exc{stroke:#ff8a5c;stroke-width:3;}
.cq-tr-pt{fill:#5fb4ff;stroke:#0b1430;stroke-width:1.5;}
.cq-tr-pt.est{fill:#0b1430;stroke:#5fb4ff;stroke-width:2;}
.cq-tr-gap{fill:#9fb0d0;font-size:max(13px,calc(11px*var(--u,1)));}
.cq-tr-pick{margin:4px 0;font-size:13px;}
.cq-tr-why,.cq-tr-exc{margin:10px 0;padding:10px 12px;border:1px solid #ffffff1a;border-radius:12px;font-size:13px;line-height:1.5;}
.cq-tr-whyh{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px;margin-bottom:4px;}
.cq-tr-exc ol{margin:6px 0 0;padding-inline-start:20px;}
.cq-tr-exc li{margin:4px 0;}
.cq-pt-opts{display:flex;flex-wrap:wrap;gap:6px 14px;margin:2px 0 6px;}
.cq-pt-chk{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--muted);min-height:26px;cursor:pointer;}
.cq-pt-chk input{width:16px;height:16px;margin:0;}
.cq-pt-trow{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px;}
.cq-pt-units{display:inline-flex;gap:4px;}
.cq-pt-tin{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--muted);margin:4px 0;}
.cq-pt-tin input{width:96px;background:#0e1838;color:#e6ecf8;border:1px solid #ffffff2a;border-radius:8px;padding:4px 6px;font:inherit;}
.cq-pt-prop{display:flex;align-items:center;gap:8px;margin:10px 0 4px;flex-wrap:wrap;}
.cq-pt-prop select{background:#0e1838;color:#e6ecf8;border:1px solid #ffffff2a;border-radius:8px;padding:6px 8px;font:inherit;}
.cq-pt-slider,.cq-pt-scale{margin:6px 0;}
.cq-pt-slider input,.cq-pt-scale input{width:100%;}
.cq-pt-grad{height:10px;border-radius:5px;margin-top:6px;}
.cq-pt-ends{display:flex;justify-content:space-between;font-size:11.5px;color:var(--muted);margin-top:3px;gap:8px;}
.cq-pt-ends em{font-style:normal;opacity:.8;}
.cq-pt-tools{display:flex;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;}
.cq-pt-tools .cq-zoom-btn:disabled{opacity:.35;}
.cq-pt-help{font-size:11.5px;color:var(--muted);flex:1;min-width:160px;}
.cq-pt-mini{position:relative;flex:none;direction:ltr;width:120px;height:64px;background:#0a142ee6;border:1px solid #ffffff30;border-radius:6px;cursor:pointer;}
.cq-pt-mini i{position:absolute;width:5px;height:5px;border-radius:1px;opacity:.85;}
.cq-pt-mini i.on{outline:1.5px solid #fff;}
.cq-pt-mini b{position:absolute;border:1.5px solid var(--gold-bright);border-radius:2px;pointer-events:none;}
.cq-pt-note{margin:8px 0 0;font-size:11.5px;color:var(--muted);}
button.cq-leg-item{background:none;border:1px solid transparent;border-radius:8px;padding:3px 6px;min-height:26px;min-width:30px;justify-content:center;font:inherit;font-size:11px;color:var(--muted);cursor:pointer;}
button.cq-leg-item.on{border-color:var(--gold-bright);color:#fff;}
.cq-cell{position:relative;border-radius:7px;cursor:pointer;padding:3px 4px 4px;
  background:#1a2f5c;border:1px solid var(--cc);
  background:color-mix(in srgb,var(--cc) 42%,#0a142e);
  border:1px solid color-mix(in srgb,var(--cc) 72%,transparent);
  display:flex;flex-direction:column;align-items:stretch;justify-content:space-between;
  transition:transform .1s, box-shadow .15s;color:#f3f7ff;}
.cq-cell:hover{transform:translateY(-2px);
  background:#25427d;box-shadow:0 4px 14px #00000066;
  background:color-mix(in srgb,var(--cc) 55%,#0a142e);
  box-shadow:0 4px 14px color-mix(in srgb,var(--cc) 55%,transparent);}
.cq-cell.is-active{border-color:var(--gold-bright);
  box-shadow:0 0 0 2px var(--gold-bright),0 0 16px #e8c77866;
  background:#2d4f94;
  background:color-mix(in srgb,var(--cc) 62%,#0a142e);transform:translateY(-2px);}
.cq-cell-head{display:flex;align-items:center;justify-content:space-between;
  font-family:'Space Mono',monospace;line-height:1;}
.cq-cell-z{font-size:9px;font-weight:700;opacity:.95;}
.cq-cell-mass{font-size:7.5px;opacity:.72;}
.cq-cell-sym{font-size:16px;font-weight:700;line-height:1;color:#fff;text-align:center;
  text-shadow:0 1px 2px #00000055;margin-bottom:1px;}
.cq-legend{display:flex;flex-wrap:wrap;gap:8px 13px;margin-top:13px;}
.cq-leg-item{display:flex;align-items:center;gap:5px;font-size:11px;color:var(--muted);}
.cq-leg-item i{width:10px;height:10px;border-radius:3px;display:inline-block;flex:none;}

/* footer */
.cq-footer{margin-top:28px;padding-top:16px;border-top:1px solid #ffffff12;
  text-align:center;position:relative;z-index:1;}
.cq-foot-brand{font-size:12px;color:var(--muted);letter-spacing:.03em;}
.cq-foot-sdg{margin-top:5px;font-family:'Cormorant Garamond',serif;font-style:italic;
  font-size:15px;color:var(--gold);}
.cq-foot-priv{display:inline-block;margin-top:8px;padding:6px 10px;font-size:12px;color:var(--muted);
  text-decoration:underline;text-underline-offset:3px;}
.cq-foot-priv:hover{color:var(--gold-bright);}

:focus-visible{outline:2px solid var(--gold-bright);outline-offset:2px;border-radius:6px;}

/* GRAND ÉCRAN / PAYSAGE : remplir l'écran, deux colonnes, tableau pleine largeur.
   Se déclenche dès 700px de large, OU dès qu'on est en paysage (≥560px) —
   ce qui couvre les téléphones tournés à l'horizontale. */
@media (min-width:700px), (orientation:landscape) and (min-width:560px){
  .cq-root{max-width:min(1600px,96vw);padding:24px clamp(16px,3vw,46px) 50px;}
  .cq-actions{justify-content:flex-start;}
  .cq-cols{flex-direction:row;gap:clamp(16px,2.4vw,34px);align-items:flex-start;}
  .cq-left{flex:1.05;}
  .cq-right{flex:1;}
  .cq-atom{max-height:58vh;}
  .cq-id,.cq-counts,.cq-info,.cq-sheet,.cq-controls,.cq-atom-controls,.cq-sub-legend{margin-left:0;margin-right:0;}
}

/* PAYSAGE COURT (téléphone tourné) : compacter la hauteur pour tout voir */
@media (orientation:landscape) and (max-height:560px){
  .cq-root{padding-top:12px;}
  .cq-lede{display:none;}
  .cq-atom{max-height:78vh;}
}

@media (max-width:420px){
  .cq-title{font-size:26px;}
  .cq-id-sym{font-size:44px;min-width:54px;}
}
@media (prefers-reduced-motion:reduce){
  .cq-nucleus,.cq-atom{animation:none!important;}
}

/* bascule de langue */
.cq-head-txt{flex:1 1 120px;min-width:120px;}
/* sur un écran étroit (ou agrandi), le sélecteur de langue passe à la ligne au lieu d'écraser le titre */
.cq-header{flex-wrap:wrap;row-gap:8px;}
.cq-head-ctl{display:flex;align-items:center;gap:13px;flex:none;margin-inline-start:auto;}
.cq-theme-btn{flex:none;min-height:28px;background:#ffffff0d;border:1px solid #ffffff1a;font-size:15px;line-height:1;min-width:34px;}
.cq-lang{display:flex;gap:4px;flex:none;background:#ffffff0d;border:1px solid #ffffff1a;
  border-radius:10px;padding:3px;}
.cq-lang-btn{min-width:28px;padding:5px 9px;border-radius:7px;font-family:'Space Grotesk',sans-serif;
  font-size:12px;font-weight:600;letter-spacing:.04em;color:var(--muted);cursor:pointer;
  background:transparent;border:none;transition:all .15s;}
.cq-lang-btn.on{color:#1a1304;background:linear-gradient(135deg,#E8C778,#d8b15a);
  box-shadow:0 2px 8px #d8b15a33;}
/* très petits écrans (320 px) : l'en-tête reste sur une ligne propre, sans chevauchement avec la bascule de langue */
@media (max-width:359px){
  .cq-header{gap:9px;}
  .cq-logo{width:36px;height:36px;font-size:20px;}
  .cq-title{font-size:23px;}
  .cq-eyebrow{font-size:10px;letter-spacing:.09em;}
  .cq-lang-btn{padding:5px 7px;}
}

/* contact */
.cq-contact{margin:26px 2px 0;padding:16px 18px;border-radius:16px;position:relative;z-index:1;
  text-align:center;background:linear-gradient(160deg,#16264e55,#0c193866);
  border:1px solid #ffffff14;}
.cq-contact-title{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:19px;color:#fff;}
.cq-contact-line{font-size:13px;color:var(--muted);margin:3px 0 11px;font-weight:300;}
.cq-contact-links{display:flex;flex-wrap:wrap;gap:9px 14px;justify-content:center;}
.cq-contact-link{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:10px;
  font-size:13.5px;font-weight:500;color:var(--gold-bright);text-decoration:none;
  background:#ffffff0d;border:1px solid #d8b15a33;transition:all .15s;}
.cq-contact-link:hover{background:#d8b15a22;border-color:#d8b15a66;}

/* SOUTIEN — trois logos toujours sur une seule ligne, carte du numéro soignée */
.cq-support{margin:26px 2px 0;padding:22px 16px 20px;border-radius:20px;position:relative;z-index:1;
  text-align:center;border:1px solid #E8C77838;
  background:linear-gradient(160deg,#1c2a54,#0c1938);
  background:radial-gradient(120% 90% at 50% -25%,#e8c77826,transparent 60%),linear-gradient(160deg,#1c2a54,#0c1938);
  box-shadow:0 18px 40px -22px #000c,inset 0 1px 0 #ffffff12;}
.cq-support-heart{width:42px;height:42px;margin:0 auto 9px;border-radius:50%;display:flex;align-items:center;
  justify-content:center;color:#1a1304;background:linear-gradient(135deg,#F2D98D,#d8b15a);
  box-shadow:0 8px 22px -8px #E8C778aa;}
.cq-support-heart .cq-ico{fill:currentColor;stroke:currentColor;}
.cq-support-title{text-wrap:balance;font-family:'Cormorant Garamond',serif;font-weight:600;font-size:25px;line-height:1.15;
  color:var(--gold-bright);margin:0;}
.cq-support-text{font-size:13.5px;line-height:1.6;color:#d7def0;font-weight:300;margin:8px auto 0;max-width:480px;}
.cq-support-toggle{display:inline-flex;align-items:center;gap:9px;margin:16px auto 2px;padding:10px 18px;border-radius:999px;cursor:pointer;
  font-family:'Space Grotesk',sans-serif;font-size:13.5px;font-weight:500;color:#f3e3b5;background:#e8c77814;border:1px solid #E8C77855;
  transition:background .2s,border-color .2s;max-width:100%;text-wrap:balance;}
.cq-support-toggle:hover{background:#e8c77824;border-color:#E8C778aa;}
.cq-support-toggle:focus-visible{outline:2px solid #E8C778;outline-offset:3px;}
.cq-support-chev{display:inline-block;transition:transform .25s;font-size:12px;}
.cq-support-toggle.open .cq-support-chev{transform:rotate(180deg);}
.cq-support-ways{animation:cqWaysIn .3s ease-out;}
@keyframes cqWaysIn{from{opacity:0;transform:translateY(-6px);}to{opacity:1;transform:none;}}
.cq-support-pick{display:flex;align-items:center;gap:12px;max-width:400px;margin:18px auto 12px;
  font-size:12.5px;color:var(--muted);font-weight:400;}
.cq-support-pick::before,.cq-support-pick::after{content:"";flex:1;height:1px;
  background:linear-gradient(90deg,transparent,#E8C77855);}
.cq-support-pick::after{transform:scaleX(-1);}
.cq-logo-img.cq-logo-word{display:flex;align-items:center;justify-content:center;aspect-ratio:1;color:#1a1304;font-size:13px;font-weight:700;}
.cq-support-logos{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-width:400px;margin:0 auto;}
.cq-logo-btn{display:flex;flex-direction:column;align-items:center;gap:8px;padding:13px 6px 11px;min-width:0;
  border-radius:16px;background:#ffffff0b;border:1px solid #ffffff22;cursor:pointer;font-family:inherit;
  transition:transform .15s,background .15s,border-color .15s,box-shadow .15s,opacity .15s;
  -webkit-tap-highlight-color:transparent;}
.cq-logo-btn:hover{border-color:var(--mc);background:var(--mc-soft);transform:translateY(-2px);}
.cq-logo-btn.on{border-color:var(--mc);background:var(--mc-soft);
  box-shadow:0 0 0 1px var(--mc),0 12px 26px -12px var(--mc-glow);}
.cq-support-logos.has-pick .cq-logo-btn:not(.on){opacity:.74;}
.cq-support-logos.has-pick .cq-logo-btn:not(.on):hover{opacity:1;}
.cq-logo-img{display:block;width:100%;max-width:60px;height:auto;border-radius:14px;object-fit:cover;
  background:#fff;box-shadow:0 2px 8px #00000055;}
.cq-logo-name{font-size:12.5px;font-weight:600;color:#eef2fb;max-width:100%;overflow:hidden;text-overflow:ellipsis;}
.cq-support-card{max-width:400px;min-height:58px;margin:14px auto 0;padding:14px 14px 13px;border-radius:16px;
  background:#0a143080;border:1px dashed #ffffff26;display:flex;flex-direction:column;align-items:center;
  justify-content:center;gap:9px;}
.cq-support-card.show{border:1px solid var(--mc);background:linear-gradient(180deg,var(--mc-soft),#0a1430cc 75%);
  box-shadow:0 14px 32px -18px var(--mc-glow);animation:cq-rise .22s ease-out;}
.cq-sc-hint{font-size:12.5px;color:var(--muted);font-style:italic;}
.cq-sc-head{display:flex;align-items:center;gap:9px;width:100%;}
.cq-sc-logo{border-radius:8px;background:#fff;flex:none;}
.cq-sc-name{flex:1;min-width:0;text-align:start;font-weight:600;font-size:14px;color:#fff;}
.cq-sc-hide{background:none;border:none;color:var(--muted);font-family:inherit;font-size:12px;cursor:pointer;
  text-decoration:underline;padding:6px 4px;}
.cq-sc-num{font-family:'Space Mono','Courier New',monospace;font-size:clamp(15px,4.9vw,25px);font-weight:700;
  color:var(--gold-bright);letter-spacing:.05em;background:none;border:none;cursor:pointer;padding:2px 6px;
  max-width:100%;white-space:nowrap;}
.cq-sc-copy{display:inline-flex;align-items:center;gap:7px;min-height:42px;padding:0 18px;border-radius:12px;
  font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;color:#1a1304;border:none;
  background:linear-gradient(135deg,#E8C778,#d8b15a);box-shadow:0 6px 16px -8px #E8C778aa;transition:filter .15s;}
.cq-sc-copy:hover{filter:brightness(1.06);}
.cq-sc-copy.done{background:linear-gradient(135deg,#8be3a8,#4fc27a);}
.cq-sc-how{font-size:12.5px;line-height:1.5;color:#cbd6ee;font-weight:300;}
.cq-support-thanks{text-wrap:balance;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:16px;
  color:#cdab63;margin-top:16px;}

/* BARRE D'ACTIONS · BANDEAU · RECHERCHE */
.cq-act-on{border-color:#E8C77888!important;}
.cq-au-card{max-width:460px;}
.cq-ex-card{max-width:560px;}
.cq-pf-card{max-width:560px;}.cq-pf-list{display:grid;gap:8px;margin:10px 0;}.cq-pf-opt{display:grid;gap:2px;text-align:start;padding:10px 12px;border-radius:12px;border:1px solid #ffffff26;background:#ffffff08;color:inherit;font:inherit;cursor:pointer;min-height:44px;}
.cq-pf-opt.on{border-color:#E8C778;background:#E8C77818;}.cq-pf-opt:disabled{opacity:.55;cursor:default;}.cq-pf-opt span{font-size:.9em;opacity:.85;}.cq-pf-rw{margin-top:6px;}
.cq-qs{margin:10px 0;}.cq-qs-day{border:1px solid #E8C77866;border-radius:12px;padding:8px 10px;margin:8px 0;display:grid;gap:4px;}
.cq-qs-m{border:1px solid #ffffff1f;border-radius:12px;padding:8px 10px;margin:8px 0;}.cq-qs-m.ok{border-color:#5fd39b88;}.cq-qs-m p{margin:2px 0;}
.cq-qs-m ul{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:4px;}.cq-qs-m li{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:baseline;font-size:.94em;}.cq-qs-m li.ok{opacity:.8;}.cq-qs-ic{flex:none;width:1.1em;}.cq-qs-m li.ok .cq-qs-ic{color:#5fd39b;}
.cq-qs-lb{flex:1 1 12em;min-width:0;}
.cq-qs-toast{bottom:84px;}
.cq-pf-gems{border:1px dashed #E8C778;border-radius:12px;padding:8px 10px;margin:8px 0;}
.cq-ws-species{border:1px solid #ffffff1f;border-radius:12px;padding:8px 10px;margin:6px 0;}
.cq-ws-species .cq-link-chip.on{border-color:#E8C778;background:#ffffff12;}
.cq-ws-qty{display:inline-flex;gap:6px;align-items:center;}
.cq-ws-qty select{min-height:36px;border-radius:9px;}
.cq-ws-clr{border-color:#ff8a65!important;color:#ffb199!important;}
.cq-sr-btn,.cq-lx-btn{font-size:15px;}
.cq-cx-stage{position:relative;width:100%;height:min(78vw,420px);border-radius:12px;border:1px solid #8d9bb8;background:radial-gradient(circle at 50% 40%,#16224a,#070d22);overflow:hidden;touch-action:none;}
.cq-cx-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;margin:0;font-size:13px;opacity:.8;}
.cq-cx-row{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0;}.cq-cx-row .cq-orb-btn{min-height:36px;font-size:12.5px;}.cq-cx-ctl{display:grid;gap:6px;margin:8px 0;font-size:13px;}
.cq-cx-chk{display:flex;align-items:center;gap:8px;min-height:36px;font-size:13.5px;cursor:pointer;}.cq-cx-chk input{width:20px;height:20px;}
.cq-hs-diag{display:block;width:100%;max-width:420px;height:auto;margin:6px auto;border-radius:12px;border:1px solid #8d9bb8;background:#070d22;}
.cq-hs-log ol{margin:4px 0;padding-inline-start:20px;font-size:12.5px;display:grid;gap:6px;}.cq-hs-bal{font-family:'Space Grotesk',monospace;opacity:.85;font-size:12px;}
.cq-mt-objs{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 6px;}.cq-mt-objs .cq-orb-btn{min-height:38px;}
.cq-sb-steps{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0 10px;}.cq-sb-steps .cq-orb-btn{min-height:36px;font-size:12.5px;}.cq-sb-steps .cq-orb-btn:disabled{opacity:.4;}
.cq-sb-act,.cq-sb-next{margin:8px 0;min-height:40px;}.cq-sb-bal{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border-radius:10px;background:#050a1c;border:1px solid #8d9bb8;margin:6px 0;font-size:12.5px;}
.cq-sb-bal output{font-family:'Space Grotesk',monospace;font-size:24px;color:#7fd18b;font-variant-numeric:tabular-nums;}
.cq-sb-res{display:grid;gap:4px;margin:8px 0;}.cq-sb-row{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:5px 8px;border-radius:8px;border:1px solid #ffffff1a;font-size:13px;}.cq-sb-row b{font-weight:600;text-align:end;}
.cq-sb-warn{margin:2px 0;font-size:13px;color:#E8C778;}.cq-hy{margin:10px 0;padding:8px 12px;border:1px dashed rgba(232,199,120,.45);border-radius:12px;background:rgba(232,199,120,.05);}.cq-hy summary{min-height:24px;cursor:pointer;color:#E8C778;}.cq-hy-opt{font-size:12px;opacity:.75;}.cq-hy-q{font-weight:600;margin:6px 0;}.cq-hy-why{display:block;font-size:13px;margin:8px 0;}.cq-hy-why input{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:6px 8px;border-radius:8px;border:1px solid rgba(141,155,184,.5);background:transparent;color:inherit;font:inherit;}.cq-hy-pend{margin:6px 0;font-size:13.5px;}.cq-hy-clue{margin:4px 0;color:#9AE6F5;font-size:13px;}.cq-hy-cmp .cq-sb-row b{text-align:end;}.cq-veil{margin:8px 0;padding:10px;border-radius:10px;background:rgba(141,155,184,.12);font-size:13px;text-align:center;}.cq-mode[data-mode="jeu"]{white-space:nowrap;}.cq-med-atom:focus-visible,.cq-med-bondg:focus-visible{outline:none;}.cq-med-atom:focus-visible circle:first-of-type{stroke:#E8C778;stroke-width:3;}.cq-med-bondg:focus-visible .cq-med-bond{stroke:#E8C778;}.cq-at-q{width:100%;box-sizing:border-box;padding:9px 12px;border-radius:12px;border:1px solid rgba(141,155,184,.5);background:transparent;color:inherit;font:inherit;margin:6px 0;}.cq-at-list{list-style:none;margin:0;padding:0;display:grid;gap:6px;}.cq-at-item{width:100%;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:8px 12px;border-radius:10px;border:1px solid rgba(141,155,184,.3);background:transparent;color:inherit;font:inherit;text-align:start;cursor:pointer;}.cq-at-item span{flex:1;}.cq-at-item i{font-style:normal;}.cq-at-names{display:inline-flex;flex-wrap:wrap;gap:4px;justify-content:flex-end;}.cq-at-ms{margin:4px 0;padding-inline-start:20px;}.cq-gm-board.cq-at-draw .cq-med{max-height:min(30vh,220px);}.cq-gm-cx{height:min(46vh,360px);}.cq-gm-num{min-width:2.2em;text-align:center;font-size:18px;}
.cq-gm-eq{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 4px;margin:10px 0;}.cq-gm-sp{display:inline-flex;flex-direction:column;align-items:center;gap:2px;padding:4px 6px;border:1px solid rgba(232,199,120,.3);border-radius:12px;}.cq-gm-goal bdi,.cq-gm-hint bdi,[data-gm-given] bdi{white-space:nowrap;}.cq-gm-list[hidden]{display:none;}.cq-hy-req{margin:6px 0;padding:8px 10px;border-radius:10px;background:rgba(232,199,120,.12);border:1px solid rgba(232,199,120,.45);font-size:14px;}.cq-hy-gate{margin:6px 0;font-size:13px;color:#E8C778;}.cq-hyreq-set{border:1px solid rgba(154,230,245,.25);border-radius:12px;padding:8px 12px;margin:10px 0;}.cq-hyreq-set .cq-ex-opt{display:flex;gap:8px;align-items:center;min-height:32px;}.cq-gm-tog{all:unset;box-sizing:border-box;display:flex;width:100%;min-height:44px;justify-content:space-between;align-items:center;gap:10px;cursor:pointer;}.cq-gm-tog:focus-visible{outline:2px solid #E8C778;outline-offset:3px;border-radius:8px;}.cq-gm-prog{font-size:14px;color:#9ae6f5;white-space:nowrap;font-weight:500;}.cq-gm-grp{display:inline-flex;align-items:center;gap:4px;}.cq-gm-step{display:inline-flex;align-items:center;gap:2px;}.cq-gm-f{font-size:20px;font-weight:600;}.cq-gm-plus,.cq-gm-arrow{font-size:20px;color:#E8C778;padding:0 2px;}
.cq-vh{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;}.cq-gm-sign{margin-inline-start:8px;min-width:44px;min-height:44px;font-size:18px;line-height:1;}.cq-gm-tally{border-collapse:collapse;margin:8px auto;font-size:14px;min-width:240px;}.cq-gm-tally caption{text-align:start;color:#E8C778;margin-bottom:4px;}.cq-gm-tally th,.cq-gm-tally td{padding:4px 10px;border-bottom:1px solid rgba(154,230,245,.2);text-align:center;}.cq-gm-ok{color:#7fd18b;}.cq-gm-ko{color:#ffb38a;}.cq-gm-field{display:flex;flex-direction:column;gap:4px;margin:8px 0;font-size:14px;}.cq-gm-field input{max-width:9em;padding:7px 10px;border-radius:10px;border:1px solid rgba(141,155,184,.5);background:transparent;color:inherit;font:inherit;}.cq-gm-unit{display:flex;align-items:center;gap:6px;}.cq-gm{max-width:760px;margin:0 auto;padding:4px 2px 18px;}.cq-gm-head{margin:8px 0 12px;padding:10px 12px;border:1px solid rgba(232,199,120,.35);border-radius:14px;background:rgba(232,199,120,.06);}.cq-gm-lvl{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;color:#E8C778;}.cq-gm-bar{height:8px;border-radius:6px;background:rgba(141,155,184,.25);overflow:hidden;margin:6px 0 2px;}.cq-gm-bar i{display:block;height:100%;background:linear-gradient(90deg,#E8C778,#6FD3E8);}.cq-gm-gems{margin:4px 0 0;font-size:13.5px;}.cq-gm-camp{margin:14px 0;}.cq-gm-list{list-style:none;margin:0;padding:0;display:grid;gap:8px;}.cq-gm-item{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:12px;border:1px solid rgba(141,155,184,.3);}.cq-gm-item.ok{border-color:rgba(127,209,139,.6);}.cq-gm-item.lock{opacity:.6;}.cq-gm-n{flex:0 0 30px;height:30px;border-radius:50%;display:grid;place-items:center;font-weight:700;background:rgba(111,211,232,.15);color:#6FD3E8;}.cq-gm-item.ok .cq-gm-n{background:rgba(127,209,139,.2);color:#7fd18b;}.cq-gm-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;}.cq-gm-t small{font-size:12.5px;opacity:.8;}.cq-gm-tro{font-size:12.5px;padding:4px 8px;border-radius:10px;border:1px solid rgba(141,155,184,.3);opacity:.65;}.cq-gm-tro.on{opacity:1;border-color:rgba(232,199,120,.6);}.cq-gm-goal{margin:4px 0 8px;}.cq-gm-board .cq-med{width:100%;max-height:52vh;}.cq-gm-hint{margin:6px 0;padding:6px 10px;border-inline-start:3px solid #E8C778;font-size:13.5px;}.cq-gm-err{margin:8px 0;padding:8px 12px;border-radius:12px;border:1px solid rgba(154,230,245,.45);background:rgba(154,230,245,.07);}.cq-gm-err p{margin:3px 0;}.cq-gm-win{padding:12px;border-radius:14px;border:1px solid rgba(127,209,139,.5);background:rgba(127,209,139,.06);}.cq-gm-gain{font-size:18px;font-weight:700;color:#E8C778;margin:4px 0;}.cq-sb-ok{margin:4px 0;color:#7fd18b;font-size:13px;}
.cq-sb-scene{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0;}.cq-sb-beaker{width:150px;height:auto;}.cq-sb-hydro{width:220px;max-width:100%;height:auto;}
.cq-sb-hist{margin:10px 0;font-size:13px;}.cq-sb-hist ol{margin:6px 0;padding-inline-start:20px;}.cq-mt-salt{max-width:360px;margin:0 auto;}
.cq-mt{max-width:680px;margin:0 auto;text-align:start;}.cq-mt-crumbs{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;margin:6px 0 8px;font-size:13px;}
.cq-mt-crumb{background:none;border:0;padding:4px 2px;color:#6FD3E8;cursor:pointer;font:inherit;text-decoration:underline;min-height:32px;}.cq-mt-sep{opacity:.55;}.cq-mt-back{min-height:34px;}
.cq-mt-h{margin:4px 0 6px;font-size:18px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;}.cq-mt-h4{margin:14px 0 6px;font-size:13.5px;color:#E8C778;}
.cq-mt-dot{display:inline-block;width:11px;height:11px;border-radius:50%;border:1px solid #8d9bb8;margin-inline-end:6px;vertical-align:-1px;flex:none;}
.cq-mt-stage{position:relative;border-radius:12px;overflow:hidden;border:1px solid #8d9bb8;background:#0b1430;}.cq-mt-svg{display:block;width:100%;height:auto;touch-action:none;user-select:none;}
.cq-mt-cam{position:absolute;inset-inline-end:6px;bottom:6px;display:flex;gap:4px;}.cq-mt-cam .cq-orb-btn{min-width:36px;min-height:36px;font-size:16px;background:#0b1430e6;border:1px solid #8d9bb8;color:#e6ecf8;}
.cq-mt-chips{display:flex;flex-wrap:wrap;gap:6px;}.cq-mt-chip{display:inline-flex;align-items:center;min-height:36px;max-width:100%;white-space:normal;text-align:start;}.cq-mt-el{min-height:36px;}
.cq-mt-note{font-size:12.5px;opacity:.8;font-style:italic;margin:6px 0;}.cq-mt-src{font-size:12px;opacity:.75;margin:14px 0 4px;overflow-wrap:anywhere;}.cq-mt-text,.cq-mt-intro{margin:6px 0;line-height:1.5;}.cq-mt-here{font-size:13px;margin:6px 0 0;}
.cq-mt-props{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:8px 0;font-size:13.5px;}.cq-mt-props dt{opacity:.75;}.cq-mt-props dd{margin:0;overflow-wrap:anywhere;}.cq-mt-f{white-space:nowrap;}
.cq-mt-schema{margin:6px 0;}.cq-mt-schema svg{display:block;width:100%;max-width:340px;height:auto;margin:0 auto;}.cq-mt-schema figcaption{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;justify-content:center;margin-top:4px;}
.cq-mt-lg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-inline-end:5px;}
.cq-mt-V{display:block;font-size:13.5px;}.cq-mt-V input{display:block;width:100%;margin-top:4px;}.cq-mt-q{display:grid;gap:8px;margin-top:8px;}
.cq-mt-qrow{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:10px;border:1px solid #ffffff1a;font-size:13px;}.cq-mt-why{opacity:.75;font-style:italic;}
.cq-mt-cmp{display:block;margin-top:14px;font-size:13.5px;}.cq-mt-cmp select{max-width:100%;min-height:36px;margin-inline-start:6px;}
.cq-mt-tblw{overflow-x:auto;margin-top:8px;}.cq-mt-tbl{border-collapse:collapse;width:100%;font-size:12.5px;}.cq-mt-tbl th,.cq-mt-tbl td{border:1px solid #ffffff1a;padding:5px 6px;text-align:start;vertical-align:top;overflow-wrap:anywhere;}.cq-mt-tbl tbody th{font-weight:400;opacity:.8;}
.cq-mt-atom{margin-top:12px;min-height:40px;font-family:'Space Grotesk',sans-serif;}
.cq-lx-card{max-width:620px;}.cq-lx-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;}
.cq-lx-term{font-family:'Cormorant Garamond',serif;font-size:1.7em;margin:4px 0;}.cq-lx-text{font-size:1.02em;line-height:1.6;margin:10px 0;white-space:pre-line;}
.cq-lx-text bdi{white-space:nowrap;}.cq-lx-line{display:block;}.cq-lx-line+.cq-lx-line{margin-top:6px;}
.cq-lx-fb{font-size:.9em;opacity:.85;font-style:italic;margin:6px 0;}.cq-lx-lv .cq-orb-btn{min-height:36px;}.cq-lx-empty{opacity:.55;}
.cq-lx-list{max-height:60vh;overflow:auto;}.cq-lx-meta{margin-top:12px;border-top:1px solid #ffffff1f;padding-top:8px;font-size:.92em;}.cq-lx-meta summary{cursor:pointer;}
.cq-lx-meta ul{margin:4px 0 8px;padding-inline-start:18px;}.cq-lx-st{font-weight:600;}.cq-lx-st.st-verif-auto,.cq-lx-st.st-brouillon,.cq-lx-st.st-relecture{color:#9fc3ff;}.cq-lx-st.st-relu-sci,.cq-lx-st.st-relu-peda,.cq-lx-st.st-valide-specialiste{color:#7be0a0;}
.cq-lex-link{background:none;border:0;color:inherit;padding:2px 4px;cursor:pointer;font:inherit;min-height:28px;min-width:28px;}.cq-lex-link:hover{text-decoration:underline;}
.cq-lx-open{margin-top:8px;}
.cq-modal.cq-sr-modal{align-items:flex-start;}
.cq-sr-card{max-width:640px;width:100%;margin-top:max(4vh,10px);padding-top:10px;}
.cq-sr-bar{display:flex;align-items:center;gap:8px;border-bottom:1px solid #ffffff1f;padding-bottom:8px;}
.cq-sr-in{flex:1;min-width:0;font-size:17px;padding:10px 12px;border-radius:12px;border:1px solid #ffffff2e;background:#ffffff0a;color:inherit;}
.cq-sr-in:focus{outline:2px solid #E8C778;outline-offset:1px;}
.cq-sr-empty{padding:6px 2px;}
.cq-sr-n{font-size:12px;opacity:.75;margin:8px 2px 4px;}
.cq-sr-list{list-style:none;margin:0;padding:0;max-height:min(62vh,560px);overflow:auto;}
.cq-sr-item{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:start;padding:8px 10px;border-radius:12px;border:1px solid transparent;background:none;color:inherit;font:inherit;cursor:pointer;}
.cq-sr-item.on{border-color:#E8C77899;background:#ffffff0d;}
.cq-sr-def{cursor:default;}
.cq-sr-row{display:flex;gap:6px;align-items:center;}
.cq-sr-row .cq-sr-item{flex:1;min-width:0;}
.cq-sr-add{flex:none;white-space:nowrap;}
.cq-sr-ic{flex:none;min-width:34px;height:34px;display:flex;align-items:center;justify-content:center;border-radius:9px;background:#ffffff12;font-size:15px;}
.cq-sr-txt{min-width:0;display:flex;flex-wrap:wrap;gap:2px 6px;align-items:baseline;}
.cq-sr-ty{font-style:normal;font-size:11.5px;opacity:.7;}
.cq-sr-sub{flex-basis:100%;font-size:13px;opacity:.85;overflow-wrap:anywhere;}
.cq-sr-fno{margin:8px 2px;}
.cq-sr-local{margin-top:8px;}
.cq-ex-sum{margin:4px 0 10px;color:#E8C778;}
.cq-ex-fam{margin:12px 0 4px;}
.cq-ex-famh{font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#E8C778;margin:0 0 6px;font-weight:600;}
.cq-ex-item{border:1px solid #ffffff1f;border-radius:14px;padding:10px 12px;margin:0 0 8px;background:#ffffff08;}
.cq-ex-item.on{border-color:#E8C77866;}
.cq-ex-item.done{border-color:#E8C778;background:#E8C77812;}
.cq-ex-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
.cq-ex-ico{font-size:20px;line-height:1;}
.cq-ex-t{flex:1 1 auto;min-width:0;}
.cq-ex-tiers{display:inline-flex;gap:4px;}
.cq-ex-tier{font-size:11px;min-width:24px;text-align:center;padding:2px 6px;border-radius:999px;border:1px solid #ffffff33;opacity:.7;}
.cq-ex-tier.ok{background:#E8C778;color:#14203a;border-color:#E8C778;opacity:1;font-weight:700;}
.cq-ex-item .cq-lab-bar{margin:8px 0 6px;}
.cq-ex-d{margin:0 0 2px;font-size:14px;}
.cq-ex-opt{display:flex;gap:8px;align-items:center;margin:10px 0 0;font-size:14px;cursor:pointer;}
.cq-ex-opt input{width:18px;height:18px;accent-color:#E8C778;}
.cq-ex-toast{position:fixed;top:max(12px,env(safe-area-inset-top));left:12px;right:12px;margin:0 auto;width:fit-content;z-index:60;display:flex;gap:10px;align-items:center;
  max-width:520px;padding:8px 10px 8px 14px;border-radius:999px;background:#0f1d44f2;border:1px solid #E8C778;color:#fff;font-size:14px;
  box-shadow:0 6px 24px #0008;animation:cq-ex-in .35s ease-out;}
.cq-ex-toast span{min-width:0;flex:1 1 auto;}
.cq-ex-toast .cq-anim-btn{flex:none;}
@keyframes cq-ex-in{from{opacity:0;transform:translateY(-10px);}to{opacity:1;transform:none;}}
@media (prefers-reduced-motion:reduce){.cq-ex-toast{animation:none;}}
.cq-ex-honest{margin-top:12px;border-top:1px solid #ffffff1f;padding-top:10px;}
.cq-au-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:16px;}
.cq-au-sw{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:44px;padding:8px 12px;margin:8px 0;border-radius:12px;border:1px solid #ffffff22;background:#ffffff08;color:#e8eef8;font-family:inherit;font-size:14px;cursor:pointer;}
.cq-au-sw b{font-size:12px;padding:3px 10px;border-radius:999px;background:#ffffff14;color:#9aa6bf;}
.cq-au-sw.on b{background:#E8C778;color:#1b1f2e;}
.cq-actions{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-start;margin:2px 2px 12px;position:relative;z-index:2;}
.cq-act:disabled{opacity:.42;cursor:not-allowed;filter:grayscale(.5);box-shadow:none;}
.cq-st-hint{font-size:13px;line-height:1.5;margin:8px 2px 0;padding:8px 10px;border-radius:10px;background:#ffd16614;border:1px solid #ffd16655;}
.cq-act{flex:1 1 auto;justify-content:center;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 17px;border-radius:12px;
  font-family:'Space Grotesk',sans-serif;font-size:14px;font-weight:600;cursor:pointer;color:var(--gold-bright);
  background:#ffffff0d;border:1px solid #d8b15a44;transition:background .15s,transform .15s,filter .15s;
  -webkit-tap-highlight-color:transparent;}
.cq-act:hover{background:#d8b15a22;}
.cq-act:active{transform:scale(.98);}
.cq-act-gold{color:#1a1304;background:linear-gradient(135deg,#E8C778,#d8b15a);border-color:transparent;
  box-shadow:0 6px 18px -6px rgba(232,199,120,.5);}
.cq-act-gold:hover{background:linear-gradient(135deg,#F2D98D,#e0bb63);filter:none;}
@media (min-width:700px), (orientation:landscape) and (min-width:560px){
  .cq-act{flex:0 0 auto;}   /* grand écran : boutons à leur taille naturelle, alignés à gauche comme le titre */
}
.cq-toast{position:fixed;left:12px;right:12px;bottom:16px;z-index:70;margin:0 auto;max-width:460px;
  display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;padding:11px 14px;border-radius:14px;
  background:#10355a;border:1px solid #7ee0a066;color:#dff7e8;font-size:13.5px;text-align:center;
  box-shadow:0 14px 34px -10px #000d;animation:cq-rise .22s ease-out;}
.cq-toast-update{background:#2b2410;border-color:#E8C778aa;color:#fbeab8;}
.cq-toast-btn{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 14px;border-radius:10px;
  font-family:inherit;font-size:13px;font-weight:600;cursor:pointer;color:#1a1304;border:none;
  background:linear-gradient(135deg,#E8C778,#d8b15a);}
.cq-search{position:relative;z-index:4;margin:12px 2px 12px;}
.cq-search-in{display:block;width:100%;height:46px;padding:0 14px 0 42px;border-radius:12px;color:var(--ink);
  font-family:'Space Grotesk',sans-serif;font-size:16px;font-weight:400;
  background:#ffffff0d url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239FB0C8' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='M21 21l-4.3-4.3'/%3E%3C/svg%3E") no-repeat 14px center;
  border:1px solid #ffffff22;-webkit-appearance:none;appearance:none;}
.cq-search-in::placeholder{color:#7f90b0;}
.cq-search-in:focus{outline:none;border-color:#E8C778aa;box-shadow:0 0 0 3px #E8C77833;}
.cq-rtl .cq-search-in{padding:0 42px 0 14px;background-position:right 14px center;}
.cq-search-list{position:absolute;top:100%;left:0;right:0;margin:6px 0 0;padding:6px;list-style:none;
  border-radius:14px;background:#0f1d40;border:1px solid #E8C77833;box-shadow:0 18px 40px -12px #000e;}
.cq-search-item{display:flex;align-items:center;gap:12px;width:100%;min-height:46px;padding:6px 10px;
  border-radius:10px;background:none;border:none;cursor:pointer;color:var(--ink);font-family:inherit;font-size:14.5px;text-align:start;}
.cq-search-item:hover{background:#ffffff14;}
.cq-search-item:focus-visible{background:#ffffff14;}
.cq-search-sym{width:38px;flex:none;font-family:'Cormorant Garamond',serif;font-weight:700;font-size:22px;text-align:center;}
.cq-search-name{flex:1;min-width:0;}
.cq-search-z{font-size:12.5px;color:var(--muted);}
.cq-search-none{padding:12px;font-size:13.5px;color:var(--muted);text-align:center;}

/* FENÊTRE PARTAGER · INSTALLER */
.cq-modal{position:fixed;top:0;right:0;bottom:0;left:0;z-index:80;display:flex;align-items:flex-end;
  justify-content:center;background:rgba(4,8,20,.74);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);
  animation:cq-fade .18s ease-out;}
.cq-modal-card{width:100%;max-width:520px;max-height:92vh;overflow-y:auto;-webkit-overflow-scrolling:touch;
  overscroll-behavior:contain;outline:none;padding:14px 18px 22px;
  background:linear-gradient(170deg,#16264e,#0b1632);border:1px solid #E8C77833;border-bottom:none;
  border-radius:22px 22px 0 0;box-shadow:0 -18px 60px #000a;animation:cq-rise .24s ease-out;}
@supports (padding:max(0px)){
  .cq-modal-card{max-height:92vh;padding-bottom:max(22px,calc(env(safe-area-inset-bottom) + 14px));}
}
@supports (height:100dvh){ .cq-modal-card{max-height:92dvh;} }
@media (min-width:640px){
  .cq-modal{align-items:center;padding:20px;}
  .cq-modal-card{border-radius:22px;border-bottom:1px solid #E8C77833;max-height:88vh;}
}
.cq-modal-top{display:flex;align-items:center;gap:10px;margin-bottom:14px;}
.cq-tabs{flex:1;display:flex;gap:4px;padding:4px;border-radius:13px;background:#ffffff0d;border:1px solid #ffffff1a;}
.cq-tab{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:40px;border-radius:10px;
  font-family:'Space Grotesk',sans-serif;font-size:13.5px;font-weight:600;color:var(--muted);cursor:pointer;
  background:transparent;border:none;transition:all .15s;}
.cq-tab.on{color:#1a1304;background:linear-gradient(135deg,#E8C778,#d8b15a);box-shadow:0 2px 10px #d8b15a44;}
.cq-modal-x{flex:none;width:42px;height:42px;border-radius:50%;font-size:24px;line-height:1;color:#dfe7f5;
  cursor:pointer;background:#ffffff10;border:1px solid #ffffff22;}
.cq-modal-x:hover{background:#ffffff22;}
.cq-modal-body{text-align:center;}
.cq-modal-title{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:25px;line-height:1.15;
  color:var(--gold-bright);margin:0 0 12px;}
.cq-modal-intro{font-size:13.5px;line-height:1.55;color:#d7def0;font-weight:300;margin:-4px 0 12px;}
.cq-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:14px;}
.cq-chip{min-height:38px;padding:0 14px;border-radius:999px;font-family:'Space Grotesk',sans-serif;font-size:13px;
  font-weight:600;color:var(--muted);cursor:pointer;background:#ffffff0d;border:1px solid #ffffff22;transition:all .15s;}
.cq-chip.on{color:#1a1304;background:linear-gradient(135deg,#E8C778,#d8b15a);border-color:transparent;}
.cq-qr-tile{display:table;margin:0 auto;padding:10px;border-radius:20px;background:#fff;
  box-shadow:0 0 0 3px #E8C77866,0 18px 40px -14px #000d;}
.cq-qr{display:block;max-width:none;}
.cq-qr-scan{font-size:14px;font-weight:500;color:#eaf0fb;margin:13px 0 8px;}
.cq-link-box{display:block;margin:0 auto;max-width:100%;padding:8px 11px;border-radius:10px;background:#00000040;
  border:1px solid #ffffff18;color:#cfe0ff;font-family:'Space Mono','Courier New',monospace;font-size:11.5px;
  line-height:1.45;word-break:break-all;text-align:center;-webkit-user-select:all;user-select:all;}
.cq-qr-note{font-size:12px;line-height:1.5;color:var(--muted);margin:9px 0 14px;}
.cq-share-grid{display:block;}
/* ordinateur / tablette : QR à gauche, actions à droite — tout tient dans la fenêtre sans défiler */
@media (min-width:760px){
  .cq-modal-card--share{max-width:780px;}
  .cq-share-grid{display:grid;grid-template-columns:260px minmax(0,1fr);gap:30px;align-items:center;}
  .cq-share-qr{padding-top:2px;}
  .cq-share-acts .cq-link-box{margin-top:0;}
}
.cq-share-row{display:flex;gap:10px;margin-bottom:10px;}
.cq-mb{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 14px;
  border-radius:12px;font-family:'Space Grotesk',sans-serif;font-size:14px;font-weight:600;color:var(--ink);
  cursor:pointer;background:#ffffff12;border:1px solid #ffffff2e;transition:filter .15s,transform .15s,background .15s;}
.cq-mb:hover:not(:disabled){background:#ffffff1f;}
.cq-mb:active:not(:disabled){transform:scale(.98);}
.cq-mb:disabled{opacity:.55;cursor:progress;}
.cq-mb-gold{color:#1a1304;background:linear-gradient(135deg,#E8C778,#d8b15a);border-color:transparent;}
.cq-mb-gold:hover:not(:disabled){background:linear-gradient(135deg,#F2D98D,#e0bb63);}
.cq-mb-gold.done{background:linear-gradient(135deg,#8be3a8,#4fc27a);}
.cq-mb-wide{display:flex;width:100%;margin-top:10px;}
.cq-net-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}
.cq-net{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;border-radius:12px;
  font-family:'Space Grotesk',sans-serif;font-size:14px;font-weight:600;color:#fff;cursor:pointer;
  background:#ffffff10;border:1px solid var(--nc);transition:background .15s;}
.cq-net b{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;
  background:#fff;color:#1877F2;font-size:13px;line-height:1;font-family:Arial,sans-serif;}
.cq-net-wa{--nc:#25D366;} .cq-net-wa:hover{background:#25D36630;}
.cq-net-tg{--nc:#2AABEE;} .cq-net-tg:hover{background:#2AABEE30;}
.cq-net-fb{--nc:#1877F2;} .cq-net-fb:hover{background:#1877F240;}
.cq-net-ml{--nc:#9FB0C8;} .cq-net-ml:hover{background:#9FB0C830;}
.cq-device{display:inline-flex;align-items:center;gap:8px;padding:8px 13px;margin-bottom:14px;border-radius:999px;
  font-size:12.5px;color:#cfe0ff;background:#ffffff0d;border:1px solid #ffffff1f;}
.cq-install-done{display:flex;align-items:center;justify-content:center;gap:9px;padding:13px 14px;border-radius:14px;
  font-size:14px;font-weight:500;color:#c8f5d8;background:#1f6b3e44;border:1px solid #7ee0a066;}
.cq-steps-title{font-size:12.5px;font-weight:600;color:var(--gold-bright);margin:16px 0 8px;}
.cq-steps{list-style:none;counter-reset:cqs;margin:0 0 4px;padding:0;text-align:start;}
.cq-steps li{counter-increment:cqs;position:relative;margin-bottom:8px;padding:11px 12px;border-radius:12px;
  padding-inline-start:46px;font-size:13.5px;line-height:1.5;color:#e6ecf8;background:#ffffff0b;border:1px solid #ffffff14;}
.cq-steps li::before{content:counter(cqs);position:absolute;top:10px;inset-inline-start:12px;width:24px;height:24px;
  border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:700;color:#1a1304;
  background:linear-gradient(135deg,#E8C778,#d8b15a);}
.cq-foot-ver{margin-top:8px;font-size:10.5px;color:#5f6f93;letter-spacing:.06em;}
@keyframes cq-rise{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:none;}}
@keyframes cq-fade{from{opacity:0;}to{opacity:1;}}
@media (prefers-reduced-motion:reduce){
  .cq-modal,.cq-modal-card,.cq-toast,.cq-support-card.show,.cq-support-ways{animation:none!important;}
  .cq-logo-btn,.cq-act,.cq-mb{transition:none!important;}
}

/* écrans à encoche : on ajoute les marges de sécurité sous forme de bordure transparente (ignoré si non pris en charge) */
.cq-root{border:0 solid transparent;border-width:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);}


/* ARABE — lecture droite à gauche, en gardant la partie scientifique en LTR */
.cq-rtl{direction:rtl;}
.cq-rtl .cq-pt-view,.cq-rtl .cq-ptable,.cq-rtl .cq-stage,.cq-rtl .cq-id,.cq-rtl .cq-counts,
.cq-rtl .cq-modes,.cq-rtl .cq-lang,.cq-rtl .cq-controls,.cq-rtl .cq-ctrl-line,
.cq-rtl .cq-sheet-grid,.cq-rtl .cq-config,.cq-rtl .cq-mono,.cq-rtl .cq-slider-wrap,
.cq-rtl .cq-quest-head,.cq-rtl .cq-quest-foot,.cq-rtl .cq-header,
.cq-rtl .cq-legend,.cq-rtl .cq-contact-links{direction:ltr;}
.cq-rtl .cq-head-txt,.cq-rtl .cq-lede,.cq-rtl .cq-quest-prompt,.cq-rtl .cq-quest-hint,
.cq-rtl .cq-quest-cat,.cq-rtl .cq-map-hint,.cq-rtl .cq-map-title,.cq-rtl .cq-fact,
.cq-rtl .cq-savant,.cq-rtl .cq-danger,.cq-rtl .cq-partie,.cq-rtl .cq-contact-title,
.cq-rtl .cq-contact-line,.cq-rtl .cq-info-row{text-align:right;}
.cq-rtl .cq-tile{align-items:flex-end;text-align:right;}
.cq-rtl .cq-badge{margin-left:0;margin-right:8px;}

/* sélecteur de cible de rotation (orbites / noyau) */
.cq-models{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:2px 2px 8px;margin:0 0 2px;
  -webkit-overflow-scrolling:touch;}
.cq-models::-webkit-scrollbar{display:none;}
.cq-model-btn{flex:none;padding:6px 11px;border-radius:999px;font-family:'Space Grotesk',sans-serif;font-size:12px;
  font-weight:600;color:var(--muted);background:#ffffff0d;border:1px solid #ffffff1a;cursor:pointer;white-space:nowrap;
  transition:all .15s;}
.cq-model-btn.on{color:#1a1304;background:linear-gradient(135deg,#E8C778,#d8b15a);border-color:#d8b15a;
  box-shadow:0 2px 8px #d8b15a33;}
.cq-model-cap{margin:2px 2px 10px;font-size:12.5px;line-height:1.55;color:#c9d3ea;font-weight:300;min-height:3.1em;}
.cq-model-cap b{font-weight:600;color:var(--gold);}
.cq-shell-lbl text{fill:#9AD8FF;fill-opacity:.8;font-family:'Space Grotesk',sans-serif;font-size:max(13px,calc(11px*var(--u,1)));font-weight:600;}
.cq-rot-grp{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:7px;}
.cq-rot-lab{font-family:'Space Grotesk',sans-serif;font-size:11px;letter-spacing:.06em;
  text-transform:uppercase;color:var(--muted);}
.cq-rot-btn{padding:5px 11px;border-radius:8px;font-family:'Space Grotesk',sans-serif;
  font-size:12.5px;font-weight:600;color:var(--muted);cursor:pointer;background:#ffffff0d;
  border:1px solid #ffffff1a;transition:all .15s;}
.cq-rot-btn.on{color:#1a1304;background:linear-gradient(135deg,#E8C778,#d8b15a);
  border-color:#d8b15a;box-shadow:0 2px 8px #d8b15a33;}

.cq-val-btn{padding:5px 11px;border-radius:8px;font-family:'Space Grotesk',sans-serif;font-size:12.5px;font-weight:600;
  color:#cfe8ff;cursor:pointer;background:#6fd3e814;border:1px solid #6fd3e855;transition:all .15s;}
.cq-val-btn.on{color:#06202a;background:linear-gradient(135deg,#9AE6F5,#6FD3E8);border-color:#6FD3E8;
  box-shadow:0 2px 8px #6fd3e833;}
.cq-orb-p{stroke:#6FA8FF;stroke-width:3.4;stroke-linecap:round;fill:none;stroke-opacity:.85;}
.cq-orb-m{stroke:#F2A65A;stroke-width:3.4;stroke-linecap:round;fill:none;stroke-opacity:.85;}
.cq-orb-back{stroke-opacity:.4;}
.cq-orb-pick{margin:0 2px 8px;display:flex;flex-direction:column;gap:6px;}
.cq-orb-row{display:flex;flex-wrap:wrap;align-items:center;gap:5px;}
.cq-orb-lab{font-size:11px;color:var(--muted);margin-inline-end:4px;text-transform:uppercase;letter-spacing:.06em;}
.cq-orb-btn{padding:4px 9px;border-radius:7px;font-family:'Space Mono',monospace;font-size:12px;color:#cfe0ff;cursor:pointer;
  background:#ffffff0d;border:1px solid #ffffff1a;}
.cq-orb-btn sub{font-size:9px;}
.cq-orb-btn.on{color:#06202a;background:linear-gradient(135deg,#9AE6F5,#6FD3E8);border-color:#6FD3E8;}
.cq-orb-leg{margin:0;}
.cq-lab{position:relative;margin:12px 2px 4px;padding:14px 14px 12px;border-radius:16px;
  background:linear-gradient(160deg,#12204a,#0b1635);border:1px solid #d8b15a44;box-shadow:0 8px 28px #00000040;}
.cq-lab-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px;}
.cq-lab-h{margin:0;font-family:'Cormorant Garamond',serif;font-size:24px;font-weight:600;color:#fff;}
.cq-lab-prog{font-family:'Space Mono',monospace;font-size:13px;color:var(--gold);}
.cq-lab-tabs{display:flex;gap:6px;margin:10px 0 10px;}
@media (max-width:1000px){.cq-lab-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));}.cq-lab-tabs .cq-lab-tab{min-width:0;}}
@media (max-width:520px){.cq-lab-tabs{grid-template-columns:repeat(2,minmax(0,1fr));}}
@media (min-width:1001px){.cq-lab-tabs{flex-wrap:wrap;}.cq-lab-tabs .cq-lab-tab{flex:1 1 150px;}}   /* 13 onglets : passage à la ligne plutôt que des mots coupés */
.cq-lab-tab{flex:1;padding:8px 6px;border-radius:10px;cursor:pointer;font-family:'Space Grotesk',sans-serif;font-size:13px;font-weight:600;
  color:#c9d3ea;background:#ffffff08;border:1px solid #ffffff1a;}
.cq-lab-tab span{font-family:'Space Mono',monospace;font-size:11px;opacity:.8;margin-inline-start:4px;}
.cq-lab-tab.on{color:#1a1304;background:linear-gradient(135deg,#E8C778,#d8b15a);border-color:#d8b15a;}
.cq-lab-bar{height:5px;border-radius:5px;background:#ffffff12;margin:8px 0 10px;overflow:hidden;}
.cq-lab-bar i{display:block;height:100%;background:linear-gradient(90deg,#d8b15a,#E8C778);border-radius:5px;transition:width .6s;}
.cq-lab-intro{margin:0 0 10px;font-size:13.5px;line-height:1.55;color:#c9d3ea;}
.cq-lab-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px;}
.cq-lab-item{width:100%;display:flex;align-items:center;gap:11px;padding:10px 12px;border-radius:12px;cursor:pointer;
  text-align:start;font-family:'Space Grotesk',sans-serif;font-size:14px;color:#e6ecf8;background:#ffffff08;border:1px solid #ffffff14;}
.cq-lab-item:hover{border-color:#d8b15a66;}
.cq-lab-num{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:600;font-size:13px;
  color:#E8C778;border:1px solid #d8b15a66;}
.cq-lab-item.ok .cq-lab-num{color:#1a1304;background:linear-gradient(135deg,#E8C778,#d8b15a);border-color:#d8b15a;}
.cq-lab-all{margin:10px 0 0;color:var(--gold);font-weight:600;}
.cq-lab-back{background:none;border:none;color:#9fb6e2;font-size:13px;cursor:pointer;padding:4px 0;font-family:'Space Grotesk',sans-serif;}
.cq-lab-t{margin:4px 0 10px;font-family:'Cormorant Garamond',serif;font-size:21px;font-weight:600;color:#fff;}
.cq-lab-step{position:relative;padding:10px 12px;margin:0 0 9px;border-radius:12px;border:1px solid #ffffff12;background:#ffffff05;
  font-size:13.5px;line-height:1.55;color:#dfe6f5;}
.cq-lab-step p{margin:4px 0;}
.cq-lab-step.on{border-color:#6fd3e855;background:#6fd3e80a;}
.cq-lab-step.past{opacity:.82;}
.cq-lab-lab{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#9AE6F5;font-weight:600;}
.cq-lab-ask{font-weight:500;color:#fff;}
.cq-lab-opts{display:flex;flex-direction:column;gap:6px;margin:8px 0 4px;}
.cq-lab-opt{text-align:start;padding:9px 11px;border-radius:10px;cursor:pointer;font-family:'Space Grotesk',sans-serif;font-size:13.5px;
  color:#e6ecf8;background:#ffffff0a;border:1px solid #ffffff1c;}
.cq-lab-opt.on{border-color:#E8C778;background:#d8b15a1f;}
.cq-lab-opt.good{border-color:#5fd39b;background:#5fd39b22;}
.cq-lab-opt.bad{border-color:#f08a7a;background:#f08a7a1c;}
.cq-lab-opt:disabled{cursor:default;}
.cq-lab-go{margin-top:6px;padding:10px 16px;border-radius:11px;border:none;cursor:pointer;font-family:'Space Grotesk',sans-serif;
  font-weight:600;font-size:14px;color:#1a1304;background:linear-gradient(135deg,#E8C778,#d8b15a);}
.cq-lab-go:disabled{opacity:.45;cursor:default;}
.cq-lab-now{color:#9fb6e2;font-size:12.5px;}
.cq-lab-now b{color:#fff;font-weight:600;}
.cq-lab-goal{color:#5fd39b !important;font-weight:600;font-size:15px;}
.cq-lab-pred.good{color:#5fd39b;}
.cq-lab-pred.bad{color:#f3b3a8;}
.cq-lab-nav{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:8px;}
.cq-lab-win{animation:cq-lab-pop .5s ease-out;}
@keyframes cq-lab-pop{0%{transform:scale(.96);opacity:.4;}60%{transform:scale(1.01);}100%{transform:scale(1);opacity:1;}}
.cq-confetti{position:absolute;left:50%;top:22px;width:0;height:0;pointer-events:none;}
.cq-confetti i{position:absolute;width:7px;height:7px;border-radius:2px;animation:cq-burst .9s ease-out forwards;}
@keyframes cq-burst{0%{transform:translate(0,0) scale(1);opacity:1;}100%{transform:translate(var(--dx),var(--dy)) scale(.4) rotate(200deg);opacity:0;}}
.cq-lab-dock{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:60;
  display:flex;flex-direction:column;gap:3px;padding:10px 13px;border-radius:14px;
  background:#0d1a3dee;border:1px solid #6fd3e866;box-shadow:0 10px 30px #00000066;font-size:13px;color:#e6ecf8;}
.cq-lab-dock-now{font-family:'Space Mono',monospace;font-size:12px;color:#9AE6F5;}
@media (prefers-reduced-motion: reduce){.cq-lab-win,.cq-confetti i{animation:none;}.cq-confetti{display:none;}}
.cq-nrg-body{padding:0 11px 10px;}
.cq-nrg-big{margin:8px 0 2px;font-size:13px;color:#c9d3ea;}
.cq-nrg-big b{font-family:'Space Mono',monospace;font-size:19px;color:#E8C778;}
.cq-nrg-src{margin:2px 0 6px;font-size:11.5px;color:#8d9bb8;font-style:italic;}
.cq-nrg-btns{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 4px;}
.cq-nrg-decay{border-color:#f2a65a88;color:#ffd7ae;}
.cq-nrg-last{margin:6px 0 0;padding:7px 10px;border-radius:9px;background:#f2a65a18;color:#ffd7ae;font-size:13px;}
.cq-nrg .cq-nz-txt{margin:6px 0;}
.cq-be-curve{fill:none;stroke:#E8C778;stroke-width:1.6;stroke-opacity:.85;}
.cq-be-pt{fill:#7fb2ff;fill-opacity:.85;}
.cq-be-fe{fill:#5fd39b;}
.cq-nrg-pop{position:relative;top:-64px;height:0;overflow:visible;text-align:center;pointer-events:none;
  font-family:'Space Mono',monospace;font-weight:700;font-size:22px;color:#FFE9A8;text-shadow:0 0 14px #E8C778aa;
  opacity:0;transition:opacity .4s;}
.cq-nrg-pop.show{opacity:1;}
.cq-emit-e{fill:#7FE3FF;stroke:#fff;stroke-width:1;}
.cq-emit-e.cq-emit-pos{fill:#FF8FB8;}
.cq-emit-nu{fill:#ffffff;fill-opacity:.55;}
.cq-emit-lbl{fill:#e6ecf8;font-family:'Space Grotesk',sans-serif;font-size:max(15px,calc(11px*var(--u,1)));font-weight:600;}
.cq-emit-nulbl{font-size:max(12px,calc(11px*var(--u,1)));fill-opacity:.8;}
.cq-lab-tab{font-size:12.5px;}
.cq-rx{margin-top:10px;}
.cq-rx-tabs{display:flex;gap:6px;margin-bottom:8px;}
.cq-mol-views{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));}
.cq-mol-views .cq-orb-btn{padding-left:4px;padding-right:4px;min-width:0;overflow-wrap:anywhere;}
.cq-rx-row{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin:6px 0;}
.cq-rx-hint{font-size:12px;color:var(--muted);}
.cq-rx-eq{margin:10px 0 6px;font-family:'Space Mono',monospace;font-size:14.5px;color:#fff;text-align:center;}
.cq-rx-tabs4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));}
.cq-rx-tabs4 .cq-orb-btn{padding-left:4px;padding-right:4px;min-width:0;}
@media (max-width:440px){.cq-rx-tabs4{grid-template-columns:repeat(2,minmax(0,1fr));}}
.cq-nb-ctl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0 4px;}
.cq-nb-grp{display:flex;align-items:center;gap:6px;padding:7px 8px;border-radius:12px;background:#ffffff08;border:1px solid #ffffff14;}
.cq-nb-p{border-color:#E85A4766;}
.cq-nb-n{border-color:#8C9AB466;}
.cq-nb-cnt{flex:1;min-width:0;font-size:12.5px;color:#c9d3ea;}
@media (max-width:520px){.cq-nb-grp{flex-wrap:wrap;row-gap:6px;}.cq-nb-cnt{flex:1 1 100%;}.cq-nb-grp .cq-nb-btn{flex:1 1 0;height:38px;}}
.cq-nb-cnt b{font-family:'Space Mono',monospace;font-size:18px;color:#fff;margin-inline-end:3px;}
.cq-nb-btn{width:36px;height:36px;flex:none;border-radius:10px;cursor:pointer;font-size:20px;font-weight:700;color:#fff;background:#ffffff12;border:1px solid #ffffff2a;font-family:'Space Grotesk',sans-serif;}
.cq-nb-p .cq-nb-btn{background:#E85A4733;}
.cq-nb-btn:disabled{opacity:.35;cursor:default;}
.cq-nb-void{padding:40px 12px;text-align:center;color:var(--muted);font-size:13px;border-radius:12px;background:#081130;margin-top:6px;}
.cq-nb3{cursor:grab;}
.cq-nb-view{align-items:center;}
.cq-nb-msg{margin:6px 0;padding:8px 11px;border-radius:10px;background:#6FD3E814;border:1px solid #6FD3E844;color:#dff6fb;font-size:13px;}
.cq-nb-id{display:flex;align-items:center;gap:14px;margin:10px 0 8px;}
.cq-nb-big{margin:0;font-family:'Cormorant Garamond',serif;font-size:44px;font-weight:600;color:#E8C778;line-height:1;display:inline-flex;align-items:flex-start;}
.cq-nb-big sup,.cq-nb-big sub{font-family:'Space Mono',monospace;font-size:14px;line-height:1.2;color:#f3e3b5;}
.cq-nb-big sup{position:relative;top:2px;}
.cq-nb-big sub{position:relative;top:26px;margin-inline-start:-14px;margin-inline-end:4px;}
.cq-bc{margin:10px 0;padding:10px 10px 6px;border-radius:14px;background:#ffffff06;border:1px solid #E8C77833;}
.cq-bc-h{margin:0 0 4px;font-family:'Cormorant Garamond',serif;font-size:19px;font-weight:600;color:#f3e3b5;}
.cq-bc-svg{direction:ltr;unicode-bidi:isolate;display:block;width:100%;max-width:520px;height:auto;margin:4px auto;}
.cq-bc-ax{stroke:#ffffff40;stroke-width:1;}
.cq-bc-curve{fill:none;stroke:#FF8F7A;stroke-width:2.4;stroke-linejoin:round;}
.cq-bc-e{stroke:#6FD3E8;stroke-width:1.6;stroke-dasharray:5 4;}
.cq-bc-tun{fill:#6FD3E81f;}
.cq-bc-t{direction:ltr;unicode-bidi:plaintext;fill:#dfe6f5;font-size:max(9.5px,calc(11px*var(--u,1)));font-family:'Space Grotesk',sans-serif;}
.cq-bc-tb{fill:#FFB4A6;}
.cq-bc-te{fill:#9FE6F5;font-weight:600;}
.cq-bc-dim{fill:#9aa6c2;color:#9aa6c2;}
.cq-bc-sl{display:block;margin:6px 0;font-size:12.5px;color:#dfe6f5;}
.cq-bc-sl input{display:block;width:100%;margin-top:6px;accent-color:#E8C778;}
.cq-rx-tabs4{grid-template-columns:repeat(5,minmax(0,1fr));}
@media (max-width:620px){.cq-rx-tabs4{grid-template-columns:repeat(3,minmax(0,1fr));}.cq-rx-tabs4>:nth-child(5):last-child{grid-column:span 2;}}
.cq-ch-params{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 12px;margin:8px 0;}
.cq-ch-params select{display:block;width:100%;margin-top:5px;padding:7px 9px;border-radius:9px;background:#0b1635;color:#e6ecf8;border:1px solid #ffffff22;font-family:'Space Grotesk',sans-serif;font-size:13px;}
@media (max-width:440px){.cq-ch-params{grid-template-columns:1fr;}}
.cq-ch-k{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;margin:8px 0 2px;padding:9px 12px;border-radius:12px;border:1px solid;font-size:13px;}
.cq-ch-k b{font-family:'Space Mono',monospace;font-size:19px;}
.cq-ch-sub{color:#9FE6F5;border-color:#6FD3E866;background:#6FD3E812;}
.cq-ch-crit{color:#7ee0a8;border-color:#5fd39b66;background:#5fd39b12;}
.cq-ch-super{color:#ffb0a2;border-color:#ff6b6b66;background:#ff6b6b12;}
.cq-ch-bars{display:flex;height:12px;border-radius:6px;overflow:hidden;margin:6px 11px 4px;background:#ffffff10;}
.cq-ch-bars i{display:block;height:100%;}
.cq-ch-b-fis{background:#E8C778;}
.cq-ch-b-leak{background:#7f8aa6;}
.cq-ch-b-cap{background:#ff7a6b;}
.cq-ch-b-abs{background:#4a5672;}
.cq-ch-legend{display:flex;flex-wrap:wrap;gap:4px 12px;margin:4px 11px 8px;font-size:12px;color:#c9d3ea;}
.cq-ch-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-inline-end:5px;vertical-align:-1px;}
.cq-ch-pred{margin:8px 0;padding:8px 11px;border-radius:12px;background:#e8c77810;border:1px dashed #E8C77855;font-size:13px;color:#f3e3b5;}
.cq-ch-pred p{margin:0 0 4px;}
.cq-ch-ctl{align-items:center;}
.cq-ch-tree{display:block;width:100%;max-width:520px;height:auto;margin:4px auto;}
.cq-ch-edge{stroke:#E8C77899;stroke-width:1.4;}
.cq-ch-edge.on{stroke:#FFE08A;stroke-width:2.6;}
.cq-ch-o line{stroke-width:1.1;}
.cq-ch-o-fis line{stroke:#E8C778aa;}.cq-ch-o-fis circle{fill:#E8C778;}
.cq-ch-o-leak line{stroke:#7f8aa6;stroke-dasharray:2 2;}.cq-ch-o-leak circle{fill:none;stroke:#9aa6c2;stroke-width:1;}
.cq-ch-o-cap line{stroke:#ff7a6b99;}.cq-ch-o-cap rect{fill:#ff7a6b;}
.cq-ch-o-abs line{stroke:#56627e;}.cq-ch-o-abs circle{fill:#56627e;}
.cq-ch-node{cursor:pointer;}
.cq-ch-hit{fill:transparent;}
.cq-ch-nuc{fill:#E85A47;stroke:#FFC2B6;stroke-width:1;}
.cq-ch-node.on .cq-ch-nuc{fill:#FFE08A;stroke:#fff;}
.cq-ch-grid{stroke:#ffffff14;stroke-width:1;}
.cq-ch-ref{stroke:#ffffff30;stroke-width:1;stroke-dasharray:3 3;}
.cq-ch-line{fill:none;stroke-width:2.4;stroke-linejoin:round;}
.cq-ch-ghost{fill:none;stroke-width:1.4;stroke-dasharray:4 3;opacity:.8;}
.cq-ch-l-sub{stroke:#6FD3E8;fill:#6FD3E8;}
.cq-ch-l-crit{stroke:#5fd39b;fill:#5fd39b;}
.cq-ch-l-super{stroke:#ff7a6b;fill:#ff7a6b;}
.cq-ch-line.cq-ch-l-sub,.cq-ch-line.cq-ch-l-crit,.cq-ch-line.cq-ch-l-super{fill:none;}
.cq-lab-tabs{flex-wrap:wrap;}
.cq-lab-tab{min-width:calc(50% - 6px);}
@media (min-width:520px){.cq-lab-tab{min-width:0;}}
.cq-ce-eq{margin:8px 0;padding:10px 12px;border-radius:12px;background:#081130;border:1px solid #ffffff1a;font-family:'Space Mono',monospace;font-size:12.5px;color:#f3e3b5;line-height:1.7;text-align:center;overflow-wrap:anywhere;}
.cq-ce-eq span{white-space:nowrap;}
.cq-ce-toggles{display:flex;flex-wrap:wrap;gap:6px;align-items:flex-end;}
.cq-eb-at{stroke-width:1.2;}
.cq-eb-at.c{fill:#3a4256;stroke:#8c97ad;}
.cq-eb-at.o{fill:#b8382c;stroke:#ff9a8a;}
.cq-eb-at.h{fill:#d9dee8;stroke:#fff;}
.cq-eb-at.o18{fill:#d9822b;stroke:#ffd29a;}
.cq-eb-t{font-family:'Space Mono',monospace;font-size:10px;font-weight:700;fill:#fff;pointer-events:none;}
.cq-eb-at.h + .cq-eb-t{fill:#0b1020;}
.cq-eb-r{font-family:'Space Mono',monospace;font-size:11px;fill:#e6ecf8;}
.cq-eb-b{stroke:#aab6cf;stroke-width:2.2;stroke-linecap:round;}
.cq-eb-b.brk{stroke:#ff7a6b;stroke-width:3;stroke-dasharray:4 3;}
.cq-eb-b.frm{stroke:#5fd39b;stroke-width:3.2;}
.cq-eb-lbl{font-family:'Space Mono',monospace;font-size:12px;font-weight:700;fill:#9FE6F5;}
.cq-eb-scrub{flex:1;min-width:120px;accent-color:#E8C778;}
.cq-ce-line{fill:none;stroke:#E8C778;stroke-width:2.6;stroke-linejoin:round;}
.cq-ce-pt{fill:#FFE08A;stroke:#fff;stroke-width:1;}
.cq-ce-prof{fill:none;stroke:#ff7a6b;stroke-width:2.4;}
.cq-ce-prof2{fill:none;stroke:#5fd39b;stroke-width:2.4;stroke-dasharray:5 4;}
.cq-ce-mech{margin:8px 0;padding:8px 11px;border-radius:12px;background:#ffffff07;border:1px solid #ffffff14;font-size:13px;color:#dfe6f5;}
.cq-ce-mech summary{cursor:pointer;font-weight:600;color:#f3e3b5;}
.cq-ce-mech ol{margin:8px 0 2px;padding-inline-start:20px;line-height:1.55;}
.cq-gl-wrap{margin-top:6px;}
.cq-gl{position:relative;width:100%;height:300px;border-radius:12px;overflow:hidden;cursor:grab;
  background:radial-gradient(120% 90% at 50% 20%,#14224a,#081130 70%);border:1px solid #ffffff14;}
@media (min-width:600px){.cq-gl{height:360px;}}
.cq-gl canvas{display:block;}
.cq-gl-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:13px;}
.cq-gl-bar{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0;}
.cq-gl-info{position:relative;margin:8px 0;padding:8px 34px 6px 4px;border-radius:12px;background:#ffd76a10;border:1px solid #ffd76a55;}
.cq-gl-x{position:absolute;top:6px;inset-inline-end:6px;width:26px;height:26px;border-radius:8px;border:1px solid #ffffff2a;background:#ffffff10;color:#fff;cursor:pointer;}
.cq-gl-legend{margin-top:6px;}
.cq-mv{margin-top:8px;padding:8px 10px;border-radius:12px;background:#ffffff06;border:1px solid #6FD3E833;}
.cq-mv-tw{margin:6px 4px;}
.cq-cpk-dot{display:inline-block;width:11px;height:11px;border-radius:50%;margin-inline-end:6px;vertical-align:-1px;border:1px solid #ffffff66;}
.cq-gl-el i{display:inline-block;width:12px;height:12px;border-radius:50%;margin-inline-end:6px;vertical-align:-1px;border:1px solid #ffffff55;}
.cq-gl-el.on{background:#9FE6F533;border-color:#9FE6F5;}
.cq-tl{margin:6px 0;}
.cq-tl-track{position:relative;padding:4px 0 10px;}
.cq-tl-track input{display:block;width:100%;accent-color:#E8C778;}
.cq-tl-marks{position:absolute;left:8px;right:8px;bottom:2px;height:8px;pointer-events:none;}
.cq-tl-marks i{position:absolute;top:0;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:#ffffff33;}
.cq-tl-marks i.on{background:#E8C778;}
.cq-tl-steps{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}
.cq-tl-step{padding:5px 9px;border-radius:9px;cursor:pointer;font-family:'Space Grotesk',sans-serif;font-size:12px;color:#c9d3ea;background:#ffffff08;border:1px solid #ffffff18;}
.cq-tl-step b{color:#E8C778;margin-inline-end:3px;}
.cq-tl-step.on{background:#E8C77822;border-color:#E8C778;color:#fff;}
.cq-e3-cap{margin:8px 2px 4px;font-size:13.5px;line-height:1.5;color:#f3e3b5;min-height:40px;}
.cq-ti-glass{fill:#ffffff10;stroke:#cfd8ea;stroke-width:1.2;}
.cq-ti-base{fill:#9FE6F566;}
.cq-ti-beaker{fill:none;stroke:#cfd8ea;stroke-width:2;stroke-linecap:round;}
.cq-ti-meter{fill:#0b1635;stroke:#ffffff2a;}
.cq-ti-big{font-family:'Space Mono',monospace;font-size:max(14px,calc(11px*var(--u,1)));font-weight:700;fill:#f3e3b5;}
.cq-ti-zone{fill:#ffffff12;}
.cq-ti-drop{fill:#9FE6F5;animation:cqTiDrop .32s ease-in forwards;}
@keyframes cqTiDrop{from{transform:translateY(0);opacity:1;}to{transform:translateY(22px);opacity:0;}}
.cq-ti-hold{touch-action:none;user-select:none;-webkit-user-select:none;}
.cq-ti-in{width:96px;padding:8px 9px;border-radius:9px;background:#0b1635;color:#fff;border:1px solid #ffffff33;font-family:'Space Mono',monospace;font-size:14px;}
.cq-wn{margin:4px 0 0;padding-inline-start:18px;line-height:1.6;text-align:start;}
.cq-wn b{color:#E8C778;margin-inline-end:4px;}
@media (prefers-reduced-motion:reduce){.cq-ti-drop{animation:none;opacity:0;}}
.cq-rand{margin:8px 2px 0;position:relative;z-index:1;display:flex;justify-content:flex-end;}
.cq-carnet-h{display:flex;align-items:center;gap:8px;width:100%;background:none;border:0;padding:0;cursor:pointer;color:#9FE6F5;font-family:'Cormorant Garamond',serif;font-size:19px;font-weight:600;text-align:start;}
.cq-carnet-h b{font-family:'Space Mono',monospace;font-size:13px;color:#0b1020;background:#9FE6F5;border-radius:999px;padding:1px 9px;}
.cq-rx-tabs{flex-wrap:wrap;}
.cq-pb circle{fill:#6FD3E8;}
.cq-pb-solid circle{fill:#cfe8ff;}
.cq-pb-gas circle{fill:#9FE6F5;}
.cq-pb-lid{fill:#8c97ad;}
.cq-cd-won{color:#7ee0a8;}
.cq-ch-pred p{margin:2px 0;}
.cq-so-row{margin:8px 0;padding:8px 10px;border-radius:12px;background:#ffffff06;border:1px solid #ffffff14;}
.cq-so-nm{font-family:'Space Grotesk',sans-serif;font-size:13px;color:#c9d3ea;font-weight:400;}
.cq-so-ind{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;color:#c9d3ea;margin-top:4px;}
.cq-so-ind i{display:inline-block;width:22px;height:10px;border-radius:4px;margin-inline-end:5px;border:1px solid #ffffff33;vertical-align:-1px;}
.cq-so-pt2{fill:#9aa6c2;stroke:#fff;stroke-width:1;}
.cq-rd-id{display:flex;gap:12px;align-items:flex-start;}
.cq-rd-tube{width:56px;flex:none;}
.cq-rd-bub{fill:none;stroke:#fff;stroke-width:1.2;}
.cq-rd-scale{display:grid;gap:3px;margin:6px 0;}
.cq-rd-c{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;padding:4px 10px;border-radius:8px;background:#ffffff08;font-family:'Space Grotesk',sans-serif;font-size:13px;color:#dfe6f5;}
.cq-rd-c b:last-child{text-align:right;}
.cq-rd-c span{color:#9aa6c2;font-size:11.5px;}
.cq-rd-c.ox{outline:1.5px solid #6FD3E8;}
.cq-rd-c.red{outline:1.5px solid #E8C778;}
.cq-rd-c.ox.red{outline-color:#ff7a6b;}
.cq-rd-wire{fill:none;stroke:#8c97ad;stroke-width:2;}
.cq-rd-wire.on{stroke:#FFE08A;stroke-dasharray:6 5;animation:cqWire .6s linear infinite;}
@keyframes cqWire{to{stroke-dashoffset:-11;}}
.cq-rd-bulb{fill:#0b1635;stroke:#8c97ad;}
.cq-rd-bulb.on{fill:#FFE08A55;stroke:#FFE08A;}
.cq-rd-bridge{fill:none;stroke:#cfd8ea;stroke-width:7;stroke-linecap:round;opacity:.55;}
@media (prefers-reduced-motion:reduce){.cq-rd-wire.on{animation:none;}}
.cq-eq-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 4px;margin:10px 0;}
.cq-eq-sp{display:inline-flex;align-items:center;gap:4px;}
.cq-eq-step{display:inline-flex;flex-direction:column;align-items:center;}
.cq-eq-step button{width:34px;height:26px;border-radius:8px;border:1px solid #ffffff2a;background:#ffffff12;color:#fff;font-size:16px;font-weight:700;cursor:pointer;}
.cq-eq-step button:disabled{opacity:.3;}
.cq-eq-step b{font-family:'Space Mono',monospace;font-size:20px;color:#E8C778;line-height:1.3;}
.cq-eq-f{font-family:'Space Grotesk',sans-serif;font-size:16px;font-weight:600;color:#fff;}
.cq-eq-pick select{display:block;width:100%;margin-top:5px;padding:8px 9px;border-radius:9px;background:#0b1635;color:#e6ecf8;border:1px solid #ffffff22;font-family:'Space Grotesk',sans-serif;font-size:13px;}
.cq-eq-plus,.cq-eq-arrow{color:#9aa6c2;font-size:16px;margin:0 3px;}
.cq-eq-arr{fill:#9aa6c2;font-size:20px;}
.cq-eq-tally{display:grid;gap:3px;}
.cq-eq-tally div{display:grid;grid-template-columns:1.4fr 1fr auto 1fr;gap:8px;align-items:center;padding:4px 10px;border-radius:8px;font-size:13px;color:#dfe6f5;background:#ffffff08;}
.cq-eq-tally b{font-family:'Space Mono',monospace;text-align:center;}
.cq-eq-tally .ok{outline:1px solid #5fd39b66;}.cq-eq-tally .ok b{color:#7ee0a8;}
.cq-eq-tally .no{outline:1px solid #ff7a6b66;}.cq-eq-tally .no b{color:#ffb0a2;}
.cq-ru-steps{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0;padding:0;list-style:none;counter-reset:ru;}
.cq-ru-steps li{counter-increment:ru;padding:3px 8px;border-radius:999px;font-size:11.5px;color:#9aa6c2;background:#ffffff08;border:1px solid #ffffff14;}
.cq-ru-steps li::before{content:counter(ru) ". ";}
.cq-ru-steps li.done{color:#7ee0a8;border-color:#5fd39b55;}
.cq-ru-steps li.on{color:#0b1020;background:#E8C778;border-color:#E8C778;font-weight:600;}
.cq-ru-beam{fill:#E8C77822;}
.cq-ru-cloud{fill:#6FD3E80d;stroke:#6FD3E840;stroke-dasharray:3 4;}
.cq-ru-nuc{fill:#E85A47;}
.cq-ru-e{fill:#6FD3E8;}
.cq-ru-tr{fill:none;stroke:#FFE08A;stroke-width:1.3;stroke-opacity:.7;}
.cq-ru-a{fill:#FFE08A;}
.cq-ru-tab{display:grid;gap:4px;margin:8px 0;}
.cq-ru-tab > div{display:grid;grid-template-columns:72px 1fr 74px;gap:8px;align-items:center;font-family:'Space Mono',monospace;font-size:12px;color:#dfe6f5;}
.cq-ru-tab i{display:block;height:12px;border-radius:6px;background:#ffffff10;overflow:hidden;}
.cq-ru-tab i b{display:block;height:100%;background:#6FD3E8;}
.cq-ru-tab i b.back{background:#ff7a6b;}
.cq-ru-tab em{font-style:normal;text-align:right;}
.cq-ru-note{margin:8px 0;padding:6px 8px;border-radius:8px;background:#ffffff08;font-size:12.5px;}
.cq-ru-note p{margin:2px 0;}.cq-ru-note i{color:#E8C778;font-style:normal;margin-inline-end:4px;}
.cq-bh-orb{fill:none;stroke:#ffffff22;stroke-dasharray:2 3;}
.cq-bh-orb.on{stroke:#6FD3E8;stroke-dasharray:none;}
.cq-bh-el{fill:#6FD3E8;stroke:#fff;stroke-width:1;}
.cq-bh-lv{cursor:pointer;}
.cq-bh-btns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));}
.cq-bh-btns .cq-orb-btn{display:flex;flex-direction:column;align-items:center;line-height:1.2;}
.cq-bh-btns small{font-size:10.5px;opacity:.75;}
.cq-bh-lv line{stroke:#9aa6c2;stroke-width:2;}
.cq-bh-lv.on line{stroke:#E8C778;}
.cq-bh-lv:hover line{stroke:#fff;}
.cq-bh-ph{fill:none;stroke-width:2.5;animation:cqPh 1.2s ease-out forwards;}
@keyframes cqPh{from{transform:translateX(0);opacity:1;}to{transform:translateX(160px);opacity:0;}}
@media (prefers-reduced-motion:reduce){.cq-bh-ph{animation:none;}}
.cq-mj-line{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;margin:8px 0;position:relative;}
.cq-mj-dot{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;border-radius:10px;cursor:pointer;background:#ffffff08;border:1px solid #ffffff18;color:#c9d3ea;font-family:'Space Grotesk',sans-serif;min-width:0;}
.cq-mj-dot b{font-family:'Space Mono',monospace;font-size:12px;color:#E8C778;}
.cq-mj-dot span{font-size:10.5px;line-height:1.2;max-width:100%;text-align:center;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow-wrap:break-word;}
@media (max-width:560px){.cq-mj-line{grid-template-columns:repeat(3,minmax(0,1fr));}.cq-mj-dot{padding:6px 4px;}}
.cq-mj-dot.on{background:#E8C77826;border-color:#E8C778;color:#fff;}
.cq-mj-dot.ok{box-shadow:inset 0 -3px 0 #5fd39b;}
.cq-mj-opts{flex-direction:column;align-items:stretch;}
.cq-mj-opts .cq-orb-btn{text-align:start;font-family:'Space Grotesk',sans-serif;letter-spacing:0;font-size:13.5px;}
.cq-orb-btn.good{outline:2px solid #5fd39b;}
.cq-wi-tag{display:inline-block;font-size:10.5px;font-weight:600;padding:1px 7px;border-radius:999px;margin:0 2px;vertical-align:1px;white-space:nowrap;}
.cq-wi-obs{color:#5fd39b;background:#5fd39b1c;border:1px solid #5fd39b55;}
.cq-wi-ext{color:#E8C778;background:#E8C7781c;border:1px solid #E8C77866;}
.cq-wi-hyp{color:#c9a7ff;background:#c9a7ff1c;border:1px solid #c9a7ff66;}
.cq-wi-cla{color:#ff9b9b;background:#ff6b6b1c;border:1px solid #ff6b6b66;white-space:normal;}
.cq-wi-pick{flex-direction:column;align-items:stretch;}
.cq-wi-btns .cq-orb-btn,.cq-wi-pick .cq-orb-btn{text-align:start;font-family:'Space Grotesk',sans-serif;letter-spacing:0;}
.cq-wi-orb{animation:cqWiOrb 2.4s linear infinite;transform-box:view-box;}
@keyframes cqWiOrb{to{transform:rotate(360deg);}}
@media (prefers-reduced-motion:reduce){.cq-wi-orb{animation:none;}}
.cq-lw-mols .cq-orb-btn{font-family:'Space Grotesk',sans-serif;letter-spacing:0;min-width:52px;}
.cq-lw-svg{touch-action:manipulation;user-select:none;-webkit-user-select:none;}
.cq-lw-atom,.cq-lw-bond{cursor:pointer;outline:none;}
.cq-lw-atom:focus-visible circle:nth-child(1),.cq-lw-bond:focus-visible line:first-child{stroke:#E8C77899;}
.cq-lw-sel{animation:cqLwSel 1s ease-in-out infinite alternate;}
@keyframes cqLwSel{to{stroke-opacity:.35;}}
.cq-lw-single{animation:cqLwS 1.4s ease-in-out infinite alternate;}
@keyframes cqLwS{to{opacity:.55;}}
@media (prefers-reduced-motion:reduce){.cq-lw-sel,.cq-lw-single{animation:none;}}
.cq-lw-count{font-size:12.5px;}
.cq-vs-steps{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0;}
.cq-vs-step{display:flex;flex-direction:column;gap:5px;padding:8px;border-radius:12px;background:#ffffff08;border:1px solid #ffffff14;font-size:12.5px;color:#c9d3ea;}
.cq-vs-step>div{display:flex;align-items:center;justify-content:center;gap:10px;}
.cq-vs-step b{font-family:'Space Mono',monospace;font-size:20px;color:#E8C778;min-width:22px;text-align:center;}
.cq-vs-step .cq-anim-btn{min-width:40px;font-size:18px;padding:4px 10px;}
.cq-po-svg{touch-action:pan-y;}
.cq-po-rot{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:6px 0;font-size:12.5px;color:#c9d3ea;}
.cq-po-rot>span{flex:0 1 auto;min-width:0;}
.cq-po-rot input{flex:1 1 110px;min-width:90px;accent-color:#E8C778;}
.cq-po-rot select{min-height:32px;padding:4px 8px;border-radius:8px;background:#0b1a40;color:#e8eefc;border:1px solid #ffffff2a;font:inherit;font-size:13px;}
.cq-lw-mols .cq-orb-btn small{opacity:.65;font-size:10px;margin-inline-start:3px;}
.cq-po-rot b{font-family:'Space Mono',monospace;font-size:12px;color:#E8C778;min-width:62px;text-align:end;margin-inline-start:auto;}
.cq-fm-lon{color:#c9d3ea;background:#9fb1d11c;border:1px solid #9fb1d155;}
.cq-fm-dip{color:#f2d14a;background:#f2d14a1c;border:1px solid #f2d14a55;}
.cq-fm-hb{color:#6FD3E8;background:#6FD3E81c;border:1px solid #6FD3E866;}
.cq-fm-st{display:inline-block;padding:0 10px;border-radius:999px;font-size:.8em;}
.cq-fm-st-s{background:#c9a7ff33;color:#e2d2ff;}.cq-fm-st-l{background:#6FD3E833;color:#bff0fa;}.cq-fm-st-g{background:#ff9b6b33;color:#ffd0b8;}
.cq-fm-trio .cq-nz-txt{margin:2px 0;}
.cq-med-port{pointer-events:none;}.cq-med-port circle{fill:#E8C77826;stroke:#E8C778;stroke-width:1.4;stroke-dasharray:2.5 2;}.cq-med-port path{stroke:#E8C778;stroke-width:1.6;}
.cq-med-port-h{fill:none;stroke:#E8C778;stroke-width:1.6;stroke-dasharray:3 2.5;pointer-events:none;}
.cq-mol-val{margin:8px 0;border:1px solid #ffffff1f;border-radius:12px;padding:6px 10px;}.cq-mol-val summary{cursor:pointer;font-weight:600;}
.cq-mol-val ul{list-style:none;margin:6px 0;padding:0;display:grid;gap:4px;}.cq-mol-val li{font-size:.92em;line-height:1.4;}
.cq-mol-val .st-ok b{color:#7be0a0;}.cq-mol-val .st-warn b{color:#ffcf70;}.cq-mol-val .st-bad b{color:#ff8a80;}.cq-mol-val .st-wait b{color:#9fc3ff;}
.cq-mol-bio{margin:8px 0;border:1px solid #ffffff1f;border-radius:12px;padding:6px 10px;}.cq-mol-bio summary{cursor:pointer;font-weight:600;}.cq-bio-pick .cq-link-chip.on{border-color:#E8C778;background:#ffffff12;}
.cq-df{margin:8px 0;}.cq-df-list{list-style:none;margin:8px 0;padding:0;}.cq-df-list li{padding:6px 0;line-height:1.5;}.cq-df-list label{display:flex;gap:10px;align-items:flex-start;min-height:32px;cursor:pointer;}.cq-df-list input{width:22px;height:22px;flex:none;margin:0;}.cq-df-list bdi{white-space:nowrap;}.cq-df-list .ok{color:#7fe0a0;font-weight:700;}.cq-df-list .no{color:#ffb4a8;}.cq-df-url{font-family:'Space Mono',monospace;font-size:12px;overflow-wrap:anywhere;border:1px solid #6FD3E844;border-radius:10px;padding:8px 10px;}.cq-dt{border:1px solid #6FD3E866;border-radius:12px;padding:10px 12px;}
.cq-mol-armed{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;border:1px dashed #E8C778;border-radius:12px;padding:8px 10px;margin:6px 0;color:#E8C778;}
.cq-ws-multi{display:inline-flex;gap:6px;align-items:center;margin-inline-start:10px;min-height:36px;}
.cq-med-anchor{fill:none;stroke:#E8C778;stroke-width:2;stroke-dasharray:4 3;animation:cqAnc 6s linear infinite;}
@keyframes cqAnc{to{stroke-dashoffset:-60;}}
.cq-med-atom.fresh circle{animation:cqFresh 1.4s ease-out 2;}
@keyframes cqFresh{0%{stroke-width:7;stroke:#5fd39b;}100%{stroke-width:1.4;}}
.cq-med-move{touch-action:none;}
.cq-med-move .cq-med-atom{cursor:grab;}
@media (prefers-reduced-motion:reduce){.cq-med-anchor,.cq-med-atom.fresh circle{animation:none;}}
.cq-mol-msg{margin:4px 0;padding:6px 10px;border-radius:10px;background:#5fd39b14;border:1px solid #5fd39b44;color:#bfeed6;font-size:13px;}
.cq-mr-frags .cq-link-chip{font-family:'Space Mono',monospace;}
.cq-mr{margin:12px 0 4px;padding:12px;border-radius:14px;background:#ffffff06;border:1px solid #E8C77833;}
.cq-mr-list{display:grid;gap:8px;margin:8px 0;}
.cq-mr-card{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px 12px;border-radius:12px;background:#ffffff08;border:1px solid #ffffff1c;color:#e6ecf8;text-align:start;font:inherit;}
.cq-mr-btn{cursor:pointer;}
.cq-mr-btn:hover,.cq-mr-btn:focus-visible{border-color:#E8C778;background:#E8C77812;}
.cq-mr-t{font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;}
.cq-mr-add{background:#6FD3E826;color:#bff0fa;}.cq-mr-sub{background:#c9a7ff26;color:#e2d2ff;}.cq-mr-elim{background:#ff9b6b26;color:#ffd0b8;}.cq-mr-ox{background:#ff6b6b26;color:#ffc2c2;}.cq-mr-comb{background:#f2d14a26;color:#fbeaa0;}
.cq-mr-eq{font-family:'Space Mono',monospace;font-size:13px;}
.cq-mr-go{margin-inline-start:auto;color:#E8C778;font-size:12.5px;}
.cq-mr-res{padding:10px;border-radius:12px;background:#5fd39b0c;border:1px solid #5fd39b44;margin:8px 0;}
.cq-mr-res .cq-mr-eq{display:block;font-size:14.5px;color:#fff;margin:4px 0;}
.cq-med-empty{fill:#8d9bb8;font-size:22px;font-family:'Space Grotesk',sans-serif;opacity:.7;}
.cq-chem-grp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:4px 0 8px;}
.cq-chem-g:last-child:nth-child(odd){grid-column:1/-1;}
.cq-sr-meter{display:grid;grid-template-columns:24px 1fr 70px;gap:8px;align-items:center;margin:6px 0;}
.cq-sr-meter i{height:12px;border-radius:6px;background:#ffffff12;overflow:hidden;}
.cq-sr-meter em{display:block;height:100%;}
.cq-sr-meter b{color:#E8C778;font-size:13px;text-align:end;}
.cq-fg-top{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:6px 0;font-size:14px;}
.cq-fg-top span{color:#E8C778;font-weight:700;}
.cq-fg-sway{animation:cq-sway 3.2s ease-in-out infinite alternate;transform-origin:0 0;}
@keyframes cq-sway{from{transform:rotate(-2.5deg);}to{transform:rotate(2.5deg);}}
.cq-fg-rain line{animation:cq-rain .9s linear infinite;}
@keyframes cq-rain{from{transform:translateY(0);}to{transform:translateY(160px);}}
@media (prefers-reduced-motion:reduce){.cq-fg-sway,.cq-fg-rain line{animation:none;}}
.cq-fg-shop{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin:8px 0;}
.cq-fg-item{border:1px solid #ffffff1f;border-radius:12px;padding:8px 10px;background:#ffffff07;display:flex;flex-direction:column;gap:5px;}
.cq-fg-item.off{opacity:.55;}
.cq-fg-item>div:first-child{display:flex;justify-content:space-between;gap:6px;font-size:13.5px;}
.cq-fg-item>div:first-child span{color:#E8C778;white-space:nowrap;}
.cq-fg-item small{font-size:12px;line-height:1.4;color:#b9c4dc;}
.cq-fg-npk{display:flex;flex-wrap:wrap;gap:4px;}
.cq-fg-npk i{font-style:normal;font-size:11px;padding:1px 6px;border-radius:6px;background:#ffffff12;color:#dfe6f5;}
.cq-ap-g{margin:4px 0;}
.cq-ap-g b.bad{color:#ff7b7b;}
.cq-ap-bar{position:relative;height:8px;border-radius:4px;background:#ffffff12;margin:2px 0 4px;}
.cq-ap-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:4px;}
.cq-ap-bar s{position:absolute;top:-4px;bottom:-4px;width:2px;background:#E8C778;}
.cq-ap-split{display:flex;height:24px;border-radius:8px;overflow:hidden;font-size:11px;margin:4px 0;}
.cq-ap-split i,.cq-ap-split em{display:flex;align-items:center;justify-content:center;font-style:normal;white-space:nowrap;overflow:hidden;color:#0d1426;font-weight:700;}
.cq-ap-split i{background:#3fcf6a;}.cq-ap-split em{background:#8d9bb8;}
.cq-ap-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:8px 0;}
.cq-ap-el{display:flex;flex-direction:column;align-items:center;padding:6px 0;border-radius:10px;border:1px solid #ffffff22;background:#ffffff08;color:#e8eef8;cursor:pointer;font-family:inherit;}
.cq-ap-el b{font-size:17px;}.cq-ap-el small{font-size:9.5px;color:#9aa6bf;}
.cq-ap-el.on{border-color:#E8C778;background:#E8C77822;}
.cq-mb-steps{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0;}
.cq-mb-steps .cq-orb-btn{min-width:40px;}
.cq-mb-steps .cq-orb-btn.done{border-color:#E8C77888;color:#E8C778;}
.cq-mb-cnt{display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:6px;margin:8px 0;}
.cq-mb-c{border:1px solid;border-radius:10px;padding:5px 8px;background:#ffffff06;text-align:center;}
.cq-mb-c span{display:block;font-size:11px;color:#9aa6bf;}
.cq-mb-c b{font-size:18px;}
.cq-mb-bars{display:flex;flex-direction:column;gap:5px;margin:8px 0;}
.cq-mb-bar{display:grid;grid-template-columns:minmax(80px,auto) 1fr 44px;gap:8px;align-items:center;font-size:12.5px;color:#c9d3ea;}
.cq-mb-bar i{height:10px;border-radius:5px;background:#ffffff12;overflow:hidden;}
.cq-mb-bar em{display:block;height:100%;background:#6FD3E8;}
.cq-mb-bar.lim em{background:#ff9b4a;}
.cq-mb-bar.lim span{color:#ffb27a;font-weight:700;}
.cq-mb-bar b{font-size:12px;color:#E8C778;text-align:end;}
.cq-kn-cv{display:block;width:100%;max-width:520px;aspect-ratio:8/5;margin:6px auto;background:#0d1426;border:1px solid #ffffff22;border-radius:10px;}
.cq-kn-fr{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0;}
.cq-kn-fr div{background:#ffffff08;border:1px solid #ffffff1a;border-radius:10px;padding:6px 8px;text-align:center;}
.cq-kn-fr span{display:block;font-size:11px;color:#9aa6bf;}
.cq-kn-fr b{font-size:13px;color:#E8C778;}
.cq-cy-h{border-color:#ff9b4a88;}
.cq-cy-hum{color:#ffb27a;font-weight:600;}
.cq-chem-g{padding:9px 6px;border-radius:12px;border:1px solid #E8C77844;background:#E8C7780d;color:#f3e3b5;font:600 13px 'Space Grotesk',sans-serif;cursor:pointer;line-height:1.2;}
.cq-chem-g.on{background:#E8C778;color:#1b1f2e;border-color:#E8C778;}
.cq-path{list-style:none;padding:0;margin:10px 0;display:grid;gap:8px;}
.cq-path-step{border-radius:14px;border:1px solid #ffffff1c;background:#ffffff06;}
.cq-path-step.ok{border-color:#5fd39b66;}.cq-path-step.done{border-color:#E8C77866;}
.cq-path-head{display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;background:none;border:0;color:#e6ecf8;font:600 14.5px 'Space Grotesk',sans-serif;text-align:start;cursor:pointer;}
.cq-path-body{padding:0 12px 12px;}
.cq-path-ret{position:fixed;inset-inline:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:60;display:flex;gap:6px;max-width:520px;margin:0 auto;}
.cq-path-ret button{flex:1;padding:11px 14px;border-radius:999px;border:0;background:#E8C778;color:#1b1f2e;font:700 14px 'Space Grotesk',sans-serif;box-shadow:0 6px 24px #0008;cursor:pointer;}
.cq-path-ret .cq-path-x{flex:0 0 auto;width:44px;padding:0;background:#2a3350;color:#e6ecf8;}
.cq-aa-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:5px;margin:8px 0;}
.cq-aa-chip{display:flex;flex-direction:column;align-items:center;padding:5px 2px;border-radius:10px;background:#ffffff08;border:1.5px solid color-mix(in srgb,var(--c) 55%,transparent);color:#e6ecf8;cursor:pointer;font-family:'Space Grotesk',sans-serif;}
.cq-aa-chip b{font-size:15px;color:var(--c);}.cq-aa-chip small{font-size:10px;opacity:.8;}
.cq-aa-chip.on{background:color-mix(in srgb,var(--c) 22%,transparent);border-color:var(--c);}
.cq-aa-leg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11.5px;color:#c9d3ea;margin-bottom:6px;}
.cq-aa-leg i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-inline-end:5px;}
.cq-aa-loc{list-style:none;padding:0;margin:4px 0;display:grid;gap:4px;font-size:12.5px;}
.cq-aa-loc li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 8px;padding:5px 8px;border-radius:8px;background:#ffffff08;color:#c9d3ea;}
.cq-aa-loc b{font-family:'Space Mono',monospace;font-size:11.5px;color:#fff;margin-inline-start:auto;text-align:end;}
.cq-aa-lev{padding-inline-start:20px;display:grid;gap:8px;}
.cq-aa-lev li{color:#c9d3ea;font-size:13.5px;line-height:1.45;}.cq-aa-lev b{display:block;color:#E8C778;}
.cq-aa-new{animation:cqAaNew .8s ease-out;}
@keyframes cqAaNew{from{r:3;stroke-width:6;}}
.cq-aa-h2o{animation:cqH2o 1.3s ease-out forwards;}
@keyframes cqH2o{from{opacity:1;transform:translateY(10px);}to{opacity:0;transform:translateY(-10px);}}
@media (prefers-reduced-motion:reduce){.cq-aa-new,.cq-aa-h2o{animation:none;}}
.cq-na-lock{display:flex;gap:8px;align-items:flex-start;font-size:12.5px;color:#c9d3ea;margin:6px 0;}
.cq-na-b{cursor:pointer;outline:none;}.cq-na-b:focus-visible rect{stroke-width:3;}
.cq-na-add{font-family:'Space Mono',monospace;font-weight:700;}
.cq-na-cod{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0;}
.cq-na-cod span{display:flex;flex-direction:column;align-items:center;padding:4px 7px;border-radius:9px;border:1.5px solid;background:#ffffff08;}
.cq-na-cod small{font-family:'Space Mono',monospace;font-size:10px;color:#8d9bb8;}.cq-na-cod b{font-size:12.5px;color:#fff;}
.cq-mv-views{display:grid;grid-template-columns:1fr;gap:8px;margin-top:6px;}
.cq-mv-views.two{grid-template-columns:1fr 1fr;}
.cq-mv-views.two .cq-mv-gl{height:230px;}
.cq-mv-cap{text-align:center;font-size:12px;color:#c9d3ea;margin:3px 0 0;}
.cq3d-lab{position:absolute;left:0;top:0;font:600 12px/1 "Space Grotesk",system-ui,sans-serif;color:#fff;text-shadow:0 0 3px #000,0 0 6px #000;white-space:nowrap;will-change:transform;}
.cq3d-lab.q{font-size:11px;color:#ffe9a8;}
.cq-mv-info{background:#ffffff08;border:1px solid #ffffff1a;border-radius:10px;padding:8px 10px;margin:8px 0;font-size:13.5px;line-height:1.45;color:#dfe6f5;}
.cq-mv-info p{margin:3px 0;}
.cq-mv-k{display:inline-block;font-size:11px;font-weight:700;color:#1b1f2e;background:#E8C778;border-radius:6px;padding:1px 6px;margin-inline-end:4px;}
.cq-mv-leg{display:flex;align-items:center;gap:6px;font-size:11px;color:#c9d3ea;margin-top:6px;}
.cq-mv-leg i{flex:1;height:10px;border-radius:5px;background:linear-gradient(90deg,#db1f1a,#fa9e1f,#59d16b,#33b3eb,#294cf2);}
.cq-mv-legt{display:flex;justify-content:space-between;gap:6px;font-size:10.5px;color:#9aa6bf;}
.cq-mv-legt span:nth-child(2){text-align:center;}
.cq-mv-tour{border-top:1px solid #ffffff1a;margin-top:10px;padding-top:6px;}
.cq-mv-steps .cq-orb-btn{min-width:36px;}
.cq-mv-lewis{display:block;width:180px;max-width:60%;margin:4px auto;}
.cq-cb-svg{touch-action:pan-y;user-select:none;-webkit-user-select:none;}
.cq-cb-tbl{width:100%;border-collapse:collapse;font-size:12.5px;margin:8px 0;color:#c9d3ea;}
.cq-cb-tbl th{text-align:start;color:#E8C778;font-weight:600;padding:5px 6px;border-bottom:1px solid #ffffff22;}
.cq-cb-tbl td{padding:5px 6px;border-bottom:1px solid #ffffff10;}
.cq-topo{background:#0b1430;}
.cq-topo-lbl{font:700 max(15px,calc(11px*var(--u,1))) 'Space Grotesk',sans-serif;paint-order:stroke;stroke:#0b1430;stroke-width:5px;}
.cq-rp-info{margin:6px 0;padding:8px 10px;border-radius:12px;background:#ffffff06;border:1px solid #ffffff14;}
.cq-mol-views{grid-template-columns:repeat(3,minmax(0,1fr)) !important;}
.cq-cram-lbl{font-size:13px;}
.cq-is-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin:8px 0;}
.cq-is-card{padding:8px;border-radius:12px;background:#ffffff06;border:1px solid #ffffff18;min-width:0;}
.cq-is-card .cq-topo{max-height:110px;width:100%;}
.cq-is-card .cq-mol-name{font-size:17px;margin:4px 0 0;}
.cq-is-card .cq-mr-eq{font-size:11px;word-break:break-all;}
.cq-is-t{font-size:11px;font-weight:700;padding:1px 7px;border-radius:999px;background:#ffffff14;}
.cq-is-chain{color:#E8C778;}.cq-is-pos{color:#6FD3E8;}.cq-is-func{color:#ff9b9b;}.cq-is-cycle{color:#c9a7ff;}.cq-is-ref{color:#c9d3ea;}
.cq-is-leg{display:flex;gap:12px;font-size:12px;color:#c9d3ea;margin:4px 0;}
.cq-is-leg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-inline-end:5px;}
.cq-lp-fa{margin:4px 0;}
.cq-lp-fa .cq-nz-txt{margin:0 0 6px;}
.cq-gl-bank{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin:8px 0;font-size:12.5px;color:#c9d3ea;}
.cq-gl-bank span{margin-inline-end:6px;}.cq-gl-bank b{margin-inline-start:6px;font-family:'Space Mono',monospace;color:#E8C778;}
.cq-gl-bank i{width:14px;height:22px;border-radius:4px;background:#ffffff14;border:1px solid #f2a64a55;}
.cq-gl-bank i.on{background:#f2a64a;}
.cq-path-pick{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px;}
.cq-path-card{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 12px;border-radius:14px;border:1px solid #ffffff22;background:#ffffff08;color:#e6ecf8;cursor:pointer;text-align:start;font-family:'Space Grotesk',sans-serif;}
.cq-path-card span{font-size:20px;}.cq-path-card b{font-size:13.5px;line-height:1.25;}.cq-path-card small{font-family:'Space Mono',monospace;color:#E8C778;font-size:11px;}
.cq-path-card.on{border-color:#E8C778;background:#E8C77814;}
@media (max-width: 900px){.cq-right{content-visibility:auto;contain-intrinsic-size:auto 1840px;}}
.cq-map{content-visibility:auto;contain-intrinsic-size:auto 570px;}
.cq-ma-syn{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;}
.cq-ma-syn .cq-topo{max-height:120px;width:100%;}
.cq-ma-syn b{font-size:22px;color:#E8C778;}
.cq-gw-svg{display:block;width:100%;height:auto;max-height:66vh;max-height:66dvh;margin:8px 0;border-radius:12px;background:#0a1734;}
.cq-fs-on .cq-gw-svg{max-height:78vh;max-height:78dvh;}
.cq-gw-svg{-webkit-user-select:none;user-select:none;}
.cq-cam-tools{margin-top:6px;}
.cq-gw-c{stroke:#0a1734;stroke-width:.6;vector-effect:non-scaling-stroke;cursor:pointer;}
.cq-gw-c.pend{stroke:#b9b4ff;stroke-dasharray:3 2;stroke-width:1.2;}
.cq-gw-c.ne{stroke:#E8C778;stroke-width:1;stroke-dasharray:2 2;}
.cq-gw-hl{fill:none;stroke:#fff;stroke-width:2.2;vector-effect:non-scaling-stroke;pointer-events:none;}
.cq-gw-leg{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:12.5px;color:var(--muted,#aab4cc);margin:4px 0 8px;}
.cq-gw-leg span{display:inline-flex;align-items:center;gap:6px;}
.cq-gw-leg i{width:14px;height:14px;border-radius:3px;display:inline-block;border:1px solid #ffffff22;}
.cq-gw-leg i.pend{border:1.5px dashed #b9b4ff;}
.cq-gw-rank{display:flex;flex-direction:column;gap:3px;margin:6px 0 10px;}
.cq-gw-row{display:grid;grid-template-columns:22px minmax(104px,1.3fr) 2fr 58px;align-items:center;gap:8px;padding:4px 6px;border-radius:8px;background:transparent;border:1px solid transparent;color:inherit;font:inherit;font-size:13px;text-align:start;cursor:pointer;}
.cq-gw-row.on,.cq-gw-row:hover{background:#ffffff0d;border-color:#E8C77855;}
.cq-gw-oth{cursor:default;opacity:.75;}
.cq-gw-oth .cq-gw-name{white-space:normal;display:block;-webkit-line-clamp:unset;}
.cq-gw-names text{pointer-events:none;font-family:'Space Grotesk',sans-serif;paint-order:stroke;}.cq-gw-names text.on{font-weight:600;}
.cq-gw-cities{pointer-events:none;}.cq-gw-cities text{font-family:'Space Grotesk',sans-serif;paint-order:stroke;}.cq-gw-cities .cap text{font-weight:600;}
.cq-gw-town{pointer-events:none;}.cq-gw-town text{font-family:'Space Grotesk',sans-serif;paint-order:stroke;stroke-width:.35px;}
.cq-gw-n{color:var(--muted,#aab4cc);font-size:11.5px;}
.cq-gw-name{overflow:hidden;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:break-word;}
.cq-gw-bar{height:10px;background:#ffffff0a;border-radius:5px;overflow:hidden;}
.cq-gw-bar i{display:block;height:100%;border-radius:5px;}
.cq-gw-v{text-align:end;font-family:'Space Mono',monospace;font-size:12px;}
.cq-gw-lvl{margin:4px 0 8px;padding-inline-start:18px;font-size:13px;line-height:1.5;color:var(--muted,#aab4cc);}
.cq-resume{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0;padding:10px 12px;border:1px solid #E8C77855;border-radius:12px;background:#E8C77812;font-size:14px;}
.cq-resume span{flex:1 1 200px;}
.cq-g3-hwrap{overflow-x:auto;max-width:100%;}
.cq-g3-help{width:100%;border-collapse:collapse;font-size:12.5px;margin:4px 0;}
.cq-g3-help th,.cq-g3-help td{padding:5px 6px;border-bottom:1px solid #ffffff14;text-align:start;vertical-align:top;}
.cq-g3-help thead th{color:var(--gold);font-weight:600;}
.cq-g3-help tbody th{font-weight:600;}
.cq-gl canvas:focus-visible{outline:2px solid #E8C778;outline-offset:-2px;}
.cq-gl-meas,.cq-gl-help{position:static;margin:6px 0;}
.cq-pr-gl{height:380px;}
.cq-fs-on .cq-pr-gl{height:68vh;height:68dvh;}
.cq-pr-seq{display:flex;flex-wrap:wrap;gap:3px;align-items:flex-end;margin:4px 0 8px;}
.cq-pr-aa{position:relative;width:24px;height:24px;border:0;border-radius:5px;color:#0b1020;font:700 12px 'Space Mono',monospace;cursor:pointer;padding:0;margin-top:12px;}
.cq-pr-aa.on{outline:2px solid #fff;outline-offset:1px;}
.cq-pr-aa i{position:absolute;top:-13px;left:0;right:0;text-align:center;font:400 9px 'Space Mono',monospace;color:var(--muted,#aab4cc);font-style:normal;}
.cq-pr-end{font:700 11px 'Space Mono',monospace;color:var(--gold);padding:0 3px 5px;}
.cq-sep-goal{margin:10px 0;}.cq-sep-goal ul{list-style:none;margin:4px 0;padding:0;display:flex;flex-wrap:wrap;gap:4px 14px;}.cq-sep-goal li{line-height:1.6;}.cq-sep-goal li[data-ok="1"]{color:#7fe3a1;}.cq-sep-goal span{opacity:.85;font-size:13px;}
.cq-sep-pots{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:8px;margin:6px 0 10px;}
.cq-sep-pot{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 6px;background:#0f1a36;color:#e9eefb;border:2px solid #ffffff22;border-radius:12px;font:inherit;font-size:13px;line-height:1.4;cursor:pointer;min-width:0;}.cq-sep-pot.on{border-color:#E8BE4F;}.cq-sep-pot svg{width:84px;height:auto;}.cq-sep-pot small{font-size:12px;opacity:.9;text-align:center;}.cq-sep-pot em{font-style:normal;font-weight:700;}
.cq-sep-ops{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;margin:6px 0;}.cq-sep-ops .cq-orb-btn{white-space:normal;min-height:44px;}
.cq-sep-res{display:grid;grid-template-columns:minmax(120px,190px) 1fr;gap:10px;align-items:center;margin:8px 0;}@media (max-width:420px){.cq-sep-res{grid-template-columns:1fr;}.cq-sep-sch{margin:0 auto;}}
.cq-sep-sch{width:100%;max-width:190px;background:#0b1430;border-radius:12px;}.cq-sep-win:focus{outline:none;}.cq-sep-win ol{margin:4px 0;padding-inline-start:20px;line-height:1.6;}.cq-sep[data-won="1"] .cq-hy[data-hyphase="idle"]{display:none;}
.cq-sep-ops bdi{white-space:nowrap;}.cq-chr-plate{width:100%;height:auto;display:block;margin:10px auto;}.cq-chr-row{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;margin:8px 0;}.cq-chr-row input{width:84px;min-height:40px;background:#0f1a36;color:inherit;border:1px solid #ffffff55;border-radius:8px;padding:4px 8px;font:inherit;}.cq-chr-num{margin:6px 0;}.cq-chr-num summary{min-height:32px;cursor:pointer;}.cq-chr-num ul{margin:4px 0;padding-inline-start:20px;line-height:1.6;}
.cq-chr-tb{border-collapse:collapse;margin:8px 0;}.cq-chr-tb caption{text-align:start;font-size:13px;}.cq-chr-tb th,.cq-chr-tb td{padding:4px 10px;border-bottom:1px solid #ffffff22;font-weight:400;text-align:start;}.cq-chr-tb i{display:inline-block;width:12px;height:12px;border-radius:50%;margin-inline-end:8px;vertical-align:-1px;}
.cq-dt-bench{display:grid;grid-template-columns:minmax(90px,140px) 1fr;gap:10px;align-items:start;margin:8px 0;}
@media (max-width:420px){.cq-dt-bench{grid-template-columns:1fr;}.cq-dt-sample{max-width:150px;margin:0 auto;}}
.cq-dt-sample{width:100%;height:auto;display:block;background:#ffffff08;border-radius:12px;}
.cq-dt-obs{margin:4px 0;padding-inline-start:18px;font-size:14px;line-height:1.5;}
.cq-dt-sus.out{opacity:.5;text-decoration:line-through;}
.cq-dt-why{background:#0f1a36;color:inherit;border:1px solid #ffffff22;border-radius:8px;padding:4px 6px;font:inherit;font-size:13px;max-width:100%;}
.cq-title .cq-wm{display:block;height:60px;width:auto;max-width:100%;overflow:visible;}
@media (max-width:380px){.cq-title .cq-wm{height:52px;}}
.cq-title .cq-t1{font-family:'Space Grotesk',sans-serif;font-weight:600;color:#eef3ff;font-size:.82em;letter-spacing:.01em;}
.cq-title .cq-t2{font-family:'Cormorant Garamond',serif;font-weight:700;background:linear-gradient(160deg,#b98a32,#f6d985 45%,#fff3cf 55%,#d9ad4f 75%,#a8792a);-webkit-background-clip:text;background-clip:text;color:transparent;}
.cq-logo.cq-logo-emb{background:none;border:0;box-shadow:none;padding:0;width:46px;height:46px;overflow:visible;}
.cq-fs-bar{display:flex;justify-content:flex-end;gap:6px;flex-wrap:wrap;margin:2px 0 4px;}
.cq-fs-on{position:fixed;top:0;right:0;bottom:0;left:0;z-index:65;background:#060c22;overflow:auto;-webkit-overflow-scrolling:touch;
  padding:max(6px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));}
.cq-fs-on .cq-fs-bar{position:sticky;top:0;z-index:5;background:#060c22e8;padding:4px 0;margin:0 0 4px;}
.cq-fs-on .cq-med{height:auto;max-height:78vh;max-height:78dvh;}
.cq-fs-bare .cq-med{max-height:88vh;max-height:88dvh;}
.cq-fs-on .cq-gl,.cq-fs-on .cq-mv-gl{height:66vh;height:66dvh;}
.cq-fs-on .cq-mv-views.two .cq-mv-gl{height:46vh;height:46dvh;}
.cq-fs-on .cq-rx-svg{max-width:none;max-height:74vh;max-height:74dvh;}
.cq-fs-on .cq-el-svg{max-width:none;height:auto;max-height:70vh;max-height:70dvh;}
.cq-fs-bare .cq-el-svg{max-height:84vh;max-height:84dvh;}
.cq-fs-bare p:not(.cq-fs-keep),.cq-fs-bare .cq-rp-info,.cq-fs-bare .cq-mv-info:not(.cq-fs-keep){display:none;}
.cq-el-svg{display:block;width:100%;max-width:560px;height:auto;margin:6px auto;}
.cq-el-eq{text-align:center;font-family:'Space Mono',monospace;font-size:14px;color:#E8C778;margin:6px 0 2px;}
.cq-el-bond{stroke:#c9d3ea;stroke-opacity:.35;stroke-width:2;}
.cq-el-void{fill:none;stroke:#E8C778;stroke-width:1.4;stroke-dasharray:3 2.5;}
.cq-el-q{fill:#E8C778;font-family:'Space Grotesk',sans-serif;paint-order:stroke;stroke:#081130;stroke-width:3px;}
.cq-el-arr path{fill:none;stroke:#E8C778;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;}
.cq-el-cnt .cq-link-chip.ok{border-color:#9df0c5aa;color:#d9fbe9;}
${legibleCss()}
/* dessins : sens de gauche à droite pour le placement ; chaque texte garde son propre sens de lecture (arabe) */
svg[dir="ltr"] text,.cq-rx-svg text{direction:ltr;unicode-bidi:plaintext;}
.cq-rx-svg{display:block;width:100%;max-width:520px;height:auto;margin:0 auto;}
.cq-rx-bg{fill:#081130;stroke:#ffffff14;}
.cq-rx-lbl{fill:#e6ecf8;font-family:'Space Mono',monospace;font-size:max(11px,calc(11px*var(--u,1)));font-weight:700;}
.cq-rx-q{fill:#FFE9A8;font-family:'Space Mono',monospace;font-size:17px;font-weight:700;}
.cq-rx-note{color:#f3e3b5;}
.cq-orb-btn:disabled{opacity:.4;cursor:default;}
.cq-mode{padding:11px 4px;}
.cq-mol-lib{display:flex;align-items:center;gap:8px;margin:8px 0;}
.cq-med-vs{font:600 9.5px "Space Grotesk",sans-serif;fill:#9FE6F5;paint-order:stroke;stroke:#070d22;stroke-width:3px;}
.cq-med-mark{fill:none;stroke:#E8C778;stroke-width:3;}
.cq-med-chir{fill:none;stroke:#ff8fd0;stroke-width:2;stroke-dasharray:4 3;}
.cq-med-chi{font:700 15px "Space Grotesk",sans-serif;fill:#ff8fd0;paint-order:stroke;stroke:#070d22;stroke-width:3px;}
.cq-med-ox{font:700 11px "Space Mono",monospace;fill:#ffd166;paint-order:stroke;stroke:#070d22;stroke-width:3px;}
.cq-mol-lib select{flex:1;min-width:0;padding:8px 10px;border-radius:9px;background:#0b1635;color:#e6ecf8;border:1px solid #ffffff22;font-family:'Space Grotesk',sans-serif;font-size:13px;}
.cq-mol-el{min-width:38px;padding:6px 8px;border-radius:9px;cursor:pointer;font-family:'Space Mono',monospace;font-weight:700;font-size:13px;color:#fff;
  background:color-mix(in srgb,var(--c) 22%,transparent);background:#ffffff0d;border:1.5px solid var(--c);}
.cq-mol-el.on{background:var(--c);color:#0b1020;box-shadow:0 0 0 2px #E8C77866;}
.cq-orb-btn.done{border-color:#d8b15a88;color:#E8C778;}
.cq-env-btn{cursor:pointer;font:inherit;color:inherit;}
.cq-env-btn.on{border-color:#e8c46a;color:#ffe08a;}
/* boutons-pastilles de la scène atomique : sans le style gris par défaut du navigateur (contraste insuffisant, relevé par Lighthouse) */
.cq-sub-chip.cq-env-btn{background:transparent;border:1px solid #ffffff2e;border-radius:9px;padding:4px 10px;}
.cq-sub-chip.cq-env-btn.on{border-color:#e8c46a;background:#ffffff0d;}
.cq-med{display:block;width:100%;height:auto;max-height:360px;touch-action:manipulation;border-radius:12px;margin-top:6px;}
.cq-eqs{margin-top:14px;}
.cq-eqs-row{display:flex;align-items:center;gap:6px;overflow-x:auto;padding:6px 2px 10px;scroll-snap-type:x proximity;}
.cq-eqs-card{flex:0 0 auto;width:min(46vw,210px);background:#0e1838;border:1px solid #ffffff14;border-radius:14px;padding:8px;scroll-snap-align:start;cursor:pointer;}
.cq-eqs-card.on{border-color:#6fe3ff;box-shadow:0 0 0 1px #6fe3ff55;}
.cq-eqs-card .cq-med{max-height:170px;margin-top:2px;}
.cq-eqs-f{margin:0 0 2px;font-weight:600;text-align:center;}
.cq-eqs-n{margin:18px 0;text-align:center;color:#9fb6e2;font-size:14px;}
.cq-eqs-op{flex:0 0 auto;font-size:22px;color:#e8c46a;}
.cq-med-bg{fill:#081130;stroke:#ffffff14;}
.cq-med-bond{stroke:#c9d3ea;stroke-width:2.6;stroke-linecap:round;}
.cq-med-hit{stroke:transparent;stroke-width:30;}
.cq-med-bondg{cursor:pointer;}
.cq-med-atom{cursor:pointer;}
.cq-med-lbl{fill:#fff;font-family:'Space Mono',monospace;font-weight:700;font-size:max(14px,calc(11px*var(--u,1)));pointer-events:none;}
.cq-m3{display:block;width:100%;height:auto;max-height:340px;touch-action:none;border-radius:12px;margin-top:6px;background:#081130;cursor:grab;}
.cq-m3-bond{stroke:#aab6cf;stroke-width:3.2;stroke-linecap:round;}
.cq-m3-lbl{fill:#fff;font-family:'Space Mono',monospace;font-weight:700;font-size:11px;text-anchor:middle;pointer-events:none;}
.cq-mol-info{margin-top:10px;}
.cq-mol-name{margin:0 0 6px;font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:600;color:#fff;overflow-wrap:anywhere;hyphens:auto;}
.cq-mol-tiles{display:flex;flex-wrap:wrap;gap:8px;}
.cq-mol-tiles span{display:flex;flex-direction:column;padding:7px 11px;border-radius:10px;background:#ffffff08;border:1px solid #ffffff14;}
.cq-mol-tiles b{font-family:'Space Mono',monospace;font-size:16px;color:#E8C778;}
.cq-mol-tiles i{font-style:normal;font-size:11px;color:var(--muted);}
.cq-mol-err{color:#ff9b8f;font-size:13.5px;}
.cq-mol-shapes{margin:6px 0;padding-inline-start:18px;font-size:13px;color:#dfe6f5;line-height:1.6;}
.cq-med-lp{fill:#E8C778;}
.cq-med-qp{fill:#e8483b;stroke:#0b1430;stroke-width:1;}
.cq-med-qm{fill:#3a8dff;stroke:#0b1430;stroke-width:1;}
.cq-med-qt{fill:#fff;font-size:max(10px,calc(11px*var(--u,1)));font-weight:700;}
.cq-med-rad{fill:#6fe3ff;stroke:#0b1430;stroke-width:1;filter:drop-shadow(0 0 3px #6fe3ffaa);}
.cq-med-h{font-size:max(12px,calc(11px*var(--u,1)));fill:#e6ecf8;}
.cq-mol-status{margin:0 0 6px;padding:5px 10px;border-radius:8px;font-size:12.5px;font-weight:600;display:inline-block;}
.cq-mol-status.ok{color:#5fd39b;background:#5fd39b18;}
.cq-mol-status.hyp{color:#f3e3b5;background:#e8c77818;}
.cq-mol-status.bad{color:#ff9b8f;background:#ff6b6b18;}
.cq-mol-flag{margin:2px 0;font-size:12.5px;color:#ffd7ae;}
.cq-fb{margin:12px 0 4px;}
.cq-fb-btn{background:none;border:1px dashed #ffffff33;color:#c9d3ea;border-radius:10px;padding:7px 12px;cursor:pointer;font-family:'Space Grotesk',sans-serif;font-size:12.5px;}
.cq-fb-box{margin-top:8px;padding:9px 11px;border-radius:10px;background:#ffffff08;border:1px solid #ffffff14;font-size:12.5px;color:#c9d3ea;}
.cq-fb-box p{margin:0 0 6px;}
.cq-fb-box a{text-decoration:none;display:inline-block;}
.cq-anim-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:0 2px 8px;}
.cq-anim-btn{padding:5px 10px;border-radius:8px;font-family:'Space Grotesk',sans-serif;font-size:12px;font-weight:600;
  color:#e6ecf8;cursor:pointer;background:#ffffff0d;border:1px solid #ffffff22;min-height:30px;}
.cq-anim-btn.on{color:#1a1304;background:linear-gradient(135deg,#E8C778,#d8b15a);border-color:#d8b15a;}
.cq-speed{display:flex;align-items:center;gap:6px;font-size:11.5px;color:var(--muted);}
.cq-speed input{width:92px;accent-color:#d8b15a;}
.cq-speed b{font-family:'Space Mono',monospace;font-size:11.5px;color:#e6ecf8;min-width:34px;}
.cq-real-note{margin:0 2px 8px;font-size:12.5px;line-height:1.5;color:#f3e3b5;font-weight:300;}
.cq-val-row{display:flex;flex-direction:column;align-items:flex-start;gap:6px;margin:0 2px 8px;}
.cq-val-btn{flex:none;}
.cq-val-note{margin:0;font-size:12.5px;line-height:1.5;color:#cfe8ff;font-weight:300;}
.cq-val-note b{color:#9AE6F5;font-weight:600;font-family:'Space Mono',monospace;font-size:12px;}
.cq-nz{margin-top:8px;border:1px solid #ffffff14;border-radius:10px;background:#ffffff06;}
.cq-nz summary{cursor:pointer;padding:8px 11px;font-size:12.5px;font-weight:600;color:var(--gold);list-style-position:inside;}
.cq-nz[open] summary{border-bottom:1px solid #ffffff10;}
.cq-nz-svg{display:block;width:100%;max-width:420px;height:auto;margin:6px auto 0;}
.cq-nz-frame{fill:#0a142e;stroke:#ffffff22;stroke-width:1;}
.cq-nz-grid{stroke:#ffffff0f;stroke-width:1;}
.cq-nz-eq{stroke:#9fb6e2;stroke-opacity:.55;stroke-width:1;stroke-dasharray:4 4;}
.cq-nz-eqlbl{fill:#9fb6e2;font-size:max(9.5px,calc(11px*var(--u,1)));font-family:'Space Mono',monospace;}
.cq-nz-nat{stroke:#7fb2ff;stroke-opacity:.75;stroke-width:2.6;stroke-linecap:round;fill:none;}
.cq-nz-you{fill:#E8C778;}
.cq-nz-you-ring{fill:none;stroke:#E8C778;stroke-width:1.4;stroke-opacity:.8;}
.cq-nz-tick{fill:#8d9bb8;font-size:max(9px,calc(11px*var(--u,1)));font-family:'Space Mono',monospace;}
.cq-nz-ax{fill:#c9d3ea;font-size:max(10px,calc(11px*var(--u,1)));font-family:'Space Grotesk',sans-serif;font-weight:600;}
.cq-nz-leg{display:flex;flex-wrap:wrap;gap:6px 14px;padding:4px 11px 0;font-size:11.5px;color:#aebbd6;}
.cq-nz-leg i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-inline-end:5px;vertical-align:-1px;}
.cq-nz-leg .d-nat{background:#7fb2ff;}
.cq-nz-leg .d-you{background:#E8C778;}
.cq-nz-txt{margin:6px 11px 10px;font-size:12.5px;line-height:1.5;color:#dfe6f5;}

/* définitions essentielles */
.cq-defs{margin:26px 2px 0;position:relative;z-index:1;}
.cq-defs-title{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:21px;margin:0;
  color:#fff;margin:0 0 12px;}
.cq-defs-toggle{display:flex;align-items:center;justify-content:space-between;gap:12px;
  width:100%;cursor:pointer;background:rgba(255,255,255,.03);
  border:1px solid rgba(232,199,120,.18);border-radius:12px;padding:11px 15px;text-align:start;}
.cq-defs-toggle:hover{background:rgba(232,199,120,.08);border-color:rgba(232,199,120,.34);}
.cq-defs-chev{color:#E8C778;font-size:14px;}
.cq-defs-grid{display:grid;grid-template-columns:1fr;gap:10px;}
.cq-def{padding:13px 15px;border-radius:14px;background:linear-gradient(160deg,#16264e44,#0c193855);
  border:1px solid #ffffff12;}
.cq-def-term{display:block;font-family:'Space Grotesk',sans-serif;font-weight:600;
  font-size:14px;color:var(--gold-bright);letter-spacing:.02em;margin-bottom:4px;}
.cq-def-text{display:block;font-size:13.5px;line-height:1.5;color:#dfe7f5;font-weight:300;}
.cq-defs-note{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:15px;
  color:var(--muted);margin:11px 2px 0;}
@media (min-width:700px){ .cq-defs-grid{grid-template-columns:1fr 1fr;gap:12px;} }
.cq-rtl .cq-defs-title,.cq-rtl .cq-def,.cq-rtl .cq-defs-note{text-align:right;}

/* radioactivité */
.cq-cell-radio{position:absolute;bottom:2px;right:3px;font-size:8px;line-height:1;
  opacity:.85;pointer-events:none;}
.cq-radio{margin-top:8px;font-size:13px;font-weight:600;color:#ffd54a;line-height:1.4;
  display:flex;align-items:center;gap:5px;}
.cq-rtl .cq-radio{flex-direction:row-reverse;text-align:right;}
`;

/* ===================== THÈME CLAIR : jetons de couleur et feuille générée ===================== */
// Le thème sombre reste la référence (identité KOTCHAMI). Le thème clair est DÉRIVÉ de CSS par des règles
// fixes, selon le rôle de chaque couleur :
//  - texte (color, fill, stroke…) : une couleur claire devient foncée, même teinte (or → or foncé, cyan → bleu canard) ;
//  - surface (fond, bordure, ombre) : un fond nuit devient un fond clair légèrement bleuté ; un voile blanc
//    translucide devient un voile bleu nuit translucide ; les couleurs d'accent (or, vert…) restent.
// Les « scènes » scientifiques (atome, noyau, orbitales, échelles, 3D) restent volontairement sombres :
// on y voit mieux la lumière des électrons, comme sur un écran de laboratoire.
const TH_KEY = "cq:theme";
// une scène sombre porte la classe cq-dark : ni elle ni son contenu ne sont éclaircis
const TH_NOT = ":not(.cq-dark):not(.cq-dark *)";
const thSel = (x) => { const m = x.match(/^(.*?)((?:::?(?:before|after|placeholder|selection|marker|-webkit-[a-z-]+))+)$/); return m ? m[1] + TH_NOT + m[2] : x + TH_NOT; };
const TH_TOKENS = {   // le système de couleurs, en un seul endroit
  dark: { "--navy0": "#070f24", "--navy1": "#0c1838", "--navy2": "#142a52", "--gold": "#d8b15a", "--gold-bright": "#E8C778", "--ink": "#EAF0FB", "--muted": "#9FB0C8" },
  light: { "--navy0": "#e7ecf5", "--navy1": "#f7f9fd", "--navy2": "#dfe6f2", "--gold": "#946c12", "--gold-bright": "#a47817", "--ink": "#13203d", "--muted": "#4a5874" },
};
const thParse = (c) => {
  c = c.trim().toLowerCase();
  let m = c.match(/^#([0-9a-f]{3,8})$/);
  if (m) { let h = m[1]; if (h.length === 3 || h.length === 4) h = h.split("").map((x) => x + x).join("");
    if (h.length !== 6 && h.length !== 8) return null;
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1]; }
  m = c.match(/^rgba?\(([^)]+)\)$/);
  if (m) { const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); if (p.length < 3) return null; return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
  return null;
};
const thHsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s, l]; };
const thRgb = (h, s, l) => { const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [f(0), f(8), f(4)].map((x) => Math.round(x * 255)); };
const thOut = ([r, g, b], a) => (a >= 0.999 ? "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("") : `rgba(${r},${g},${b},${Math.round(a * 1000) / 1000})`);
// une couleur du thème sombre → sa version claire, selon son rôle
function thLight(c, role) {
  const p = thParse(c); if (!p) return c;
  let [h, s, l] = thHsl(p); const a = p[3];
  if (role === "text") {
    if (l <= 0.55) return c;                                   // déjà foncée (texte sur bouton or…)
    if (s < 0.18) { h = 222; s = 0.42; }                       // blancs et gris → bleu nuit
    return thOut(thRgb(h, Math.min(s, 0.85), Math.min(0.36, 0.1 + (1 - l) * 0.75)), a);
  }
  if (l > 0.75 && a < 0.6) return thOut(thRgb(222, 0.45, 0.22), Math.min(1, a * 1.15));   // voile blanc → voile bleu nuit
  if (l < 0.32) return thOut(thRgb(h, s * 0.55, 0.975 - l * 0.4), a);                     // fond nuit → fond clair
  return c;                                                                               // accents : inchangés
}
const TH_TEXT_PROPS = /^(color|fill|stroke|caret-color|text-decoration-color|-webkit-text-fill-color|text-shadow|outline|outline-color|--ink|--muted|--gold|--gold-bright)$/;
const thValue = (prop, v) => (TH_TEXT_PROPS.test(prop) ? v.replace(/var\((--(?:c|cc|mc))\)/g, "var($1-t,var($1))") : v).replace(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g, (c) => thLight(c, TH_TEXT_PROPS.test(prop) ? "text" : "surface"));
// découpe des déclarations en respectant parenthèses et guillemets (url(data:…;…))
const thDecls = (body) => { const out = []; let d = 0, q = "", cur = "";
  for (const ch of body) { if (q) { if (ch === q) q = ""; } else if (ch === '"' || ch === "'") q = ch; else if (ch === "(") d++; else if (ch === ")") d--; else if (ch === ";" && !d) { out.push(cur); cur = ""; continue; } cur += ch; }
  if (cur.trim()) out.push(cur); return out; };
function thSheet(css, pre) {
  let out = "", i = 0;
  while (i < css.length) {
    const ob = css.indexOf("{", i); if (ob < 0) break;
    const head = css.slice(i, ob).trim();
    // fin du bloc correspondant
    let d = 1, j = ob + 1; while (j < css.length && d) { if (css[j] === "{") d++; else if (css[j] === "}") d--; j++; }
    const body = css.slice(ob + 1, j - 1);
    if (head.startsWith("@media") || head.startsWith("@supports")) { const inner = thSheet(body, pre); if (inner) out += head + "{" + inner + "}\n"; }
    else if (!head.startsWith("@")) {
      const sels = head.split(",").map((x) => x.trim()).filter(Boolean);
      const decls = thDecls(body).map((x) => { const k = x.indexOf(":"); if (k < 0) return ""; const prop = x.slice(0, k).trim().toLowerCase(), val = x.slice(k + 1);
        if (!/#[0-9a-fA-F]{3,8}\b|rgba?\(|var\(--(c|cc|mc)\)/.test(val)) return ""; return prop + ":" + thValue(prop, val); }).filter(Boolean);   // couleurs inchangées gardées aussi : l'ordre de la cascade d'origine est respecté
      if (sels.length && decls.length) out += sels.map((x) => (/^(html|body|:root)\b/.test(x) ? x.replace(/^(html|:root)/, pre) : pre + " " + thSel(x))).join(",") + "{" + decls.join(";") + "}\n";
    }
    i = j;
  }
  return out;
}
const thVars = (sel, t) => sel + "{" + Object.entries(TH_TOKENS[t]).map(([k, v]) => k + ":" + v).join(";") + "}";
let __thLight = null;
function lightCss() {
  if (__thLight) return __thLight;
  const pre = "html.cq-light", scenes = pre + " .cq-dark";
  __thLight = thSheet(CSS.replace(/\/\*[\s\S]*?\*\//g, ""), pre)
    + thVars(pre + " .cq-root", "light") + "\n"
    + pre + " body{background:#eef2f9;}\n" + pre + " .cq-stars{display:none;}\n"
    // le logo : « Chemistry » passe en bleu nuit sur fond clair (version claire de la charte)
    + pre + " .cq-wm [fill=\"#f4f8ff\"]{fill:#0c1838;}" + pre + " .cq-wm [stroke=\"#7cc4ff\"]{stroke:#2d6fd6;}\n"
    // l'emblème en version claire (d'après la version validée sur fond blanc) : fiole en verre bleu, liquide doré
    + pre + " .cq-logo-emb [fill=\"#0a1c52\"]{fill:#e3efff;opacity:.95;}" + pre + " .cq-logo-emb [stroke=\"#a9e2ff\"]{stroke:#1d5ad8;}" + pre + " .cq-logo-emb [fill=\"#cfefff\"]{fill:#3f8dff;}\n"
    // les scènes scientifiques gardent les couleurs et le texte du thème sombre
    + thVars(scenes, "dark") + "\n" + scenes + "{color:#EAF0FB;}\n"
        + pre + " .cq-atom.cq-dark{background:radial-gradient(circle at 50% 45%,#16244f,#070d22 78%);border-radius:22px;}\n";
  return __thLight;
}
// choix enregistré : "dark" (par défaut), "light" ou "auto" (suit le réglage du téléphone)
const thStored = () => { try { const t = localStorage.getItem(TH_KEY); return t === "light" || t === "auto" ? t : "dark"; } catch (e) { return "dark"; } };
const thEffective = (t) => (t === "auto" ? (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : t);
function thApply(t) {
  const light = thEffective(t) === "light", h = document.documentElement; TH_LIGHT_NOW = light;
  h.classList.toggle("cq-light", light); h.style.colorScheme = light ? "light" : "dark";
  let st = document.getElementById("cq-light-css");
  if (light && !st) { st = document.createElement("style"); st.id = "cq-light-css"; st.textContent = lightCss(); document.head.appendChild(st); }
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", light ? "#f7f9fd" : "#0b1430");
}
const THM_TXT = { fr: { dark: "Thème sombre", light: "Thème clair", auto: "Thème automatique (comme le téléphone)" }, get en() { return __cqT("core-217", "en", 188); }, get ar() { return __cqT("core-217", "ar", 188); } };
// couleur de texte écrite dans le code (style={{ color }}) : adaptée au thème clair
let TH_LIGHT_NOW = false;
const thc = (c) => (TH_LIGHT_NOW && typeof c === "string" ? thLight(c, "text") : c);
const CLS_TXT = { fr: { on: "Affichage classe", off: "Quitter l'affichage classe", quiz: "⏱ Défi grand écran", quizD: "Chronomètre et tableau périodique, à projeter en classe" },
  get en() { return __cqT("core-217", "en", 189); },
  get ar() { return __cqT("core-217", "ar", 189); } };
const THM_ICON = { dark: "☾", light: "☀", auto: "◐" };


/* ===== généré par split.mjs : chargement des laboratoires à la demande ===== */
let __cqLabsP = null;
const __cqScript = (src) => new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.async = false; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
const __cqPack = (b, l) => !!(window.__cqI18N && window.__cqI18N[b + "-" + APP_VERSION + "-" + l]);
// langue anglaise ou arabe : son paquet de textes est chargé avant usage (le français est dans app.js)
export function ensureLang(l) {
  if (l !== "en" && l !== "ar") return Promise.resolve();
  const need = [];
  if (!__cqPack("core", l)) need.push("i18n-" + l + ".js?v=" + APP_VERSION);
  if ((window.__cqLabs || __cqLabsP) && !__cqPack("labs", l)) need.push("labs-" + l + ".js?v=" + APP_VERSION);
  return Promise.all(need.map(__cqScript)).then(() => { if (!__cqPack("core", l)) throw new Error("lang"); });
}
export const __cqInitialLang = () => (DEEP.lang || (STORED.lang === "fr" || STORED.lang === "en" || STORED.lang === "ar" ? STORED.lang : detectLang()));
export function loadLabs() {
  if (window.__cqLabs) return Promise.resolve(window.__cqLabs);
  if (!__cqLabsP) __cqLabsP = (() => {
    // les textes des laboratoires (langues déjà chargées) passent avant labs.js : ordre garanti (async = false)
    const L = ["en", "ar"].filter((l) => __cqPack("core", l) && !__cqPack("labs", l));
    const ps = L.map((l) => __cqScript("labs-" + l + ".js?v=" + APP_VERSION));
    ps.push(__cqScript("labs.js?v=" + APP_VERSION));
    return Promise.all(ps).then(() => { if (!window.__cqLabs) throw new Error("labs"); try { window.dispatchEvent(new Event("cq:labs")); } catch (e) {} return window.__cqLabs; });
  })().catch((e) => { __cqLabsP = null; throw e; });
  return __cqLabsP;
}
function lazyLab(name) {
  return function LazyLab(props) {
    const [M, setM] = useState(() => window.__cqLabs || null), [err, setErr] = useState(false);
    useEffect(() => { if (!M) loadLabs().then(setM).catch(() => setErr(true)); }, []);
    if (M && M[name]) { const K = M[name]; return <K {...props} />; }
    return <div className="cq-lazy" role="status" aria-live="polite">{err ? <button type="button" className="cq-anim-btn" onClick={() => { setErr(false); loadLabs().then(setM).catch(() => setErr(true)); }}>↻</button> : <span className="cq-lazy-dot" />}</div>;
  };
}
const LazyLabPanel = lazyLab("LabPanel");
const LazyMoleculeLab = lazyLab("MoleculeLab");
const LazyWhatsNewList = lazyLab("WhatsNewList");
const LazyClassQuiz = lazyLab("ClassQuiz");
const LazyStudioPanel = lazyLab("StudioPanel");
const LazyCarnetPanel = lazyLab("CarnetPanel");
const LazyPassportPanel = lazyLab("PassportPanel");
const LazySearchPanel = lazyLab("SearchPanel");
const LazyLexiconPanel = lazyLab("LexiconPanel");
const LazyGameSpace = lazyLab("GameSpace");
const LazyAtlasSpace = lazyLab("AtlasSpace");
export const __CORE = { A0_PM, AME_MAX_A, AME_SOURCE, ANGLE, APP_SEMVER, APP_URL, ATM, AU, BK_TXT, B_MEASURED, CAF2, CAMPAIGNS, CATS, CHR_ASK, CHR_FRONT, CHR_IDS, CHR_KEY, CHR_PENS, CHR_SETUP, CHR_SOLV, CHR_SPOT, CHR_TRY, CL_SRC, CMP_TXT, CSCL, CU, CUBE_CLASSES, DECAYS, DECAY_DAUGHTER, DEFINITIONS, DEFI_ATOMS, DEFI_KEYS, DEFI_MOST, DETOUR_REST, DETOUR_TRIES, DIAMOND, DOC_REACTIONS, EA, EA_S, EB_K, ELDATA, ELEMENTS, EXPLOIT_FAMS, EX_BALMER, EX_TOAST, EX_TXT, FE_ALPHA, FISSION_CHANNELS, Feedback, GAME_KEY, GEO, GRAPHITE, GW, GW_TXT, HALF_LIFE, HE2_STRONG, HEX, HINT_BONUS, HS_TOL, HY_REQ_TXT, H_STRONG, I18N, IDENTITY, IE1, KE_LEVELS, KS_TXT, LEARN_KEY, LIFETIME, LX_TXT, MCOL, MEV_J, MG, MISSIONS, MOLLIB, MOL_CHALLENGES, MOL_ELEMS, MOL_MAX_ATOMS, MVAL, MVALX, NM, NUC, NUC_MASS_ME, NucleusBuilder, PATHS, PATH_STEPS, PATH_TXT, PF_TXT, PHASE, PT, PT_PROPS, PT_TXT, QS_TXT, QUARTZ, QUEST, QrCode, RCOV, RION, ROCKSALT, RVDW, RX, RX_COUPLE, RX_E0, RX_N, RX_SP, SALT_ZOOM, SEP_FILTER_UM, SEP_IDS, SEP_KEY, SEP_NACL_SOL, SEP_OPS, SEP_WATER, SHAPE, STATUS_TXT, STRUCTS, ST_TXT, SUBLIM, SUPDIG, SUPN, SY, TH_BE, TH_G, TH_RX, TROPHIES, U_MEV, VAL_LEX, ZIG, ZNS, ZOOM_EXP_MAX, ZOOM_EXP_MIN, ZOOM_SRC, a2, absorptions, ameList, analyseFusion, atomTally, audioState, availableLevels, balanceRead, band, bindingOf, blockOf, blockSites, bohrEnergy, bohrRadiusPm, bondPairs, brine, buildIndex, camFit, camLevel, camOf, camPan, camScreenToSvg, camUnitsPerPx, camVB, camZoom, canWebGL, carnetAdd, catOf, cellContent, cellFormula, centralSite, chOk, chargeBounds, checkMission, chrCheckRf, chrInk, chrLoad, chrPlate, chrRead, chrSpots, chrTry, collide, completeMission, computeExploits, concentration, coordination, copyText, cqCtx, cqLast, cqLex, cqQ, cqSfx, crystalDensity, crystalSites, cubeGrid, dailyStep, dataStatus, decide, defiCheck, defiClues, defiCode, defiSame, defiState, defiWrite, degeneracy, ebSolve, emissions, exGet, exMark, exPing, exToastOn, exploitMetrics, ficheSearchEntries, ficheTerm, ficheText, findMentions, fitRatio, fmtMeV, focusLandmark, formulaCounts, formulaIsFixed, formulaMass, gameEmpty, gameGems, gameLoad, gemsFrom, givenFor, gridPos, halfTime, hillOf, hyReqList, hydrogenLines, initialRate, ionizationEnergy, isConfigPredicted, kSearch, keLoc, landmarksAt, learnClean, learnDay, learnDetour, learnMissionId, learnPathId, learnPathOf, learnPlan, learnReport, learnReview, learnSeed, learnSeedMissions, legendre, legible, levelOf, levelPopulationRatio, loadCQ3D, lowPowerDevice, makeScale, matMul, matchMeasured, matterDown, matterElements, matterGrains, matterIndex, matterOccurrences, matterPath, matterQuantify, matterUp, meanRadiusPm, minimalCoefs, missionById, missionsDone, molAddH, molAnalyze, molAromatic, molAttach, molBondO, molBondSum, molCap, molCharge, molChiral, molClone, molComponentOf, molComponents, molCounts, molDBE, molDuplicate, molEmbed3D, molFind, molFormula, molFreeDir, molFreeV, molGeometry, molHimp, molInventory, molKey, molKey2, molMake, molMass, molMerge, molNb, molNorm, molOver, molOx, molRemove, molRemoveAtom, molRings, molSub, molValidate, molVsepr, nbCenter, nearestDistance, neighbours, niceTicks, normText, nucLabel, nucleusPacking, packingFraction, parseFormulaAll, parseSci, pathMainBox, periodOf, pfNow, phaseModel, photonHit, photonWavelength, pick, plN, popRatio, ptEst, ptSt, ptState, ptVal, qsGet, radialShape, realPsi, recombine, rnd, rotX, rotY, rxCounts, rxMass, sampleAddWater, sampleBalance, sampleEvaporate, sampleNew, sepDone, sepGoals, sepLoad, sepMission, sepPure, sepSalt, sepStart, sepStep, sepStuck, sepWhere, seriesLimit, seriesName, siLength, slaterZeffOuter, spcRGB, stLoad, stSave, stateKind, stateName, structDensity, subN, subshellsFor, thc, toCart, transitionWavelength, unlocked, validState, valueMeta };
