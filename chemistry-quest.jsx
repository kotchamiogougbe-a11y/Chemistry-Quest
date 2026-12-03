import React, { useState, useMemo, useRef, useEffect } from "react";
import qrcode from "qrcode-generator";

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
const ELDATA = [
  [1.008,-259.2,-252.9,0.0,2.2,"gaz",1766,"Henry Cavendish"],
  [4.003,null,-268.9,0.0,null,"gaz",1895,"Sir William Ramsey, Nils Langet, P.T.Cleve"],
  [6.94,180.5,1342.0,0.534,0.98,"solide",1817,"Johann Arfwedson"],
  [9.012,1287.0,2468.0,1.85,1.57,"solide",1798,"Fredrich Wöhler, A.A.Bussy"],
  [10.81,2077.0,4000.0,2.34,2.04,"solide",1808,"Sir H. Davy, J.L. Gay-Lussac, L.J. Thénard"],
  [12.011,null,3825.0,2.2,2.55,"solide",null,"Connu depuis l'Antiquité"],
  [14.007,-210.0,-195.8,0.001,3.04,"gaz",1772,"Daniel Rutherford"],
  [15.999,-218.8,-183.0,0.001,3.44,"gaz",1774,"Joseph Priestly, Carl Wilhelm Scheele"],
  [18.998,-219.7,-188.1,0.002,3.98,"gaz",1886,"Henri Moissan"],
  [20.18,-248.6,-246.0,0.001,null,"gaz",1898,"Sir William Ramsey, M.W. Travers"],
  [22.99,97.8,882.9,0.97,0.93,"solide",1807,"Sir Humphrey Davy"],
  [24.305,650.0,1090.0,1.74,1.31,"solide",1808,"Sir Humphrey Davy"],
  [26.982,660.3,2519.0,2.7,1.61,"solide",1825,"Hans Christian Oersted"],
  [28.085,1414.0,3265.0,2.33,1.9,"solide",1824,"Jöns Berzelius"],
  [30.974,null,null,1.823,2.19,"?",1669,"Hennig Brand"],
  [32.06,null,444.6,2.07,2.58,"solide",null,"Connu depuis l'Antiquité"],
  [35.45,-101.5,-34.0,0.003,3.16,"gaz",1774,"Carl Wilhelm Scheele"],
  [39.948,-189.3,-185.8,0.002,null,"gaz",1894,"Sir William Ramsey, Baron Rayleigh"],
  [39.098,63.5,759.0,0.89,0.82,"solide",1807,"Sir Humphrey Davy"],
  [40.078,842.0,1484.0,1.54,1.0,"solide",1808,"Sir Humphrey Davy"],
  [44.956,1541.0,2836.0,2.99,1.36,"solide",1879,"Lars Nilson"],
  [47.867,1670.0,3287.0,4.506,1.54,"solide",1791,"William Gregor"],
  [50.941,1910.0,3407.0,6.0,1.63,"solide",1830,"Nils Sefström"],
  [51.996,1907.0,2671.0,7.15,1.66,"solide",1797,"Louis Vauquelin"],
  [54.938,1246.0,2061.0,7.3,1.55,"solide",1774,"Johann Gahn"],
  [55.845,1538.0,2861.0,7.87,1.83,"solide",null,"Connu depuis l'Antiquité"],
  [58.933,1495.0,2927.0,8.86,1.88,"solide",1739,"George Brandt"],
  [58.693,1455.0,2913.0,8.9,1.91,"solide",1751,"Axel Cronstedt"],
  [63.546,1084.6,2560.0,8.96,1.9,"solide",null,"Connu depuis l'Antiquité"],
  [65.38,419.5,907.0,7.134,1.65,"solide",null,"Connu depuis l'Antiquité"],
  [69.723,29.8,2229.0,5.91,1.81,"solide",1875,"Paul Émile Lecoq de Boisbaudran"],
  [72.63,938.3,2833.0,5.323,2.01,"solide",1886,"Clemens Winkler"],
  [74.922,817.0,616.0,5.75,2.18,"solide",null,"Connu depuis l'Antiquité"],
  [78.971,null,685.0,4.809,2.55,"solide",1818,"Jöns Berzelius"],
  [79.904,-7.2,58.8,3.103,2.96,"liquide",1826,"Antoine J. Balard"],
  [83.798,-157.4,-153.4,0.003,null,"gaz",1898,"Sir William Ramsey, M.W. Travers"],
  [85.468,39.3,688.0,1.53,0.82,"solide",1861,"R. Bunsen, G. Kirchoff"],
  [87.62,777.0,1377.0,2.64,0.95,"solide",1790,"A. Crawford"],
  [88.906,1522.0,3345.0,4.47,1.22,"solide",1789,"Johann Gadolin"],
  [91.224,1854.0,4406.0,6.52,1.33,"solide",1789,"Martin Klaproth"],
  [92.906,2477.0,4741.0,8.57,1.6,"solide",1801,"Charles Hatchet"],
  [95.95,2622.0,4639.0,10.2,2.16,"solide",1778,"Carl Wilhelm Scheele"],
  [97.907,2157.0,4262.0,11.0,2.1,"solide",1937,"Carlo Perrier, Émillo Segrè"],
  [101.07,2333.0,4147.0,12.1,2.2,"solide",1844,"Karl Klaus"],
  [102.906,1963.0,3695.0,12.4,2.28,"solide",1803,"William Wollaston"],
  [106.42,1554.8,2963.0,12.0,2.2,"solide",1803,"William Wollaston"],
  [107.868,961.8,2162.0,10.5,1.93,"solide",null,"Connu depuis l'Antiquité"],
  [112.414,321.1,767.0,8.69,1.69,"solide",1817,"Fredrich Stromeyer"],
  [114.818,156.6,2027.0,7.31,1.78,"solide",1863,"Ferdinand Reich, T. Richter"],
  [118.71,null,2586.0,7.287,1.96,"solide",null,"Connu depuis l'Antiquité"],
  [121.76,630.6,1587.0,6.68,2.05,"solide",null,"Connu depuis l'Antiquité"],
  [127.6,449.5,988.0,6.232,2.1,"solide",1782,"Franz Müller von Reichenstein"],
  [126.904,113.7,184.4,4.933,2.66,"solide",1811,"Bernard Courtois"],
  [131.293,-111.8,-108.1,0.005,2.6,"gaz",1898,"Sir William Ramsay; M. W. Travers"],
  [132.905,28.5,671.0,1.873,0.79,"solide",1860,"Gustov Kirchoff, Robert Bunsen"],
  [137.327,727.0,1845.0,3.62,0.89,"solide",1808,"Sir Humphrey Davy"],
  [138.905,920.0,3464.0,6.15,1.1,"solide",1839,"Carl Mosander"],
  [140.116,799.0,3443.0,6.77,1.12,"solide",1803,"W. von Hisinger, J. Berzelius, M. Klaproth"],
  [140.908,931.0,3520.0,6.773,1.13,"solide",1885,"C.F. Aver von Welsbach"],
  [144.242,1016.0,3074.0,7.01,1.14,"solide",1925,"C.F. Aver von Welsbach"],
  [144.913,1042.0,null,7.26,null,"solide",1945,"J.A. Marinsky, L.E. Glendenin, C.D. Coryell"],
  [150.36,1072.0,1794.0,7.52,1.17,"solide",1879,"Paul Émile Lecoq de Boisbaudran"],
  [151.964,822.0,1529.0,5.24,null,"solide",1901,"Eugène Demarçay"],
  [157.25,1313.0,3273.0,7.9,1.2,"solide",1880,"Jean de Marignac"],
  [158.925,1359.0,3230.0,8.23,null,"solide",1843,"Carl Mosander"],
  [162.5,1412.0,2567.0,8.55,1.22,"solide",1886,"Paul Émile Lecoq de Boisbaudran"],
  [164.93,1472.0,2700.0,8.8,1.23,"solide",1878,"J.L. Soret"],
  [167.259,1529.0,2868.0,9.07,1.24,"solide",1843,"Carl Mosander"],
  [168.934,1545.0,1950.0,9.321,1.25,"solide",1879,"Per Theodor Cleve"],
  [173.045,824.0,1196.0,6.9,null,"solide",1878,"Jean de Marignac"],
  [174.967,1663.0,3402.0,9.84,1.0,"solide",1907,"Georges Urbain"],
  [178.49,2233.0,4600.0,13.3,1.3,"solide",1923,"Dirk Coster, Georg von Hevesy"],
  [180.948,3017.0,5455.0,16.4,1.5,"solide",1802,"Anders Ekeberg"],
  [183.84,3414.0,5555.0,19.3,1.7,"solide",1783,"Fausto and Juan José de Elhuyar"],
  [186.207,3185.0,5590.0,20.8,1.9,"solide",1925,"Walter Noddack, Ida Tacke, Otto Berg"],
  [190.23,3033.0,5008.0,22.587,2.2,"solide",1804,"Smithson Tenant"],
  [192.217,2446.0,4428.0,22.562,2.2,"solide",1804,"S.Tenant, A.F.Fourcory, L.N.Vauquelin, H.V.Collet-Descoltils"],
  [195.084,1768.2,3825.0,21.5,2.2,"solide",1735,"Julius Scaliger"],
  [196.967,1064.2,2836.0,19.3,2.4,"solide",null,"Connu depuis l'Antiquité"],
  [200.592,-38.8,356.6,13.534,1.9,"liquide",null,"Connu depuis l'Antiquité"],
  [204.38,304.0,1473.0,11.8,1.8,"solide",1861,"Sir William Crookes"],
  [207.2,327.5,1749.0,11.3,1.8,"solide",null,"Connu depuis l'Antiquité"],
  [208.98,271.4,1564.0,9.79,1.9,"solide",null,"Connu depuis l'Antiquité"],
  [209.0,254.0,962.0,9.2,2.0,"solide",1898,"Pierre and Marie Curie"],
  [210.0,302.0,null,7.0,2.2,"solide",1940,"D.R.Corson, K.R.MacKenzie, E.Segré"],
  [222.0,-71.0,-61.7,0.009,null,"gaz",1898,"Fredrich Ernst Dorn"],
  [223.0,21.0,null,1.87,0.7,"liquide",1939,"Marguerite Derey"],
  [226.0,696.0,null,5.0,0.9,"solide",1898,"Pierre and Marie Curie"],
  [227.0,1050.0,3200.0,10.0,1.1,"solide",1899,"André Debierne"],
  [232.038,1750.0,4785.0,11.7,1.3,"solide",1828,"Jöns Berzelius"],
  [231.036,1572.0,null,15.4,1.5,"solide",1917,"Fredrich Soddy, John Cranston, Otto Hahn, Lise Meitner"],
  [238.029,1135.0,4131.0,19.1,1.7,"solide",1789,"Martin Klaproth"],
  [237.0,644.0,null,20.2,1.3,"solide",1940,"E.M. McMillan, P.H. Abelson"],
  [244.0,640.0,3228.0,19.7,1.3,"solide",1940,"G.T.Seaborg, J.W.Kennedy, E.M.McMillan, A.C.Wohl"],
  [243.0,1176.0,null,12.0,null,"solide",1945,"G.T.Seaborg, R.A.James, L.O.Morgan, A.Ghiorso"],
  [247.0,1345.0,null,13.51,null,"solide",1944,"G.T.Seaborg, R.A.James, A.Ghiorso"],
  [247.0,986.0,null,14.78,null,"solide",1949,"G.T.Seaborg, S.G.Tompson, A.Ghiorso"],
  [251.0,900.0,null,15.1,null,"solide",1950,"G.T.Seaborg, S.G.Tompson, A.Ghiorso, K.Street Jr"],
  [252.0,860.0,null,8.84,null,"solide",1952,"Argonne, Los Alamos, U of Calif"],
  [257.0,1527.0,null,9.7,null,"solide",1953,"Argonne, Los Alamos, U of Calif"],
  [258.0,827.0,null,10.3,null,"solide",1955,"G.T.Seaborg, S.G.Tompson, A.Ghiorso, K.Street Jr"],
  [259.0,827.0,null,9.9,null,"solide",1957,"Nobel Institute for Physics"],
  [262.0,1627.0,null,15.6,null,"solide",1961,"A.Ghiorso, T.Sikkeland, A.E.Larsh, R.M.Latimer"],
  [267.0,null,null,23.3,null,"?",1969,"A. Ghiorso, et al"],
  [268.0,null,null,29.3,null,"?",1970,"A. Ghiorso, et al"],
  [271.0,null,null,35.0,null,"?",1974,"Soviet Nuclear Research/ U. of Cal at Berkeley"],
  [274.0,null,null,37.1,null,"?",1976,"Heavy Ion Research Laboratory (HIRL)"],
  [269.0,null,null,40.7,null,"?",1984,"Heavy Ion Research Laboratory (HIRL)"],
  [276.0,null,null,37.4,null,"?",1982,"Heavy Ion Research Laboratory (HIRL)"],
  [281.0,null,null,34.8,null,"?",1994,"Heavy Ion Research Laboratory (HIRL)"],
  [281.0,null,null,28.7,null,"?",1994,"Heavy Ion Research Laboratory (HIRL)"],
  [285.0,null,null,14.0,null,"?",1996,"GSI Helmholtz Centre for Heavy Ion Research"],
  [286.0,null,null,16.0,null,"?",2015,"RIKEN"],
  [289.0,null,null,9.928,null,"?",1998,"Joint Institute for Nuclear Research"],
  [288.0,null,null,13.5,null,"?",2003,"Joint Institute for Nuclear Research"],
  [293.0,null,null,12.9,null,"?",2000,"Lawrence Livermore National Laboratory"],
  [294.0,null,null,7.2,null,"?",2010,"Joint Institute for Nuclear Research/Oak Ridge National Laboratory"],
  [294.0,null,null,7.0,null,"?",2002,"Joint Institute for Nuclear Research"]
];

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
    <span key={i} className="cq-tok" style={{ color: SUB[s.l].c }}>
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
              <span className="cq-qlab" style={{ color: colour }}>{s.n}{SUB_LETTER[s.l]}</span>
              <div className="cq-qboxes">
                {boxesFor(s.l, s.count).map((bx, i) => (
                  <div className="cq-qcell" key={i}>
                    <div className="cq-qbox-cell" style={{ borderColor: colour + "99" }}>
                      {["up", "down"].map((dir) => {
                        if (!bx[dir]) return <span className="cq-qgap" key={dir} />;
                        const k = dir === "up" ? i + 1 : nb + i + 1;
                        const on = isSelSub && cur.k === k;
                        return (
                          <button key={dir} type="button"
                            className={"cq-qarrow" + (on ? " on" : "")}
                            style={{ color: colour }}
                            aria-pressed={on}
                            aria-label={`${s.n}${SUB_LETTER[s.l]} ${dir === "up" ? "↑" : "↓"}`}
                            onClick={() => pick(s, k)}>
                            {dir === "up" ? "↑" : "↓"}
                          </button>
                        );
                      })}
                    </div>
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
          <span dir="ltr" className="cq-qread-tok" style={{ color: SUB[qn.l].c }}>{qn.n}{SUB_LETTER[qn.l]}<sup>{cur.k}</sup></span>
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
function laguerre(k, a, x) {          // polynôme de Laguerre associé L_k^a(x)
  if (k === 0) return 1;
  let l0 = 1, l1 = 1 + a - x;
  for (let i = 1; i < k; i++) { const l2 = ((2 * i + 1 + a - x) * l1 - (i + a) * l0) / (i + 1); l0 = l1; l1 = l2; }
  return l1;
}
const radialR = (n, l, r) => Math.pow((2 * r) / n, l) * Math.exp(-r / n) * laguerre(n - l - 1, 2 * l + 1, (2 * r) / n);
const ORB_CACHE = {};
function orbitalCloud(n, l, mi, count) {
  const key = `${n}-${l}-${mi}-${count}`;
  if (ORB_CACHE[key]) return ORB_CACHE[key];
  let seed = 1234567 + n * 101 + l * 17 + mi * 7;      // tirage reproductible (pas de scintillement)
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  // loi radiale P(r) = r² R², tabulée puis inversée
  const rmax = 2.6 * n * n + 12, G = 900, cdf = new Float64Array(G + 1);
  for (let i = 1; i <= G; i++) { const r = (i / G) * rmax, R = radialR(n, l, r); cdf[i] = cdf[i - 1] + r * r * R * R; }
  const tot = cdf[G];
  const drawR = () => {
    const u = rnd() * tot; let lo = 0, hi = G;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cdf[m] < u) lo = m; else hi = m; }
    return ((lo + rnd()) / G) * rmax;
  };
  let r95 = rmax;
  for (let i = 1; i <= G; i++) if (cdf[i] >= 0.95 * tot) { r95 = (i / G) * rmax; break; }
  const fn = ORBS[l][mi].f;
  let amax = 0;                                      // maximum de |Y|² sur la sphère (pour le tirage par rejet)
  for (let i = 0; i < 4000; i++) {
    const u = 2 * rnd() - 1, ph = 2 * Math.PI * rnd(), q = Math.sqrt(1 - u * u);
    const a = fn(q * Math.cos(ph), q * Math.sin(ph), u); amax = Math.max(amax, a * a);
  }
  const pts = new Float32Array(count * 4);
  for (let k = 0; k < count; ) {
    const u = 2 * rnd() - 1, ph = 2 * Math.PI * rnd(), q = Math.sqrt(1 - u * u);
    const x = q * Math.cos(ph), y = q * Math.sin(ph), z = u, a = fn(x, y, z);
    if (rnd() * amax * 1.02 > a * a) continue;
    const r = drawR(), sg = Math.sign(a * radialR(n, l, r)) || 1;
    pts[k * 4] = x * r; pts[k * 4 + 1] = y * r; pts[k * 4 + 2] = z * r; pts[k * 4 + 3] = sg;
    k++;
  }
  return (ORB_CACHE[key] = { pts, scale: 175 / r95 });
}
const LAST_MODEL = { v: "edu", speed: 1 }; // garde le modèle et la vitesse d'un élément à l'autre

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

function AtomView({ Z, neutrons, charge = 0, color, lang }) {
  const L = I18N[lang];
  const protons = Z;
  const [target, setTarget] = useState("orbits"); // 'orbits' | 'nucleus'
  // Modèle de l'atome : vue pédagogique (par défaut) ou un modèle historique
  const [model, setModel] = useState(LAST_MODEL.v); // edu | thomson | rutherford | bohr | sommerfeld | quantum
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
  const shellR = useMemo(() => {
    const ns = [...new Set(subs.map((s) => s.n))].sort((a, b) => a - b);
    const map = {};
    ns.forEach((n, i) => { map[n] = ns.length > 1 ? 64 + (i * 148) / (ns.length - 1) : 110; });
    return map;
  }, [subs]);
  // Modèle de Thomson : sphère positive, électrons rangés en anneaux à l'intérieur
  const thomson = useMemo(() => {
    const caps = [1, 6, 12, 18, 24, 30, 36, 42];
    const rings = [];
    let left = totalE;
    for (let k = 0; left > 0 && k < caps.length; k++) { const c = Math.min(caps[k], left); rings.push(c); left -= c; }
    const Rp = 95 + 70 * Math.min(1, Z / 60);
    const pts = [];
    rings.forEach((c, k) => {
      const rk = rings.length === 1 ? 0 : (Rp * 0.86 * k) / (rings.length - 0.5);
      for (let j = 0; j < c; j++) {
        const a = (2 * Math.PI * j) / c + k * 0.3;
        pts.push({ x: rk * Math.cos(a), y: rk * Math.sin(a) });
      }
    });
    let plus = "";
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let k = 0; k < 26; k++) {
      const r = Rp * 0.9 * Math.sqrt((k + 0.5) / 26), a = k * golden;
      const x = r * Math.cos(a), y = r * Math.sin(a);
      plus += `M${(x - 3).toFixed(1)} ${y.toFixed(1)}h6M${x.toFixed(1)} ${(y - 3).toFixed(1)}v6`;
    }
    return { Rp, pts, plus };
  }, [totalE, Z]);

  // Orbites selon le modèle choisi (a = demi-grand axe, b = demi-petit axe, c = décalage du foyer)
  const orbits = useMemo(() => {
    if (!subs.length) return [];
    if (model === "bohr") {
      const ns = [...new Set(subs.map((s) => s.n))].sort((a, b) => a - b);
      return ns.map((n, i) => {
        const R = shellR[n];
        return { count: subs.filter((s) => s.n === n).reduce((t, s) => t + s.count, 0), n, l: 0,
                 a: R, b: R, c: 0, sinAx: 0, cosAx: 1, ay0: 0, ay: 0, flat: true,
                 espeed: 0.7 / (1 + i * 0.45), color: "#9AD8FF", path: true };
      });
    }
    if (model === "sommerfeld") {
      return subs.map((s, i) => {
        // excentricité de Sommerfeld : b/a = k/n avec k = l + 1 ; le point le plus éloigné reste près de la couche
        const kn = (s.l + 1) / s.n, e = Math.sqrt(Math.max(0, 1 - kn * kn));
        const a = shellR[s.n] / (1 + 0.85 * e), b = a * kn, ax = 1.18 - Math.min(i, 7) * 0.05;
        return { count: s.count, n: s.n, l: s.l, a, b, c: a * e,
                 sinAx: Math.sin(ax), cosAx: Math.cos(ax), ay0: i * 0.9, ay: 0.05 + (i % 4) * 0.02,
                 espeed: 0.6 / (1 + i * 0.16), color: SUB[s.l].c, path: true };
      });
    }
    if (model === "rutherford") {
      const arr = [];
      for (let e = 0; e < totalE; e++) {
        const a = 72 + 140 * ((e * 0.6180339887 + 0.1) % 1), ax = (e * 2.3999) % Math.PI;
        arr.push({ count: 1, n: 0, l: 0, a, b: a, c: 0, sinAx: Math.sin(ax), cosAx: Math.cos(ax),
                   ay0: e * 1.7, ay: 0.06, espeed: 0.45 + ((e * 0.37) % 1) * 0.5,
                   color: "#BFE6FF", path: totalE <= 40 });
      }
      return arr;
    }
    if (model !== "edu") return []; // Thomson, quantique et orbitales : pas d'orbites
    // Vue pédagogique : un anneau par SOUS-COUCHE (s, p, d, f), regroupés par couche et espacés
    const big = 26, small = 12;     // grand écart entre couches, petit entre sous-couches
    let raw = 0, prevN = subs[0].n;
    const r0 = subs.map((s, i) => {
      if (i > 0) raw += (s.n !== prevN ? big : small);
      prevN = s.n;
      return raw;
    });
    const inner = 64, budget = 212; // anneau interne toujours hors du noyau
    const spread = Math.max(1, r0[r0.length - 1]);
    const scale = Math.min(1, (budget - inner) / spread);
    return subs.map((s, i) => {
      const R = inner + r0[i] * scale;
      const ax = 1.18 - Math.min(i, 7) * 0.05; // inclinaison du plan
      return {
        count: s.count, n: s.n, l: s.l, a: R, b: R, c: 0,
        sinAx: Math.sin(ax), cosAx: Math.cos(ax),
        ay0: i * 0.7, ay: 0.14 + (i % 5) * 0.03,
        espeed: 0.6 / (1 + i * 0.16), color: SUB[s.l].c, path: true,
      };
    });
  }, [subs, model, shellR, totalE]);

  const electronsMeta = useMemo(() => {
    const list = [];
    if (model === "orbital") return list;   // le nuage de l'orbitale remplace les électrons
    if (model === "thomson") {
      thomson.pts.forEach((p) => list.push({ kind: "th", n: 0, x0: p.x, y0: p.y, color: "#8FD0FF" }));
      return list;
    }
    if (model === "quantum") {
      subs.forEach((s) => {
        for (let j = 0; j < s.count; j++) list.push({ kind: "q", n: s.n, R: shellR[s.n], color: SUB[s.l].c, qx: 0, qy: 0, qz: 0 });
      });
      return list;
    }
    orbits.forEach((o, oi) => {
      for (let j = 0; j < o.count; j++) {
        list.push({ kind: "o", oi, n: o.n, color: o.color,
                    base: (j / o.count) * Math.PI * 2 + (model === "rutherford" ? oi * 2.1 : 0), speed: o.espeed });
      }
    });
    return list;
  }, [orbits, model, thomson, subs, shellR]);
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
  const nucleus = useMemo(() => {
    const total = protons + neutrons;
    const sphereR = Math.min(48, 13 + Math.cbrt(total) * 7.5);
    const dotR = clamp((sphereR / Math.cbrt(total)) * 0.62, 2, 7);
    const pts = [];
    let pc = 0;
    for (let k = 0; k < total; k++) {
      const rr = Math.cbrt((k + 0.5) / total);          // densité uniforme dans le volume
      // direction : suite R2 (faible écart), indépendante du rayon → boule pleine et régulière
      const y = 1 - 2 * ((0.5 + k * 0.7548776662) % 1);
      const s = Math.sqrt(Math.max(0, 1 - y * y));
      const phi = 2 * Math.PI * ((0.5 + k * 0.5698402910) % 1);
      const want = Math.round(((k + 1) * protons) / total);
      const isProton = want > pc;
      if (isProton) pc++;
      pts.push({ x: rr * s * Math.cos(phi), y: rr * y, z: rr * s * Math.sin(phi), p: isProton });
    }
    return { pts, sphereR, dotR, coreR: sphereR * (focal / (focal - sphereR)) + dotR * 1.6 + 3 };
  }, [protons, neutrons]);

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
    } else if (pointers.current.size === 2) {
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
      <svg ref={svgRef} viewBox="-250 -250 500 500" className="cq-atom" role="img"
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
                  const rc = Math.min(shellR[n] * 1.4, 246), pk = (shellR[n] / rc) * 100;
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
                <circle key={n} cx="0" cy="0" r={Math.min(shellR[n] * 1.4, 246)} fill={`url(#qc-${Z}-${n})`} />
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
            <g className="cq-shell-lbl" aria-hidden="true">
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
                <stop offset="0%" stopColor="#FFC2B6" />
                <stop offset="42%" stopColor="#E85A47" />
                <stop offset="100%" stopColor="#7A2014" />
              </radialGradient>
              <radialGradient id="cq-gn" cx="36%" cy="32%" r="72%">
                <stop offset="0%" stopColor="#EEF3FB" />
                <stop offset="42%" stopColor="#8C9AB4" />
                <stop offset="100%" stopColor="#36425A" />
              </radialGradient>
              {/* lueur du noyau : dégradé (équivalent visuel de l'ancien flou, sans filtre coûteux) */}
              <radialGradient id={`glow-${Z}`}>
                <stop offset={`${Math.max(0, ((nucleus.coreR - 11) / (nucleus.coreR + 21)) * 100).toFixed(0)}%`} stopColor={color} stopOpacity="0.14" />
                <stop offset={`${(((nucleus.coreR + 5) / (nucleus.coreR + 21)) * 100).toFixed(0)}%`} stopColor={color} stopOpacity="0.07" />
                <stop offset="100%" stopColor={color} stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="0" cy="0" r={nucleus.coreR + 21} className="cq-nucleus-glow"
                    fill={`url(#glow-${Z})`} />
            <circle cx="0" cy="0" r={nucleus.coreR} fill={`url(#core-${Z})`} ref={coreRef} />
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
        <span className="cq-sub-chip"><i style={{ background: "#E85A47" }} />{L.protons} ({protons})</span>
        <span className="cq-sub-chip"><i style={{ background: "#8C9AB4" }} />{L.neutrons} ({neutrons})</span>
      </div>}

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
            <i style={{ background: SUB[l].c }} />{SUB[l].k}
          </span>
        ))}
      </div>}

      {(model === "bohr" || model === "edu") && totalE > 0 && <div className="cq-sub-legend">
        <span className="cq-sub-lab">{L.shells}</span>
        {shellList.map((n) => (
          <span key={n} className="cq-sub-chip" dir="ltr">
            <i style={{ background: "#9AD8FF" }} />{"KLMNOPQ"[n - 1]} (n = {n}) : {subs.filter((s) => s.n === n).reduce((t, s) => t + s.count, 0)}
          </span>
        ))}
      </div>}
    </>
  );
}

/* === Tableau périodique compact === */
function PeriodicTable({ Z, onPick, lang }) {
  const ref = useRef(null);
  // Centre l'élément actif DANS le tableau (défilement horizontal du conteneur seulement) :
  // scrollIntoView ferait aussi défiler toute la page vers le bas dès l'ouverture.
  useEffect(() => {
    const box = ref.current;
    const el = box && box.querySelector(`[data-z="${Z}"]`);
    if (!box || !el) return;
    const b = box.getBoundingClientRect(), r = el.getBoundingClientRect();
    const left = box.scrollLeft + (r.left + r.width / 2) - (b.left + b.width / 2);
    try { box.scrollTo({ left, behavior: "smooth" }); } catch (e) { box.scrollLeft = left; }
  }, [Z]);

  return (
    <div className="cq-ptable-scroll" ref={ref}>
      <div className="cq-ptable">
        {ELEMENTS.map((el, i) => {
          const z = i + 1;
          const pos = gridPos(z);
          if (!pos) return null;
          const cat = catOf(z);
          const active = z === Z;
          const m = ELDATA[z - 1][0];
          const mass = m < 10 ? m.toFixed(2) : m < 100 ? m.toFixed(1) : Math.round(m);
          return (
            <button
              key={z}
              data-z={z}
              onClick={() => onPick(z)}
              className={"cq-cell" + (active ? " is-active" : "")}
              style={{
                gridRow: pos.r, gridColumn: pos.c,
                "--cc": CATS[cat].c,
              }}
              title={`${NM(z, lang)} (Z=${z}) · ${m} u`}
              aria-label={`${NM(z, lang)} · Z=${z} · ${m} u`}
              aria-pressed={active}
            >
              <div className="cq-cell-head">
                <span className="cq-cell-z">{z}</span>
                <span className="cq-cell-mass">{mass}</span>
              </div>
              <span className="cq-cell-sym">{el[0]}</span>
              {isRadio(z) && <span className="cq-cell-radio" aria-hidden="true">☢</span>}
            </button>
          );
        })}
      </div>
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
    eyebrow:"Le Royaume de la Mati\u00e8re \u00b7 Module 1", title:"Chemistry Quest", install:"Installer l'application", defsTitle:"Définitions essentielles", isotopesLabel:"Isotopes notables :", radioactive:"Élément radioactif (aucun isotope stable)", defsNote:"Les orbites et les quarks sont représentés de façon simplifiée : la réalité quantique est plus subtile.",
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
    gained1:"Anion : 1 \u00e9lectron gagn\u00e9", gained2:"Anion : {n} \u00e9lectrons gagn\u00e9s", gainedN:"Anion : {n} \u00e9lectrons gagn\u00e9s",
    isoTpl:"M\u00eame nombre d'\u00e9lectrons que {s} ({n}) : configuration de gaz noble, couche externe satur\u00e9e.",
    commonIon:"Ion courant",
    highCation:"Charge tr\u00e8s \u00e9lev\u00e9e : un tel ion libre n'existe que dans des conditions extr\u00eames (plasmas, \u00e9toiles). Dans un compos\u00e9, cette charge n'est que formelle.",
    highAnion:"Anion \u00e0 forte charge : instable \u00e0 l'\u00e9tat libre, il n'existe en pratique que stabilis\u00e9 dans un cristal (nitrures, par exemple).",
    cfgCation:"Cation : on retire d'abord les \u00e9lectrons de la couche la plus externe (4s avant 3d, par exemple).",
    refIsotope:"Isotope de r\u00e9f\u00e9rence", abund:"Abondance naturelle", halfLife:"Demi-vie",
    unstableIso:"Isotope instable ou tr\u00e8s rare dans la nature.", radioIso:"Tous les isotopes de cet \u00e9l\u00e9ment sont radioactifs.",
    quantTitle:"Cases quantiques et nombres quantiques",
    quantHint:"Touche une fl\u00e8che pour lire les quatre nombres quantiques de cet \u00e9lectron.",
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
    supportShow:"Afficher le num\u00e9ro", supportHide:"Masquer", supportHow:"Ouvre ton application et envoie ton soutien \u00e0 ce num\u00e9ro.",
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
    molTab:"Molécules", molTitle:"Atelier des molécules", molIntro:"Construis des molécules atome par atome : l'application complète les hydrogènes, vérifie les liaisons, reconnaît la molécule et sa famille, et montre sa forme en 3D.",
    molChallenges:"Défis", molHint:"Construis-la avec les outils ci-dessous (commence par « Effacer tout » si besoin).", molLibrary:"Bibliothèque", molPick:"Choisir une molécule…",
    molTools:"Outils", molAdd:"Ajouter", molBond:"Lier", molSwap:"Changer", molErase:"Effacer", molClear:"Tout effacer", molElement:"Élément",
    molHelp_add:"Touche une zone vide pour poser l'atome choisi, ou un atome pour y accrocher le nouvel atome.",
    molHelp_bond:"Touche deux atomes pour les lier. Touche une liaison pour passer de simple à double puis triple.",
    molHelp_swap:"Touche un atome pour le remplacer par l'élément choisi.", molHelp_erase:"Touche un atome ou une liaison pour l'effacer.",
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
    labNuc:"Réactions", labTitle3:"Réacteur nucléaire", rxFusion:"Fusion", rxFissionT:"Fission", rxDecayT:"Désintégration",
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
    eqPick:"Réaction", eqT_syn:"synthèse", eqT_comb:"combustion", eqT_dec:"décomposition", eqT_sub:"substitution",
    eqR_water:"Synthèse de l'eau", eqR_hcl:"Synthèse du chlorure d'hydrogène", eqR_nh3:"Synthèse de l'ammoniac", eqR_carbon:"Combustion du carbone", eqR_co:"Combustion du monoxyde de carbone", eqR_methane:"Combustion du méthane",
    eqR_ethanol:"Combustion de l'éthanol", eqR_propane:"Combustion du propane", eqR_elec:"Électrolyse de l'eau", eqR_h2o2:"Décomposition de l'eau oxygénée", eqR_subst:"Chloration du méthane",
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
    ruScaleT:"Charge positive répartie dans tout l'atome", ruScaleR:"Noyau et forces agrandis 200 fois pour être visibles",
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
    mjN_dalton:"Dalton", mjN_thomson:"Thomson", mjN_rutherford:"Rutherford", mjN_bohr:"Bohr", mjN_sommerfeld:"Sommerf.", mjN_quantum:"Quantique",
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
    labChem:"Réactions", ceTitle:"Laboratoire de réactions chimiques",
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
  en: {
    eyebrow:"The Realm of Matter \u00b7 Module 1", title:"Chemistry Quest", install:"Install the app", defsTitle:"Key definitions", isotopesLabel:"Notable isotopes:", radioactive:"Radioactive element (no stable isotope)", defsNote:"Orbits and quarks are shown in a simplified way: quantum reality is more subtle.",
    lede:"Add a proton. Watch matter change its identity, before your eyes.",
    explore:"Explore", defi:"Challenge Mode", categories:"\u2190 Categories", pts:"pts", serie:"streak",
    defiN:"Challenge", correct:"\u2713 Well done, that's correct!", next:"Next challenge \u2192", needHint:"Need a hint?",
    protons:"protons", neutrons:"neutrons", electrons:"electrons",
    configuration:"Shells", place:"Position", period:"Period", group:"Group", blockF:"f-block",
    subConfig:"Electron configuration", condensed:"Condensed", fullCfg:"Full", blockTpl:"{b}-block",
    cfgHint:"Reading: 3d⁵ = the 3d subshell holding 5 electrons.",
    cfgExc:"Exception to the Madelung (Aufbau) rule, observed experimentally.",
    cfgPred:"Predicted by calculation: only a few atoms of this element have ever been made.",
    electronsLab:"Electrons", removeE:"Remove an electron", addE:"Add an electron", neutralBtn:"neutral",
    ionLab:"Ion", ionNeutral:"Neutral atom: as many electrons as protons.",
    lost1:"Cation: 1 electron lost", lost2:"Cation: {n} electrons lost", lostN:"Cation: {n} electrons lost",
    gained1:"Anion: 1 electron gained", gained2:"Anion: {n} electrons gained", gainedN:"Anion: {n} electrons gained",
    isoTpl:"Same electron count as {s} ({n}): noble-gas configuration, filled outer shell.",
    commonIon:"Common ion",
    highCation:"Very high charge: such a free ion only exists under extreme conditions (plasmas, stars). In a compound, this charge is only formal.",
    highAnion:"Highly charged anion: unstable as a free ion, it only exists in practice stabilised inside a crystal (nitrides, for example).",
    cfgCation:"Cation: electrons are removed first from the outermost shell (4s before 3d, for instance).",
    refIsotope:"Reference isotope", abund:"Natural abundance", halfLife:"Half-life",
    unstableIso:"Unstable or very rare isotope in nature.", radioIso:"All isotopes of this element are radioactive.",
    quantTitle:"Orbital boxes and quantum numbers",
    quantHint:"Tap an arrow to read the four quantum numbers of that electron.",
    quantLast:"Last electron (filling order)", quantSel:"Selected electron",
    qnN:"n: shell (1, 2, 3…)", qnL:"ℓ: subshell (s = 0, p = 1, d = 2, f = 3)",
    qnMl:"mℓ: box, from −ℓ to +ℓ", qnMs:"ms: spin, +½ (↑) or −½ (↓)",
    pauli:"Pauli: a box holds at most 2 electrons, with opposite spins.",
    hund:"Hund: within a subshell, put one ↑ electron in each box first, then pair them up.",
    quantConv:"Convention used: mℓ increases from left to right and ↑ is filled before ↓. Some textbooks use the opposite order.",
    share:"Share", shareTitle:"Share Chemistry Quest", tabShare:"Share", tabInstall:"Install",
    shareApp:"The app", shareDefi:"Challenges", shareAtom:"This atom",
    shareQrLabel:"QR code to open Chemistry Quest", shareScan:"Scan this code with your phone's camera.",
    shareLangNote:"The link opens in the current language.",
    copyLink:"Copy link", linkCopied:"Link copied ✓", shareNative:"Share…",
    posterBtn:"Save the poster", posterSaved:"Poster saved ✓", posterShared:"Poster shared ✓",
    posterHeadline:"The 118 elements · the 3D atom · challenges", posterScan:"Scan to open the app",
    shareMsgApp:"Discover Chemistry Quest: the 118 elements, the 3D atom and challenges, in French, English and Arabic.",
    shareMsgAtom:"{a} in Chemistry Quest:", shareMsgDefi:"Test yourself with the Chemistry Quest challenges:",
    close:"Close",
    installTitle:"Install Chemistry Quest", installIntro:"Free, no app store needed. After the first visit it also works without a connection.",
    installDetected:"Detected device: {d}", installDone:"Already installed: you are using it as an app. ✓",
    installSteps:"How to", installEverywhere:"Works on Android, iPhone and iPad, Windows, Mac, Linux and Chromebook, in a recent browser.",
    updateReady:"New version available", updateBtn:"Refresh", offlineReady:"Ready to use offline ✓",
    searchPh:"Name, symbol or number", searchLabel:"Search for an element", searchNone:"No element found.",
    supportShow:"Show number", supportHide:"Hide", supportHow:"Open your app and send your support to this number.",
    copyBtn:"Copy", copiedShort:"Copied ✓",
    contactCall:"Call", contactMail:"Email", contactWaMsg:"Hello, I am writing to you from Chemistry Quest.", privacy:"Privacy",
    nucleus:"Nucleus", isotope:"Isotope", commonIsotope:"Common isotope",
    sheet:"Card", at25:"at 25 \u00b0C", undetermined:"unknown",
    atomicMass:"Atomic mass", electroneg:"Electronegativity", melting:"Melting point",
    boiling:"Boiling point", density:"Density", family:"Family", discovery:"Discovery",
    realLife:"In real life:", where:"Where it's found:", techInterest:"Tech importance:", namedAfter:"Named in honour of",
    proton:"Proton", neutronsLab:"Neutrons", reset:"reset", goTo:"Go to element",
    mapTitle:"The map unfolds", explored:"explored", mapHint:"Tap an element to explore it.",
    supportOpen:"Tap here to see how you can support", supportClose:"Hide the ways to support", supportTitle:"Support Chemistry Quest", supportText:"Behind this app, one belief: science belongs to everyone. Support the project and become a passeur in turn.", supportPick:"Choose the method that suits you:", supportHint:"Tap a logo to reveal the number", supportCopied:"Number copied \u2713", supportThanks:"Thank you for being a passeur too.\u00a0\ud83d\ude4f",
    contactTitle:"Contact", contactLine:"A question? Call or write:",
    antiquity:"Known since antiquity",
    atomHint:"Drag to rotate — pinch/scroll to zoom into the nucleus", rotate:"Rotate", orbits:"Orbits", quarks:"Quarks", subshells:"Subshells",
    valence:"Outer shell", valNote:"the electrons in the shell farthest from the nucleus. They do most of the chemical bonding; in transition metals, d electrons from the shell below take part too.",
    nzTitle:"Nuclear stability: neutrons (N) versus protons (Z)", nzLegNat:"isotopes found in nature", nzLegYou:"this isotope",
    nzStable:"Stable isotope: it lies in the \u201cvalley of stability\u201d. Note: the heavier the nucleus, the more neutrons it needs per proton.",
    nzNatRadio:"Found in nature but radioactive: it decays very slowly, which is why some is still left on Earth.",
    nzLow:"Too few neutrons compared with the natural isotopes: unstable nucleus. It tends to turn a proton into a neutron (\u03b2\u207a decay or electron capture).",
    nzHigh:"Too many neutrons compared with the natural isotopes: unstable nucleus. It tends to turn a neutron into a proton (\u03b2\u207b decay).",
    nzGap:"Between two natural isotopes, but itself unstable: it is not found in nature.",
    nzNone:"No isotope of this element lasts in nature: all of them are radioactive.",
    modelLab:"Atomic model", shells:"Shells",
    molRing:"Add a 6-carbon ring",
    molTab:"Molecules", molTitle:"Molecule workshop", molIntro:"Build molecules atom by atom: the app fills in the hydrogens, checks the bonds, recognises the molecule and its family, and shows its 3D shape.",
    molChallenges:"Challenges", molHint:"Build it with the tools below (start with \u201cClear all\u201d if needed).", molLibrary:"Library", molPick:"Choose a molecule\u2026",
    molTools:"Tools", molAdd:"Add", molBond:"Bond", molSwap:"Change", molErase:"Erase", molClear:"Clear all", molElement:"Element",
    molHelp_add:"Tap an empty spot to place the chosen atom, or an atom to attach the new atom to it.",
    molHelp_bond:"Tap two atoms to bond them. Tap a bond to switch from single to double to triple.",
    molHelp_swap:"Tap an atom to replace it with the chosen element.", molHelp_erase:"Tap an atom or a bond to erase it.",
    molOver:"An atom (circled in red) has too many bonds: carbon takes 4, nitrogen 3, oxygen 2, hydrogen and halogens 1.",
    molUnknown:"Molecule not in the library", molFormula:"molecular formula", molDBE:"unsaturations", molFamily:"Family", molGroups:"Groups found",
    molViews:"Representations", molV2d:"2D sketch", molV3d:"Ball-and-stick", molVcpk:"Space-filling",
    molVh_2d:"Condensed structure: hydrogens are grouped with their atom.",
    molVh_lewis:"Lewis: each bond is a shared electron pair; pairs of dots are lone pairs.",
    molVh_3d:"Ball-and-stick model: angles and shape in space (VSEPR). Spin it with your finger.",
    molVh_cpk:"Space-filling model: each atom takes up its volume (van der Waals radii). You see the real bulk.",
    molStKnown:"Known and documented", molStHyp:"Valid in the model — check the literature", molStInvalid:"Not valid: valence exceeded",
    molFl_strain:"Small ring (3 or 4 atoms): high strain, often very reactive.",
    molFl_peroxide:"O–O bond (peroxide): often unstable, even hazardous.",
    molFl_ringTriple:"Triple bond in a small ring: very strained geometry, unlikely.",
    molFl_cumulene:"Carbon with two multiple bonds (cumulene): exists, but often reactive.",
    molFl_nn:"N–N single bond: often reactive (hydrazines).",
    fbBtn:"Report an error or suggest", fbNote:"Your message is sent through your own messaging app: nothing is collected automatically. Every suggestion is checked before being added.",
    fbIntro:"Hello, I would like to report an error / make a suggestion:",
    molDrawable:"A structure that can be drawn with correct valences is not necessarily a known, stable or makeable compound.",
    fam_alkane:"alkane", fam_cycloalkane:"cycloalkane", fam_alkene:"alkene (C=C)", fam_alkyne:"alkyne (C\u2261C)", fam_aromatic:"aromatic compound", fam_alcohol:"alcohol (\u2013OH)", fam_phenol:"phenol",
    fam_ether:"ether (C\u2013O\u2013C)", fam_aldehyde:"aldehyde (\u2013CHO)", fam_ketone:"ketone (C=O)", fam_acid:"carboxylic acid (\u2013COOH)", fam_ester:"ester (\u2013COO\u2013)", fam_amine:"amine (\u2013NH\u2082\u2026)",
    fam_amide:"amide (\u2013CONH\u2082\u2026)", fam_nitrile:"nitrile (\u2013C\u2261N)", fam_halide:"organohalide", fam_thiol:"thiol (\u2013SH)", fam_sulfide:"sulfide (C\u2013S\u2013C)", fam_inorganic:"inorganic molecule",
    alc1:"primary", alc2:"secondary", alc3:"tertiary",
    shape_tetra:"tetrahedral", shape_pyram:"pyramidal", shape_bent4:"bent", shape_trig:"trigonal planar", shape_bent3:"bent", shape_linear:"linear",
    mc_h2o:"Challenge 1 \u2014 Build the water molecule.", mw_h2o:"Two O\u2013H bonds, and oxygen keeps two lone pairs: they push the bonds together, hence the bent shape (\u2248 104.5\u00b0). Look at it in 3D.",
    mc_co2:"Challenge 2 \u2014 Build carbon dioxide (hint: double bonds).", mw_co2:"O=C=O: carbon makes 4 bonds (2 double). With no lone pair on carbon, the molecule is linear (180\u00b0).",
    mc_ch4:"Challenge 3 \u2014 Build methane.", mw_ch4:"Carbon forms 4 bonds pointing to the corners of a tetrahedron (109.5\u00b0): the basic shape of all organic chemistry.",
    mc_nh3:"Challenge 4 \u2014 Build ammonia.", mw_nh3:"Nitrogen makes 3 bonds and keeps one lone pair: the molecule is pyramidal (\u2248 107\u00b0).",
    mc_ethene:"Challenge 5 \u2014 Build ethene (ethylene), the smallest alkene.", mw_ethene:"The C=C double bond makes the molecule flat and reactive: it opens easily (additions) and is used to make polyethylene.",
    mc_ethanol:"Challenge 6 \u2014 Build ethanol (C\u2082H\u2086O, with an \u2013OH group).", mw_ethanol:"CH\u2083\u2013CH\u2082\u2013OH: a primary alcohol. The \u2013OH group forms hydrogen bonds, which is why it mixes easily with water.",
    mc_isomer:"Challenge 7 \u2014 Find ANOTHER molecule with the formula C\u2082H\u2086O besides ethanol.", mw_isomer:"Methoxymethane CH\u2083\u2013O\u2013CH\u2083: same formula, different structure. These are functional isomers: an ether and an alcohol, with very different properties (the ether boils at \u221224 \u00b0C, ethanol at 78 \u00b0C).",
    mc_acetic:"Challenge 8 \u2014 Build ethanoic acid (the acid in vinegar).", mw_acetic:"CH\u2083\u2013COOH: the carboxyl group \u2013COOH (C=O and \u2013OH on the same carbon) releases an H\u207a ion in water: it is an acid.",
    mc_benzene:"Challenge 9 \u2014 Build benzene: a ring of 6 carbons with 3 alternating double bonds.", mw_benzene:"Benzene is aromatic: in reality its 6 bonds are identical, because the electrons of the double bonds are shared by the whole ring (delocalisation). Alternating double bonds are just a way of writing it (Kekul\u00e9).",
    mi_h2o:"The molecule of life: it covers 71% of the Earth's surface.", mi_co2:"Released by breathing and burning; used by plants for photosynthesis.", mi_ch4:"Main component of natural gas; a powerful greenhouse gas.",
    mi_nh3:"Raw material for nitrogen fertilisers.", mi_ethene:"A plant hormone that ripens fruit; the basis of polyethylene.", mi_ethanol:"The alcohol in drinks, also used as a disinfectant and a fuel.",
    mi_acetic:"Gives vinegar its sour taste.", mi_benzene:"The basic aromatic compound, toxic; many plastics and medicines are made from it.", mi_propanone:"Acetone, the solvent in nail-polish remover.",
    mi_glycine:"The simplest amino acid, a building block of proteins.", mi_etoac:"A fruity-smelling ester used as a solvent.", mi_methanal:"Formaldehyde, a toxic preservative.",
    labNuc:"Reactions", labTitle3:"Nuclear reactor", rxFusion:"Fusion", rxFissionT:"Fission", rxDecayT:"Decay",
    rxFusionIntro:"Choose two or three nuclei to fuse (tap a chosen nucleus to remove it), then start the reaction.",
    rxFamous:"Famous", rxChosen:"Chosen", rxRemove:"Remove", rxPickHint:"Add nuclei below.", rxAdd:"Add",
    rxFissionIntro:"A neutron hits a heavy nucleus, which splits into two fragments and releases 2 or 3 neutrons. Choose the reaction.",
    rxDecayIntro:"Choose a famous radioactive nucleus and watch it decay.",
    spNav:"App spaces", spBuild:"Build", spExp:"Experiment", spDefi:"Challenges", buildNuc:"Nucleus", buildMol:"Molecule",
    spHintExplore:"Explore an element: its atom, isotopes, ions and fact sheet. The links lead to its molecules and reactions.",
    spHintExp:"Guided experiments: predict, try it, check. The reactor offers fusion, fission, chain reactions and radioactivity; the reactions lab, esterification.",
    nbTitle:"Nucleus builder",
    lnkTitle:"Links", lnkIntro:"Each idea opens onto others: tap to go there.", lnkMols:"Molecules containing this element",
    lnkNoMol:"No molecule in the library contains it yet.", lnkNucleus:"Build its nucleus", lnkRx:"Nuclear reactions",
    lnkBuild:"Open in the nucleus builder", lnkAtoms:"The atoms in this molecule",
    g3Legend:"Atom colours (CPK code)", g3LegendNote:"Tap an element to make all its atoms stand out. An atom has no colour: these colours are an international convention for molecular models (carbon grey, hydrogen white, oxygen red, nitrogen blue…), used to recognise the elements at a glance.",
    cpkFiche:"Colour in molecular models:", cpkWhy:"It is a convention for recognising elements, not the real colour of the atom.",
    mvTitle:"Set in motion", mvVib:"Thermal motion", mvManip:"Move atoms by hand", mvRestore:"Original geometry", mvTemp:"Temperature",
    mvVibNote:"The atoms in a molecule never stop vibrating: bonds stretch and shrink, angles open and close. The higher the temperature, the stronger the motion. Here the motion is slowed down about a trillion times and its amplitude is enlarged so you can see it.",
    mvManipNote:"Drag an atom: the bonds behave like springs and pull the neighbouring atoms along; let go, and the molecule gets its lengths and angles back. Bonds do not break this way: breaking or forming bonds takes a chemical reaction. Touch the background to rotate the view.",
    mvTwist:"Rotate around this bond", mvTwistOk:"A single bond allows rotation: the different positions obtained are called conformations. It is still the same molecule.",
    mvTwistDouble:"No rotation possible: a double or triple bond blocks rotation. This is why cis and trans isomers exist, and they are two different molecules.",
    mvTwistRing:"No rotation possible: this bond is part of a ring; the ring would have to be broken.",
    n3Jit:"Nucleon motion", n3Ex:"Spread the nucleons (exploded view)",
    n3Hint:"Spin the nucleus with your finger, pinch to zoom, tap a nucleon or a quark to identify it. Spread the nucleons apart to see inside and count them. In a real nucleus, nucleons are packed tight and never stop moving.",
    n3P:"Proton: charge +1 e, made of three quarks (u, u, d). The number of protons defines the element.", n3N:"Neutron: charge 0, made of three quarks (u, d, d). It adds mass without changing the element.",
    n3U:"Up quark (u): charge +2/3 e.", n3D:"Down quark (d): charge −1/3 e.", n3Color:"Its \u201ccolour\u201d ({c}) is the charge of the strong interaction, not a real colour; a quark never exists alone: it stays confined in its nucleon.",
    n3C0:"red", n3C1:"green", n3C2:"blue",
    tlProgress:"Animation progress", tlPrev:"Previous step", tlNext:"Next step", tlPlay:"Play", tlLoop:"Loop",
    e3S1:"Reactants", e3S2:"Approach", e3S3:"Bonds broken and formed", e3S4:"Water leaves", e3S5:"Products",
    e3T1:"The carboxylic acid and the alcohol, each with its real shape in space.",
    e3T2:"The molecules come closer: the alcohol's oxygen faces the carbon of the carboxyl group.",
    e3T3:"In red, the bonds that break (the acid's C–OH, the alcohol's O–H); in green, those that form.",
    e3T4:"The new C–O bond joins the two parts; the acid's OH and the alcohol's H form a water molecule.",
    e3T5:"Products: the ester and water. Rotate the scene, start again or go back to a step.",
    e3Note:"Teaching animation, not a calculated simulation: it shows the bond bookkeeping. The real transformation goes through several intermediates (see the mechanism below) and only happens with the catalyst and time.",
    f3H:"Fission in 3D, step by step",
    f3S1:"Incoming neutron", f3S2:"Absorption", f3S3:"The nucleus stretches", f3S4:"The neck narrows", f3S5:"Scission", f3S6:"Fragments and neutrons",
    f3T1:"A slow neutron approaches the fissile nucleus. Having no charge, it is not repelled.",
    f3T2:"The neutron is absorbed: the compound nucleus gains energy and starts to oscillate, like a liquid drop.",
    f3T3:"The nucleus stretches. The strong interaction, with its very short range, holds the two halves less and less, while the electric repulsion between protons still acts.",
    f3T4:"A neck forms between two lobes: electric repulsion wins.",
    f3T5:"The nucleus splits into two unequal fragments; a few neutrons are released.",
    f3T6:"The two positively charged fragments repel each other violently: most of the released energy is carried by their speed. The neutrons can trigger further fissions.",
    f3Q:"Energy released: about {q} MeV.",
    f3Note:"Teaching animation based on the liquid-drop model, not a calculated simulation: real fission takes about 10⁻²⁰ second, and the way nucleons are shared varies from one fission to the next. The numbers of protons and neutrons in each fragment are exact for the chosen channel.",
    tiTab:"Acid-base titration", tiIntro:"Your turn: add the sodium hydroxide drop by drop to the acid, watch the colour and the pH, and find the equivalence point.",
    tiAcid:"Acid to titrate", tiHcl:"hydrochloric acid (strong acid)", tiEth:"ethanoic acid (weak acid)", tiInd:"Indicator",
    tiI_bbt:"bromothymol blue", tiI_phph:"phenolphthalein", tiI_hel:"methyl orange", tiMystery:"Unknown concentration",
    tiSetup:"Beaker: {va} mL of {f} at {ca} mol/L. Burette: NaOH at {cb} mol/L.",
    tiPredQ:"Your prediction: at equivalence, the pH will be…", tiP_lt:"below 7", tiP_eq:"equal to 7", tiP_gt:"above 7",
    tiSceneA:"Titration set-up: burette, beaker, pH meter", tiPoured:"volume added", tiMeter:"pH meter",
    tiHold:"Hold to pour", tiDrop:"+1 drop", tiHint:"Hold the button to pour fast, then go drop by drop when the colour starts to change: near equivalence, a single drop is enough.",
    tiCurveH:"Your titration curve", tiZone:"indicator's transition range",
    tiSt0:"Nothing added yet: the solution is acidic.", tiStBefore:"Before equivalence: the acid is in excess, all the added base is consumed.",
    tiStNear:"Very close to equivalence: the pH jumps. Go drop by drop!", tiStAfter:"After equivalence: the base is in excess, the solution is basic.",
    tiEq_eq:"At equivalence, pH = {p}: a strong acid and a strong base give a neutral solution.", tiEq_gt:"At equivalence, pH = {p}: above 7, because the ethanoate ion formed is a weak base.", tiEq_lt:"At equivalence, pH = {p}.",
    tiPredNo:"That was not your prediction: look at which species remains at equivalence.",
    tiIndOk:"Your indicator is suitable: its transition range contains the pH at equivalence.", tiIndBad:"Your indicator is not suitable here: it changes colour too early or too late. Better suited: {x}.",
    tiAsk:"You have passed equivalence. Read Vₑ on your curve: what is the acid's concentration?", tiCheck:"Check",
    tiRight:"Well done: Cₐ = {c} mol/L (Vₑ = {v} mL).", tiWrong:"Not yet. Find the volume of the pH jump (Vₑ), then use Cₐ × 20 = 0.10 × Vₑ.",
    tiExplStrong:"A strong acid is fully dissociated: the base neutralises H₃O⁺ ions. The pH jump is very large.",
    tiExplWeak:"A weak acid is only slightly dissociated: the starting pH is higher, the jump is smaller, and at half-equivalence pH = pKa (4.8): this is the buffer region.",
    tiSafety:"Virtual experiment. In the lab, sodium hydroxide and acids are corrosive: lab coat, goggles and gloves.",
    tiModel:"Calculated simulation: the pH comes from the electroneutrality of the solution at 25 °C (Kw = 10⁻¹⁴, pKa = 4.76), with no activity correction.",
    wnBtn:"What's new", wnIntro:"Chemistry Quest improves with every version, thanks to your feedback too:",
    rndBtn:"Discover at random", cnTitle:"My discovery notebook", cnNew:"New discovery added to your notebook!", cnEmpty:"Still empty: build, and your discoveries will be added here.", cnClear:"Empty this list",
    cnMolIntro:"Every valid molecule you build is added here, with no limit. {n} are not in the library (◐): valid in the model, to be checked in the literature. Tap one to reopen it.",
    cnNucIntro:"Every bound nucleus you build is added here, with no limit. {n} are radioactive (☢). Tap one to reopen it.",
    cdTab:"Temperature and pressure", cdIntro:"Change the temperature and the pressure, and see what happens to water, to pH and to a gas. These conditions change a lot in chemistry.",
    cdPresets:"Situations", cdP_cntp:"Standard conditions (0 °C, 1 atm)", cdP_amb:"Laboratory (25 °C)", cdP_niamey:"Niamey in April (42 °C)", cdP_everest:"Summit of Everest", cdP_cooker:"Pressure cooker",
    cdPress:"Pressure", cdChal:"Challenges: find the right settings yourself",
    cdC_boil80:"Make water boil at about 80 °C.", cdC_vm:"Get a molar volume of 22.4 L/mol for the gas.", cdC_ph:"Find pure, liquid, neutral water whose pH is below 6.6.",
    cdWaterH:"Water under these conditions", cdSt_solid:"Solid (ice): the molecules vibrate around fixed positions.", cdSt_liquid:"Liquid: the molecules stay in contact but slide past one another.", cdSt_gas:"Gas (vapour): the molecules are far apart and fill all the space.",
    cdTeb:"Under {p} atm, water boils at about {t} °C.", cdLowP:"When pressure drops, water boils sooner: at altitude, food cooks more slowly.", cdHighP:"When pressure rises, water boils later: in a pressure cooker it goes above 100 °C and cooks faster.", cdNormP:"At usual pressure, we find about 100 °C.",
    cdWaterNote:"The melting point of ice changes very little with pressure: it is kept at 0 °C here.",
    cdPhH:"pH depends on temperature", cdSolW:"Pure water", cdNeutral:"pH of a neutral solution", cdNeutralS:"neutral", cdPhNo:"pH is measured in a liquid solution: bring the water back to the liquid state.",
    cdPhWater:"Pure water stays neutral at any temperature ([H₃O⁺] = [HO⁻]), but its pH changes: 7.47 at 0 °C, 7.00 at 25 °C, about 6.1 at 100 °C. “pH = 7” means neutral only at 25 °C.",
    cdPhAcid:"For a strong acid, [H₃O⁺] is set by the acid: the pH hardly changes, but the neutrality limit does move.",
    cdPhBase:"For a strong base, [HO⁻] is set, and pH = pKw + log[HO⁻]: since pKw falls as temperature rises, the pH of sodium hydroxide drops clearly.",
    cdGasH:"A gas in a cylinder with a piston", cdN:"Amount of gas", cdVol:"volume", cdVm:"molar volume",
    cdGasTxt:"Heating stirs the molecules and makes the gas expand; compressing squeezes it. The molar volume does not depend on the gas, only on T and P: 22.4 L/mol at 0 °C and 1 atm, about 24.5 L/mol at 25 °C.",
    cdModel:"Models used: ideal gas (P·V = n·R·T); boiling of water from the Antoine equation; ionic product of water pKw(T) from measurements (valid for liquid water). The particle animation is an illustration.",
    soTab:"Acids, bases, pH", soIntro:"Pick a chemical species and its concentration: find out whether its solution is acidic, basic or neutral, whether the acid or base is strong or weak, and what dilution changes.",
    soSub:"Solution studied", soCmp:"Compare with", soConc:"Concentration", soDilute:"Dilute 10 times", soAcid:"acidic", soBasic:"basic", soCmpH:"Comparison solution (same concentration)",
    soN_hcl:"hydrochloric acid", soN_hno3:"nitric acid", soN_hcooh:"methanoic acid", soN_ch3cooh:"ethanoic acid (vinegar)", soN_nh4cl:"ammonium chloride", soN_nacl:"sodium chloride (salt)",
    soN_ch3coona:"sodium ethanoate", soN_nh3:"ammonia", soN_naoh:"sodium hydroxide", soN_koh:"potassium hydroxide",
    soT_sa:"Strong acid", soT_wa:"Weak acid", soT_n:"Neutral solution", soT_wb:"Weak base", soT_sb:"Strong base", soAlphaA:"molecules dissociated", soAlphaB:"molecules that took an H⁺",
    soX_sa:"A strong acid reacts completely with water: each molecule gives one H₃O⁺ ion, so pH = −log C.",
    soX_wa:"A weak acid reacts only partly with water: an equilibrium sets in, characterised by its pKa. At equal concentration, its pH is higher than a strong acid's.",
    soX_n:"Na⁺ and Cl⁻ ions do not react with water: the solution stays neutral (pH = 7 at 25 °C), whatever the concentration.",
    soX_wb:"A weak base takes up H⁺ only partly: an equilibrium sets in. At equal concentration, its pH is lower than a strong base's.",
    soX_sb:"A strong base dissociates completely: each unit gives one HO⁻ ion, so pH = 14 + log C.",
    soDilTxt:"Dilute 10 times and compare: a strong acid's pH rises by 1, a weak acid's by only about 0.5, because dilution makes it dissociate more. Diluting further and further, any solution approaches pH 7 without ever crossing it.",
    soModel:"Simulation calculated at 25 °C (Kw = 10⁻¹⁴) from electroneutrality, with no activity correction: at high concentrations (near 1 mol/L), real values differ slightly.",
    rdTab:"Redox", rdIntro:"Dip the metal strip of your choice into the solution of your choice: sometimes a reaction happens, sometimes nothing does. Find the rule yourself, then build a cell.",
    rdBladeH:"A metal strip in a solution", rdMetal:"Metal strip", rdSol:"Solution containing the ion", rdAcid:"acid solution", rdPredQ:"Your prediction: will there be a reaction?", rdYes:"Yes", rdNo:"No",
    rdPlunge:"Dip the strip", rdDeposit:"{m} deposit", rdReact:"A reaction takes place: electrons pass from the metal to the ion.", rdNoReact:"Nothing happens.", rdSame:"Nothing happens: the metal is already in equilibrium with its own ions.",
    rdPredNo:"That was not your prediction: look at the scale of couples below.", rdOxid:"Oxidation", rdRedu:"Reduction",
    rdWhy:"Why? The oxidant {ox} (E° = {e1} V) is stronger than the ion of the metal {red} (E° = {e2} V): it pulls electrons from it.",
    rdWhyNo:"Why? The ion {ox} (E° = {e1} V) is a weaker oxidant than the ion of the metal {red} (E° = {e2} V): it cannot pull electrons from it. The reverse reaction is the one that would be possible.",
    rdScaleH:"The scale of oxidant / reductant couples", rdScaleNote:"Rule: the strongest oxidant (top left) reacts with the strongest reductant (bottom right). Blue frame: your solution; gold frame: your strip.",
    rdPileH:"Build a cell", rdElectrode:"Electrode", rdBridge:"salt bridge", rdClose:"Close the circuit", rdOpen:"Open the circuit", rdEmf:"open-circuit voltage", rdAnode:"anode (−): oxidation", rdCathode:"cathode (+): reduction",
    rdPileSame:"Two identical electrodes: no voltage, the lamp stays off.",
    rdPileTxt:"Electrons leave the {a} electrode, which is eaten away, travel through the wire and the lamp, and arrive at the {c} electrode, where metal is deposited. The salt bridge completes the circuit by letting ions through.",
    rdModel:"Predictions from standard potentials at 25 °C and 1 mol/L. They tell whether a reaction is possible, not how fast: aluminium, for instance, is protected by a thin oxide layer and often reacts very slowly.",
    rdS_AgNO:"silver nitrate", rdS_FeCl:"iron(III) chloride", rdS_CuSO:"copper(II) sulfate", rdS_HCl:"hydrochloric acid", rdS_PbNO:"lead(II) nitrate", rdS_FeSO:"iron(II) sulfate", rdS_ZnSO:"zinc sulfate", rdS_AlSO:"aluminium sulfate", rdS_MgSO:"magnesium sulfate",
    rdIdH:"the ion's identity card", rdIdCol:"Colour in solution", rdCol_none:"colourless", rdCol_blue:"blue", rdCol_rust:"orange-yellow to rust", rdCol_rustp:"rust-coloured", rdCol_palegreen:"pale green", rdCol_green:"green", rdCol_white:"white", rdCol_yellow:"yellow",
    rdAdd_naoh:"Add a few drops of sodium hydroxide", rdAdd_cl:"Add a chloride solution", rdAdd_bbt:"Add bromothymol blue", rdTestUndo:"New tube",
    rdPrec:"Identification test: a {c} precipitate of {f} forms.", rdAmph:"It redissolves in excess sodium hydroxide.", rdFe2Air:"In air, it slowly turns brown (it oxidises to iron(III) hydroxide).", rdAgLight:"It darkens in light.",
    rdTestH:"Identification test: bromothymol blue turns yellow, the sign of an acidic solution (H⁺ ions).",
    rdFe3Note:"Here no metal is deposited: the iron(III) ion is only reduced to the iron(II) ion, and the solution goes from orange-yellow to pale green. With a very reducing metal in excess (zinc, magnesium), the reduction can then go on to metallic iron.",
    eqTab:"Equations", eqIntro:"Pick a reaction, then add or remove molecules with + and − until there are as many atoms of each kind on both sides. Once it is balanced, you can watch the atoms rearrange.",
    eqPick:"Reaction", eqT_syn:"synthesis", eqT_comb:"combustion", eqT_dec:"decomposition", eqT_sub:"substitution",
    eqR_water:"Synthesis of water", eqR_hcl:"Synthesis of hydrogen chloride", eqR_nh3:"Synthesis of ammonia", eqR_carbon:"Combustion of carbon", eqR_co:"Combustion of carbon monoxide", eqR_methane:"Combustion of methane",
    eqR_ethanol:"Combustion of ethanol", eqR_propane:"Combustion of propane", eqR_elec:"Electrolysis of water", eqR_h2o2:"Decomposition of hydrogen peroxide", eqR_subst:"Chlorination of methane",
    eqTallyH:"Atom count: reactants and products", eqMass:"Mass (for these amounts in moles)",
    eqBalanced:"Balanced equation: no atom is created or lost.", eqSimplify:"It is balanced, but it can be simplified: divide all the numbers by {k}.", eqNot:"Not balanced yet: compare the numbers of atoms on both sides.",
    eqHint:"A hint", eqHintTxt:"Never change a formula, only the number of molecules. Start with the element found in a single molecule on each side (often C, then H) and finish with the one that stands alone in a molecule (often O₂).",
    eqS1:"Reactants", eqS2:"Bonds broken", eqS3:"New bonds", eqS4:"Products",
    eqC1:"The reactant molecules, before the reaction.", eqC2:"The bonds break: the atoms separate.", eqC3:"The atoms rearrange and form new bonds.", eqC4:"The products: the same atoms, put together differently.",
    eqLaw:"You have just rediscovered Lavoisier's law: during a chemical reaction atoms are conserved, and so is mass. Nothing is lost, nothing is created, everything is transformed.",
    eqModel:"Simplified space-filling models in conventional colours. The animation shows the bookkeeping (which atoms go where), not the real pathway of the reaction or its speed.",
    labInv:"Investigations", ruTitle:"Investigation: what does the inside of an atom look like?",
    ruIntro:"Investigate like Rutherford, Geiger and Marsden between 1909 and 1913. Follow the steps of the scientific method: each step is ticked once you have done it.",
    ruStep1:"Observe", ruStep2:"Ask a question", ruStep3:"Form a hypothesis", ruStep4:"Experiment", ruStep5:"Collect the results", ruStep6:"Conclude", ruStep7:"Limits and a new question",
    ruObs:"Since 1897 (Thomson) we have known that atoms contain electrons, very light and negative. Since the atom is neutral, it also contains positive charge. Thomson pictures this positive charge spread throughout the atom, like a dough, with the electrons in it.",
    ruQ:"How are positive charge and mass distributed inside the atom?",
    ruHypQ:"Alpha particles (fast, heavy, positive) are fired at a very thin gold foil. If Thomson's model is right, what will they do?",
    ruH_straight:"Almost all go straight through", ruH_few:"Most go through, a few bounce back", ruH_many:"Many bounce back",
    ruThom:"Thomson atom", ruRuth:"Rutherford atom", ruShoot:"Fire alpha particles",
    ruScaleT:"Positive charge spread through the whole atom", ruScaleR:"Nucleus and forces enlarged 200 times to be visible",
    ruFoil:"Metal foil", ruE:"Alpha particle energy", ruBeam:"Beam width (aim at the centre!)", ruThick:"Foil thickness",
    ruHintT:"In this model the positive charge is diluted: no force is strong enough to send an alpha particle back. They are barely deflected.",
    ruHintR:"All the positive charge is packed into a tiny nucleus: a particle passing very close is violently repelled. An alpha particle fired straight at the nucleus gets to {d} fm (10⁻¹⁵ m) from it before turning back.",
    ruFire:"Fire {n} particles", ruRes:"Out of {n} particles fired, {b} were sent backwards (deflected by more than 90°).", ruOneIn:"About 1 in {x}.",
    ruConclR:"Most particles pass through the foil: the atom is almost empty. But a few bounce back: at its centre there is a tiny nucleus (100,000 times smaller than the atom), positive and holding almost all the mass. Thomson's model cannot explain this.",
    ruConclT:"With Thomson's model, no particle bounces back. Yet Geiger and Marsden observed some: 1 in a few thousand. Thomson's model is refuted. Switch to the Rutherford atom to see whether it explains the observation.",
    ruHypOk:"Your prediction matches this model's result.", ruHypNo:"The result does not match your prediction: that is exactly what moves science forward. What explains it?",
    ruLimits:"Rutherford's model raises a new problem: according to classical physics, an electron orbiting the nucleus should radiate energy and fall into it in a fraction of a second. And it does not explain the lines in spectra. This will be Bohr's question (1913): look at Bohr's model in the Explore space.",
    ruSave:"Save to my lab notebook", ruSaved:"Saved to your notebook", ruNotes:"My lab notebook",
    ruModel:"Calculated simulation: the counts use Rutherford's scattering formula (single collision, point nucleus) with the real thickness and density of the foil. The trajectories drawn are enlarged and illustrative. Multiple deflections and electron screening are neglected.",
    invTitle:"Historical investigations of the atom", invRuth:"Rutherford", invBohr:"Bohr",
    bhIntro:"After Rutherford, one puzzle remains: the light given off by atoms. Lead Niels Bohr's investigation (1913) on the simplest atom, hydrogen.",
    bhObs:"When an electric discharge passes through hydrogen gas and its light is split by a prism, you do not get a continuous rainbow but only four visible coloured lines, always in the same places.",
    bhObsSpec:"Observed spectrum of hydrogen", bhQ:"Why does hydrogen give off only certain colours, always the same ones?",
    bhHypQ:"Which hypothesis could explain it?", bhH_any:"The electron can have any energy", bhH_quant:"The electron can only have certain precise energies", bhH_temp:"The colours depend on the gas temperature",
    bhModeEmit:"The electron drops (emission)", bhModeAbs:"Shine light (absorption)", bhSceneA:"Bohr's hydrogen atom and its energy-level ladder", bhLevel:"Level",
    bhLadder:"Electron energy levels", bhHintEmit:"Tap a level on the ladder: going up, the electron takes in energy; going down, it gives it back as light. Find the jumps that give the four observed lines.",
    bhPh:"Energy of the light sent", bhShine:"Light up the atom", bhGround:"Back to level 1",
    bhDown:"The electron goes from level {a} to level {b} and emits a photon of {e} eV, wavelength {l} nm.", bhVis:"This is visible light: a line appears in your spectrum.", bhUV:"This is ultraviolet, invisible to the eye (Lyman series).", bhIR:"This is infrared, invisible to the eye (Paschen series or beyond).",
    bhUp:"To go up from level {a} to level {b}, the electron must receive exactly {e} eV.", bhAbs:"Absorbed! This photon had exactly the energy needed: the electron rises from level {a} to level {b}.",
    bhPass:"Nothing happens: the photon's energy matches no possible jump. The atom does not take \u201ca bit\u201d of energy: it is all or nothing.", bhIon:"The photon has enough energy to tear the electron away: the atom is ionised (H⁺). It is reset to its starting state.",
    bhMySpec:"Your spectrum", bhCount:"Visible lines found: {n} out of 4.", bhInvis:"Jumps invisible to the eye: {x}.",
    bhConcl:"The hydrogen electron can only occupy precise energy levels: its energy is quantised. Each line corresponds to a jump between two levels, and the energy of the emitted photon is exactly the difference between those levels. The four visible lines are the jumps down to level 2 (Balmer series).",
    bhLimits:"Bohr's model works perfectly for hydrogen, but not for atoms with several electrons; it explains neither the intensity of the lines nor their fine structure. Sommerfeld improves it (elliptical orbits), then quantum mechanics replaces orbits with orbitals: compare these models in the Explore space.",
    bhModel:"Calculated values: hydrogen energies Eₙ = −13.6 eV/n² and wavelengths λ = hc/ΔE (656, 486, 434 and 410 nm, matching measurements). The orbits are not drawn to scale; Bohr's model itself is a historical model, superseded by the quantum model.",
    mjN_dalton:"Dalton", mjN_thomson:"Thomson", mjN_rutherford:"Rutherford", mjN_bohr:"Bohr", mjN_sommerfeld:"Sommerf.", mjN_quantum:"Quantum",
    invWi:"What if…?",
    invMj:"Journey through models", mjIntro:"From Dalton to the quantum model: each model explained observations, then a new experiment showed its limits. Go through the steps, answer each question, and open each model in the Explore space.",
    mjSee:"See this model in 3D", mjIdea:"The model:", mjEx:"What it explains:", mjLim:"Its limits:", mjPrev:"Previous", mjNext:"Next",
    mjRight:"Correct.", mjWrong:"Not quite: the right answer is outlined in green.",
    mjEnd:"A scientific model is not \u201ctrue\u201d or \u201cfalse\u201d: it is useful within a range, and it is replaced or refined when new observations demand it. Bohr's and even Dalton's models are still used, each in its place.",
    mjNote:"No picture of the atom is a photograph: they are models. Dates are those of the main publications.",
    g3Ball:"Ball and stick", g3Sticks:"Sticks", g3Space:"Space-filling (van der Waals)", g3Wire:"Wireframe", g3Reset:"Reset", g3Center:"Recentre", g3Auto:"Auto-rotate",
    g3ZoomIn:"Zoom in", g3ZoomOut:"Zoom out", g3Loading:"Loading the 3D engine…",
    g3Hint:"One finger or the mouse: rotate · two fingers or the wheel: zoom · two fingers or right-click: move · tap an atom or a bond to examine it.",
    g3Fallback:"Simplified 3D view: this browser does not support advanced 3D (WebGL).",
    g3Bonds:"{n} bond(s), {h} of them to hydrogen", g3Lp:"{n} lone pair(s)", g3Shape:"geometry around this atom", g3Sheet:"Open the element's fact sheet",
    g3HOn:"Hydrogen atom, bonded to a {x} atom.", g3BondO1:"single bond", g3BondO2:"double bond", g3BondO3:"triple bond", g3Len:"reference length ≈ {d} Å",
    g3Close:"Deselect", g3Model:"Positions computed by a simplified model (VSEPR): the angles and lengths shown are approximate; reference lengths are usual average values.",
    labChem:"Reactions", ceTitle:"Chemical reactions lab",
    ceIntro:"First experiment: esterification. Pick an acid and an alcohol, see which bonds break and form, then set the conditions and follow the reaction over time.",
    ceEster:"Esterification", ceHydro:"Ester hydrolysis", ceAcid:"Carboxylic acid", ceAlc:"Alcohol", ceCls1:"primary", ceCls2:"secondary", ceCls3:"tertiary",
    ceProduct:"Ester formed",
    ceOdor_rum:"smells of rum", ceOdor_varnish:"fruity solvent smell (nail varnish, glues)", ceOdor_banana:"smells of banana", ceOdor_pineapple:"smells of pineapple", ceOdor_apple:"smells of apple", ceOdor_pear:"smells of pear", ceOdor_solvent:"solvent smell",
    ceBondsH:"Bonds broken, bonds formed", ceBondsHint:"Bond bookkeeping (not the real mechanism, shown further down). Drag the slider to examine each step.",
    ceStep1:"The acid's C–OH bond and the alcohol's O–H bond break", ceStep2:"Water forms: the acid's OH + the alcohol's H", ceStep3:"A new C–O bond joins the two parts: the ester",
    ceAnimate:"Animate", ceScrub:"Step of the transformation", ceBroken:"bond broken", ceFormed:"bond formed", ce18:"oxygen labelled ¹⁸O",
    ceMark:"Label the alcohol's oxygen",
    ce18txt:"Historical experiment: when the alcohol's oxygen is the heavy isotope ¹⁸O, it ends up in the ester and never in the water. This proves that the water is formed with the acid's OH.",
    ceCondH:"Experimental conditions", cePcold:"Cold, no catalyst", cePreflux:"Reflux + catalyst", cePexcess:"Excess alcohol", cePdry:"Water removed", cePhyd:"Hydrolysis",
    ceTemp:"Temperature", ceReflux:"heating under reflux", ceNacid:"Acid", ceNalc:"Alcohol", ceNester:"Ester", ceNwater:"Water",
    ceCat:"H⁺ catalyst (a few drops of sulfuric acid)", ceDry:"Remove the water as it forms",
    cePredQ:"Your prediction: at the end, what share of the limiting reactant will have reacted?", ceY_low:"under 30%", ceY_mid:"30 to 80%", ceY_high:"over 80%",
    ceRun:"Start the reaction", ceResetBtn:"Back to start",
    ceMicroH:"Microscopic view of the mixture", ceEsterW:"ester", ceWater:"water",
    ceMicroHint:"Each dot is a molecule. A white flash marks a reaction. At equilibrium, molecules keep reacting in both directions: the equilibrium is dynamic.",
    ceGraphH:"Amount of ester over time", ceTotal:"complete reaction", ceEqLine:"equilibrium state", ceNe:"ester formed", ceTime:"time",
    ceYield:"yield", ceHydRate:"ester hydrolysed", ceKis:"",
    ceStateTotal:"With the water removed, the reaction becomes practically complete.", ceStateEq:"Equilibrium reached: Qr = K, the composition no longer changes.", ceStateFwd:"Qr < K: the system moves towards forming the ester.", ceStateBack:"Qr > K: the system moves towards hydrolysis.",
    ceFinal:"Final state: {y}% of the limiting reactant has reacted.", ceNotYet:"Within 10 hours this state is not reached yet: the reaction is slow under these conditions.", cePredNo:"That was not your prediction: look for what limits the reaction.",
    cePrim:"With a primary alcohol and an equimolar mixture, the yield levels off at about 67%, whatever the temperature or the catalyst.",
    ceSec:"With a secondary alcohol, the yield levels off at about 60% (equimolar mixture).", ceTert:"With a tertiary alcohol, the yield is very low (a few per cent): these alcohols mostly undergo other reactions.",
    ceKeys:"Key points: esterification is slow, limited (equilibrium) and practically athermic. Heating and a catalyst speed it up without changing the final state; an excess of one reactant or removing the water raises the yield. Hydrolysis of the ester leads to the same equilibrium.",
    ceProfileH:"Energy profile", ceReact:"acid + alcohol", ceProd:"ester + water", ceEaNo:"without catalyst", ceEaCat:"with catalyst",
    ceProfileTxt:"The catalyst lowers the energy barrier (activation energy): the reaction goes faster. But it changes neither reactants nor products, so not the equilibrium either. Reactants and products have almost the same energy (ΔH ≈ 0): temperature hardly shifts the equilibrium.",
    ceMechH:"Going further: the mechanism (acid catalysis)",
    ceMech1:"An H⁺ ion attaches to the oxygen of the acid's C=O group: the carbon becomes more attractive to electrons.",
    ceMech2:"The alcohol's oxygen, which carries lone pairs, attacks this carbon (nucleophilic addition).",
    ceMech3:"A proton moves from one oxygen to another, then a water molecule leaves.",
    ceMech4:"The H⁺ ion is released: the ester is formed and the catalyst is regenerated.",
    ceSafety:"Virtual experiment. In the lab, concentrated sulfuric acid is very corrosive and alcohols are flammable: lab coat, goggles, gloves, and heating under reflux with a teacher.",
    ceModel:"Simplified model: rate proportional to the amounts of reactants, equilibrium constant K = 4 (primary alcohol), 2.25 (secondary) or about 0.003 (tertiary), temperature effect by the Arrhenius law. Durations are orders of magnitude, not measurements.",
    chTab:"Chain", chGo:"See the chain reaction", chOtherTree:"Another chain",
    chIntro:"A fission releases 2 or 3 neutrons. Each can cause a new fission… or be lost. Set the conditions, make your prediction, then follow the chain generation by generation.",
    chScen:"Scenarios", chSub:"Subcritical", chCrit:"Critical", chSuper:"Supercritical",
    chFuel:"Fissile material", chMod:"Moderator (slows neutrons down)", chModWater:"water", chModGraph:"graphite", chModNone:"none",
    chSize:"Core size", chRods:"Control rods inserted",
    chReg_sub:"subcritical: the chain dies out", chReg_crit:"critical: the chain holds steady", chReg_super:"supercritical: the chain grows",
    chKdef:"k = average number of neutrons from one fission that go on to cause another fission. k < 1: each generation is smaller; k = 1: it stays steady; k > 1: it grows.",
    chFate:"What happens to a neutron", chT_fis:"new fission", chT_leak:"leaks out of the core", chT_cap:"captured by the rods", chT_abs:"absorbed without fission",
    chPredQ:"Your prediction: with these settings, the reaction will…", chOut_dies:"die out", chOut_steady:"hold steady", chOut_grows:"run away",
    chStart:"Start", chResume:"Resume", chPause:"Pause", chAgain:"Run again", chGenShort:"generation", chReset:"New run",
    chTreeH:"Propagation tree (microscopic view)", chTreeHint:"A single chain starting from one fission: each red dot is a fission, each line a neutron. Tap a fission to trace its lineage.",
    chFollow:"Follow this fission", chFollowTxt:"Fission in generation {g}: in gold, the line of neutrons that led to it from the first fission.",
    chTreeDied:"This particular chain stopped early: even when k > 1, a single chain can die out by chance. Run again to see another story.",
    chGraphH:"Number of fissions per generation (overall view)", chGraphHint:"Logarithmic scale, starting from 100 fissions (dotted line). Keep a curve to compare several scenarios.",
    chGen:"generations", chFisGen:"fissions (last generation)", chFisTot:"fissions in total", chEnergy:"energy released",
    chKeep:"Keep this curve", chClear:"Clear comparisons",
    chRes_dies:"The reaction died out.", chRes_steady:"The reaction held roughly steady.", chRes_grows:"The reaction grew.",
    chPredOk:"Your prediction was right.", chPredNo:"That was not your prediction: look at the value of k to see why.",
    chRunaway:"A billion fissions within a few generations: without control, the energy released would become huge. This is what control rods and reactor design prevent.",
    chCond:"To sustain the chain you need: a fissile material, enough of it (otherwise too many neutrons escape: this is the critical mass), neutrons slowed by a moderator for low-enriched uranium, and few losses (leaks, captures).",
    chDelayed:"In a real reactor, about 0.7% of neutrons are emitted a few seconds late: this gives the control rods time to act. A power reactor cannot explode like a bomb, which needs highly enriched material brought together in an instant.",
    chModel:"Simplified simulation: successive generations and probabilities chosen for teaching, not measurements. In reality generations overlap and last from 10⁻⁸ to 10⁻⁴ second.",
    nbTab:"Nucleus", nbIntro:"Build a nucleus nucleon by nucleon: add or remove protons (red) and neutrons (grey), spin it, then look at its make-up, stability and energy.",
    nbPresets:"Examples", nbProtons:"protons", nbNeutrons:"neutrons", nbAddP:"Add a proton", nbRemP:"Remove a proton", nbAddN:"Add a neutron", nbRemN:"Remove a neutron",
    nbQuarks:"Show quarks", nbZoom:"Zoom", nbQuarksHeavy:"Quarks are shown for nuclei up to 60 nucleons.",
    nbQuarksNote:"Each proton = 2 up quarks + 1 down quark (charge +1); each neutron = 1 up + 2 down (charge 0). Red, green, blue: the “colour charge” of the strong interaction that holds quarks together.",
    nbDrag:"Spin the nucleus with your finger. Nucleons are drawn side by side, layer after layer.",
    nbMsgP:"{a} → {b}: changing the number of protons changes the chemical element.", nbMsgN:"Still {b}: changing the number of neutrons gives another isotope ({x}).",
    nbNeutron1:"free neutron", nbEmpty:"Add a proton or a neutron to start.",
    nbFreeN:"A lone neutron is not an element: when free, it decays into a proton in about 10 minutes.", nbNoZ:"No protons, no element: neutrons alone do not stay bound.",
    nbUnbound:"Unbound: these nucleons do not hold together.", nbDripN:"Unbound: a neutron would escape at once (too many neutrons).", nbDripP:"Unbound: a proton would escape at once (too many protons).",
    nbStable:"✓ Stable, found in nature", nbNatRadio:"☢ Radioactive, but found in nature (very long half-life)", nbRadio:"☢ Radioactive — likely decay:",
    nbMassNum:"mass number A", nbCharge:"nuclear charge", nbB:"binding energy", nbBA:"binding per nucleon", nbDefect:"mass defect", nbMassNuc:"nuclear mass",
    nbEmc2:"The nucleus weighs less than its separate protons and neutrons: this missing mass (mass defect) is the energy that binds them, by E = Δm·c² (1 u ≈ 931.5 MeV).",
    nbModel:"Teaching model: a real nucleus is not a heap of rigid marbles. Nucleons are fuzzy and constantly moving (quantum mechanics). Stability: simplified model (measured data where known, Weizsäcker formula otherwise).",
    bcTitle:"Bringing the two nuclei together", bcForces:"Two forces compete: the electric repulsion between positive nuclei, which acts at a distance, and the strong interaction, very intense but with a tiny range (≈ 1 fm). The nuclei must get close enough for the strong interaction to win.",
    bcGraph:"Potential energy versus distance between the nuclei", bcBarrierShort:"barrier", bcTurn:"bounce", bcStrong:"strong force", bcAxisR:"distance (fm)",
    bcEnergy:"Collision energy", bcTemp:"thermal motion of a gas at", bcMK:"{x} million degrees", bcGK:"{x} billion degrees",
    bcSun:"Sun's core", bcGiant:"Giant star", bcIter:"ITER reactor", bcLab:"Accelerator",
    bcProb:"Chance of crossing the barrier (tunnelling)", bcAbove:"enough energy to pass over it",
    bcGas:"In a gas at this temperature, the fastest nuclei help: about 1 collision in {n} ends in fusion.",
    bcCollide:"Fire a collision", bc1000:"1,000 collisions in this gas",
    bcResBounce:"Electric repulsion: the nuclei bounce apart. No fusion this time.", bcResOver:"Enough energy to pass over the barrier: fusion!", bcResFuse:"Tunnelling succeeded: the nuclei crossed the barrier. Fusion!",
    bcStats:"Result: {k} fusion(s) out of {n} collisions.",
    bcPP:"p + p: on top of that, a proton must turn into a neutron (weak interaction). The reaction becomes billions of billions of times rarer: that is why the Sun burns slowly, for about 10 billion years.",
    bcTriple:"Triple alpha: two helium nuclei meet first (the beryllium-8 formed lives only an instant), then a third must arrive almost at once. Computed here for the first two.",
    bcCollisionNote:"A collision is not a fusion: most of the time the nuclei repel. In a star or a reactor you need a huge temperature, high density and good confinement all at once for enough fusions to happen.",
    bcModel:"Simplified model: electric repulsion + tunnelling (WKB approximation). Real probabilities also depend on the strong interaction between these particular nuclei: these are orders of magnitude.",
    bcNeutron:"The neutron has no charge: it is not repelled, so there is no electric barrier to cross.",
    rxRunFusion:"Start fusion", rxRunFission:"Start fission", rxRunDecay:"Watch", rxSeeAtom:"See this atom",
    rxEmc2:"The products are slightly lighter than the reactants: this missing mass \u0394m has become energy, according to E = mc\u00b2 (1 u \u2248 931.5 MeV).",
    rxEmc2Endo:"The products are heavier than the reactants: energy must be supplied; this reaction releases none.",
    rxBarrier:"To fuse, two nuclei (both positive) must overcome their repulsion: it takes temperatures of millions of degrees, as in the core of the Sun.",
    rxUnbound:"This nucleus cannot exist: there are not enough protons, or too many nucleons of one kind, for the nuclear force to hold them.",
    rxEndo:"Imagined reaction (compound-nucleus estimate): it absorbs energy instead of releasing it. Beyond iron, fusion no longer yields energy.",
    rxHypo:"Imagined reaction: the result shown is the \u201ccompound nucleus\u201d made of all the nucleons together (estimate). In reality it may also eject particles.",
    rxFission:"The 2 or 3 neutrons released can split other nuclei: this is the chain reaction, controlled in nuclear power plants. In total (including the decay of the fragments), one fission releases about 200 MeV. Energy estimated with the Weizs\u00e4cker formula.",
    rx_pp:"First step of fusion in the Sun: two protons form a deuterium; one proton turns into a neutron by emitting a positron and a neutrino.",
    rx_dp:"Second step in the Sun: deuterium captures a proton and forms helium-3, emitting a gamma ray.",
    rx_he3he3:"Last step of the proton\u2013proton chain: two helium-3 nuclei form helium-4 and give back two protons. The Sun converts about 600 million tonnes of hydrogen every second this way.",
    rx_dt:"Deuterium\u2013tritium fusion: the reaction targeted by the ITER experimental reactor, because it is the easiest to achieve on Earth.",
    rx_dd:"Fusion of two deuterium nuclei: one of the two possible paths, giving helium-3 and a neutron.",
    rx_3a:"The \u201ctriple-alpha\u201d reaction: in giant stars, three helium nuclei form a carbon nucleus. The carbon in your body was made this way.",
    rx_li7p:"The first nuclear reaction produced with a particle accelerator (Cockcroft and Walton, 1932): a proton splits lithium-7 into two helium nuclei.",
    rx_ca:"In stars, carbon captures a helium nucleus and becomes oxygen: the origin of the oxygen you breathe.",
    use_c14:"Used to date the remains of living things up to about 50,000 years old.",
    use_h3:"Tritium is a fusion fuel and is used in some glowing markings.",
    use_k40:"Naturally present in bananas and in our bodies: we are all a little radioactive.",
    use_co60:"Used in radiotherapy and to sterilise medical equipment.",
    use_i131:"Used in medicine to treat some thyroid diseases.",
    use_cs137:"Produced by fission; it was found after the Chernobyl and Fukushima accidents.",
    use_f18:"A positron emitter used in medical imaging (PET) to locate very active cells.",
    use_rn222:"A natural radioactive gas that escapes from some soils and can build up in poorly ventilated houses.",
    use_ra226:"Studied by Marie and Pierre Curie, who discovered it in 1898.",
    use_u238:"The most abundant uranium; its very slow decay is used to date the oldest rocks.",
    use_pu239:"Made in nuclear reactors; it is itself fissile.",
    labAtom:"The atom", labTable:"The table", labTitle2:"Periodic table lab", labIntro2:"Eight investigations to discover the families of elements and what links them: use the table, the search or the slider to move around.", labAll2:"\u2605 You have uncovered the secrets of the periodic table!",
    nrgTitle:"Nuclear energy: formation and decay", nrgPerNucleon:"nucleon", nrgSingle:"A single proton: there is nothing to bind, so no binding energy.",
    nrgUnbound:"The formula says this nucleus cannot hold together: too many protons or neutrons for the nuclear force.",
    nrgExplain:"This is the binding energy: the energy released when these protons and neutrons come together to form the nucleus (and the energy needed to pull them apart).",
    nrgChemA:"That is about", nrgChemB:"times the energy of an ordinary chemical bond (about 4 eV): that is why nuclear energy is so powerful.",
    nrgMeasured:"Measured value.", nrgEstim:"Estimate from the Weizs\u00e4cker formula (accurate to about 1%).", nrgEstimLight:"Estimate from the Weizs\u00e4cker formula: not very accurate for light nuclei.",
    nrgCurve:"Binding energy per nucleon versus mass number A. Iron and nickel are at the top: they are the most tightly bound nuclei. Fusing light nuclei (in the Sun) or splitting heavy ones (in power plants) moves towards the top and releases energy.",
    nrgForm:"Form the nucleus", nrgDecay:"Watch the decay",
    nrgStable:"This nucleus is stable: it does not decay.", nrgRandom:"The exact moment of a decay is unpredictable: we only know the half-life, the time after which half of the nuclei have transformed.",
    dec_bminus:"\u03b2\u207b decay: a neutron turns into a proton, and the nucleus emits an electron and an antineutrino. The element moves up one number (Z + 1).",
    dec_bplus:"\u03b2\u207a decay: a proton turns into a neutron, and the nucleus emits a positron (anti-electron) and a neutrino. The element moves down one number (Z \u2212 1).",
    dec_alpha:"\u03b1 decay: the nucleus emits an alpha particle, a helium-4 nucleus (2 protons and 2 neutrons). The element moves down two numbers (Z \u2212 2) and its mass drops by 4.",
    labTab:"Lab", labTitle:"Atom lab", labIntro:"Eight short experiments. For each one: first make your prediction, then work on the atom to check it, and discover the explanation.",
    labList:"All activities", labQ:"Your prediction", labGo:"Do the experiment", labExp:"Experiment", labNow:"Atom shown",
    labObs:"Observation", labReached:"Goal reached!", labPredOk:"Your prediction was right. Well done!", labPredNo:"Your prediction did not match \u2014 that is how we learn. The right answer was",
    labWhy:"Why?", labNext:"Next activity", labRedo:"Do it again", labAll:"\u2605 You have completed every activity in the atom lab!",
    play:"Play", pause:"Pause", speedLab:"Speed", realScale:"True scale", saveImg:"Image",
    realNote:"Nucleus shrunk 100 times: almost the whole atom is empty space. Zoom all the way in to find it. Even so, it is still 20 to 200 times too big: if the atom were the size of a stadium, the nucleus would be a marble in the middle.",
    mOrbital:"Orbitals", orbSub:"Subshell", orbOne:"Orbital", phasePlus:"+ sign", phaseMinus:"− sign",
    cOrbital:"each orbital is a region where the electron is likely to be detected: the denser the dots, the more likely. The two colours give the sign of the wave function; the empty zones between them are nodes, where the probability is zero. Shapes computed for the hydrogen atom, used here as a model for every atom.",
    mEdu:"Teaching view", mThomson:"Thomson 1904", mRutherford:"Rutherford 1911", mBohr:"Bohr 1913", mSommerfeld:"Sommerfeld 1916", mQuantum:"Quantum 1926",
    cEdu:"one coloured orbit per subshell (s, p, d, f), handy for counting electrons. These are not real paths: the quantum model gives a more faithful picture.",
    cThomson:"a sphere of positive charge with electrons embedded in it (the \u201cplum pudding\u201d). Abandoned in 1911: it cannot explain alpha particles bouncing back from gold foil (Geiger\u2013Marsden experiment).",
    cRutherford:"almost all the mass sits in a tiny nucleus, with electrons orbiting around it. Limit: an orbiting electron should radiate energy and spiral into the nucleus. Not to scale: the nucleus is 10,000 to 100,000\u00a0times smaller than the atom.",
    cBohr:"electrons occupy shells of fixed energy (K, L, M\u2026) and jump between them by absorbing or emitting light. Explains the hydrogen spectrum, but fails for atoms with several electrons.",
    cSommerfeld:"Bohr\u2019s model with elliptical orbits, one shape per subshell, the nucleus at one focus. Explains more spectral lines (fine structure), but keeps the false idea of paths.",
    cQuantum:"(Schr\u00f6dinger) the electron has no path. Each dot is a place where it could be detected: dense regions are the most likely. Simplified here: one spherical cloud per shell.",
    atomicNumber:"atomic number",
    states:{gaz:"gaseous",liquide:"liquid",solide:"solid"},
  },
  ar: {
    eyebrow:"مملكة المادة · الوحدة 1", title:"Chemistry Quest", install:"تثبيت التطبيق", defsTitle:"تعريفات أساسية", isotopesLabel:"نظائر بارزة:", radioactive:"عنصر مشعّ (لا نظير مستقرّ)", defsNote:"تُعرض المدارات والكواركات بشكل مبسّط: الواقع الكمومي أدقّ من ذلك.",
    lede:"أضِف بروتونًا. شاهِد المادة تُغيّر هويتها أمام عينيك.",
    explore:"استكشاف", defi:"وضع التحدّي", categories:"الفئات", pts:"نقطة", serie:"سلسلة",
    defiN:"تحدٍّ", correct:"✓ أحسنت، إجابة صحيحة!", next:"التحدّي التالي", needHint:"تحتاج تلميحًا؟",
    protons:"بروتونات", neutrons:"نيوترونات", electrons:"إلكترونات",
    configuration:"الأغلفة", place:"الموقع", period:"الدور", group:"المجموعة", blockF:"الكتلة f",
    subConfig:"التوزيع الإلكتروني", condensed:"مختصر", fullCfg:"كامل", blockTpl:"الكتلة {b}",
    cfgHint:"القراءة: 3d⁵ = الغلاف الفرعي 3d وفيه 5 إلكترونات.",
    cfgExc:"استثناء من مبدأ أوفباو (يُلاحَظ تجريبيًا).",
    cfgPred:"توزيع متوقَّع بالحساب: لم يُنتَج سوى بضع ذرّات من هذا العنصر.",
    electronsLab:"إلكترونات", removeE:"إزالة إلكترون", addE:"إضافة إلكترون", neutralBtn:"متعادلة",
    ionLab:"الأيون", ionNeutral:"ذرّة متعادلة: عدد الإلكترونات يساوي عدد البروتونات.",
    lost1:"كاتيون: فقد إلكترونًا واحدًا", lost2:"كاتيون: فقد إلكترونين", lostN:"كاتيون: فقد {n} إلكترونات",
    gained1:"أنيون: اكتسب إلكترونًا واحدًا", gained2:"أنيون: اكتسب إلكترونين", gainedN:"أنيون: اكتسب {n} إلكترونات",
    isoTpl:"عدد الإلكترونات نفسه عند {s} ({n}): توزيع الغاز النبيل، الغلاف الخارجي مكتمل.",
    commonIon:"أيون شائع",
    highCation:"شحنة مرتفعة جدًا: لا يوجد أيون حرّ كهذا إلا في ظروف قصوى (البلازما، النجوم). أمّا في المركّبات فهذه الشحنة صورية فقط.",
    highAnion:"أنيون عالي الشحنة: غير مستقرّ في الحالة الحرّة، ولا يوجد عمليًا إلا مستقرًّا داخل بلّورة (النيتريدات مثلًا).",
    cfgCation:"الكاتيون: تُنزَع أولًا إلكترونات الغلاف الأبعد (4s قبل 3d مثلًا).",
    refIsotope:"نظير مرجعي", abund:"الوفرة الطبيعية", halfLife:"عمر النصف",
    unstableIso:"نظير غير مستقرّ أو نادر جدًا في الطبيعة.", radioIso:"جميع نظائر هذا العنصر مشعّة.",
    quantTitle:"الخانات الكمّية والأعداد الكمّية",
    quantHint:"المس سهمًا لقراءة الأعداد الكمّية الأربعة لهذا الإلكترون.",
    quantLast:"الإلكترون الأخير (حسب ترتيب الملء)", quantSel:"الإلكترون المحدَّد",
    qnN:"n : الغلاف (1، 2، 3…)", qnL:"ℓ : الغلاف الفرعي (s = 0، p = 1، d = 2، f = 3)",
    qnMl:"mℓ : الخانة، من −ℓ إلى +ℓ", qnMs:"ms : اللفّ المغزلي (السبين)، +½ (↑) أو −½ (↓)",
    pauli:"مبدأ باولي: تتّسع الخانة لإلكترونين على الأكثر، بلفّين متعاكسين.",
    hund:"قاعدة هوند: في الغلاف الفرعي الواحد نضع أولًا إلكترونًا ↑ في كل خانة، ثم نُزاوِج.",
    quantConv:"الاصطلاح المعتمد: تزداد mℓ من اليسار إلى اليمين ويُملأ ↑ قبل ↓. بعض الكتب تعتمد الترتيب المعاكس.",
    share:"مشاركة", shareTitle:"شارك Chemistry Quest", tabShare:"مشاركة", tabInstall:"تثبيت",
    shareApp:"التطبيق", shareDefi:"التحديات", shareAtom:"هذه الذرّة",
    shareQrLabel:"رمز QR لفتح Chemistry Quest", shareScan:"امسح هذا الرمز بكاميرا الهاتف.",
    shareLangNote:"يُفتح الرابط باللغة الحالية.",
    copyLink:"نسخ الرابط", linkCopied:"تم نسخ الرابط ✓", shareNative:"مشاركة…",
    posterBtn:"حفظ الملصق", posterSaved:"تم حفظ الملصق ✓", posterShared:"تمت مشاركة الملصق ✓",
    posterHeadline:"العناصر الـ118 · الذرّة ثلاثية الأبعاد · تحديات", posterScan:"امسح الرمز لفتح التطبيق",
    shareMsgApp:"اكتشف Chemistry Quest: العناصر الـ118 والذرّة ثلاثية الأبعاد وتحديات، بالفرنسية والإنجليزية والعربية.",
    shareMsgAtom:"{a} في Chemistry Quest:", shareMsgDefi:"اختبر نفسك مع تحديات Chemistry Quest:",
    close:"إغلاق",
    installTitle:"تثبيت Chemistry Quest", installIntro:"مجاني ودون الحاجة إلى متجر التطبيقات. وبعد الزيارة الأولى يعمل أيضًا دون اتصال بالإنترنت.",
    installDetected:"الجهاز المكتشَف: {d}", installDone:"التطبيق مثبَّت بالفعل: أنت تستخدمه كتطبيق. ✓",
    installSteps:"الخطوات", installEverywhere:"يعمل على أندرويد وآيفون وآيباد وويندوز وماك ولينكس وكروم بوك، في متصفّح حديث.",
    updateReady:"إصدار جديد متاح", updateBtn:"تحديث", offlineReady:"جاهز للاستخدام دون اتصال ✓",
    searchPh:"الاسم أو الرمز أو الرقم", searchLabel:"البحث عن عنصر", searchNone:"لم يُعثر على عنصر.",
    supportShow:"إظهار الرقم", supportHide:"إخفاء", supportHow:"افتح تطبيقك وأرسل دعمك إلى هذا الرقم.",
    copyBtn:"نسخ", copiedShort:"تم النسخ ✓",
    contactCall:"اتصال", contactMail:"بريد", contactWaMsg:"السلام عليكم، أكتب إليكم من تطبيق Chemistry Quest.", privacy:"الخصوصية",
    nucleus:"النواة", isotope:"نظير", commonIsotope:"النظير الشائع",
    sheet:"بطاقة", at25:"عند 25 °م", undetermined:"غير محدّد",
    atomicMass:"الكتلة الذرّية", electroneg:"الكهرسلبية", melting:"نقطة الانصهار",
    boiling:"نقطة الغليان", density:"الكثافة", family:"العائلة", discovery:"الاكتشاف",
    realLife:"في الحياة الواقعية:", where:"أين يوجد:", techInterest:"الأهمية التقنية:", namedAfter:"سُمّي تكريمًا لـ",
    proton:"بروتون", neutronsLab:"نيوترونات", reset:"إعادة", goTo:"اذهب إلى العنصر",
    mapTitle:"الخريطة تنكشف", explored:"مُستكشَف", mapHint:"اضغط على عنصر لاستكشافه.",
    supportOpen:"اضغط هنا لترى كيف يمكنك الدعم", supportClose:"إخفاء وسائل الدعم", supportTitle:"ادعم Chemistry Quest", supportText:"وراء هذا التطبيق قناعة: العلم مِلكٌ للجميع. ادعم المشروع، وكن ناقلًا للمعرفة بدورك.", supportPick:"اختر الوسيلة التي تناسبك:", supportHint:"اضغط على شعار لإظهار الرقم", supportCopied:"تم نسخ الرقم \u2713", supportThanks:"شكرًا لأنك ناقلٌ للمعرفة أيضًا.\u00a0\ud83d\ude4f",
    contactTitle:"تواصل", contactLine:"سؤال؟ اتصل أو اكتب:",
    atomHint:"اسحب للتدوير — اقرص/مرّر للتكبير حتى داخل النواة", rotate:"التدوير", orbits:"المدارات", quarks:"كواركات", subshells:"الأغلفة الفرعية",
    valence:"الطبقة الخارجية", valNote:"إلكترونات الطبقة الأبعد عن النواة. هي التي تكوّن معظم الروابط الكيميائية؛ وفي الفلزات الانتقالية تشارك أيضًا إلكترونات d من الطبقة السابقة.",
    nzTitle:"استقرار النواة: النيوترونات (N) بدلالة البروتونات (Z)", nzLegNat:"نظائر موجودة في الطبيعة", nzLegYou:"هذا النظير",
    nzStable:"نظير مستقر: يقع في «وادي الاستقرار». ملاحظة: كلما ثقلت النواة احتاجت إلى عدد أكبر من النيوترونات لكل بروتون.",
    nzNatRadio:"موجود في الطبيعة لكنه مشعّ: يتفكّك ببطء شديد، ولهذا ما زال موجودًا على الأرض.",
    nzLow:"عدد النيوترونات أقل مما في النظائر الطبيعية: نواة غير مستقرة، تميل إلى تحويل بروتون إلى نيوترون (تفكك β⁺ أو أسر إلكتروني).",
    nzHigh:"عدد النيوترونات أكبر مما في النظائر الطبيعية: نواة غير مستقرة، تميل إلى تحويل نيوترون إلى بروتون (تفكك β⁻).",
    nzGap:"يقع بين نظيرين طبيعيين لكنه هو نفسه غير مستقر: لا يوجد في الطبيعة.",
    nzNone:"لا يبقى أي نظير لهذا العنصر في الطبيعة: كلها مشعّة.",
    modelLab:"نموذج الذرّة", shells:"الطبقات",
    molRing:"أضف حلقة من 6 ذرّات كربون",
    molTab:"الجزيئات", molTitle:"ورشة الجزيئات", molIntro:"ابنِ الجزيئات ذرّةً ذرّة: يكمل التطبيق الهيدروجين، ويتحقّق من الروابط، ويتعرّف على الجزيء وعائلته، ويعرض شكله ثلاثي الأبعاد.",
    molChallenges:"التحدّيات", molHint:"ابنِه بالأدوات أدناه (ابدأ بـ«مسح الكل» عند الحاجة).", molLibrary:"المكتبة", molPick:"اختر جزيئًا…",
    molTools:"الأدوات", molAdd:"إضافة", molBond:"ربط", molSwap:"تغيير", molErase:"مسح", molClear:"مسح الكل", molElement:"العنصر",
    molHelp_add:"المس مكانًا فارغًا لوضع الذرّة المختارة، أو ذرّةً لتربط بها الذرّة الجديدة.",
    molHelp_bond:"المس ذرّتين لربطهما. المس رابطة لتحويلها من أحادية إلى ثنائية ثم ثلاثية.",
    molHelp_swap:"المس ذرّة لاستبدالها بالعنصر المختار.", molHelp_erase:"المس ذرّة أو رابطة لمسحها.",
    molOver:"ذرّة (محاطة بالأحمر) لها روابط أكثر من اللازم: الكربون يقبل 4، والنيتروجين 3، والأكسجين 2، والهيدروجين والهالوجينات 1.",
    molUnknown:"جزيء غير موجود في المكتبة", molFormula:"الصيغة الجزيئية", molDBE:"درجات عدم التشبّع", molFamily:"العائلة", molGroups:"المجموعات المكتشفة",
    molViews:"التمثيلات", molV2d:"ثنائي الأبعاد", molV3d:"كرات وعصيّ", molVcpk:"متراصّ",
    molVh_2d:"صيغة مختصرة: تُجمَع ذرّات الهيدروجين مع ذرّتها.",
    molVh_lewis:"لويس: كل رابطة زوج إلكتروني مشترك، وأزواج النقاط هي الأزواج غير الرابطة.",
    molVh_3d:"نموذج الكرات والعصيّ: الزوايا والشكل في الفضاء (VSEPR). أدِره بإصبعك.",
    molVh_cpk:"النموذج المتراصّ: كل ذرّة تشغل حجمها (أنصاف أقطار فان دير فالس). ترى الحجم الحقيقي.",
    molStKnown:"معروف وموثّق", molStHyp:"صالح في النموذج — يُتحقَّق منه في المراجع", molStInvalid:"غير صالح: تجاوز التكافؤ",
    molFl_strain:"حلقة صغيرة (3 أو 4 ذرّات): إجهاد كبير، والمركّب غالبًا شديد التفاعل.",
    molFl_peroxide:"رابطة O–O (بيروكسيد): غالبًا غير مستقرّة بل خطِرة.",
    molFl_ringTriple:"رابطة ثلاثية في حلقة صغيرة: هندسة مقيّدة جدًّا، احتمال ضعيف.",
    molFl_cumulene:"كربون له رابطتان متعدّدتان (كيوميولين): موجود لكنه غالبًا نشيط.",
    molFl_nn:"رابطة N–N أحادية: غالبًا نشيطة (هيدرازينات).",
    fbBtn:"الإبلاغ عن خطأ أو اقتراح", fbNote:"تُرسَل رسالتك عبر تطبيق المراسلة الخاص بك: لا يُجمَع أي شيء تلقائيًّا. يُراجَع كل اقتراح قبل إدراجه.",
    fbIntro:"مرحبًا، أودّ الإبلاغ عن خطأ / تقديم اقتراح:",
    molDrawable:"البنية التي يمكن رسمها بتكافؤات صحيحة ليست بالضرورة مركّبًا معروفًا أو مستقرًّا أو قابلًا للتحضير.",
    fam_alkane:"ألكان", fam_cycloalkane:"ألكان حلقي", fam_alkene:"ألكين (C=C)", fam_alkyne:"ألكاين (C≡C)", fam_aromatic:"مركّب أروماتي", fam_alcohol:"كحول (–OH)", fam_phenol:"فينول",
    fam_ether:"إيثر (C–O–C)", fam_aldehyde:"ألدهيد (–CHO)", fam_ketone:"كيتون (C=O)", fam_acid:"حمض كربوكسيلي (–COOH)", fam_ester:"إستر (–COO–)", fam_amine:"أمين (–NH₂…)",
    fam_amide:"أميد (–CONH₂…)", fam_nitrile:"نتريل (–C≡N)", fam_halide:"مشتق هالوجيني", fam_thiol:"ثيول (–SH)", fam_sulfide:"كبريتيد (C–S–C)", fam_inorganic:"جزيء معدني (غير عضوي)",
    alc1:"أولي", alc2:"ثانوي", alc3:"ثالثي",
    shape_tetra:"رباعي السطوح", shape_pyram:"هرمي", shape_bent4:"منحنٍ", shape_trig:"مثلث مستوٍ", shape_bent3:"منحنٍ", shape_linear:"خطّي",
    mc_h2o:"التحدّي 1 — ابنِ جزيء الماء.", mw_h2o:"رابطتان O–H، ويحتفظ الأكسجين بزوجين من الإلكترونات غير الرابطة يدفعان الرابطتين، فيكون الشكل منحنيًا (≈ 104,5°). شاهده ثلاثي الأبعاد.",
    mc_co2:"التحدّي 2 — ابنِ ثاني أكسيد الكربون (تلميح: روابط ثنائية).", mw_co2:"O=C=O: يكوّن الكربون 4 روابط (رابطتان ثنائيتان). ولا زوج حرًّا على الكربون، فالجزيء خطّي (180°).",
    mc_ch4:"التحدّي 3 — ابنِ الميثان.", mw_ch4:"يكوّن الكربون 4 روابط متّجهة نحو رؤوس رباعي سطوح (109,5°): الشكل الأساسي لكل الكيمياء العضوية.",
    mc_nh3:"التحدّي 4 — ابنِ الأمونيا.", mw_nh3:"يكوّن النيتروجين 3 روابط ويحتفظ بزوج حرّ: الجزيء هرمي (≈ 107°).",
    mc_ethene:"التحدّي 5 — ابنِ الإيثين (الإيثيلين)، أصغر الألكينات.", mw_ethene:"الرابطة الثنائية C=C تجعل الجزيء مستويًا ونشيطًا: تنفتح بسهولة (تفاعلات الإضافة) ويُصنع منه البولي إيثيلين.",
    mc_ethanol:"التحدّي 6 — ابنِ الإيثانول (C₂H₆O، بمجموعة –OH).", mw_ethanol:"CH₃–CH₂–OH: كحول أولي. تكوّن مجموعة –OH روابط هيدروجينية، ولهذا يمتزج بسهولة بالماء.",
    mc_isomer:"التحدّي 7 — اعثر على جزيء آخر صيغته C₂H₆O غير الإيثانول.", mw_isomer:"ميثوكسي ميثان CH₃–O–CH₃: الصيغة نفسها وبنية مختلفة. إنهما متماكبان وظيفيان: إيثر وكحول بخصائص مختلفة جدًّا (يغلي الإيثر عند −24 °C والإيثانول عند 78 °C).",
    mc_acetic:"التحدّي 8 — ابنِ حمض الإيثانويك (حمض الخل).", mw_acetic:"CH₃–COOH: مجموعة الكربوكسيل –COOH (C=O و–OH على الكربون نفسه) تطلق أيون H⁺ في الماء: إنه حمض.",
    mc_benzene:"التحدّي 9 — ابنِ البنزين: حلقة من 6 ذرّات كربون بثلاث روابط ثنائية متناوبة.", mw_benzene:"البنزين أروماتي: روابطه الست في الواقع متماثلة، لأن إلكترونات الروابط الثنائية مشتركة في الحلقة كلها (عدم التموضع). والروابط المتناوبة مجرّد طريقة كتابة (كيكوليه).",
    mi_h2o:"جزيء الحياة: يغطّي 71٪ من سطح الأرض.", mi_co2:"ينطلق بالتنفّس والاحتراق، وتستعمله النباتات في التركيب الضوئي.", mi_ch4:"المكوّن الرئيسي للغاز الطبيعي، وغاز دفيئة قوي.",
    mi_nh3:"مادة أولية للأسمدة الآزوتية.", mi_ethene:"هرمون نباتي يُنضج الثمار، وأساس البولي إيثيلين.", mi_ethanol:"كحول المشروبات، ويُستعمل أيضًا مطهّرًا ووقودًا.",
    mi_acetic:"يعطي الخلّ طعمه الحامض.", mi_benzene:"المركّب الأروماتي الأساسي، سامّ؛ تُصنع منه بلاستيكات وأدوية كثيرة.", mi_propanone:"الأسيتون، مذيب مزيلات طلاء الأظافر.",
    mi_glycine:"أبسط الأحماض الأمينية، لبنات البروتينات.", mi_etoac:"إستر ذو رائحة فاكهية يُستعمل مذيبًا.", mi_methanal:"الفورمالديهيد، مادة حافظة سامّة.",
    labNuc:"التفاعلات", labTitle3:"المفاعل النووي", rxFusion:"الاندماج", rxFissionT:"الانشطار", rxDecayT:"التفكّك",
    rxFusionIntro:"اختر نواتين أو ثلاثًا لدمجها (المس نواة مختارة لإزالتها)، ثم ابدأ التفاعل.",
    rxFamous:"مشهورة", rxChosen:"المختارة", rxRemove:"إزالة", rxPickHint:"أضف أنوية من الأسفل.", rxAdd:"أضف",
    rxFissionIntro:"يصطدم نيوترون بنواة ثقيلة فتنشطر إلى شظيتين وتطلق نيوترونين أو ثلاثة. اختر التفاعل.",
    rxDecayIntro:"اختر نواة مشعّة مشهورة وشاهد تفكّكها.",
    spNav:"فضاءات التطبيق", spBuild:"ابنِ", spExp:"جرّب", spDefi:"التحدّيات", buildNuc:"النواة", buildMol:"الجزيء",
    spHintExplore:"استكشف عنصرًا: ذرّته ونظائره وأيوناته وبطاقته. وتقودك الجسور إلى جزيئاته وتفاعلاته.",
    spHintExp:"تجارب موجَّهة: توقّع، ثم جرّب، ثم تحقّق. ويتيح المفاعل الاندماج والانشطار والتفاعل المتسلسل والنشاط الإشعاعي، ويتيح مختبر التفاعلات دراسة الأسترة.",
    nbTitle:"مُنشئ الأنوية",
    lnkTitle:"جسور", lnkIntro:"كل مفهوم يفتح على مفاهيم أخرى: اضغط للانتقال.", lnkMols:"جزيئات تحتوي على هذا العنصر",
    lnkNoMol:"لا يوجد بعدُ جزيء في المكتبة يحتوي عليه.", lnkNucleus:"ابنِ نواته", lnkRx:"تفاعلات نووية",
    lnkBuild:"افتح في مُنشئ الأنوية", lnkAtoms:"ذرّات هذا الجزيء",
    g3Legend:"ألوان الذرّات (رمز CPK)", g3LegendNote:"المس عنصرًا لإبراز كل ذرّاته. ليس للذرّة لون: هذه الألوان اصطلاح دولي في النماذج الجزيئية (الكربون رمادي، الهيدروجين أبيض، الأكسجين أحمر، النيتروجين أزرق…) يساعد على التعرّف على العناصر بنظرة واحدة.",
    cpkFiche:"اللون في النماذج الجزيئية:", cpkWhy:"إنه اصطلاح للتعرّف على العناصر، وليس اللون الحقيقي للذرّة.",
    mvTitle:"حرّك الجزيء", mvVib:"الاهتزاز الحراري", mvManip:"حرّك الذرّات بيدك", mvRestore:"الهندسة الأصلية", mvTemp:"درجة الحرارة",
    mvVibNote:"تهتز ذرّات الجزيء باستمرار: تطول الروابط وتقصر، وتنفتح الزوايا وتنغلق. وكلما ارتفعت الحرارة اشتدّ الاهتزاز. هنا أُبطئت الحركة نحو ألف مليار مرة وكُبِّرت سعتها لتصبح مرئية.",
    mvManipNote:"اسحب ذرّة: تتصرّف الروابط كالنوابض وتجرّ الذرّات المجاورة؛ اتركها فيستعيد الجزيء أطواله وزواياه. لا تنكسر الروابط بهذه الطريقة: كسرها أو تكوينها يتطلّب تفاعلًا كيميائيًا. المس الخلفية لتدوير المنظر.",
    mvTwist:"الدوران حول هذه الرابطة", mvTwistOk:"تسمح الرابطة الأحادية بالدوران: تُسمّى الأوضاع الناتجة تشكّلات، ويبقى الجزيء نفسه.",
    mvTwistDouble:"الدوران مستحيل: الرابطة الثنائية أو الثلاثية تمنع الدوران، ولهذا توجد متماكبات cis وtrans، وهما جزيئان مختلفان.",
    mvTwistRing:"الدوران مستحيل: هذه الرابطة جزء من حلقة، ويجب كسر الحلقة.",
    n3Jit:"حركة النوكليونات", n3Ex:"باعد بين النوكليونات (منظر مفكّك)",
    n3Hint:"أدِر النواة بإصبعك، وقرّب بإصبعين، والمس نوكليونًا أو كواركًا للتعرّف عليه. باعد بين النوكليونات لترى الداخل وتعدّها. في النواة الحقيقية تكون النوكليونات متراصّة ودائمة الحركة.",
    n3P:"بروتون: الشحنة ‎+1 e‏، مكوّن من ثلاثة كواركات (u وu وd). عدد البروتونات يحدّد العنصر.", n3N:"نيوترون: الشحنة 0، مكوّن من ثلاثة كواركات (u وd وd). يضيف كتلة دون أن يغيّر العنصر.",
    n3U:"كوارك علوي (u): الشحنة ‎+2/3 e‏.", n3D:"كوارك سفلي (d): الشحنة ‎−1/3 e‏.", n3Color:"«لونه» ({c}) هو شحنة التفاعل القوي وليس لونًا حقيقيًا؛ ولا يوجد كوارك منفردًا أبدًا: يبقى محصورًا في نوكليونه.",
    n3C0:"أحمر", n3C1:"أخضر", n3C2:"أزرق",
    tlProgress:"تقدّم الحركة", tlPrev:"المرحلة السابقة", tlNext:"المرحلة التالية", tlPlay:"تشغيل", tlLoop:"تكرار",
    e3S1:"المتفاعلات", e3S2:"التقارب", e3S3:"روابط تنكسر وتتكوّن", e3S4:"انفصال الماء", e3S5:"النواتج",
    e3T1:"الحمض الكربوكسيلي والكحول، كلٌّ بشكله الحقيقي في الفضاء.",
    e3T2:"يتقارب الجزيئان: يتموضع أكسجين الكحول قبالة كربون مجموعة الكربوكسيل.",
    e3T3:"بالأحمر الروابط التي تنكسر (C–OH في الحمض وO–H في الكحول)، وبالأخضر الروابط التي تتكوّن.",
    e3T4:"تصل الرابطة الجديدة C–O بين الجزأين، ويكوّن OH الحمض وH الكحول جزيئة ماء.",
    e3T5:"النواتج: الإستر والماء. أدِر المشهد أو أعِد أو ارجع إلى مرحلة.",
    e3Note:"حركة تعليمية وليست محاكاة محسوبة: تُظهر حصيلة الروابط. التحوّل الحقيقي يمرّ بعدة مركّبات وسيطة (انظر الآلية أدناه) ولا يحدث إلا بالحفّاز ومع الوقت.",
    f3H:"الانشطار بالأبعاد الثلاثة، مرحلةً بمرحلة",
    f3S1:"نيوترون وارد", f3S2:"الامتصاص", f3S3:"تستطيل النواة", f3S4:"يضيق العنق", f3S5:"الانفصال", f3S6:"الشظايا والنيوترونات",
    f3T1:"يقترب نيوترون بطيء من النواة الانشطارية. ولأنه بلا شحنة فلا يُدفَع.",
    f3T2:"يُمتَص النيوترون: تكتسب النواة المركّبة طاقة وتبدأ بالاهتزاز كقطرة سائل.",
    f3T3:"تستطيل النواة. التفاعل القوي، القصير المدى جدًّا، يضعف إمساكه بالنصفين، بينما يستمر التنافر الكهربائي بين البروتونات.",
    f3T4:"يتكوّن عنق بين فصّين: يتغلّب التنافر الكهربائي.",
    f3T5:"تنقسم النواة إلى شظيتين غير متساويتين، وتتحرّر بضعة نيوترونات.",
    f3T6:"تتنافر الشظيتان الموجبتان بعنف: معظم الطاقة المحرَّرة تحملها سرعتهما. وقد تُحدث النيوترونات انشطارات أخرى.",
    f3Q:"الطاقة المحرَّرة: نحو {q} MeV.",
    f3Note:"حركة تعليمية مبنية على نموذج القطرة السائلة، وليست محاكاة محسوبة: الانشطار الحقيقي يدوم نحو 10⁻²⁰ ثانية، وتوزّع النوكليونات يختلف من انشطار إلى آخر. أعداد البروتونات والنيوترونات في كل شظية صحيحة للقناة المختارة.",
    tiTab:"معايرة حمض-قاعدة", tiIntro:"دورك الآن: أضِف الصودا قطرةً قطرة إلى الحمض، وراقب اللون والـpH، واعثر على نقطة التكافؤ.",
    tiAcid:"الحمض المراد معايرته", tiHcl:"حمض الكلوريدريك (حمض قوي)", tiEth:"حمض الإيثانويك (حمض ضعيف)", tiInd:"الكاشف الملوّن",
    tiI_bbt:"أزرق البروموتيمول", tiI_phph:"الفينول فتالين", tiI_hel:"الهليانتين", tiMystery:"تركيز مجهول",
    tiSetup:"الكأس: {va} mL من {f} بتركيز {ca} mol/L. السحّاحة: صودا NaOH بتركيز {cb} mol/L.",
    tiPredQ:"توقّعك: عند التكافؤ سيكون الـpH…", tiP_lt:"أقل من 7", tiP_eq:"يساوي 7", tiP_gt:"أكبر من 7",
    tiSceneA:"تركيب المعايرة: سحّاحة وكأس ومقياس pH", tiPoured:"الحجم المضاف", tiMeter:"مقياس pH",
    tiHold:"اضغط مطوّلًا للسكب", tiDrop:"+ قطرة", tiHint:"اضغط مطوّلًا للسكب بسرعة، ثم انتقل إلى التقطير حين يبدأ اللون بالتغيّر: قرب التكافؤ تكفي قطرة واحدة.",
    tiCurveH:"منحنى معايرتك", tiZone:"مجال تحوّل الكاشف",
    tiSt0:"لم يُضَف شيء بعد: المحلول حمضي.", tiStBefore:"قبل التكافؤ: الحمض فائض، والصودا المضافة تُستهلَك كليًّا.",
    tiStNear:"قريب جدًّا من التكافؤ: الـpH يقفز. أضِف قطرةً قطرة!", tiStAfter:"بعد التكافؤ: الصودا فائضة والمحلول قاعدي.",
    tiEq_eq:"عند التكافؤ pH = {p}: حمض قوي وقاعدة قوية يعطيان محلولًا متعادلًا.", tiEq_gt:"عند التكافؤ pH = {p}: أكبر من 7 لأن أيون الإيثانوات الناتج قاعدة ضعيفة.", tiEq_lt:"عند التكافؤ pH = {p}.",
    tiPredNo:"لم يكن هذا توقّعك: انظر أي نوع كيميائي يبقى عند التكافؤ.",
    tiIndOk:"كاشفك مناسب: مجال تحوّله يضم pH التكافؤ.", tiIndBad:"كاشفك غير مناسب هنا: يتغيّر لونه مبكرًا أو متأخرًا. الأنسب: {x}.",
    tiAsk:"تجاوزتَ التكافؤ. اقرأ Vₑ على منحناك: ما تركيز الحمض؟", tiCheck:"تحقّق",
    tiRight:"أحسنت: Cₐ = {c} mol/L (Vₑ = {v} mL).", tiWrong:"ليس بعد. حدّد حجم قفزة الـpH (Vₑ) ثم استعمل Cₐ × 20 = 0.10 × Vₑ.",
    tiExplStrong:"الحمض القوي متفكّك كليًّا: الصودا تعادل أيونات H₃O⁺، وقفزة الـpH كبيرة جدًّا.",
    tiExplWeak:"الحمض الضعيف قليل التفكّك: الـpH الابتدائي أعلى والقفزة أصغر، وعند نصف التكافؤ pH = pKa (4.8): إنها المنطقة المنظِّمة.",
    tiSafety:"تجربة افتراضية. في المختبر الصودا والأحماض أكّالة: مِئزر ونظارات وقفازات.",
    tiModel:"محاكاة محسوبة: الـpH ناتج عن التعادل الكهربائي للمحلول عند 25 °C (Kw = 10⁻¹⁴، pKa = 4.76) دون تصحيح الفعالية.",
    wnBtn:"المستجدّات", wnIntro:"يتحسّن Chemistry Quest مع كل إصدار، وبفضل ملاحظاتكم أيضًا:",
    rndBtn:"اكتشف عشوائيًّا", cnTitle:"دفتر اكتشافاتي", cnNew:"أُضيف اكتشاف جديد إلى دفترك!", cnEmpty:"ما زال فارغًا: ابنِ، وستُضاف اكتشافاتك هنا.", cnClear:"إفراغ هذه القائمة",
    cnMolIntro:"كل جزيء صالح تبنيه يُضاف هنا بلا حدّ. {n} منها ليست في المكتبة (◐): صالحة في النموذج ويُتحقَّق منها في المراجع. المس واحدًا لإعادة فتحه.",
    cnNucIntro:"كل نواة مترابطة تبنيها تُضاف هنا بلا حدّ. {n} منها مشعّة (☢). المس واحدة لإعادة فتحها.",
    cdTab:"الحرارة والضغط", cdIntro:"غيّر درجة الحرارة والضغط ولاحظ ما يحدث للماء وللـpH ولغاز. هذه الشروط تغيّر أشياء كثيرة في الكيمياء.",
    cdPresets:"حالات", cdP_cntp:"الشروط النظامية (0 °C، 1 atm)", cdP_amb:"المختبر (25 °C)", cdP_niamey:"نيامي في أبريل (42 °C)", cdP_everest:"قمة إيفرست", cdP_cooker:"قِدر الضغط",
    cdPress:"الضغط", cdChal:"تحدّيات: جِد الإعدادات المناسبة بنفسك",
    cdC_boil80:"اجعل الماء يغلي عند نحو 80 °C.", cdC_vm:"احصل على حجم مولي يساوي 22.4 L/mol للغاز.", cdC_ph:"جِد ماءً نقيًّا سائلًا متعادلًا يكون pH-ه أقل من 6.6.",
    cdWaterH:"الماء في هذه الشروط", cdSt_solid:"صلب (جليد): تهتز الجزيئات حول مواضع ثابتة.", cdSt_liquid:"سائل: تبقى الجزيئات متلامسة لكنها تنزلق بعضها على بعض.", cdSt_gas:"غاز (بخار): الجزيئات متباعدة وتشغل كل الحيّز.",
    cdTeb:"تحت {p} atm يغلي الماء عند نحو {t} °C.", cdLowP:"حين ينخفض الضغط يغلي الماء أبكر: في المرتفعات يُطهى الطعام أبطأ.", cdHighP:"حين يرتفع الضغط يغلي الماء أبعد: في قِدر الضغط يتجاوز 100 °C فيطهو أسرع.", cdNormP:"عند الضغط المعتاد نجد نحو 100 °C.",
    cdWaterNote:"درجة انصهار الجليد تتغيّر قليلًا جدًّا مع الضغط: أُبقيت هنا عند 0 °C.",
    cdPhH:"الـpH يتعلّق بدرجة الحرارة", cdSolW:"ماء نقي", cdNeutral:"pH محلول متعادل", cdNeutralS:"متعادل", cdPhNo:"يُقاس الـpH في محلول سائل: أعِد الماء إلى الحالة السائلة.",
    cdPhWater:"يبقى الماء النقي متعادلًا في كل درجة حرارة ([H₃O⁺] = [HO⁻])، لكن pH-ه يتغيّر: 7.47 عند 0 °C و7.00 عند 25 °C ونحو 6.1 عند 100 °C. «pH = 7» لا تعني التعادل إلا عند 25 °C.",
    cdPhAcid:"في حمض قوي يحدّد الحمضُ [H₃O⁺]: يكاد الـpH لا يتغيّر، لكن حدّ التعادل هو الذي يتحرّك.",
    cdPhBase:"في قاعدة قوية يكون [HO⁻] ثابتًا، وpH = pKe + log[HO⁻]: ولأن pKe ينقص بارتفاع الحرارة ينخفض pH الصودا بوضوح.",
    cdGasH:"غاز في أسطوانة بمكبس", cdN:"كمية الغاز", cdVol:"الحجم", cdVm:"الحجم المولي",
    cdGasTxt:"التسخين يهيّج الجزيئات فيتمدّد الغاز، والضغط يضيّقه. الحجم المولي لا يتعلّق بنوع الغاز بل بـT وP فقط: 22.4 L/mol عند 0 °C و1 atm، ونحو 24.5 L/mol عند 25 °C.",
    cdModel:"النماذج المستعملة: الغاز المثالي (P·V = n·R·T)؛ غليان الماء بمعادلة أنطوان؛ الجداء الأيوني للماء pKe(T) من قياسات (صالح للماء السائل). حركة الجسيمات توضيحية.",
    soTab:"أحماض، قواعد، pH", soIntro:"اختر نوعًا كيميائيًّا وتركيزه: اكتشف هل محلوله حمضي أم قاعدي أم متعادل، وهل الحمض أو القاعدة قوي أم ضعيف، وماذا يغيّر التمديد.",
    soSub:"المحلول المدروس", soCmp:"قارِن مع", soConc:"التركيز", soDilute:"مدِّد 10 مرات", soAcid:"حمضي", soBasic:"قاعدي", soCmpH:"محلول المقارنة (التركيز نفسه)",
    soN_hcl:"حمض الكلوريدريك", soN_hno3:"حمض النتريك", soN_hcooh:"حمض الميثانويك", soN_ch3cooh:"حمض الإيثانويك (الخل)", soN_nh4cl:"كلوريد الأمونيوم", soN_nacl:"كلوريد الصوديوم (الملح)",
    soN_ch3coona:"إيثانوات الصوديوم", soN_nh3:"الأمونياك", soN_naoh:"هيدروكسيد الصوديوم (الصودا)", soN_koh:"هيدروكسيد البوتاسيوم",
    soT_sa:"حمض قوي", soT_wa:"حمض ضعيف", soT_n:"محلول متعادل", soT_wb:"قاعدة ضعيفة", soT_sb:"قاعدة قوية", soAlphaA:"الجزيئات المتفكّكة", soAlphaB:"الجزيئات التي التقطت H⁺",
    soX_sa:"الحمض القوي يتفاعل كليًّا مع الماء: كل جزيء يعطي أيون H₃O⁺، إذن pH = −log C.",
    soX_wa:"الحمض الضعيف يتفاعل جزئيًّا فقط مع الماء: ينشأ توازن يميّزه الـpKa. عند التركيز نفسه يكون pH-ه أعلى من pH الحمض القوي.",
    soX_n:"أيونات Na⁺ وCl⁻ لا تتفاعل مع الماء: يبقى المحلول متعادلًا (pH = 7 عند 25 °C) أيًّا كان التركيز.",
    soX_wb:"القاعدة الضعيفة تلتقط H⁺ جزئيًّا فقط: ينشأ توازن. عند التركيز نفسه يكون pH-ها أقل من pH القاعدة القوية.",
    soX_sb:"القاعدة القوية تتفكّك كليًّا: كل وحدة تعطي أيون HO⁻، إذن pH = 14 + log C.",
    soDilTxt:"مدِّد 10 مرات وقارِن: يرتفع pH الحمض القوي بـ1، وpH الحمض الضعيف بنحو 0.5 فقط لأن التمديد يزيد تفكّكه. وبالتمديد المتواصل يقترب أي محلول من pH 7 دون أن يتجاوزه.",
    soModel:"محاكاة محسوبة عند 25 °C (Ke = 10⁻¹⁴) بالتعادل الكهربائي دون تصحيح الفعالية: عند التراكيز العالية (قرب 1 mol/L) تختلف القيم الحقيقية قليلًا.",
    rdTab:"الأكسدة والاختزال", rdIntro:"اغمس صفيحة الفلز التي تختارها في المحلول الذي تختاره: أحيانًا يحدث تفاعل وأحيانًا لا يحدث شيء. اكتشف القاعدة بنفسك، ثم ركّب عمودًا.",
    rdBladeH:"صفيحة فلز في محلول", rdMetal:"صفيحة الفلز", rdSol:"محلول يحتوي على الأيون", rdAcid:"محلول حمضي", rdPredQ:"توقّعك: هل سيحدث تفاعل؟", rdYes:"نعم", rdNo:"لا",
    rdPlunge:"اغمس الصفيحة", rdDeposit:"توضّع {m}", rdReact:"يحدث تفاعل: تنتقل إلكترونات من الفلز إلى الأيون.", rdNoReact:"لا يحدث شيء.", rdSame:"لا يحدث شيء: الفلز في توازن مع أيوناته.",
    rdPredNo:"لم يكن هذا توقّعك: انظر إلى سلّم المزدوجات أدناه.", rdOxid:"أكسدة", rdRedu:"اختزال",
    rdWhy:"لماذا؟ المؤكسِد {ox} ‏(E° = {e1} V) أقوى من أيون الفلز {red} ‏(E° = {e2} V): ينتزع منه إلكترونات.",
    rdWhyNo:"لماذا؟ الأيون {ox} ‏(E° = {e1} V) مؤكسِد أضعف من أيون الفلز {red} ‏(E° = {e2} V): لا يستطيع انتزاع إلكترونات منه. التفاعل المعاكس هو الممكن.",
    rdScaleH:"سلّم المزدوجات مؤكسِد / مختزِل", rdScaleNote:"القاعدة: أقوى مؤكسِد (أعلى اليسار) يتفاعل مع أقوى مختزِل (أسفل اليمين). الإطار الأزرق: محلولك؛ الإطار الذهبي: صفيحتك.",
    rdPileH:"تركيب عمود", rdElectrode:"الإلكترود", rdBridge:"قنطرة ملحية", rdClose:"أغلِق الدارة", rdOpen:"افتح الدارة", rdEmf:"التوتر في الفراغ", rdAnode:"الأنود (−): أكسدة", rdCathode:"الكاثود (+): اختزال",
    rdPileSame:"إلكترودان متماثلان: لا توتر، ويبقى المصباح مطفأً.",
    rdPileTxt:"تغادر الإلكترونات إلكترود {a} الذي يتآكل، وتعبر السلك والمصباح، وتصل إلى إلكترود {c} حيث يتوضّع الفلز. وتغلق القنطرة الملحية الدارة بتمرير الأيونات.",
    rdModel:"توقّعات وفق الكمونات القياسية عند 25 °C و1 mol/L. تبيّن هل التفاعل ممكن لا سرعته: فالألومنيوم مثلًا تحميه طبقة أكسيد رقيقة ويتفاعل غالبًا ببطء شديد.",
    rdS_AgNO:"نترات الفضة", rdS_FeCl:"كلوريد الحديد (III)", rdS_CuSO:"كبريتات النحاس (II)", rdS_HCl:"حمض الكلوريدريك", rdS_PbNO:"نترات الرصاص (II)", rdS_FeSO:"كبريتات الحديد (II)", rdS_ZnSO:"كبريتات الزنك", rdS_AlSO:"كبريتات الألومنيوم", rdS_MgSO:"كبريتات المغنيسيوم",
    rdIdH:"بطاقة هوية الأيون", rdIdCol:"اللون في المحلول", rdCol_none:"عديم اللون", rdCol_blue:"أزرق", rdCol_rust:"أصفر برتقالي إلى صدئي", rdCol_rustp:"صدئي", rdCol_palegreen:"أخضر فاتح", rdCol_green:"أخضر", rdCol_white:"أبيض", rdCol_yellow:"أصفر",
    rdAdd_naoh:"أضِف بضع قطرات من الصودا", rdAdd_cl:"أضِف محلول كلوريد", rdAdd_bbt:"أضِف أزرق البروموتيمول", rdTestUndo:"أنبوب جديد",
    rdPrec:"اختبار الكشف: يتكوّن راسب {c} من {f}.", rdAmph:"ويذوب من جديد في فائض من الصودا.", rdFe2Air:"وفي الهواء يسمرّ شيئًا فشيئًا (يتأكسد إلى هيدروكسيد الحديد III).", rdAgLight:"ويسودّ في الضوء.",
    rdTestH:"اختبار الكشف: يصير أزرق البروموتيمول أصفر، دليلًا على محلول حمضي (أيونات H⁺).",
    rdFe3Note:"هنا لا يتوضّع أي فلز: يُختزَل أيون الحديد (III) إلى أيون الحديد (II) فقط، وينتقل المحلول من الأصفر البرتقالي إلى الأخضر الفاتح. ومع فلز شديد الاختزال بفائض (زنك، مغنيسيوم) قد يستمر الاختزال حتى الحديد الفلزي.",
    eqTab:"المعادلات", eqIntro:"اختر تفاعلًا، ثم أضِف جزيئات أو احذفها بـ+ و− حتى يتساوى عدد ذرّات كل نوع في الطرفين. وعند الموازنة يمكنك مشاهدة الذرّات وهي تعيد ترتيبها.",
    eqPick:"التفاعل", eqT_syn:"تخليق", eqT_comb:"احتراق", eqT_dec:"تفكّك", eqT_sub:"استبدال",
    eqR_water:"تخليق الماء", eqR_hcl:"تخليق كلوريد الهيدروجين", eqR_nh3:"تخليق الأمونياك", eqR_carbon:"احتراق الكربون", eqR_co:"احتراق أول أكسيد الكربون", eqR_methane:"احتراق الميثان",
    eqR_ethanol:"احتراق الإيثانول", eqR_propane:"احتراق البروبان", eqR_elec:"التحليل الكهربائي للماء", eqR_h2o2:"تفكّك الماء الأكسجيني", eqR_subst:"كلورة الميثان",
    eqTallyH:"عدّ الذرّات: المتفاعلات والنواتج", eqMass:"الكتلة (لهذه الكميات بالمول)",
    eqBalanced:"المعادلة موزونة: لم تُخلَق أي ذرّة ولم تُفقَد.", eqSimplify:"موزونة، لكن يمكن تبسيطها: اقسم كل الأعداد على {k}.", eqNot:"لم تتوازن بعد: قارِن أعداد الذرّات في الطرفين.",
    eqHint:"تلميح", eqHintTxt:"لا تغيّر الصيغة أبدًا، بل عدد الجزيئات فقط. ابدأ بالعنصر الموجود في جزيء واحد من كل طرف (غالبًا C ثم H) وانتهِ بالعنصر المنفرد في جزيء (غالبًا O₂).",
    eqS1:"المتفاعلات", eqS2:"انكسار الروابط", eqS3:"روابط جديدة", eqS4:"النواتج",
    eqC1:"جزيئات المتفاعلات قبل التفاعل.", eqC2:"تنكسر الروابط: تتفرّق الذرّات.", eqC3:"تعيد الذرّات ترتيبها وتكوّن روابط جديدة.", eqC4:"النواتج: الذرّات نفسها مجمّعة بشكل آخر.",
    eqLaw:"لقد اكتشفتَ قانون لافوازييه: في التفاعل الكيميائي تُحفَظ الذرّات، فتُحفَظ الكتلة أيضًا. «لا شيء يُفقَد ولا شيء يُخلَق، بل كل شيء يتحوّل.»",
    eqModel:"نماذج متراصّة مبسّطة بالألوان الاصطلاحية. الحركة تُظهر الحصيلة (أي ذرّة تذهب إلى أين) لا المسار الحقيقي للتفاعل ولا سرعته.",
    labInv:"تحقيقات", ruTitle:"تحقيق: كيف يبدو داخل الذرّة؟",
    ruIntro:"قُد التحقيق كما فعل رذرفورد وغايغر ومارسدن بين 1909 و1913. اتبع مراحل المنهج العلمي: تُحتسَب كل مرحلة حين تنجزها.",
    ruStep1:"الملاحظة", ruStep2:"طرح سؤال", ruStep3:"صياغة فرضية", ruStep4:"التجريب", ruStep5:"جمع النتائج", ruStep6:"الاستنتاج", ruStep7:"الحدود وسؤال جديد",
    ruObs:"نعرف منذ 1897 (طومسون) أن الذرّات تحتوي على إلكترونات خفيفة جدًّا وسالبة. ولأن الذرّة متعادلة فهي تحتوي أيضًا على شحنة موجبة. يتصوّر طومسون هذه الشحنة الموجبة منتشرة في كل الذرّة كالعجين، والإلكترونات فيها.",
    ruQ:"كيف تتوزّع الشحنة الموجبة والكتلة داخل الذرّة؟",
    ruHypQ:"نرسل جسيمات ألفا (سريعة وثقيلة وموجبة) على صفيحة ذهب رقيقة جدًّا. إن كان نموذج طومسون صحيحًا، ماذا ستفعل؟",
    ruH_straight:"تعبر كلها تقريبًا بخط مستقيم", ruH_few:"يعبر معظمها ويرتدّ قليل منها", ruH_many:"يرتدّ كثير منها",
    ruThom:"ذرّة طومسون", ruRuth:"ذرّة رذرفورد", ruShoot:"أطلِق جسيمات ألفا",
    ruScaleT:"شحنة موجبة منتشرة في كل الذرّة", ruScaleR:"النواة والقوى مكبّرة 200 مرة لتكون مرئية",
    ruFoil:"صفيحة الفلز", ruE:"طاقة جسيمات ألفا", ruBeam:"عرض الحزمة (صوّب نحو المركز!)", ruThick:"سُمك الصفيحة",
    ruHintT:"في هذا النموذج الشحنة الموجبة مخفّفة: لا توجد قوة كافية لردّ جسيم ألفا، فتنحرف الجسيمات بالكاد.",
    ruHintR:"كل الشحنة الموجبة مركّزة في نواة صغيرة جدًّا: الجسيم الذي يمرّ قريبًا جدًّا منها يُدفَع بعنف. وجسيم ألفا المطلَق مباشرة نحو النواة يقترب منها حتى {d} fm (10⁻¹⁵ m) قبل أن يرتدّ.",
    ruFire:"أطلِق {n} جسيم", ruRes:"من أصل {n} جسيم مُطلَق، ارتدّ {b} إلى الخلف (انحراف أكبر من 90°).", ruOneIn:"أي نحو 1 من كل {x}.",
    ruConclR:"معظم الجسيمات تعبر الصفيحة: الذرّة شبه فارغة. لكن بعضها يرتدّ: في مركزها نواة صغيرة جدًّا (أصغر من الذرّة بمئة ألف مرة)، موجبة وتحمل كل الكتلة تقريبًا. ونموذج طومسون لا يفسّر ذلك.",
    ruConclT:"مع نموذج طومسون لا يرتدّ أي جسيم. لكن غايغر ومارسدن لاحظا ارتداد بعضها: 1 من كل بضعة آلاف. نموذج طومسون مدحوض. انتقل إلى ذرّة رذرفورد لترى هل تفسّر الملاحظة.",
    ruHypOk:"توقّعك يطابق نتيجة هذا النموذج.", ruHypNo:"النتيجة لا تطابق توقّعك: وهذا بالضبط ما يدفع العلم إلى الأمام. ما الذي يفسّرها؟",
    ruLimits:"يطرح نموذج رذرفورد مشكلة جديدة: وفق الفيزياء الكلاسيكية، الإلكترون الذي يدور حول النواة يجب أن يشعّ طاقة ويسقط عليها في جزء من الثانية. ولا يفسّر خطوط الأطياف. وهذا سؤال بور (1913): انظر نموذج بور في فضاء الاستكشاف.",
    ruSave:"احفظ في دفتر مختبري", ruSaved:"حُفظ في دفترك", ruNotes:"دفتر مختبري",
    ruModel:"محاكاة محسوبة: العدّ يستعمل معادلة تشتّت رذرفورد (تصادم واحد ونواة نقطية) بالسُّمك والكثافة الحقيقيين للصفيحة. المسارات المرسومة مكبّرة وتوضيحية. أُهملت الانحرافات المتعدّدة وحجب الإلكترونات.",
    invTitle:"تحقيقات تاريخية حول الذرّة", invRuth:"رذرفورد", invBohr:"بور",
    bhIntro:"بعد رذرفورد بقي لغز قائم: الضوء الذي تُصدره الذرّات. قُد تحقيق نيلز بور (1913) على أبسط ذرّة، الهيدروجين.",
    bhObs:"حين نمرّر تفريغًا كهربائيًّا في غاز الهيدروجين ونحلّل ضوءه بموشور، لا نحصل على قوس قزح متّصل، بل على أربعة خطوط ملوّنة مرئية فقط، في المواضع نفسها دائمًا.",
    bhObsSpec:"الطيف المرصود للهيدروجين", bhQ:"لماذا لا يُصدر الهيدروجين إلا ألوانًا معيّنة، هي نفسها دائمًا؟",
    bhHypQ:"أي فرضية يمكن أن تفسّر ذلك؟", bhH_any:"يمكن أن تكون للإلكترون أي طاقة", bhH_quant:"لا يمكن أن تكون للإلكترون إلا طاقات محدّدة", bhH_temp:"الألوان تتعلّق بحرارة الغاز",
    bhModeEmit:"الإلكترون ينزل (إصدار)", bhModeAbs:"أرسِل ضوءًا (امتصاص)", bhSceneA:"ذرّة الهيدروجين عند بور وسلّم مستويات الطاقة", bhLevel:"المستوى",
    bhLadder:"مستويات طاقة الإلكترون", bhHintEmit:"المس مستوى على السلّم: صعودًا يكتسب الإلكترون طاقة، ونزولًا يردّها ضوءًا. اعثر على القفزات التي تعطي الخطوط الأربعة المرصودة.",
    bhPh:"طاقة الضوء المُرسَل", bhShine:"أضِئ الذرّة", bhGround:"العودة إلى المستوى 1",
    bhDown:"ينتقل الإلكترون من المستوى {a} إلى المستوى {b} ويُصدر فوتونًا طاقته {e} eV وطول موجته {l} nm.", bhVis:"إنه ضوء مرئي: يظهر خط في طيفك.", bhUV:"إنه أشعة فوق بنفسجية غير مرئية للعين (سلسلة ليمان).", bhIR:"إنه أشعة تحت حمراء غير مرئية للعين (سلسلة باشن أو ما بعدها).",
    bhUp:"لكي يصعد من المستوى {a} إلى المستوى {b} يجب أن يتلقّى الإلكترون {e} eV بالضبط.", bhAbs:"امتُصّ! كانت لهذا الفوتون الطاقة اللازمة بالضبط: يصعد الإلكترون من المستوى {a} إلى المستوى {b}.",
    bhPass:"لا يحدث شيء: طاقة الفوتون لا توافق أي قفزة ممكنة. الذرّة لا تأخذ «قليلًا» من الطاقة: إمّا الكل وإمّا لا شيء.", bhIon:"للفوتون طاقة كافية لانتزاع الإلكترون: تتأيّن الذرّة (H⁺). نعيدها إلى حالتها الأولى.",
    bhMySpec:"طيفك", bhCount:"الخطوط المرئية المكتشَفة: {n} من 4.", bhInvis:"قفزات غير مرئية للعين: {x}.",
    bhConcl:"لا يمكن لإلكترون الهيدروجين أن يشغل إلا مستويات طاقة محدّدة: طاقته مكمّاة. كل خط يوافق قفزة بين مستويين، وطاقة الفوتون المُصدَر هي بالضبط الفرق بين المستويين. الخطوط المرئية الأربعة هي القفزات نحو المستوى 2 (سلسلة بالمر).",
    bhLimits:"نموذج بور ناجح تمامًا للهيدروجين، لكن ليس للذرّات ذات الإلكترونات المتعدّدة، ولا يفسّر شدّة الخطوط ولا بنيتها الدقيقة. يحسّنه زومرفلد (مدارات إهليلجية) ثم تستبدل ميكانيكا الكم المداراتِ بالمَدارات الاحتمالية: قارِن هذه النماذج في فضاء الاستكشاف.",
    bhModel:"قيم محسوبة: طاقات الهيدروجين Eₙ = −13.6 eV/n² وأطوال الموجة λ = hc/ΔE ‏(656 و486 و434 و410 nm، مطابقة للقياسات). رسم المدارات ليس بمقياس حقيقي، ونموذج بور نفسه نموذج تاريخي تجاوزه النموذج الكمومي.",
    mjN_dalton:"دالتون", mjN_thomson:"طومسون", mjN_rutherford:"رذرفورد", mjN_bohr:"بور", mjN_sommerfeld:"زومرفلد", mjN_quantum:"الكمّي",
    invWi:"ماذا لو…؟",
    invMj:"مسار النماذج", mjIntro:"من دالتون إلى النموذج الكمومي: فسّر كل نموذج ملاحظات، ثم بيّنت تجربة جديدة حدوده. تابع المراحل، وأجب عن كل سؤال، وافتح كل نموذج في فضاء الاستكشاف.",
    mjSee:"شاهد هذا النموذج ثلاثي الأبعاد", mjIdea:"النموذج:", mjEx:"ما يفسّره:", mjLim:"حدوده:", mjPrev:"السابق", mjNext:"التالي",
    mjRight:"صحيح.", mjWrong:"ليس تمامًا: الإجابة الصحيحة محاطة بالأخضر.",
    mjEnd:"النموذج العلمي ليس «صحيحًا» أو «خاطئًا»: إنه مفيد في مجال ما، ويُستبدَل أو يُحسَّن حين تفرض ذلك ملاحظات جديدة. ونموذجا بور بل ودالتون ما زالا يُستعملان، كلٌّ في موضعه.",
    mjNote:"لا توجد صورة للذرّة هي صورة فوتوغرافية: إنها نماذج. التواريخ هي تواريخ المنشورات الرئيسية.",
    g3Ball:"الكرات والعصيّ", g3Sticks:"العصيّ", g3Space:"متراصّ (فان دير فالس)", g3Wire:"سلكي", g3Reset:"إعادة الضبط", g3Center:"توسيط", g3Auto:"دوران تلقائي",
    g3ZoomIn:"تكبير", g3ZoomOut:"تصغير", g3Loading:"جارٍ تحميل محرّك الأبعاد الثلاثة…",
    g3Hint:"إصبع واحدة أو الفأرة: تدوير · إصبعان أو العجلة: تكبير · إصبعان أو النقر الأيمن: تحريك · المس ذرّة أو رابطة لفحصها.",
    g3Fallback:"عرض ثلاثي الأبعاد مبسّط: هذا المتصفح لا يدعم الأبعاد الثلاثة المتقدّمة (WebGL).",
    g3Bonds:"{n} رابطة، منها {h} مع الهيدروجين", g3Lp:"{n} زوج غير رابط", g3Shape:"الهندسة حول هذه الذرّة", g3Sheet:"افتح بطاقة العنصر",
    g3HOn:"ذرّة هيدروجين مرتبطة بذرّة {x}.", g3BondO1:"رابطة أحادية", g3BondO2:"رابطة ثنائية", g3BondO3:"رابطة ثلاثية", g3Len:"الطول المرجعي ≈ {d} Å",
    g3Close:"إلغاء التحديد", g3Model:"المواقع محسوبة بنموذج مبسّط (VSEPR): الزوايا والأطوال المعروضة تقريبية، والأطوال المرجعية قيم متوسطة معتادة.",
    labChem:"التفاعلات", ceTitle:"مختبر التفاعلات الكيميائية",
    ceIntro:"التجربة الأولى: الأسترة. اختر حمضًا وكحولًا، ولاحظ الروابط التي تنكسر وتتكوّن، ثم اضبط الشروط وتابع التفاعل عبر الزمن.",
    ceEster:"الأسترة", ceHydro:"حلمأة الإستر", ceAcid:"حمض كربوكسيلي", ceAlc:"كحول", ceCls1:"أولي", ceCls2:"ثانوي", ceCls3:"ثالثي",
    ceProduct:"الإستر الناتج",
    ceOdor_rum:"رائحة الرُّم", ceOdor_varnish:"رائحة مذيب فاكهية (طلاء الأظافر، الغِراء)", ceOdor_banana:"رائحة الموز", ceOdor_pineapple:"رائحة الأناناس", ceOdor_apple:"رائحة التفاح", ceOdor_pear:"رائحة الإجاص", ceOdor_solvent:"رائحة مذيب",
    ceBondsH:"روابط تنكسر وروابط تتكوّن", ceBondsHint:"حصيلة الروابط (وليست الآلية الحقيقية المفصّلة أدناه). حرّك المؤشّر لفحص كل مرحلة.",
    ceStep1:"تنكسر الرابطة C–OH في الحمض والرابطة O–H في الكحول", ceStep2:"يتكوّن الماء: OH الحمض + H الكحول", ceStep3:"رابطة C–O جديدة تصل الجزأين: الإستر",
    ceAnimate:"حرّك", ceScrub:"مرحلة التحوّل", ceBroken:"رابطة مكسورة", ceFormed:"رابطة متكوّنة", ce18:"أكسجين موسوم ¹⁸O",
    ceMark:"وسم أكسجين الكحول",
    ce18txt:"تجربة تاريخية: إذا كان أكسجين الكحول هو النظير الثقيل ¹⁸O، نجده في الإستر ولا نجده أبدًا في الماء. وهذا دليل على أن الماء يتكوّن من OH الحمض.",
    ceCondH:"شروط التجربة", cePcold:"على البارد دون حفّاز", cePreflux:"تسخين بالارتداد + حفّاز", cePexcess:"فائض من الكحول", cePdry:"إزالة الماء", cePhyd:"الحلمأة",
    ceTemp:"درجة الحرارة", ceReflux:"تسخين بالارتداد", ceNacid:"الحمض", ceNalc:"الكحول", ceNester:"الإستر", ceNwater:"الماء",
    ceCat:"حفّاز H⁺ (بضع قطرات من حمض الكبريتيك)", ceDry:"إزالة الماء أولًا بأول",
    cePredQ:"توقّعك: في النهاية، ما نسبة المتفاعل المحِدّ التي ستتفاعل؟", ceY_low:"أقل من 30 %", ceY_mid:"بين 30 و80 %", ceY_high:"أكثر من 80 %",
    ceRun:"ابدأ التفاعل", ceResetBtn:"العودة إلى البداية",
    ceMicroH:"منظر مجهري للمزيج", ceEsterW:"إستر", ceWater:"ماء",
    ceMicroHint:"كل نقطة جزيء، والوميض الأبيض يدلّ على تفاعل. عند التوازن تستمر الجزيئات في التفاعل في الاتجاهين: التوازن ديناميكي.",
    ceGraphH:"كمية الإستر بدلالة الزمن", ceTotal:"تفاعل تام", ceEqLine:"حالة التوازن", ceNe:"الإستر المتكوّن", ceTime:"الزمن",
    ceYield:"المردود", ceHydRate:"الإستر المحلمأ", ceKis:"",
    ceStateTotal:"بإزالة الماء يصبح التفاعل تامًّا تقريبًا.", ceStateEq:"بلغ التوازن: Qr = K ولم تعد التركيبة تتغيّر.", ceStateFwd:"Qr < K: يتطوّر النظام في اتجاه تكوّن الإستر.", ceStateBack:"Qr > K: يتطوّر النظام في اتجاه الحلمأة.",
    ceFinal:"الحالة النهائية: تفاعل {y} % من المتفاعل المحِدّ.", ceNotYet:"خلال 10 ساعات لم تُبلَغ هذه الحالة بعد: التفاعل بطيء في هذه الشروط.", cePredNo:"لم يكن هذا توقّعك: ابحث عمّا يحِدّ التفاعل.",
    cePrim:"مع كحول أولي ومزيج متساوي المولات يستقر المردود عند نحو 67 %، أيًّا كانت درجة الحرارة أو وجود الحفّاز.",
    ceSec:"مع كحول ثانوي يستقر المردود عند نحو 60 % (مزيج متساوي المولات).", ceTert:"مع كحول ثالثي يكون المردود ضعيفًا جدًّا (بضعة في المئة): هذه الكحولات تعطي غالبًا تفاعلات أخرى.",
    ceKeys:"للحفظ: الأسترة بطيئة ومحدودة (توازن) وشبه لاحرارية. التسخين والحفّاز يسرّعانها دون تغيير الحالة النهائية؛ وفائض أحد المتفاعلين أو إزالة الماء يرفعان المردود. وحلمأة الإستر تؤدي إلى حالة التوازن نفسها.",
    ceProfileH:"المخطط الطاقي", ceReact:"حمض + كحول", ceProd:"إستر + ماء", ceEaNo:"دون حفّاز", ceEaCat:"مع حفّاز",
    ceProfileTxt:"يخفض الحفّاز حاجز الطاقة (طاقة التنشيط) فيسرّع التفاعل، لكنه لا يغيّر المتفاعلات ولا النواتج، ولا حالة التوازن إذن. للمتفاعلات والنواتج الطاقة نفسها تقريبًا (ΔH ≈ 0): لذا لا تكاد الحرارة تغيّر التوازن.",
    ceMechH:"للتعمّق: الآلية (حفز حمضي)",
    ceMech1:"يرتبط أيون H⁺ بأكسجين المجموعة C=O في الحمض، فيصبح الكربون أكثر جذبًا للإلكترونات.",
    ceMech2:"يهاجم أكسجينُ الكحول، حاملُ الأزواج غير الرابطة، هذا الكربونَ (إضافة نيوكليوفيلية).",
    ceMech3:"ينتقل بروتون من أكسجين إلى آخر، ثم تنفصل جزيئة ماء.",
    ceMech4:"يتحرّر أيون H⁺: يتكوّن الإستر ويُستعاد الحفّاز.",
    ceSafety:"تجربة افتراضية. في المختبر، حمض الكبريتيك المركّز شديد التآكل والكحولات قابلة للاشتعال: مِئزر ونظارات وقفازات، والتسخين بالارتداد بإشراف أستاذ.",
    ceModel:"نموذج مبسّط: سرعة متناسبة مع كميات المتفاعلات، وثابت توازن K = 4 (كحول أولي) أو 2.25 (ثانوي) أو نحو 0.003 (ثالثي)، وتأثير الحرارة بقانون أرينيوس. المدد رُتَب مقادير وليست قياسات.",
    chTab:"التسلسل", chGo:"شاهد التفاعل المتسلسل", chOtherTree:"سلسلة أخرى",
    chIntro:"يحرّر الانشطار نيوترونين أو ثلاثة، ويمكن لكل منها أن يُحدث انشطارًا جديدًا… أو أن يضيع. اضبط الشروط، وقدّم توقّعك، ثم تابع السلسلة جيلًا بعد جيل.",
    chScen:"سيناريوهات", chSub:"دون الحرج", chCrit:"حرِج", chSuper:"فوق الحرج",
    chFuel:"المادة الانشطارية", chMod:"المهدّئ (يبطّئ النيوترونات)", chModWater:"ماء", chModGraph:"غرافيت", chModNone:"بلا مهدّئ",
    chSize:"حجم القلب", chRods:"قضبان التحكّم المُدخَلة",
    chReg_sub:"دون الحرج: تنطفئ السلسلة", chReg_crit:"حرِج: تستمر السلسلة بثبات", chReg_super:"فوق الحرج: تتضخّم السلسلة",
    chKdef:"k = متوسط عدد نيوترونات الانشطار الواحد التي تُحدث بدورها انشطارًا. k < 1: كل جيل أصغر؛ k = 1: يبقى ثابتًا؛ k > 1: يكبر.",
    chFate:"مصير النيوترون", chT_fis:"انشطار جديد", chT_leak:"يتسرّب خارج القلب", chT_cap:"تلتقطه القضبان", chT_abs:"يُمتَص دون انشطار",
    chPredQ:"توقّعك: بهذه الإعدادات، سوف…", chOut_dies:"ينطفئ التفاعل", chOut_steady:"يستمر بثبات", chOut_grows:"يخرج عن السيطرة",
    chStart:"ابدأ", chResume:"تابِع", chPause:"إيقاف مؤقت", chAgain:"أعِد", chGenShort:"جيل", chReset:"محاولة جديدة",
    chTreeH:"شجرة الانتشار (منظر مجهري)", chTreeHint:"سلسلة واحدة تبدأ من انشطار واحد: كل نقطة حمراء انشطار، وكل خط نيوترون. المس انشطارًا لتتبّع أصله.",
    chFollow:"تتبّع هذا الانشطار", chFollowTxt:"انشطار من الجيل {g}: بالذهبي، سلسلة النيوترونات التي أدّت إليه منذ الانشطار الأول.",
    chTreeDied:"توقّفت هذه السلسلة مبكرًا: حتى عندما يكون k > 1 قد تنطفئ سلسلة منفردة بالصدفة. أعِد لترى قصة أخرى.",
    chGraphH:"عدد الانشطارات في كل جيل (منظر شامل)", chGraphHint:"مقياس لوغاريتمي، البداية: 100 انشطار (الخط المنقّط). احتفظ بمنحنى لمقارنة عدة سيناريوهات.",
    chGen:"أجيال", chFisGen:"انشطارات (آخر جيل)", chFisTot:"مجموع الانشطارات", chEnergy:"الطاقة المحرَّرة",
    chKeep:"احتفظ بهذا المنحنى", chClear:"امسح المقارنات",
    chRes_dies:"انطفأ التفاعل.", chRes_steady:"استمر التفاعل ثابتًا تقريبًا.", chRes_grows:"تضخّم التفاعل.",
    chPredOk:"كان توقّعك صحيحًا.", chPredNo:"لم يكن هذا توقّعك: انظر إلى قيمة k لتفهم.",
    chRunaway:"مليار انشطار في بضعة أجيال: دون تحكّم تصبح الطاقة المحرَّرة هائلة. وهذا ما تمنعه قضبان التحكّم وتصميم المفاعل.",
    chCond:"لاستمرار السلسلة يلزم: مادة انشطارية، وكمية كافية منها (وإلا تسرّب كثير من النيوترونات: إنها الكتلة الحرجة)، ونيوترونات يبطّئها مهدّئ في حالة اليورانيوم ضعيف التخصيب، وقليل من الخسائر (تسرّب، التقاط).",
    chDelayed:"في المفاعل الحقيقي يُطلَق نحو 0.7 % من النيوترونات متأخرة بضع ثوانٍ، وهذا ما يمنح قضبان التحكّم وقتًا لتعمل. ولا يمكن لمفاعل محطة أن ينفجر كقنبلة، فهذه تحتاج مادة عالية التخصيب تُجمَع في لحظة.",
    chModel:"محاكاة مبسّطة: أجيال متتالية واحتمالات مختارة للتعليم، وليست قياسات. في الواقع تتداخل الأجيال ويدوم كل منها بين 10⁻⁸ و10⁻⁴ ثانية.",
    nbTab:"النواة", nbIntro:"ابنِ نواة نوكليونًا بعد نوكليون: أضِف البروتونات (حمراء) والنيوترونات (رمادية) أو احذفها، وأدِرها، ثم لاحظ تركيبها واستقرارها وطاقتها.",
    nbPresets:"أمثلة", nbProtons:"بروتونات", nbNeutrons:"نيوترونات", nbAddP:"إضافة بروتون", nbRemP:"حذف بروتون", nbAddN:"إضافة نيوترون", nbRemN:"حذف نيوترون",
    nbQuarks:"إظهار الكواركات", nbZoom:"تكبير", nbQuarksHeavy:"تظهر الكواركات للأنوية حتى 60 نوكليونًا.",
    nbQuarksNote:"كل بروتون = كواركان u + كوارك d (الشحنة +1)، وكل نيوترون = كوارك u + كواركان d (الشحنة 0). الأحمر والأخضر والأزرق: «الشحنة اللونية» للتفاعل القوي الذي يربط الكواركات.",
    nbDrag:"أدِر النواة بإصبعك. تُرسَم النوكليونات متجاورة، طبقةً بعد طبقة.",
    nbMsgP:"{a} ← {b}: تغيير عدد البروتونات يغيّر العنصر الكيميائي.", nbMsgN:"ما زال {b}: تغيير عدد النيوترونات يعطي نظيرًا آخر ({x}).",
    nbNeutron1:"نيوترون حرّ", nbEmpty:"أضِف بروتونًا أو نيوترونًا للبدء.",
    nbFreeN:"النيوترون وحده ليس عنصرًا: وهو حرّ يتفكّك إلى بروتون في نحو 10 دقائق.", nbNoZ:"لا عنصر بلا بروتون: النيوترونات وحدها لا تبقى مترابطة.",
    nbUnbound:"غير مترابطة: هذه النوكليونات لا تتماسك.", nbDripN:"غير مترابطة: سيفلت نيوترون فورًا (نيوترونات أكثر من اللازم).", nbDripP:"غير مترابطة: سيفلت بروتون فورًا (بروتونات أكثر من اللازم).",
    nbStable:"✓ مستقرّة وموجودة في الطبيعة", nbNatRadio:"☢ مشعّة لكنها موجودة في الطبيعة (عمر نصف طويل جدًّا)", nbRadio:"☢ مشعّة — التفكّك المحتمل:",
    nbMassNum:"العدد الكتلي A", nbCharge:"شحنة النواة", nbB:"طاقة الربط", nbBA:"الربط لكل نوكليون", nbDefect:"نقص الكتلة", nbMassNuc:"كتلة النواة",
    nbEmc2:"كتلة النواة أقل من مجموع كتل بروتوناتها ونيوتروناتها منفصلة: هذه الكتلة الناقصة (نقص الكتلة) هي الطاقة التي تربطها، وفق E = Δm·c² (1 u ≈ 931.5 MeV).",
    nbModel:"تمثيل تعليمي: النواة الحقيقية ليست كومة كرات صلبة، فالنوكليونات فيها ضبابية ودائمة الحركة (ميكانيكا الكم). الاستقرار: نموذج مبسّط (بيانات مقيسة إن وُجدت، وإلا معادلة فايتسكر).",
    bcTitle:"تقريب النواتين", bcForces:"تتواجه قوّتان: التنافر الكهربائي بين النوى الموجبة، ويؤثّر من بعيد، والتفاعل القوي، الشديد جدًّا لكن مداه ضئيل (≈ 1 fm). يجب أن تقترب النواتان بما يكفي ليغلب التفاعل القوي.",
    bcGraph:"الطاقة الكامنة بحسب المسافة بين النواتين", bcBarrierShort:"الحاجز", bcTurn:"ارتداد", bcStrong:"التفاعل القوي", bcAxisR:"المسافة (fm)",
    bcEnergy:"طاقة التصادم", bcTemp:"اهتزاز غاز عند", bcMK:"{x} مليون درجة", bcGK:"{x} مليار درجة",
    bcSun:"قلب الشمس", bcGiant:"نجم عملاق", bcIter:"مفاعل ITER", bcLab:"مسرّع",
    bcProb:"احتمال عبور الحاجز (النفق الكمومي)", bcAbove:"طاقة كافية للمرور فوقه",
    bcGas:"في غاز بهذه الحرارة تساعد النوى الأسرع: نحو تصادم واحد من كل {n} ينتهي باندماج.",
    bcCollide:"أطلِق تصادمًا", bc1000:"1000 تصادم في هذا الغاز",
    bcResBounce:"تنافر كهربائي: ترتدّ النواتان. لا اندماج هذه المرّة.", bcResOver:"طاقة كافية للمرور فوق الحاجز: اندماج!", bcResFuse:"نجح النفق الكمومي: عبرت النواتان الحاجز. اندماج!",
    bcStats:"النتيجة: {k} اندماج من أصل {n} تصادم.",
    bcPP:"p + p: فوق ذلك يجب أن يتحوّل بروتون إلى نيوترون (التفاعل الضعيف)، فيصبح التفاعل أندر بمليارات المليارات من المرّات: لهذا تحترق الشمس ببطء، نحو 10 مليارات سنة.",
    bcTriple:"ألفا الثلاثي: تلتقي نواتا هيليوم أولًا (البريليوم 8 الناتج لا يعيش إلا لحظة)، ثم يجب أن تصل ثالثة فورًا تقريبًا. الحساب هنا للنواتين الأوليين.",
    bcCollisionNote:"التصادم ليس اندماجًا: في الغالب تتنافر النوى. في النجم أو المفاعل يلزم معًا حرارة هائلة وكثافة عالية وحصر جيّد لتكثر الاندماجات.",
    bcModel:"نموذج مبسّط: تنافر كهربائي + نفق كمومي (تقريب WKB). الاحتمالات الحقيقية تتوقّف أيضًا على التفاعل القوي بين هذه النوى بعينها: هي رُتَب مقادير.",
    bcNeutron:"النيوترون بلا شحنة: لا يُدفَع، فلا حاجز كهربائي يجب عبوره.",
    rxRunFusion:"ابدأ الاندماج", rxRunFission:"ابدأ الانشطار", rxRunDecay:"شاهد", rxSeeAtom:"اعرض هذه الذرّة",
    rxEmc2:"النواتج أخفّ قليلًا من المتفاعلات: هذه الكتلة المفقودة Δm تحوّلت إلى طاقة وفق E = mc² (1 u ≈ 931,5 MeV).",
    rxEmc2Endo:"النواتج أثقل من المتفاعلات: يلزم تزويد التفاعل بالطاقة، فهو لا يطلقها.",
    rxBarrier:"لكي تندمج نواتان (موجبتان كلتاهما) يجب أن تتغلّبا على تنافرهما: يتطلّب ذلك درجات حرارة تبلغ ملايين الدرجات، كما في قلب الشمس.",
    rxUnbound:"لا يمكن أن توجد هذه النواة: البروتونات غير كافية، أو النوكليونات من نوع واحد كثيرة جدًّا، فلا تستطيع القوة النووية ربطها.",
    rxEndo:"تفاعل متخيَّل (تقدير بالنواة المركّبة): يمتصّ الطاقة بدل أن يطلقها. بعد الحديد لا يعود الاندماج يطلق طاقة.",
    rxHypo:"تفاعل متخيَّل: النتيجة المعروضة هي «النواة المركّبة» من كل النوكليونات معًا (تقدير). وفي الواقع قد تطلق جسيمات أيضًا.",
    rxFission:"يمكن للنيوترونات المنطلقة أن تشطر أنوية أخرى: هذا هو التفاعل المتسلسل، المضبوط في المحطات النووية. وفي المجموع (مع تفكّك الشظايا) يطلق الانشطار الواحد نحو 200 MeV. الطاقة مقدّرة بصيغة فايتسكر.",
    rx_pp:"الخطوة الأولى للاندماج في الشمس: يكوّن بروتونان ديوتيريومًا، ويتحوّل أحدهما إلى نيوترون مع إطلاق بوزيترون ونيوترينو.",
    rx_dp:"الخطوة الثانية في الشمس: يلتقط الديوتيريوم بروتونًا فيكوّن هيليوم 3 ويطلق أشعة غاما.",
    rx_he3he3:"الخطوة الأخيرة من سلسلة بروتون-بروتون: تكوّن نواتا هيليوم 3 نواة هيليوم 4 وتعيدان بروتونين. وهكذا تحوّل الشمس نحو 600 مليون طن من الهيدروجين كل ثانية.",
    rx_dt:"اندماج الديوتيريوم والتريتيوم: التفاعل الذي يستهدفه المفاعل التجريبي ITER، لأنه الأسهل تحقيقًا على الأرض.",
    rx_dd:"اندماج نواتي ديوتيريوم: أحد المسارين الممكنين، ويعطي هيليوم 3 ونيوترونًا.",
    rx_3a:"تفاعل «ألفا الثلاثي»: في النجوم العملاقة تكوّن ثلاث أنوية هيليوم نواة كربون. وكربون جسمك صُنع هكذا.",
    rx_li7p:"أول تفاعل نووي أُحدث بمسرّع جسيمات (كوكروفت ووالتون، 1932): يشطر بروتون الليثيوم 7 إلى نواتي هيليوم.",
    rx_ca:"في النجوم يلتقط الكربون نواة هيليوم فيصير أكسجينًا: ذلك أصل الأكسجين الذي تتنفّسه.",
    use_c14:"يُستعمل لتأريخ بقايا الكائنات الحية حتى نحو 50 000 سنة.",
    use_h3:"التريتيوم وقود للاندماج، ويُستعمل في بعض العلامات المضيئة.",
    use_k40:"موجود طبيعيًّا في الموز وفي أجسامنا: كلنا مشعّون قليلًا.",
    use_co60:"يُستعمل في العلاج الإشعاعي وفي تعقيم المعدّات الطبية.",
    use_i131:"يُستعمل في الطب لعلاج بعض أمراض الغدة الدرقية.",
    use_cs137:"ينتج عن الانشطار، ووُجد بعد حادثتي تشيرنوبيل وفوكوشيما.",
    use_f18:"مُطلِق للبوزيترونات يُستعمل في التصوير الطبي (التصوير المقطعي بالإصدار البوزيتروني) لتحديد الخلايا النشيطة جدًّا.",
    use_rn222:"غاز مشعّ طبيعي يتسرّب من بعض أنواع التربة وقد يتراكم في البيوت سيئة التهوية.",
    use_ra226:"درسه ماري وبيير كوري اللذان اكتشفاه سنة 1898.",
    use_u238:"أكثر نظائر اليورانيوم وفرة، ويُستعمل تفكّكه البطيء جدًّا لتأريخ أقدم الصخور.",
    use_pu239:"يُصنع في المفاعلات النووية، وهو نفسه قابل للانشطار.",
    labAtom:"الذرّة", labTable:"الجدول", labTitle2:"مختبر الجدول الدوري", labIntro2:"ثمانية تحقيقات لاكتشاف عائلات العناصر وما يربط بينها: استعمل الجدول أو البحث أو المؤشّر للتنقّل.", labAll2:"★ كشفتَ أسرار الجدول الدوري!",
    nrgTitle:"طاقة النواة: التكوّن والتفكّك", nrgPerNucleon:"نوكليون", nrgSingle:"بروتون واحد: لا شيء يُربط، فلا توجد طاقة ربط.",
    nrgUnbound:"تشير الصيغة إلى أن هذه النواة لا تتماسك: البروتونات أو النيوترونات كثيرة جدًّا على القوة النووية.",
    nrgExplain:"هذه طاقة الربط: الطاقة المنطلقة عندما تتجمّع هذه البروتونات والنيوترونات لتكوين النواة (وهي الطاقة اللازمة لفصلها).",
    nrgChemA:"أي نحو", nrgChemB:"ضعف طاقة رابطة كيميائية عادية (نحو 4 eV): لهذا السبب الطاقة النووية هائلة.",
    nrgMeasured:"قيمة مقيسة.", nrgEstim:"تقدير بصيغة فايتسكر (دقيق بنحو 1٪).", nrgEstimLight:"تقدير بصيغة فايتسكر: قليل الدقة للأنوية الخفيفة.",
    nrgCurve:"طاقة الربط لكل نوكليون بدلالة العدد الكتلي A. الحديد والنيكل في القمة: هما أشدّ الأنوية ترابطًا. اندماج الأنوية الخفيفة (في الشمس) أو انشطار الثقيلة (في المحطات) يقرّب من القمة ويطلق الطاقة.",
    nrgForm:"كوِّن النواة", nrgDecay:"شاهد التفكّك",
    nrgStable:"هذه النواة مستقرة: لا تتفكّك.", nrgRandom:"لحظة التفكّك بالضبط لا يمكن التنبؤ بها: نعرف فقط عمر النصف، أي المدة التي يتحوّل بعدها نصف الأنوية.",
    dec_bminus:"تفكّك β⁻: يتحوّل نيوترون إلى بروتون، وتطلق النواة إلكترونًا ومضادّ نيوترينو. يزداد العدد الذري بواحد (Z + 1).",
    dec_bplus:"تفكّك β⁺: يتحوّل بروتون إلى نيوترون، وتطلق النواة بوزيترونًا (إلكترونًا مضادًّا) ونيوترينو. ينقص العدد الذري بواحد (Z − 1).",
    dec_alpha:"تفكّك α: تطلق النواة جسيم ألفا، أي نواة هيليوم 4 (بروتونان ونيوترونان). ينقص العدد الذري باثنين (Z − 2) وتنقص الكتلة بـ 4.",
    labTab:"المختبر", labTitle:"مختبر الذرّة", labIntro:"ثماني تجارب قصيرة. في كل واحدة: قدّم توقّعك أولًا، ثم عدّل الذرّة لتتحقّق، واكتشف التفسير.",
    labList:"كل الأنشطة", labQ:"توقّعك", labGo:"أجرِ التجربة", labExp:"التجربة", labNow:"الذرّة المعروضة",
    labObs:"الملاحظة", labReached:"تحقّق الهدف!", labPredOk:"كان توقّعك صحيحًا. أحسنت!", labPredNo:"لم يكن توقّعك مطابقًا — وهكذا نتعلّم. الإجابة الصحيحة هي",
    labWhy:"لماذا؟", labNext:"النشاط التالي", labRedo:"أعد المحاولة", labAll:"★ أنجزتَ كل أنشطة مختبر الذرّة!",
    play:"تشغيل", pause:"إيقاف مؤقت", speedLab:"السرعة", realScale:"المقياس الحقيقي", saveImg:"صورة",
    realNote:"صُغّرت النواة 100 مرة: الذرّة كلها تقريبًا فراغ. كبّر إلى أقصى حد لتجدها. ومع ذلك تبقى أكبر من حجمها الحقيقي بـ 20 إلى 200 مرة: لو كانت الذرّة بحجم ملعب لكانت النواة كُريّة في وسطه.",
    mOrbital:"المدارات الذرية", orbSub:"الغلاف الفرعي", orbOne:"المدار", phasePlus:"إشارة +", phaseMinus:"إشارة −",
    cOrbital:"كل مدار منطقة يُحتمل بقوة أن يُرصَد فيها الإلكترون: كلما تكاثفت النقاط زاد الاحتمال. يدل اللونان على إشارة الدالة الموجية، والمناطق الفارغة بينهما عُقَد احتمالها منعدم. الأشكال محسوبة لذرّة الهيدروجين، وتُستعمل هنا نموذجًا لكل الذرّات.",
    mEdu:"عرض تعليمي", mThomson:"طومسون 1904", mRutherford:"رذرفورد 1911", mBohr:"بور 1913", mSommerfeld:"زومرفلد 1916", mQuantum:"الكمّي 1926",
    cEdu:"مدار ملوَّن لكل غلاف فرعي (s، p، d، f)، مفيد لعدّ الإلكترونات. ليست مسارات حقيقية: النموذج الكمّي يعطي صورة أدق.",
    cThomson:"كرة ذات شحنة موجبة تنغرس فيها الإلكترونات («كعكة الزبيب»). تمّ التخلّي عنه سنة 1911: لا يفسّر ارتداد جسيمات ألفا عن رقاقة الذهب (تجربة غايغر ومارسدن).",
    cRutherford:"تتركّز كتلة الذرّة كلّها تقريبًا في نواة صغيرة جدًّا تدور حولها الإلكترونات. حدوده: الإلكترون الدائر يُفترض أن يُشعّ طاقة ويسقط على النواة. الرسم ليس بالمقياس الحقيقي: النواة أصغر من الذرّة بـ 10\u00a0000 إلى 100\u00a0000 مرة.",
    cBohr:"تشغل الإلكترونات طبقات ذات طاقة محدّدة (K، L، M…) وتنتقل بينها بامتصاص الضوء أو إصداره. يفسّر طيف الهيدروجين، لكنه يفشل مع الذرّات متعدّدة الإلكترونات.",
    cSommerfeld:"نموذج بور مع مدارات إهليلجية، شكل لكل غلاف فرعي، والنواة في إحدى البؤرتين. يفسّر خطوطًا طيفية أكثر (البنية الدقيقة)، لكنه يحتفظ بفكرة المسارات الخاطئة.",
    cQuantum:"(شرودنغر) ليس للإلكترون مسار. كل نقطة موضع قد يُرصَد فيه: المناطق الكثيفة هي الأكثر احتمالًا. الصورة هنا مبسّطة: سحابة كروية لكل طبقة.",
    atomicNumber:"العدد الذرّي", antiquity:"معروف منذ العصور القديمة",
    states:{gaz:"غازي",liquide:"سائل",solide:"صلب"},
  },
};
const ST_ADJ = { fr:{gaz:"gazeux",liquide:"liquide",solide:"solide"}, en:{gaz:"gaseous",liquide:"liquid",solide:"solid"}, ar:{gaz:"غازي",liquide:"سائل",solide:"صلب"} };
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
  3:{fr:"Australie, Chili, Argentine et Chine (le « triangle du lithium »)",en:"Australia, Chile, Argentina and China (the « lithium triangle »)",ar:"أستراليا وتشيلي والأرجنتين والصين («مثلث الليثيوم»)"},
  5:{fr:"Turquie et États-Unis",en:"Turkey and the USA",ar:"تركيا والولايات المتحدة"},
  6:{fr:"Chine, Mozambique, Madagascar (graphite)",en:"China, Mozambique, Madagascar (graphite)",ar:"الصين وموزمبيق ومدغشقر (الغرافيت)"},
  13:{fr:"Guinée, Australie et Chine (bauxite)",en:"Guinea, Australia and China (bauxite)",ar:"غينيا وأستراليا والصين (البوكسيت)"},
  14:{fr:"Chine surtout, à partir du sable et du quartz",en:"Mainly China, from sand and quartz",ar:"الصين أساسًا، من الرمل والكوارتز"},
  15:{fr:"Maroc (l'essentiel des réserves mondiales), Chine, États-Unis",en:"Morocco (most of the world's reserves), China, USA",ar:"المغرب (معظم الاحتياطي العالمي) والصين والولايات المتحدة"},
  19:{fr:"Canada, Russie, Biélorussie (potasse)",en:"Canada, Russia, Belarus (potash)",ar:"كندا وروسيا وبيلاروسيا (البوتاس)"},
  22:{fr:"Australie, Afrique du Sud, Chine",en:"Australia, South Africa, China",ar:"أستراليا وجنوب أفريقيا والصين"},
  24:{fr:"Afrique du Sud et Kazakhstan",en:"South Africa and Kazakhstan",ar:"جنوب أفريقيا وكازاخستان"},
  25:{fr:"Afrique du Sud, Gabon, Australie",en:"South Africa, Gabon, Australia",ar:"جنوب أفريقيا والغابون وأستراليا"},
  26:{fr:"Australie, Brésil, Chine",en:"Australia, Brazil, China",ar:"أستراليا والبرازيل والصين"},
  27:{fr:"République démocratique du Congo (plus des deux tiers du monde)",en:"Democratic Republic of the Congo (over two-thirds of the world)",ar:"جمهورية الكونغو الديمقراطية (أكثر من ثلثي العالم)"},
  28:{fr:"Indonésie, Philippines, Russie",en:"Indonesia, Philippines, Russia",ar:"إندونيسيا والفلبين وروسيا"},
  29:{fr:"Chili, Pérou et République démocratique du Congo",en:"Chile, Peru and the Democratic Republic of the Congo",ar:"تشيلي وبيرو وجمهورية الكونغو الديمقراطية"},
  30:{fr:"Chine, Pérou, Australie",en:"China, Peru, Australia",ar:"الصين وبيرو وأستراليا"},
  31:{fr:"Chine (sous-produit de l'aluminium)",en:"China (by-product of aluminium)",ar:"الصين (ناتج ثانوي للألمنيوم)"},
  32:{fr:"Chine, Russie",en:"China, Russia",ar:"الصين وروسيا"},
  39:{fr:"Chine (terres rares)",en:"China (rare earths)",ar:"الصين (العناصر الأرضية النادرة)"},
  41:{fr:"Brésil (à lui seul près de 90 % du monde)",en:"Brazil (alone nearly 90% of the world)",ar:"البرازيل (وحدها قرابة 90٪ من العالم)"},
  42:{fr:"Chine, Chili, Pérou",en:"China, Chile, Peru",ar:"الصين وتشيلي وبيرو"},
  46:{fr:"Russie et Afrique du Sud",en:"Russia and South Africa",ar:"روسيا وجنوب أفريقيا"},
  47:{fr:"Mexique, Pérou, Chine",en:"Mexico, Peru, China",ar:"المكسيك وبيرو والصين"},
  50:{fr:"Chine, Indonésie, Myanmar",en:"China, Indonesia, Myanmar",ar:"الصين وإندونيسيا وميانمار"},
  51:{fr:"Chine surtout",en:"Mainly China",ar:"الصين أساسًا"},
  53:{fr:"Chili et Japon",en:"Chile and Japan",ar:"تشيلي واليابان"},
  60:{fr:"Chine surtout (terres rares)",en:"Mainly China (rare earths)",ar:"الصين أساسًا (العناصر الأرضية النادرة)"},
  73:{fr:"République démocratique du Congo et Rwanda (le coltan)",en:"Democratic Republic of the Congo and Rwanda (coltan)",ar:"جمهورية الكونغو الديمقراطية ورواندا (الكولتان)"},
  74:{fr:"Chine très majoritairement",en:"Overwhelmingly China",ar:"الصين بأغلبية ساحقة"},
  78:{fr:"Afrique du Sud (la grande majorité du monde)",en:"South Africa (the great majority of the world)",ar:"جنوب أفريقيا (الغالبية العظمى من العالم)"},
  79:{fr:"Chine, Australie, Russie, et plusieurs pays d'Afrique (Ghana, Mali…)",en:"China, Australia, Russia, and several African countries (Ghana, Mali…)",ar:"الصين وأستراليا وروسيا وعدة دول أفريقية (غانا، مالي…)"},
  80:{fr:"Chine surtout",en:"Mainly China",ar:"الصين أساسًا"},
  92:{fr:"Kazakhstan, Canada, Namibie — et le Niger, grand producteur africain",en:"Kazakhstan, Canada, Namibia — and Niger, a major African producer",ar:"كازاخستان وكندا وناميبيا — والنيجر، منتج أفريقي كبير"},
};

const TECH = {
  2:{fr:"indispensable pour refroidir les aimants supraconducteurs (IRM, accélérateurs)",en:"essential for cooling superconducting magnets (MRI, accelerators)",ar:"ضروري لتبريد المغناطيسات فائقة التوصيل (الرنين المغناطيسي، المسرّعات)"},
  3:{fr:"le cœur des batteries — pilier de la transition énergétique",en:"the heart of batteries — a pillar of the energy transition",ar:"قلب البطاريات — ركيزة التحوّل في الطاقة"},
  5:{fr:"fibres ultra-résistantes et contrôle des réacteurs nucléaires",en:"ultra-strong fibres and control of nuclear reactors",ar:"ألياف فائقة المتانة والتحكّم في المفاعلات النووية"},
  9:{fr:"électrolytes des batteries au lithium et polymères techniques",en:"lithium-battery electrolytes and technical polymers",ar:"إلكتروليتات بطاريات الليثيوم والبوليمرات التقنية"},
  14:{fr:"la base de toute l'électronique et des panneaux solaires",en:"the foundation of all electronics and solar panels",ar:"أساس كل الإلكترونيات والألواح الشمسية"},
  15:{fr:"engrais — clé de la sécurité alimentaire mondiale",en:"fertilisers — key to global food security",ar:"الأسمدة — مفتاح الأمن الغذائي العالمي"},
  22:{fr:"aérospatiale et implants biomédicaux",en:"aerospace and biomedical implants",ar:"الفضاء والزراعات الطبية الحيوية"},
  26:{fr:"l'acier — colonne vertébrale de l'industrie et du bâtiment",en:"steel — the backbone of industry and construction",ar:"الفولاذ — العمود الفقري للصناعة والبناء"},
  27:{fr:"batteries des véhicules électriques (avec de réels enjeux éthiques)",en:"electric-vehicle batteries (with real ethical stakes)",ar:"بطاريات السيارات الكهربائية (مع قضايا أخلاقية حقيقية)"},
  29:{fr:"l'électrification : réseaux, moteurs, énergies renouvelables",en:"electrification: grids, motors, renewables",ar:"الكهربة: الشبكات والمحرّكات والطاقات المتجدّدة"},
  31:{fr:"semi-conducteurs avancés (5G, LED, radars)",en:"advanced semiconductors (5G, LEDs, radar)",ar:"أشباه الموصلات المتقدّمة (الجيل الخامس، LED، الرادار)"},
  32:{fr:"fibres optiques et optique infrarouge",en:"optical fibres and infrared optics",ar:"الألياف الضوئية والبصريات تحت الحمراء"},
  39:{fr:"lasers, supraconducteurs et écrans",en:"lasers, superconductors and displays",ar:"الليزر والموصّلات الفائقة والشاشات"},
  41:{fr:"aciers haute performance pour oléoducs et aéronautique",en:"high-performance steels for pipelines and aviation",ar:"أنواع الفولاذ عالية الأداء لخطوط الأنابيب والطيران"},
  47:{fr:"meilleur conducteur électrique — électronique et solaire",en:"the best electrical conductor — electronics and solar",ar:"أفضل موصل كهربائي — الإلكترونيات والطاقة الشمسية"},
  53:{fr:"imagerie médicale et désinfection",en:"medical imaging and disinfection",ar:"التصوير الطبي والتعقيم"},
  60:{fr:"aimants permanents puissants : moteurs électriques, éoliennes",en:"powerful permanent magnets: electric motors, wind turbines",ar:"مغناطيسات دائمة قوية: المحرّكات الكهربائية وتوربينات الرياح"},
  73:{fr:"condensateurs miniatures des smartphones",en:"the tiny capacitors in smartphones",ar:"المكثّفات الصغيرة في الهواتف الذكية"},
  74:{fr:"outils de coupe et applications à très haute température",en:"cutting tools and very-high-temperature applications",ar:"أدوات القطع والتطبيقات فائقة الحرارة"},
  78:{fr:"catalyse, pots catalytiques et piles à hydrogène",en:"catalysis, catalytic converters and hydrogen fuel cells",ar:"الحفز والمحوّلات الحفّازة وخلايا وقود الهيدروجين"},
  79:{fr:"contacts électroniques fiables et réserve de valeur",en:"reliable electronic contacts and a store of value",ar:"وصلات إلكترونية موثوقة ومخزن للقيمة"},
  92:{fr:"énergie nucléaire — électricité bas-carbone",en:"nuclear energy — low-carbon electricity",ar:"الطاقة النووية — كهرباء منخفضة الكربون"},
};

const GEO_QUIZ = [
  {z:27, fr:"la République démocratique du Congo", en:"the Democratic Republic of the Congo", ar:"جمهورية الكونغو الديمقراطية"},
  {z:41, fr:"le Brésil", en:"Brazil", ar:"البرازيل"},
  {z:78, fr:"l'Afrique du Sud", en:"South Africa", ar:"جنوب أفريقيا"},
  {z:15, fr:"le Maroc", en:"Morocco", ar:"المغرب"},
  {z:92, fr:"le Niger", en:"Niger", ar:"النيجر"},
  {z:29, fr:"le Chili", en:"Chile", ar:"تشيلي"},
  {z:13, fr:"la Guinée", en:"Guinea", ar:"غينيا"},
];

/* ===================== Définitions essentielles ===================== */
const DEFINITIONS = [
  { id:"electron",
    term:{fr:"Électron",en:"Electron",ar:"إلكترون"},
    def:{fr:"Particule élémentaire de charge négative qui entoure le noyau. La façon dont les électrons remplissent les couches détermine les propriétés chimiques de l'atome.",
         en:"A negatively charged elementary particle that surrounds the nucleus. How electrons fill the shells determines the atom's chemical properties.",
         ar:"جسيم أوّلي سالب الشحنة يحيط بالنواة. وطريقة امتلاء الأغلفة بالإلكترونات تحدّد الخواص الكيميائية للذرّة."} },
  { id:"proton",
    term:{fr:"Proton",en:"Proton",ar:"بروتون"},
    def:{fr:"Particule de charge positive située dans le noyau. Le nombre de protons (le numéro atomique Z) définit l'identité même de l'élément.",
         en:"A positively charged particle located in the nucleus. The number of protons (the atomic number Z) defines the very identity of the element.",
         ar:"جسيم موجب الشحنة يقع في النواة. وعدد البروتونات (العدد الذرّي Z) يحدّد هوية العنصر نفسها."} },
  { id:"neutron",
    term:{fr:"Neutron",en:"Neutron",ar:"نيوترون"},
    def:{fr:"Particule sans charge électrique, elle aussi dans le noyau. Elle stabilise le noyau, et son nombre distingue les isotopes d'un même élément.",
         en:"An electrically neutral particle, also in the nucleus. It stabilises the nucleus, and its count distinguishes the isotopes of a single element.",
         ar:"جسيم متعادل الشحنة، يوجد أيضًا في النواة. يثبّت النواة، وعدده يميّز نظائر العنصر الواحد."} },
  { id:"quark",
    term:{fr:"Quark",en:"Quark",ar:"كوارك"},
    def:{fr:"Constituant encore plus petit : chaque proton et chaque neutron est formé de trois quarks (up et down). C'est l'un des plus petits composants connus de la matière.",
         en:"An even smaller building block: each proton and each neutron is made of three quarks (up and down). It is one of the smallest known components of matter.",
         ar:"مكوّن أصغر بعدُ: يتكوّن كل بروتون وكل نيوترون من ثلاثة كواركات (علوي وسفلي). وهو من أصغر مكوّنات المادة المعروفة."} },
  { id:"isotope",
    term:{fr:"Isotope",en:"Isotope",ar:"نظير"},
    def:{fr:"Atomes d'un même élément (même nombre de protons) mais avec un nombre de neutrons différent. Tu en fabriques en ajoutant ou retirant des neutrons avec les boutons + / −.",
         en:"Atoms of the same element (same number of protons) but with a different number of neutrons. You build them by adding or removing neutrons with the + / − buttons.",
         ar:"ذرّات العنصر نفسه (العدد ذاته من البروتونات) لكن بعدد مختلف من النيوترونات. تُكوّنها بإضافة النيوترونات أو إزالتها بالزرّين + / −."} },
  { id:"radioactivite",
    term:{fr:"Radioactivité",en:"Radioactivity",ar:"النشاط الإشعاعي"},
    def:{fr:"Propriété de certains noyaux instables qui se transforment en émettant un rayonnement. Un élément est dit radioactif lorsqu'il ne possède aucun isotope stable (repère ☢).",
         en:"A property of some unstable nuclei that transform by emitting radiation. An element is called radioactive when it has no stable isotope (marked ☢).",
         ar:"خاصية بعض النوى غير المستقرّة التي تتحوّل بإصدار إشعاع. ويُسمّى العنصر مشعًّا عندما لا يملك أيّ نظير مستقرّ (الرمز ☢)."} },
  { id:"ion",
    term:{fr:"Ion",en:"Ion",ar:"أيون"},
    def:{fr:"Atome qui a gagné ou perdu un ou plusieurs électrons ; il porte alors une charge électrique, positive ou négative.",
         en:"An atom that has gained or lost one or more electrons; it then carries an electric charge, positive or negative.",
         ar:"ذرّة اكتسبت أو فقدت إلكترونًا أو أكثر، فأصبحت تحمل شحنة كهربائية، موجبة أو سالبة."} },
  { id:"molecule",
    term:{fr:"Molécule",en:"Molecule",ar:"جزيء"},
    def:{fr:"Assemblage de plusieurs atomes liés ensemble, comme l'eau (H₂O), formée de deux hydrogènes et un oxygène.",
         en:"A group of several atoms bonded together, like water (H₂O), made of two hydrogens and one oxygen.",
         ar:"تجمّع من عدّة ذرّات مرتبطة معًا، مثل الماء (H₂O) المكوّن من ذرّتي هيدروجين وذرّة أكسجين."} },
  { id:"demivie",
    term:{fr:"Demi-vie",en:"Half-life",ar:"عمر النصف"},
    def:{fr:"Temps au bout duquel la moitié des noyaux radioactifs d'un échantillon se sont désintégrés. Elle va de fractions de seconde à des milliards d'années.",
         en:"The time after which half of the radioactive nuclei in a sample have decayed. It ranges from fractions of a second to billions of years.",
         ar:"الزمن الذي يضمحلّ بعده نصف النوى المشعّة في العيّنة. ويتراوح من أجزاء من الثانية إلى مليارات السنين."} },
];

/* ===================== Isotopes notables ===================== */
const NOTABLE_ISOTOPES = {
  1:{fr:"le deutérium (²H) et le tritium (³H, radioactif)",en:"deuterium (²H) and tritium (³H, radioactive)",ar:"الديوتيريوم (²H) والتريتيوم (³H، مشعّ)"},
  2:{fr:"l'hélium-4 (très stable) et l'hélium-3 (rare)",en:"helium-4 (very stable) and helium-3 (rare)",ar:"الهيليوم-4 (مستقرّ جدًا) والهيليوم-3 (نادر)"},
  6:{fr:"le carbone-14, qui sert à dater les fossiles et les vestiges",en:"carbon-14, used to date fossils and archaeological remains",ar:"الكربون-14 المستخدم لتأريخ الأحافير والآثار"},
  8:{fr:"l'oxygène-18, traceur précieux en climatologie",en:"oxygen-18, a valuable tracer in climate science",ar:"الأكسجين-18، كاشف ثمين في علم المناخ"},
  17:{fr:"le chlore-35 et le chlore-37 (d'où sa masse ≈ 35,5)",en:"chlorine-35 and chlorine-37 (hence its mass ≈ 35.5)",ar:"الكلور-35 والكلور-37 (ومن هنا كتلته ≈ 35.5)"},
  19:{fr:"le potassium-40, radioactif naturel, utile pour dater les roches",en:"potassium-40, naturally radioactive, useful for dating rocks",ar:"البوتاسيوم-40، مشعّ طبيعيًا، يُستخدم لتأريخ الصخور"},
  26:{fr:"le fer-56, parmi les noyaux les plus stables de l'Univers",en:"iron-56, among the most stable nuclei in the Universe",ar:"الحديد-56، من أكثر النوى استقرارًا في الكون"},
  27:{fr:"le cobalt-60, source de rayons gamma en radiothérapie",en:"cobalt-60, a gamma-ray source in radiotherapy",ar:"الكوبالت-60، مصدر لأشعة غاما في العلاج الإشعاعي"},
  38:{fr:"le strontium-90, produit lors des accidents nucléaires",en:"strontium-90, produced in nuclear accidents",ar:"السترونشيوم-90، ينتج في الحوادث النووية"},
  43:{fr:"le technétium-99m, le radio-isotope le plus utilisé en imagerie médicale",en:"technetium-99m, the most-used radioisotope in medical imaging",ar:"التكنيشيوم-99m، أكثر النظائر المشعّة استخدامًا في التصوير الطبي"},
  53:{fr:"l'iode-131, employé pour soigner la thyroïde",en:"iodine-131, used to treat the thyroid",ar:"اليود-131، يُستخدم لعلاج الغدة الدرقية"},
  55:{fr:"le césium-137, marqueur des retombées nucléaires",en:"caesium-137, a marker of nuclear fallout",ar:"السيزيوم-137، مؤشّر على السقاطة النووية"},
  82:{fr:"le plomb-206, terme final de la désintégration de l'uranium",en:"lead-206, the final product of uranium decay",ar:"الرصاص-206، الناتج النهائي لاضمحلال اليورانيوم"},
  86:{fr:"le radon-222, gaz radioactif issu du radium",en:"radon-222, a radioactive gas from radium",ar:"الرادون-222، غاز مشعّ ناتج عن الراديوم"},
  90:{fr:"le thorium-232, combustible nucléaire d'avenir",en:"thorium-232, a promising nuclear fuel",ar:"الثوريوم-232، وقود نووي واعد"},
  92:{fr:"l'uranium-235 (fissile) et l'uranium-238 (le plus abondant)",en:"uranium-235 (fissile) and uranium-238 (most abundant)",ar:"اليورانيوم-235 (انشطاري) واليورانيوم-238 (الأكثر وفرة)"},
  94:{fr:"le plutonium-239, utilisé dans les réacteurs",en:"plutonium-239, used in reactors",ar:"البلوتونيوم-239، يُستخدم في المفاعلات"},
};

/* ===================== Abondances naturelles & demi-vies ===================== */
/* Abondance naturelle (en pourcentage) de chaque isotope, par numéro atomique Z (valeurs NIST/IUPAC arrondies).
   Un isotope absent de cette liste n'existe pas (ou presque pas) à l'état naturel. */
const NATURAL_ABUND = {
  1:{1:99.9885,2:0.0115},
  2:{3:0.0002,4:100},
  3:{6:4.85,7:95.15},
  4:{9:100},
  5:{10:19.65,11:80.35},
  6:{12:98.94,13:1.06},
  7:{14:99.63,15:0.3663},
  8:{16:99.76,17:0.03835,18:0.2045},
  9:{19:100},
  10:{20:90.48,21:0.27,22:9.25},
  11:{23:100},
  12:{24:78.96,25:10.01,26:11.02},
  13:{27:100},
  14:{28:92.25,29:4.67,30:3.07},
  15:{31:100},
  16:{32:94.86,33:0.763,34:4.37,36:0.0158},
  17:{35:75.8,37:24.2},
  18:{36:0.3336,38:0.06289,40:99.6},
  19:{39:93.26,40:0.0117,41:6.73},
  20:{40:96.94,42:0.647,43:0.135,44:2.09,46:0.004,48:0.187},
  21:{45:100},
  22:{46:8.25,47:7.44,48:73.72,49:5.41,50:5.18},
  23:{50:0.25,51:99.75},
  24:{50:4.35,52:83.79,53:9.5,54:2.37},
  25:{55:100},
  26:{54:5.85,56:91.75,57:2.12,58:0.282},
  27:{59:100},
  28:{58:68.08,60:26.22,61:1.14,62:3.63,64:0.9256},
  29:{63:69.15,65:30.85},
  30:{64:49.17,66:27.73,67:4.04,68:18.45,70:0.61},
  31:{69:60.11,71:39.89},
  32:{70:20.52,72:27.45,73:7.76,74:36.52,76:7.75},
  33:{75:100},
  34:{74:0.86,76:9.23,77:7.6,78:23.69,80:49.8,82:8.82},
  35:{79:50.65,81:49.35},
  36:{78:0.355,80:2.29,82:11.59,83:11.5,84:56.99,86:17.28},
  37:{85:72.17,87:27.83},
  38:{84:0.56,86:9.86,87:7,88:82.58},
  39:{89:100},
  40:{90:51.45,91:11.22,92:17.15,94:17.38,96:2.8},
  41:{93:100},
  42:{92:14.65,94:9.19,95:15.87,96:16.67,97:9.58,98:24.29,100:9.74},
  44:{96:5.54,98:1.87,99:12.76,100:12.6,101:17.06,102:31.55,104:18.62},
  45:{103:100},
  46:{102:1.02,104:11.14,105:22.33,106:27.33,108:26.46,110:11.72},
  47:{107:51.84,109:48.16},
  48:{106:1.24,108:0.888,110:12.47,111:12.8,112:24.11,113:12.23,114:28.75,116:7.51},
  49:{113:4.28,115:95.72},
  50:{112:0.97,114:0.66,115:0.34,116:14.54,117:7.68,118:24.22,119:8.59,120:32.58,122:4.63,124:5.79},
  51:{121:57.21,123:42.79},
  52:{120:0.09,122:2.55,123:0.89,124:4.74,125:7.07,126:18.84,128:31.74,130:34.08},
  53:{127:100},
  54:{124:0.095,126:0.089,128:1.91,129:26.4,130:4.07,131:21.23,132:26.91,134:10.44,136:8.86},
  55:{133:100},
  56:{130:0.11,132:0.1,134:2.42,135:6.59,136:7.85,137:11.23,138:71.7},
  57:{138:0.08881,139:99.91},
  58:{136:0.185,138:0.251,140:88.45,142:11.11},
  59:{141:100},
  60:{142:27.15,143:12.17,144:23.8,145:8.29,146:17.19,148:5.76,150:5.64},
  62:{144:3.08,147:15,148:11.25,149:13.82,150:7.37,152:26.74,154:22.74},
  63:{151:47.81,153:52.19},
  64:{152:0.2,154:2.18,155:14.8,156:20.47,157:15.65,158:24.84,160:21.86},
  65:{159:100},
  66:{156:0.056,158:0.095,160:2.33,161:18.89,162:25.47,163:24.9,164:28.26},
  67:{165:100},
  68:{162:0.139,164:1.6,166:33.5,167:22.87,168:26.98,170:14.91},
  69:{169:100},
  70:{168:0.126,170:3.02,171:14.22,172:21.75,173:16.1,174:31.9,176:12.89},
  71:{175:97.4,176:2.6},
  72:{174:0.161,176:5.24,177:18.58,178:27.28,179:13.63,180:35.12},
  73:{180:0.01176,181:99.99},
  74:{180:0.12,182:26.5,183:14.31,184:30.64,186:28.43},
  75:{185:37.4,187:62.6},
  76:{184:0.02,186:1.59,187:1.96,188:13.24,189:16.15,190:26.26,192:40.78},
  77:{191:37.23,193:62.77},
  78:{190:0.012,192:0.782,194:32.86,195:33.77,196:25.21,198:7.36},
  79:{197:100},
  80:{196:0.15,198:10.04,199:16.94,200:23.14,201:13.17,202:29.74,204:6.82},
  81:{203:29.52,205:70.48},
  82:{204:1.4,206:24.1,207:22.1,208:52.4},
  83:{209:100},
  90:{232:100},
  91:{231:100},
  92:{234:0.0054,235:0.72,238:99.27}
};

/* Demi-vies d'isotopes notables (clé « Z-A »), valeurs arrondies. */
const HALF_LIFE = {
  "1-3":   {fr:"≈ 12,3 ans", en:"≈ 12.3 years", ar:"≈ 12.3 سنة"},
  "6-14":  {fr:"≈ 5\u00a0730 ans", en:"≈ 5,730 years", ar:"≈ 5730 سنة"},
  "9-18":  {fr:"≈ 110 minutes", en:"≈ 110 minutes", ar:"≈ 110 دقيقة"},
  "15-32": {fr:"≈ 14,3 jours", en:"≈ 14.3 days", ar:"≈ 14.3 يوم"},
  "19-40": {fr:"≈ 1,25 milliard d'années", en:"≈ 1.25 billion years", ar:"≈ 1.25 مليار سنة"},
  "27-60": {fr:"≈ 5,27 ans", en:"≈ 5.27 years", ar:"≈ 5.27 سنة"},
  "38-90": {fr:"≈ 28,8 ans", en:"≈ 28.8 years", ar:"≈ 28.8 سنة"},
  "43-99": {fr:"≈ 211\u00a0000 ans (son état excité, le technétium-99m, ne dure que ≈ 6 heures)", en:"≈ 211,000 years (its excited state, technetium-99m, lasts only ≈ 6 hours)", ar:"≈ 211000 سنة (أمّا حالته المثارة، التكنيشيوم-99m، فلا تدوم سوى ≈ 6 ساعات)"},
  "43-98": {fr:"≈ 4,2 millions d'années", en:"≈ 4.2 million years", ar:"≈ 4.2 مليون سنة"},
  "61-145":{fr:"≈ 17,7 ans", en:"≈ 17.7 years", ar:"≈ 17.7 سنة"},
  "53-131":{fr:"≈ 8 jours", en:"≈ 8 days", ar:"≈ 8 أيام"},
  "85-210":{fr:"≈ 8,1 heures", en:"≈ 8.1 hours", ar:"≈ 8.1 ساعة"},
  "87-223":{fr:"≈ 22 minutes", en:"≈ 22 minutes", ar:"≈ 22 دقيقة"},
  "89-227":{fr:"≈ 21,8 ans", en:"≈ 21.8 years", ar:"≈ 21.8 سنة"},
  "91-231":{fr:"≈ 32 800 ans", en:"≈ 32,800 years", ar:"≈ 32800 سنة"},
  "93-237":{fr:"≈ 2,14 millions d'années", en:"≈ 2.14 million years", ar:"≈ 2.14 مليون سنة"},
  "94-244":{fr:"≈ 80 millions d'années", en:"≈ 80 million years", ar:"≈ 80 مليون سنة"},
  "95-243":{fr:"≈ 7 370 ans", en:"≈ 7,370 years", ar:"≈ 7370 سنة"},
  "96-247":{fr:"≈ 15,6 millions d'années", en:"≈ 15.6 million years", ar:"≈ 15.6 مليون سنة"},
  "97-247":{fr:"≈ 1 380 ans", en:"≈ 1,380 years", ar:"≈ 1380 سنة"},
  "98-251":{fr:"≈ 900 ans", en:"≈ 900 years", ar:"≈ 900 سنة"},
  "100-257":{fr:"≈ 100 jours", en:"≈ 100 days", ar:"≈ 100 يوم"},
  "55-137":{fr:"≈ 30 ans", en:"≈ 30 years", ar:"≈ 30 سنة"},
  "84-210":{fr:"≈ 138 jours", en:"≈ 138 days", ar:"≈ 138 يومًا"},
  "86-222":{fr:"≈ 3,8 jours", en:"≈ 3.8 days", ar:"≈ 3.8 يوم"},
  "88-226":{fr:"≈ 1\u00a0600 ans", en:"≈ 1,600 years", ar:"≈ 1600 سنة"},
  "90-232":{fr:"≈ 14 milliards d'années", en:"≈ 14 billion years", ar:"≈ 14 مليار سنة"},
  "92-235":{fr:"≈ 704 millions d'années", en:"≈ 704 million years", ar:"≈ 704 مليون سنة"},
  "92-238":{fr:"≈ 4,47 milliards d'années", en:"≈ 4.47 billion years", ar:"≈ 4.47 مليار سنة"},
  "94-239":{fr:"≈ 24\u00a0100 ans", en:"≈ 24,100 years", ar:"≈ 24100 سنة"},
  "95-241":{fr:"≈ 432 ans", en:"≈ 432 years", ar:"≈ 432 سنة"},
};

const FAMILY_POOL = [
  { key:"alcalin",    fr:"métal alcalin",          en:"alkali metal",          ar:"فلز قلوي" },
  { key:"alcalino",   fr:"métal alcalino-terreux", en:"alkaline-earth metal",  ar:"فلز قلوي ترابي" },
  { key:"halogene",   fr:"halogène",               en:"halogen",               ar:"هالوجين" },
  { key:"noble",      fr:"gaz noble",              en:"noble gas",             ar:"غاز نبيل" },
  { key:"transition", fr:"métal de transition",    en:"transition metal",      ar:"فلز انتقالي" },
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
  { id:"protons",   label:{fr:"Par protons",en:"By protons",ar:"حسب البروتونات"},     desc:{fr:"Le nombre qui définit l'élément",en:"The number that defines the element",ar:"العدد الذي يحدّد العنصر"}, gen:genProtons },
  { id:"neutrons",  label:{fr:"Par neutrons",en:"By neutrons",ar:"حسب النيوترونات"},   desc:{fr:"Construis des isotopes",en:"Build isotopes",ar:"ابنِ النظائر"}, gen:genNeutrons },
  { id:"electrons", label:{fr:"Par électrons",en:"By electrons",ar:"حسب الإلكترونات"}, desc:{fr:"Couches, ions & nombres quantiques",en:"Shells, ions & quantum numbers",ar:"الأغلفة والأيونات والأعداد الكمّية"}, gen:genElectrons },
  { id:"familles",  label:{fr:"Familles",en:"Families",ar:"العائلات"},                 desc:{fr:"Alcalins, halogènes, gaz nobles…",en:"Alkali, halogens, noble gases…",ar:"قلوية، هالوجينات، غازات نبيلة…"}, gen:genFamilles },
  { id:"proprietes",label:{fr:"Propriétés",en:"Properties",ar:"الخصائص"},               desc:{fr:"État, masse molaire…",en:"State, molar mass…",ar:"الحالة، الكتلة المولية…"}, gen:genProprietes },
  { id:"usages",    label:{fr:"Usages & savants",en:"Uses & scientists",ar:"الاستخدامات والعلماء"}, desc:{fr:"Vie réelle, origines, savants & hommages",en:"Real life, origins, scientists & tributes",ar:"الحياة الواقعية، المصادر، العلماء والتكريمات"}, gen:genUsages },
  { id:"mixte",     label:{fr:"Mixte",en:"Mixed",ar:"منوّع"},                           desc:{fr:"Un peu de tout",en:"A bit of everything",ar:"قليل من كل شيء"}, gen:genMixte },
];
const catGen = (id) => (CATEGORIES.find((c) => c.id === id) || CATEGORIES[5]).gen;
const catLabel = (id, lang) => { const c = CATEGORIES.find((c) => c.id === id); return c ? c.label[lang] : ""; };

/* ===== Moyens de soutien (même numéro pour les 3 réseaux) ===== */
const SUPPORT = [
  { id: "wave",  label: "Wave",  kind: "tel", value: "+22788961209", display: "+227 88 96 12 09", color: "#1DC8FF", logo: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAIAAABt+uBvAAAI9klEQVR42u3ae7BXVRUH8O/ae5/zez/uvVwuIojQBZR0VCQQHB0Qe8z4JGfQRMfBaip7qM1EZoqJDdmMTanTmI6i+OiPpqEJLciyUSrAIAwJBBoQuARc7uv3/p3H3nv1B2K++rPfr7ns9eeZM/M75/Nbe+21zjk0ef0gXPz3EI7AATkgB+SAHJADckAOyIUDckAOyAE5IAfkgByQCwfkgByQA3JADsgBOSAX6v/lQphhDUiACGzBgBQAOSAAgDVQPuU7oGMYA+VBSK6XYQyEOOWBrKF0zpYGw7VPxG9u4GZV5Lu9mQv9hYspmeKgASHbeHXU5o8XrKF0Xr+1pfbgUnN4HzwJIlgLbdWMObm7nxE9EzhotjGP2grEFl6Ch46Wb7+MKwPIFslaZkskIIQdGVBTZ+YfWg8pYS2oPfWorSvcWkpmmr981A4eMalcVK+FzQasDRr1oFblQpfevS383XOUKcDaU3Kbl4rrFbNrUyxEd7Fj546di665pl6p3PmN27e8voWsZUV6x19gTRt3s5YDMcNosAUzpOLqiC0NCM+PonDLtjf2HR6Ijfhn37Ft27dbY8nzTP9BbtbaWKdbW4PYQvmUznFQR7NOmYLe+7fKtz4D5ZE1zWp17uT0OadlNr5d3XEkyHYUTKxFtrPw6KuU74KO21KGVCt1KJG2/Yea6571539W9Z4HY+zgUYqaDfIvPyPxxNWd4zsBWCC9o4+X/rq2awip+ggP94vOcRxHoxqIGUJxo1p94KZ417Zw/dPZbz6WuGKR6dtrtU1nxasH41vWVK+e7ncmcKDCa3ZHe4Zs0pemWjXH++T0WQCP6kbRWsoVw/W/0ru3iXE9tlGtfO+GXP0xHjoKEAO+xGuH9CsHrRIUG5tQnPaIQTDW9vdBCvDoBgKDBJcGIAlak0pAyOqPbhP5DspmYTQDxbQKms0gDArptO8nYm0AgGCO7GtT9rRyFyOBKFQfvwhSwhqAISQlU9ysgwQAIWhweGTSmVOuvPLazq7u4ZGSlBLMEMIOHIbRo71RFIKbVTXjovSSu7lUOoEC5hP7txCiXK7eteyuTZs2r1mzZtPGzdcvvn5kpCSlgPLssYPcqECqtpShFvZBQnKjklq6PLX0HlsaBghEAEspS6XyjZ+7ceXKldlsVmvd09OzevWzc+bMqVUq0k/Y8iDXKpCyLQuttY0iEVeG07fen/3SSq6WARCRNjqfyy1fvpyZjTFKqTiOlVL33nOv1oak4nrFDh0h6bWlTre4kyYQcWkgdfN30l94gOs1oVS9Vp89e05vby8zSykBKKWYef78BVN7e5thhKhh+w9BeaN9iZ1MIkhpS4OpxXeq6RciaGhtZs+eDcCenEiJiJlTqeR5550fhIEAzPE+kDgVMuhkHrGFlGLsROgYwJgxYz7UV/KJ49ZYEmQP7wO4LU9g2zTNk0AU8shxSPkux0e133yiIbBD/2rXLNYWIIaQHNRs6RikB0YQBh9pFAQBGFCe7e/jRg1Str4Mibb4QAgOA240IQRJ2vHmm0Qk3vNcVUpprd258x+JhM9ENmhw2IAQrS/Toi0lCGzJS1AiYbXOZDIbN24slUrvrjVjDDPv2rVr565dqVTaGkOJJPlJWG59FWpTkdaa8h3y9F4bBalU+tDBg6tWPSWEiONYa83MRPTwwz9pNuqe53EUyjOmU64DJm59nW5TkWYL5fuXLpKRacZGpXP3rVjx6h9f8X1fKaWUembVU08+vdrPFoJYS20TCxa3axZr61sNIY7cfcOE/a+N7SrsG2wMBvS1L94ybdpZr7+++bnnfzF5bLon5/UdLw1fcO34+1bZMBjtTxQ/8M+wDbzCiiXn3ty3JVnIlpup7/6h+cgjPxWSrZHLFo69Y66f9GR5WD8y49IXKJ3juiV1qmSQZFPyOj5/eNWDu7+s/W6jdcIjEF3+XLBhf3zrzMTPrvN1gw0jIQHTWHz+ixuKF2d1zZI4RTKIiM246OiW4oKazCmY2KCYpmmXxH9KNidfnN6aVlXJSiCGLOjSpOYB3XHpiVmDR2sG0XvujQCAI/IjkhJMRNqyIPiClEDT8IkNnQEBGJDPcQomZliGL2C5dUwtyiAGQoZPAGABMBQRmygvoS03DAoeVWMOGSQpTYiYFUgSAsu+gEdiMOKCR2lJA5HNSFLUIqP/+ZKWhLLmZVPTa2bnK5ovLKrfX1z8dI/fH9nnZ+W/f3aWSDw5M799Yde6eR0//0RhxdnZ605P/mZeR8YTgxEvnpB6eV6HBb46JbVtQeffL+tYNTOXUqRb1TOK1uTPnpqZ0+lNSIl5Xd60rFzY7XUlxPxuf3tFP3hO9qrTEvfvbmwt6cvG+tMycvOwPjevLhnj1S3u+Fjq7YZd0O0/MCPzw72NJVsrF3V6Pz43WzMsaFQAWUZW0br+sGn4ip7ErKL3VkX3ZuRV4xKR5S0j+rrxiR/saTy0t/H17dWNw3GnL/46HL9R0otOS5yVkxPT8uH9zWvHJ5qGP9Xj3zYlHVl8sts/IylC24okEi2oPr7A8ZBfG4y/cmZySlrcv6dR9MQdU1JbS3pn1RDQkxREyHtU9EgzC8LqvmBW0fv21HR/YP88FCUEjMW6Y+Hao+HaI+Hj+5uRhWhJGWpRWyGAtUfDiRkZMl46Fh2PbG9Wvtwf9YfmyQPNWyclX5pbeHlecUZOEVD0aN2xSDMvmZh8vi8INJ45EPgSc7u8KRl586RkE9wfWa8lS0x23LSsFT8jaCi0GUkvHo3eKMeRRTnmF/pCgDYMxYORvaDobS/r3x4L99XNtrKpGS7HPBDapw4FAthbN5uG9fwx3vSsWn0oePztICFaNHa0qA8iwDJKmn2BvKKa5qZFQb2zW5djNgABAiBCXpEAqoZDi6IiQRCEuuamfScZi17rhrLW9UGC0O2TBTQjoygHmJP9Xqf/vhs2DAvkFdHJcywjoyj7nhNG4ajBgOb/ZJN9v8iH4wMHbZtez7sv7R2QA3JADsgBOSAH5IBcOCAH5IAckANyQA7IAblwQA7IATkgB+SAHJADcuGAHJADckBtjX8DWIJksnXHP0AAAAAASUVORK5CYII=" },
  { id: "nita",  label: "NITA",  kind: "tel", value: "+22788961209", display: "+227 88 96 12 09", color: "#1B5FA8", logo: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAIAAABt+uBvAAAZHklEQVR42u2be5wcVbXvf2vtXVXdPdPzykwmb/IOSYAAhkSCCQISSFQUEAE9HvCIXq+KFz4IiI8j53gP4htRUREVUEGPCgKihpAAEUIihITHDOQFyWSSTDLvmZ5+VO291v2jZzAQgobD+dx7P5/ef9V0V++q+tZaa6/1W3tIVVEZhx5cQVABVAFUAVQBVAFUAVQBVAFUGRVAFUAVQBVAFUAVQBVAFUCVUQFUAVQBVAFUAVQBVAFUAVQZ/68A0v//AKkAEADqoU7Lx/CAV4UHgATq4AFNBImqwKtCFB5IdPjkBIBCPADF8A8FDgLAQUUdVD0Q4x9ugQsgKhBVVfUi5Wuoh/cKqI/h3MiFIPDD9D3Kd32Ywx6SjxIAEECkSk4hhACGtURwjFBgQSBWgvUgIlhCokQEAhPAYAJBQUSsgAgAMcSA0fI3gBgoGQPW8ql/n5JnRxAgJIUSWDyjPJtXsEkoCIRUFF6ZAc8akBAI4DdipnSozQt+2MBElUbMLFE1ykxISK2CHSlBrBglAB4qxGWrVCiDAJCAGOrVe/UhhQIiEoIALGAoGCoElK/yDwASJVVVgiV4qEBM+TWRCojABAXUKZOKYa8qHpGSGqB8T28OIC3frRSdSRFgAAEYiFUNyJBCBVAhYjFAEQwgVXBwgFWfYiUGyCgIHmB48gQ2iYI9mEACNY6MRUk1UUSsZYt99R0eTAjWOogRJTFiQRCIKhkSlwzuM8ZwVEOhBUIvYI69GoJhOnw8rwdIE4EF8C/fuveZ7T1BVJUM5T76nqM+8c4FEjsNLcGzKMBQUo53DrnP37S6ZUtnbDA6TG7+4gUzR9eqKsEpAu3a0/27b5U2P2elUELBNc2cfOVNJsyCqPue73Q98OvqKIJ4QXBQvKZX/WETKTWNGfs/rsLY4wJRIoJ6DzCbUsvDnf/7k6gJyNZI2la9/cJRyy92ZK04ECmbN4DIHtqUDRsSr0+27mnd3o10Cj78zHdXTh3bdObxU7x4sBFWUgjUUHT7fevvuPtZjKqF8/tScSy+jFmJIYW2n37B/OFnNptSUJgUeMwQeV+ODLS7Lf3sJltdJRgMtOxuOuJqChqOYkplPuosXEvcfcTssR8+LtGY2RtJKylBc2sf4L1bkE9xbDJucH/rX4PRzdkFZ6mysCrIvpmrmCEFlCjKZDldG0XVUVVUoLpLvvmn1o4+w5SI6PALEQCdHXnOVEcp5VDTIad5hA8Z19uR3/xEdU3ahHU2rOcwpZkA0PLPJZNmaMAFsfAmTZQ2tlqqany6Fql6SdVRqkbDamczxIYobciGYilhAEpMMAqxzNLfPbhuJWqEA0bKlmoa65zvX3E7+ViMMWAeXogFL69sGFmc34gFQRkkBBEv6lVZnYapYPf+wU98/a67rrsoGwA+ITKAByyZQNSJpkSlRNaV0ZMCoNgHogmBpESkAEHJc/l9anbJWYObnhsc2q2hilijPurpRKnHEFiMMCDOpeuL9WPFD7Gmi+z8jInNp5zhoQYBK0pcDGEGNq5Gx+aMSSdxCnAeRZuuym/6S/HF56IZx4t4hpQdVokAouGliIZZ0WEDOtjnDLkkymYf2dR/9Q9W/Piy5d6LMKlYAJ4cODGSSvSgrI+84zgxIDIGYC1aEVYiB0/A1PlTrv+JFkoUiAjYms5ffLv02+8HVRbgQIOhWNKnv3v8hz/vfQy2AEyYRlTt4ZgtlAxCgRQf/XWYJCXbKJQ3SIyomsTk8j0P/+e4GccpuLzEEkgAqEJVFUQw9AYt6CBvFOfZemdstu6WezfOndx42XsXeF9iMGCEHEhUGeBX261K4L0RVWYlAQAST4kxYFVR8akGkyIISAALChusLwlDxSg7QiKZWlSPIwUBBHgCeTEEYQjUEiftrXHrxiBKkRSNzScUhi5QKYWBLT56jzvnYzxqqlMxAASkCVsCBS9HGFVHh0BxGKWGJ2Z1Rr3xBVtV+7lbHr5vU5sxkXg3bKFklM1r+Kon60wINgpSFYaAWQMQiCRNMOpFNCEvcFAV+Jgl5gBqGESiCg9VUSEkkJjUgxlgBxIVAANProz7OjQwRD5wNorJk4UaDgJ0tA+suYeBwDn2CRtiG/bm9aGW3V+8/ZHrfrFqIPavk8YfjouRtVoCx4kaw1RIwku/ce+0b140p7kKAImBhFA5OOwRmdiETpnIE7xXEgRQ6wGCZQV0JM3lBGSIEhCMGIJjJVajJCAx6oVARj2UoSBiKBHDlfqfWhVQKdC0khYp47Kjkd8fOPFKgeWhVb+pX/pPSDUUie9Zt/2Pa7c8+Xz75j2DUvCh9i05YfbbZo17E4pVKz5WEydODXmVdMA79xYv/dpdXbGqqipDLcNjJBa+XIMOxtjvOQlY4UFKYCWAHAMEBwUIrBR4A1iUMxZvWNgbB6iCFRZg8kY18IgMrFGCwHo1RKWdm/T5p0KuJh+QHyo0NdRf8pk4CsnHUEShSXa05NatIGMGi4VLr7v953c8+vzunDFBpq4hsY07O/vehGqeiXwSzxhfv2husw7lAjLOw9TVr35q7+d/+GcigsYgIWE6wFzLtrQTo/8wNDmxTEhUI1VS8uVoQmDw8BFYRwKBB1SJWViJhB2LAUgNDMiK+pGs0SsA9G1YmerZDZtOrHElb+csyi6+MDXzxKIzMM6zC13c9/Bv1BVGpdPf+vQ5n7vi/UeMrkok1iRmj/aOwpshdxDU+bG15uar3j15TLYUa0CeXDGorb357r/+cPXmqLYWvpiYSGHoleuYhHynm7/ezTHGQGNL+dArlF+9upIO/5BEqZwsDv954IGyGghIFc4wdGigsHY1oshonPG5oomqFyxRCmre/oECZwQp4yQTVLmnnyi1Pk6gD71j3vGTsu27B0bV8IJ5zX6gd0f73jdJDyLNF4pzm7I/vvLdVVyK1RpNSATVE6750YMr128zmVCGw+errM/tDWu+l1/URY0+SASBqj2spJ+IDrRKFoKKqIK5sPlJs3WTjdJC4oqJnXLcqBOWEVPN209LzTme8kNCaWcRFLq6H/4dE3b05q++eYUv+aXzJ93wscXLlkx810mzXkePOixAAZmw6N07jh5//SdOc6W8mEChZE1fAS07ezWIrC9AvL46P5AsFx/DhJv8CWpqvMKzvr5GRjTiguV8/AC3ZRCUynm4Av2P/57jIQNlsTFCE6V71jzQ+cBPutf8NkqnDfJFyzHHQSqdX/ugdO24/rdPbt/Z01ifvfzsJcdOarr/Wx995wkzgNKbsIqBIgNvmb1PPrV83rb2ru/8al1Y22BcTo2VKKvqDVw5nLyqbPFiNRX8tHTcLNtzbrCupMkbFhFJCQxADVnXv2/oqdWZKF1kBOJt2iYvbhi8YSNT3mttyGoz1awl8mp9pr64/0ffvulXLROgcul5806Y0pQ4Z9kIvLIxb4IFaZEAIVK23sv1Hzl1+aKpcW7QWIYoqTciDimQedXDixIULH4wqPt64S2P0qyIIpU3rrJ68l4NQEMb19iO9ohtlMAZRyVHvj+tuZTjKhlg1+OKcVUMaGTD0gY7+Ssbpb+P3/aWIy49/62xeEOWoAp2CA7bggRqoAICBARFACRAOf8gIZ9i88Mrz1l6xW0vtBeitEWcxDYw8CBmJVYAWl7RSNWIVaKASy9h0r/mF95ou8ZacmWxYsTkBCzwFvBkhH0oiYAcK5GY8sLlDQwAsDrVEND+J+4N3BCbrJDGgJ84yzWPo9h7TnsespqqKnYVtz1fpYWWaPy/DS7ZRUeMmWxvumJ5fWASL+VXSa9b5R/yq/ITMog1AbySA4NFWZVBxHCiE2ujn1x91tlX3d4V28BYI14NA4kdXo5IYQAoOcekLmAZCg212DnX7N33sz2lOVModqXAhiQKJvZEKmCjatlHLIGDWlEvRkxUjkxKPoYE6shEpc5tpdb1DYEtmYDEZaS29sqvpqYtQjIADiACSXuO937vimfXrP5i8dTHgyOb+3Zde6w/elytE7UsHrDE/MbkDiVWEg+AIkgV1EKHRfiyOEPMiZdFM8Z897JlnOQTYy08iwCe1Ek5vA7r2pJYx+qNhE6NMfI011//m7XrX2gLbaQuVhCgyijXk8LiWcAJ4FisgmJrAYCchynLvAQU1q9N7+nwoQE4LkHmHB3OWKgaIqyToNqF9c6qiWqGlnzimvyyR2huje/9fN3TS1vvLjy60jJ5JfP3tI7XjUFSVgZgoQwJODEWJS9xWcJQZSgZLnn//pOPvvqiRTLQ54O0ZTUmHTOpCsqJMkAwVpjIOmOYSX1QnzVXf/gdK9e2/vahZ9hGxOo9BAJyABis1rMyUaBByYpLpdMKKMQ6Cl3gOARk8KkVgRYSriXAqbOLz2SkRUSEvFeWxAbp1c+3nXfLhscwY1yp89/Tq86rfizItfVsWgmAVVXtGwfE4klJFflSQYq5odj7/p7xDamAyCkASypWXQDnvXzhgyddeNrMpLOt4Mj3DdaktCmbwbAcjUQClOC9xEi8FKVv4KQpo+c2Za+6+Mw9ff1fufOh7qHYGCYpF56QOKGc+GLBxfnCQO9gwxF1x5/sAaUALMqeVQDC6Pqc82Gc53g/1TTUHbs8AYSSmBAY64399l1Pvefzv3+2tWNuU/9/VK/4UPyMG/AFKQX1owCwJPwPtJoOidBbB4RQzJveFKZSga0amx39r5ecFpSbZGU3UzDBK1Ii379seWOW1m/pqI8aP37hyaOqQvFadnDL3FAbRMgHlFJnZyxp/upHl6oXhv/02YsffHLb9bevOn3BjKVvmcmwUA3HTY2PXeRSNYzEZSc1L7/ATJvHXonYc8wAa5gAY87/7N6+YmHTQ1pMZ865nJqmcCIcBAF43Qt7v3jrww+u2czpqg+9a/5/XDS/6v6hwftektGzqk8+t+msS+HhbVDuxrzhroZAmFSKTCC1ooYNAXBFNSGBlCAgrzAk7JWYQFwUjZgIUF8UThF5BpxDTz4GKykbQbY2CkAiQmAVYctdA/k7H3hi30DxzAWzFh41OQCAvHcMKZqgWsh6LVolz5FCy30S9QRjgHxh/16riMZMAdgD67Z0fOf3a3/zp+ehevKJ0688d/47508HnBNIz16TjkzVaKh4goNEag5I6OnwAB0sRKoqFEQCIsVwF0tIBbAKBTzEEkPLUj0fMIm80pdFlZSobOFe1BgGsHlPz71rnukr5I6aPH7RnOlHNGdfeTceYMHLTbpXPE/r3tzKDZt/tapl3YadNdXh8sWzLl52/NuPnRQB8E6IiaVcCYsK/U1yLc+sUPxt4n8UEIa7xcMKKjFUyx2Gvz2xDguYI4ITDSs7agABJdAQROWu1d9e1EjzZSQEkCoE3rABsLVr4C8btmzfsd87jG7KTp/UPK4521hbU5dJpy0ZaMmjP3adQ4V9XYUX2/Y/veWlp7bu3bqrJ5Dg+KOPWL54xrK3TJveXAMA4rwS2AAwiAECDIjKT0RQgGTkzfHhupiUtXX1w70XGKgHIGRG8CspCSAEU+5+E1gBUlIiOFAJSCtYUW7w6IFmSRAtKx0q5crKK7MoWwBcArbu6np+e/sLbft3d+W6c/FAUfIlFYEkxVJcjJ0joqp0alxz0+wpjSceNeEtU8aNrY3KN18Sb0WZVZkETCAz0rSlkU6GQsttJwXpoezndQA5KERVRxRmIoYqyBEYsBAFiyhDE8Oh96pIrLFeACgbiCcIyCqgKkxcLjHLvS4BGOLACjKqhiBEzsMC0ARQNgGPZHAeyJWSfDHJ5ZM4FseUYq1Nm3RVJops6sCFRSQRMSJMBAsoQ0AKkKhhL8REBKiKQpUMQ1lKRExsQeYwXcwXYVKHSJGKkBg2BYSAqAoRA+wlMWwBQErg1PDTqQNFr/0KXl5DJQEHr5T5SyQGduQEda9VD6iIMvNwhBIIlFgIEQARJaZXB151AB3MQtXT4QLyKs+82LG7eyjKVJfy+WkTmrp6B7sHCw21mROOHJeC6ynIXzfvnz1x1ORRwTN7ir19gyfPbXq2bSAgM21i7YNPbu3sLp66eHZDRBtb9/XFTlxp6oTm/sGh3lxRvJ89ualryHV09VdbnX/MlLaOvra93elMdmgwf+y0UZMa03lPG7Z19g4U6zPh/LkTSOXZ1hcnTBrfVJ1q3dXTPVg4ac5460qPbdnXUTD1ARbMHV0T8P6cPrDu+ZqG6rOOn9rem3t6R486nzYy7YgxO3ftmz1jItS37+6iMNrd2Z+uqhoY6Dtq2phpo+sP5WLm2muvPZQic8eK9V/9+cM3r2jd1747CdOX33DPrn2DP777kY4Czjh2yr3rt55z2c1szBkLZnzpV3/5zFfvvPi9i2/45cMbXty3Y3//9beu2dzRe8sf1iyZN/Psq3+x/oU9rS9sRZj+7E33r21p29S6ZfSYMdfc8tCTT225/7GWNc91JN59/bbVP/7TppZtO2ZOm3jk+FFdxeQ9l9/U+lL3HSufbW3vX3rCtA9efdOR0yfMHN943r//7sbbV5yzdEFVxpzyyR9sbRu8c9XGJ7btOHPhURde++sNLbtvvW9dnm1SKpx/zZ0v7RvYvmN7WFN/7lW3jx5bHxjzv75xh63O3nDHqtv/uKGlZfMx05pnTGimQ+8Deu1RSryq/uKxXWPOvzFWfXTr/vqzvzqk+qXbV8/5yHdV9dPfvXfuJ3+6+DM/FdUrbn0IJ37h2396+tM/uO/iHz249Jqff+jr95RUb7x77drNHWMvuOGhHQOq+vS+wbHnXP/Y9h5VHUh04gdueKBl95odA+HSL/eV3P3Pdo0679t78rFXr+r6C6Wx7/van5/b96fWzpp3faVtwF30jbvXPd/W3jM46+N3zLrk1h/dvymn2nDW1za05+/c2Dn+7G88/tyu2nddt6Wga1p33nL/2p+s2jj3n7/fr6qqD7fstadft+zqn/3+qbYp//y9nOrK5/aMOu97z3SXRNU5dygOh8ykHVMIhL6Y8YNGlQHR5JM3rnj8uRf/57lvS1TXPr/3Uxec8rNf/2VLRz7w5tijZrds3t1TcBPq+PTlCy758m37O7u/+amzo5pU3vNnv3bX1Fq3dNliTtVf/o27m7Pukg+dVVNf9807/5IvugvPOKY2NHFcCslFvsgIFZGHOGNzpdIx42qyUfGlPfvfd9Lc42ZNvHXFU8c001vnHbX6yS0XLJsXWPPl2x7Z0dFx0bmLCiJVVeGe3f17dnQeN3XC2j25rV2l915x21GT0osXHjd72lgXNqxp2VOdClNAqC7SfJUWCQHDAebwarHQlwB4cIxAQKQiFDQ316VDG+fyO3vjl/b07t6da98/sH77PqXivJnV6TQ/tqkjIpy7aOa93/x4Jl196qU/3fTC7rrQnL7wyPefvmDiqKoE8WmnHPORs06c2VRlioNjm7LNDZlCd5cCFkJwMYeKqCzMGZUqBKEN8lrVlM28660zQsITrW27+kutHbmn23r7egtp68Y3ZMdX267e3hwZAwTM3/3zpk/+YFVA0lyNf3n3wvecfEJoTSo0px8/8YGHN0VcTjfUYkTYPLQixIdWhRVADOQFnuBFOC5ce/7CM+fP+POGnX/e2O4S3b+rLTC8etPOzlIchrpw3ox9L7RrmDn/S79+Ydue733uPO9ybfu6iyRnLpn+3lOOntyYdkODC2eOP/2EubWZ1MBg/v0nH3XFBSfd93TPkCDNlPM2ESonBKSSJNRf0lUbX2JwY0NWpDQo+si2XudpoGf/ru7i+rauRM0/nTn3o+972x8f296YCnt7BlJBcuqS4wWWJdGAT50/68Q5EwHqHcydOn/Krq7BzlzRAUXlQR86JYD8oTkculil0ADZUKY2BqFKOjDjG2v6+wsTaszOanmupfW8d8z70WXLbnvwmd89sOGIaRNrI7vsmClHzq5tzMaTFs+98bYHfrLq2dMWzznluFn/ee9aKea91JNg0qjsl75z1+eS4sfOP2P6pFFxIRfVpaaPNoWhQio00+tsBl4RAgbiZo5Nf+WXf+TC4L995G2jUsyI2tu7TZy79ZoPzp3YcOYVt2zb/OK00VW5/FAU2THVpelj6886Y+HFX/plfXXt7HH11Rnjk8Kpl9/SnHbnLTtxckM0dUzdBxZPe/zFTgHqrJ88KopAgDIcDqG6vs4OM6ewceJycdKYiRLV7nzSUBWVvBQKRSKKorDaoKQoFGI1ltg0pLhrqGgt10VRZ2+uu1CcOa6BoR2DSW06iCx70a58rN7HonWZlDiXCU1gg97BXG0m7YiH8sVRaavWlrch9uZLQ3GcrUrXRwFUFFSK/UCcNFYFCuovOAONFdXp0BD3DuaashlmfmFv7+iGGqPKRgfzsRcOGFWRLXppzIRJ7HoT11CVYu96C642kwq4XC0Eb6AWO+y9zoSX903RKz76L84sSkz4vzH+flfjZYLlA/1bZnBgojC8X6z8MRENn0GvmOEVWcVBM7/qzANOxoF0Djy5vMvnEJ8ffDm8vDHoNS/3325BlX9FqACqjAqgCqAKoAqgCqAKoAqgCqDKqACqAKoAqgCqAKoAqgCqAKoAqowKoAqgCqAKoAqgCqAKoAqgyjh4/B+EFltidJC56wAAAABJRU5ErkJggg==" },
  { id: "amana", label: "AMANA", kind: "tel", value: "+22788961209", display: "+227 88 96 12 09", color: "#2FA84F", logo: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAIAAABt+uBvAAAU6ElEQVR42u2ceZwU1bXHz7m3qnqbhZ4NhmU21mF12MElIKsao6gxamLME7OYuCZqFs3TRD8v5oVnxPhM1KdRREVUfAZwA6OyCAzLwAzDNgzMwjDM3jPT093Vde8574/uGQaMCSD48t6n7x/zme6uqlv1rXPOPed3qhuZGRLj84dIIEgASgBKAEoASgBKAEoASgBKjASgBKAEoASgBKAEoASgBKDESABKAEoASgBKAEoASgBKAEqMBKB/MIwvbaZYhxtPZxdiYmYGQABExNif/+uAGJiZGRgAYpeEgL3RMMQ+5h5oCBDbhpgjyna0MqRwG25DyJOIMrAmQkCBXxIsPFsPLxATAwsU+LeshAkYGAFQ/L2r6gh3banadfDY4UPtde3hEAL6LG9mUkqOP3tIZv7QrJw0X+pJ9oWIAsU/NSDN+jgXhprgscr2mor2qv3t1ccizYFIR1BHHFZEjAhSGF5h+aTX5/L1c/kHJGUN8PXL92X382VmuNM8pgUMe1urCtPyWroCzV1t1W3HKhoO7ztWdbC1NtDVaVhyWGbOrMFTLhg8ISc9u5sUE5NEcS5s6gsBIqb43dO8ual8de3H6+q3VXYdbbc7bIoysBSmAEAAIQRzHCExEGhNpICYyEDplq4Uy5flShuSkpdmJb11eM0LX3n00vwLTpruWHtLcU3puoodHx0qPhJozPFnLxgzY8GY2YXZBfFbRVqcbUxnDkiRNoQEguWH3n927xvFLbvDFBEoGFADATMCCwCJkjkeX7RAYo0MElBKaUnTEpZEwUyKla0dW9mI6JYuBPHqjN9dmnu+ox2BggEECtHrysvqDi7dvmrZjndqWusn5Y37wbSvX3venCSPN4ZJCvm/CYgBYia9taH058VPrGvaJZFBoCLtN1KHpeSMTM3LSx2Q5c7M9KR4DbcACUAOOe3RUKvd3my31wcbqkLHqrvqj4WaO6JdCpSB0mu4vdIDwAxocxQJl1306Ny883vsNBb+iVkK0R3U6d3y9X/cuHx12V/TkzPvmfntW6ZdnZHsP4uYzgRQ7Iz/VP76L7YutiEqhADNUzLHXJ0/e2b2lGGpg4Q8pcWxM9J1NNywL1Czp72yrKViZ8ueA51HNBIwmcJEhhSR9PacxdMGjGPmkyIxMTNTD4LSI/seXvvcG1vfTk3NuH/mLbdeeF2S26uJpBBfNqCYZz249T9/XfpsmpXa6QQnpY96oOj7lww6v3v5Yn18mYee7AeBuVc2JODkYPHi3pXLKv8yxF+Q4+s/yNd3QFJmptufbvkzvH0AEZnhs8GFtGYGFDEQGypLfrji4bL9W8cNm/rYFfdcPHwKMX3R7IlPZyjSzPyHXa/As6Ozln7Fem7CTzc9bkdtZiYmRUqRdlSUiU7akUg7mujE9xUpR0eVVoqU0iriOJ83rxONRElrIubjRyBmHX9NmrTSipkjUfveFYvgh8PgrnEPrf5j7GP9mfM59SFOy7Mkim2Ne3+2Y3G62x+wg4+Ov/PRqXcapqmZkFmiUA0V7R88QYjA1Htfu7OpY9vrjDEziufVTuBYV8lfUEgJKIV0GQaR1qSD1dtb331MAxOpmIHrtiPB9xczItDxw2qAjrVPdGx8ngEEgEShiUS4/bc+fGXhkx7L+9DqRf+y9P5INCoQ6cTzOVe1GDM8svNpDSroBL83dMHd592oSCODRAHMDGiXvsefPG0HGxkx7k/MAMDBZlr/nIraEHufCABUxSbYvpJOPBsUknet5k0vqHA7okRgABCeZPr46VDxchYSSB/39y1v8KGtGHNfJhTC3v9xw6pF1w8ZvfKWJ9NS+7+w6bUrn/tJR6hToKAzWq/FaQXmfa1VG47tMKWV7e374IQfMXN3ys8ghLK7VMk7oqNV7VjJ0H23Y4AC9XB4uzq8BQCAiAEIwNmzhhsrWSuIB2AGIVVXQJWuxdaGaOn72G0yDChdydEVvwzX7YZejNCbipa3O9AJRcre/qbpdDatfXrW0PFv3rSoT5/s98vXXPX8PV12KBZPzhkgYAAobd3bqbrCTvSS7AsyvH0IuhcXIga0d75L4RaYfoOz8UWlIj2XzQC6vkIoO1r6jorVHUJGA3VcWazDAR2ojcdCTQRgb3+DtC2KFqh1f9akIbYMMbMwBXNo6e2RUDugiNMnHfdlJkB0Kou5di/M+B7ueivYXj9j+OTnvv6g6Un68MCGm1/5FQLQuQMUc5c2u5OBAfQIf26vahMA0WGOrnvOGHKR+2sPUMPh6J6/MiKQBkQC0HVlnJSu9q1z2o+BNBggWraGu1rYiVBTVfwKhVDacda/ZI69xHXF/bq2LFy5hVEAACJypBPm3iGUDi+9w0E4PnX3UqMA1IY/Y9+h3iseRDvMJStt5quKZt8/cyFIY/nO1Y+ve1kKcbrB6JQBIQCA1/LEA0uvYAlEgCJ6eIs+utu68EZ3SpYsnBn95DkVK9RRACk6Ugbn34SkVNk7AECkneJlMHqOSBuka8rjtoBoH1inWw5b069zZwwyhky2P3mq25eQle1OL3Df/Kzeuarrg8VaSO7tMNK0m6vU7o/cF37b5U4xJ17jbFgCOqqZfznve9PyxguBv/rg2eqWo3iawUic8nYIAMNT8ryGm4DL26sR4joGIBCA3rBE9BtupPWHziZz/OVUVeLU7Y55mW5vokCDa/xXjWEXOpuXM6Cq2w01u63Zt2FGvq7ZwQCAQgM461/A3HHClwnBJll0Ge3faDdUAHDMviAc8GQPN6/7nfPWI+HyNYyI2olbEKLz6TLhTTFzz8POJjl6NrfWqn3rAVFIec9F3yKU7cHWpzetQIDTMqJT1YMECgAemz5scMqgskDFx/VbW8Mdfk8ys0YU4eZD0f0bDCfY+ZsLkQmEJexOZ/MyuPoRBtANe5FZZhbgxKudzcsi7XXRnSuhT7Y7pyjSr8ApfU9pZQpp1++Fg5sEcPDhaYBaSLcR6XKKX4PLH4g7lJDI7LvoZqrdbb94K/5iHbp9wBoAdFcb7VpNocaORbMFEUsXUDha/Kp71CwAmFs4dVD6wCNNtSt2r/vXed91mRafsnR3GoKZZvKYru8Ou+qOTY9WhY4srVh9x9jrFZGQUm96HUEbNz0lUYLWYLidPR8625aHL77V5e9vV5dBcobl8UP+5Eh6bnjtE7B/iznxKgNA9h8TWb9EtdfLtEHOhiXgSXV941FkYmIwXWrXKrVleXTunSjNuJ8jStK+a38TOlJqL7lNR4OShQIOlbwNgXr3t/6AriQkDYbLqS1T7z1mHy13DRiV5PaNSM+pba6uCzYcDTQUZOYQ8ymm16eRBwkUxHTT0CvHZ4zSzE+WL20INhtC2uF2u3ipOfla36j53pFzvGPmewtnuC+5FzRHt72hAammRPTLRxRoGHLqtbD+ZQy1WpOvQQAxoFAoR7QddeyQU/y6mH6jd+Qc76h5vjHzfSNmuubfC6FAdMdKcvmAKW5HRJbpsm5+RjdXYs1O9KQQoFr/vBh5kbdogW/kHO/o+Z4RM72zb+MUf3TjSzGVxRIGACulItFoLwX4rAJCQAbwWK7F0+5LlZ7K8NG7Nz0KKJxdqyDYYU67EUmDVkAE2pHeFGPC1bTpFa0i0FpnDixCAAHgOu9ykCYUTJV9hwKwkZ4jfKmqpcrZtRKJ3FOuQ9JA8YOYqf3E2EudjUs42oWGFa/phADSrswCz/WPg+OgO0nXlvDRcjnju4IJtANEqB0DhXXBLWrHW9TZZJM60FIDwvRYVh9vKnQrvGc/k5YoFOkpfccumnSfyfB67UcP71zi27QcCy9wZxUgIkgDhAAhJbB5wQ2qtTa05TVorYXsIQjAWrmzBnP+RFk4UwKA1mC42N8/VPaOve4FOWau2acfIICIH0QAWxfdTDW7Ivs2kNbasbvPWkrS3sKZxtw7VGdT6JPnRfZoV8EkBgBpghAgDAT2TL7ODget8veXlW2oOHYQEQvT8/qlpp+6f52h3KFYGygf2/nifdseNyzX7/tcdOuUW1VWjgTEblGCAYic0O61ZnZhdM/HrrGzXP5BQBqE7Di40Z1ZYKVmA5NGYe9bz0AoTZGU5soejgy9q3ZHRe3da43c89ShbVbBRMvfH3rKembHDgUPb3b7Mjhqe4dMBibopYo4xLTvo2Ou1GlLH2gIt1E4sOSbi26c/NW41HcuqvmTyvrHSl6U/3We9dL0p8vfjmXCmvQ/3Ff3Lsl7V/zMOl6yn+ogYvW336eocpi5xY5Oe3wh/rgI7h77lcULlXJOt7KXDz300JmUcIia9fTsolzPgDW1H79ZtQq0mNF/khDCISV7bmOvOqBnYUVmRABAYtZMRBqY400vRETURLFGWI/oAxCTB/AkSSim6kIsp0dkiKsfQggpRHFV6VXP3La9fi8IHJic8d8Ln0jzpZ5w5HOqSTOwZjJQflq389ZNvy5tLPlaweWLp/88LyU7dqLy73ZjGLh3pGTitq5AVWudz0wa3j+vp0KOZb2xfLT7unqEgp5SON5c7BEYj7Qee3L9q09sfC2MGpxobmq/txcuHjdwhGaSp9kj+qJtH81aomwNBx4peeb3ZS/18aQumnTXwhHXAP69ThkzA/PWw+UfHdzUGO462Fxd1d7Y0NnU0FZ31djLHpi7cEBqZmaSH09TMO2IdBVXl6/YueaN3WuaOlvAcoMdmjlk2p+vfyg3Y+DphZ6z2heL35aNR0oeLHnqw7qPi/pO+LcJt8/POb8HIsIJ7b3YpGV1+y9/5o6ahgrwpQICSBOlyVEbUGT5UvqnZOWkZOb4s/LSc7KTMzOT/X5XcpLltSwTUTCwUk7QDrWFO2oDDQeaa/YfO7SrobKyrQ6UA1KA1n19mffNuPGumTcJKc5Ynz47ndUedwOGlVXrHi195tPGnVMyin4y9sYrci62TKO7F6J7mtHELBBbOwMLnv/xuqpt7iR/xLEBwRAGAjjaAe0AadA6rm4LE6RhStOQEgUAAzHZ2mGtQGmAWBoZ98WhGbnfHD9v4eSrB6b3i/XBz7j7imfxe/PE1NOJX3d021N7lr93ZKPflXRV7pzrBs+blDWmx9Vi3kfEpjTaw53Xv/DTd/es9aRkhaNRsEOADCAAEaQAIQEFoIyr/szABMjAFP8fNBAACI8ndURazvTcUfMLp188dIrX7TkrzR886z8soJlEN6aGrpa3D69dUfPXPYHDfV3+qX2L5g6YPjlrdF9f2gmKtRO9e8W/3zB+Xoqnz4GG2tqO+qPBxqNtzY1dzS2hYNAOd0XDipSOrVAohBBuy+zj8vg9/kGpWQVp2cMz88YPGjE4I9c0zLPbZcVz9MsLmgmAJcbvXksosKl++4cNO8pbD3apYJYvqzA5b5S/YKg/f6C3b6Yn1ZTW5+VptnJsZSvtKE0AjCikFJa0vJZbfMY6FKlYvDtbDWg8pz9NwcDEBIC9F9eWcKCio2pfW/WhjtqWaJtgSDGT+7rSClJzJmaMzvD5AePR5KR289/Mcok5/tzIuXnM4wsA4uN66/FmDorujC62ViEiAhMDEmtG7F2O9FAMq7BDWjBbhtuUBsaO051ncndtwd1nDCh6Cg4EBkToKVBiqWlsA+jesqd8P32CZw6IAHTsRnMsNWYDEJkJkQAksRYoAJC0FhKJpBAOKSGM7t2JQQCAIDYEEnAsTVbxFJlYaWmYFG/DAgEQgIxZC2kWkrur7dhFR5WyDIMBNIBgzSgBQDJpFDGDjKWUqJXsjlPnDBCzBuzc/iaVrBJWss7Kw7Za7OqwJi5wF301tHmZ8Kaao+Z2vvkzz+RvWHkTOzc+b42Zz4Eme/MyY/KVULGZ2+o5fyI3HoBAvRh1CTVV0qFio3+hNfWGyEd/Ep2NKiXbM+d2EekIffAfCKbvsvtUsCXactg7cm5w7eI+l/08fHCz88nzINE16wey/5jwznd11XbPvNucLSv4yC4aNQvbjxredO/0b3btXBVlJSs3c1sTpw/yzv6hJyUTTiyJz5rccdynSLlHzCAkMW6OOW4+aQdGXRw9UkLMoe1vUM0uECgNK/TSHXZnEwcao9vesje+6L30XqtfYfTQZhwwyhw6nev2iiHnu4afj801xoQrVWs1WG5j2AUMnDzvTneffjrSwQhG/sSOt36pPCnu/EmRA+v1rnfICelQQKf1hYFjVHVpV/FyY9BI95zvC1+aOrKD+g93F84y+g2PLP+Z01ytq7b5+g0xcsezaSbNuc2KLaB4bvSg48KQNKykdGFarlFzLCCULmg7knT5A6HS9+SQ6SocECggPQcHjrNf/YmRlucaNUe01kVevsuuKcGOBu4KqOYabjvKwWY0vJiURtXl5qRrvKn9RCQsc4pcKVkSQERD1qBxngu/Q6bHlzVYGi7dXG3kFKn2emlaIhIBd4rMnSAqNlt9h0ZW/y5U+j53tUJHM5qWEEJMXhB88wGUljt7NNidZv4EV3KG7FU2nzNAzABgN1VSoEWa7uj+9bJvDjTsD21+VR1YL1jrqu120yFoqk667reqZgfpoAoGjKv/lfrmYlc79C9Mmnu7yQ6mD3QXXQmNBznULJOSaec7Gjh6eLNMzopNoatKMBQMVWxOmnoDkApuWCrsoG5vjO7doGvLxcBRVL5WdbWp2lK7tgwyC6zUdLBSXNNvANKRvR+6L/0pmoKbDmoAdXCL7JPNwHCay/8Zyh2AqDuaMXuYlZlvB+rdI+cKr9+u3ZMy+0fe0XOdaERYXpE+0Nu/kP25mFekN77MTVW+S+5hEkZmvpmeq4JtWLdHtdRof7bMzDMLZ+jWeiN/UtSJeEbOkJYXEJ22o+rgFmPwZN+QabqzRTmR1Au/g9nDVEcjpg30jLuMQgEzZyxYLnXwU++s2w13MlWV6LpSzBwiXMmeQWPBP9AcdJ7wD7CJvCNmStMFX3I1z93y5fFGChH0lIUnrdDdm8UTgBMbt9hr+899nzR8Jjk8fvCeFf+EyY+f5JecKDJwr8Sn52XsiYOYaHP8014d2p5E5riQxoAIxCDECcIYd5egPWlRT4LTDQEAAWJTICACa453NPnEbOgE0e6fJZP+fzAS39VIAEoASgBKAEoASgBKAEoASowEoASgBKAEoASgBKAEoASgxEgASgBKAEoASgBKAEoASgBKjASgfzT+BwZ24k1gk73EAAAAAElFTkSuQmCC" },
];

/* ===================== PARTAGE · INSTALLATION · MÉMOIRE LOCALE ===================== */
const APP_URL = "https://chimie.kotchami.com/";
const APP_VERSION = "63";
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
const B_MEASURED = {
  "1-2": 2.2246, "1-3": 8.4818, "2-3": 7.7180, "2-4": 28.2957, "3-6": 31.9940, "3-7": 39.2446,
  "4-9": 58.1650, "5-10": 64.7507, "5-11": 76.2050, "6-12": 92.1618, "6-13": 97.1081, "6-14": 105.2845,
  "7-14": 104.6587, "7-15": 115.4919, "8-16": 127.6193, "8-17": 131.7624, "8-18": 139.8071,
  "26-56": 492.254, "28-62": 545.259, "92-235": 1783.87, "92-238": 1801.69,
};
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
const LAB = [
  { id: "identite", start: 6, goal: (s) => s.Z === 7, ans: 1,
    fr: { title: "Qu'est-ce qui fait l'identité d'un atome ?",
      ask: "Si tu ajoutes un proton au noyau du carbone, que devient l'atome ?",
      opts: ["Toujours du carbone, juste plus lourd", "Un autre élément", "Un ion de carbone"],
      task: "Ajoute un proton au carbone avec le bouton « + Proton ».",
      done: "L'atome est devenu de l'azote : 7 protons.",
      why: "C'est le nombre de protons (le numéro atomique Z) qui fixe l'identité d'un élément. Changer Z, c'est changer d'élément. Aucune réaction chimique ne peut le faire : il faut une réaction nucléaire." },
    en: { title: "What gives an atom its identity?",
      ask: "If you add a proton to a carbon nucleus, what does the atom become?",
      opts: ["Still carbon, just heavier", "A different element", "A carbon ion"],
      task: "Add a proton to carbon with the “+ Proton” button.",
      done: "The atom has become nitrogen: 7 protons.",
      why: "The number of protons (the atomic number Z) sets the identity of an element. Change Z and you change the element. No chemical reaction can do that: it takes a nuclear reaction." },
    ar: { title: "ما الذي يحدّد هوية الذرّة؟",
      ask: "إذا أضفتَ بروتونًا إلى نواة الكربون، ماذا تصبح الذرّة؟",
      opts: ["تبقى كربونًا لكنها أثقل", "عنصرًا آخر", "أيونًا للكربون"],
      task: "أضف بروتونًا إلى الكربون بالزر «+ بروتون».",
      done: "صارت الذرّة نيتروجينًا: 7 بروتونات.",
      why: "عدد البروتونات (العدد الذري Z) هو الذي يحدّد هوية العنصر. تغيير Z يعني تغيير العنصر. لا يستطيع أي تفاعل كيميائي ذلك: يلزم تفاعل نووي." } },

  { id: "c14", start: 6, goal: (s) => s.Z === 6 && s.N === 8, ans: 1,
    fr: { title: "Fabrique le carbone 14",
      ask: "Par rapport au carbone 12, le carbone 14 a de plus…",
      opts: ["des protons", "des neutrons", "des électrons"],
      task: "Ajoute des neutrons au carbone jusqu'à obtenir le carbone 14 (6 protons + 8 neutrons).",
      done: "Voici le carbone 14 : 6 protons et 8 neutrons. C'est toujours du carbone, mais plus lourd.",
      why: "Les isotopes d'un élément ont le même nombre de protons, mais pas le même nombre de neutrons. Leur chimie est presque la même. Le carbone 14 est radioactif : sa lente disparition permet de dater des restes vieux de quelques dizaines de milliers d'années." },
    en: { title: "Make carbon-14",
      ask: "Compared with carbon-12, carbon-14 has more…",
      opts: ["protons", "neutrons", "electrons"],
      task: "Add neutrons to carbon until you get carbon-14 (6 protons + 8 neutrons).",
      done: "Here is carbon-14: 6 protons and 8 neutrons. Still carbon, but heavier.",
      why: "Isotopes of an element have the same number of protons but different numbers of neutrons. Their chemistry is almost the same. Carbon-14 is radioactive: its slow decay is used to date remains up to a few tens of thousands of years old." },
    ar: { title: "اصنع الكربون 14",
      ask: "مقارنةً بالكربون 12، يحتوي الكربون 14 على عدد أكبر من…",
      opts: ["البروتونات", "النيوترونات", "الإلكترونات"],
      task: "أضف نيوترونات إلى الكربون حتى تحصل على الكربون 14 (6 بروتونات + 8 نيوترونات).",
      done: "هذا هو الكربون 14: 6 بروتونات و8 نيوترونات. ما زال كربونًا لكنه أثقل.",
      why: "لنظائر العنصر الواحد العدد نفسه من البروتونات وعدد مختلف من النيوترونات، وكيمياؤها متقاربة جدًّا. الكربون 14 مشعّ: يُستعمل تناقصه البطيء لتأريخ بقايا يصل عمرها إلى بضع عشرات الآلاف من السنين." } },

  { id: "deuterium", start: 1, goal: (s) => s.Z === 1 && s.N === 1, ans: 1,
    fr: { title: "L'hydrogène lourd",
      ask: "Le deutérium, ou « hydrogène lourd », est formé de…",
      opts: ["2 protons", "1 proton et 1 neutron", "1 proton et 2 électrons"],
      task: "Ajoute un neutron au noyau de l'hydrogène.",
      done: "Voici le deutérium : 1 proton et 1 neutron. C'est toujours de l'hydrogène.",
      why: "Le deutérium est un isotope stable de l'hydrogène ; l'eau faite avec lui s'appelle l'« eau lourde ». Dans le Soleil, la fusion des noyaux d'hydrogène passe par le deutérium et produit de l'hélium : c'est la source de la lumière solaire." },
    en: { title: "Heavy hydrogen",
      ask: "Deuterium, or “heavy hydrogen”, is made of…",
      opts: ["2 protons", "1 proton and 1 neutron", "1 proton and 2 electrons"],
      task: "Add a neutron to the hydrogen nucleus.",
      done: "Here is deuterium: 1 proton and 1 neutron. Still hydrogen.",
      why: "Deuterium is a stable isotope of hydrogen; water made with it is called “heavy water”. In the Sun, the fusion of hydrogen nuclei goes through deuterium and produces helium: that is the source of sunlight." },
    ar: { title: "الهيدروجين الثقيل",
      ask: "يتكوّن الديوتيريوم، أو «الهيدروجين الثقيل»، من…",
      opts: ["بروتونين", "بروتون ونيوترون", "بروتون وإلكترونين"],
      task: "أضف نيوترونًا إلى نواة الهيدروجين.",
      done: "هذا هو الديوتيريوم: بروتون واحد ونيوترون واحد. ما زال هيدروجينًا.",
      why: "الديوتيريوم نظير مستقر للهيدروجين، ويُسمّى الماء المكوَّن منه «الماء الثقيل». في الشمس يمرّ اندماج أنوية الهيدروجين بالديوتيريوم وينتج الهيليوم: ذلك مصدر ضوء الشمس." } },

  { id: "na", start: 11, goal: (s) => s.Z === 11 && s.q === 1, ans: 1,
    fr: { title: "Fabrique l'ion sodium Na⁺",
      ask: "Pour transformer l'atome de sodium en ion Na⁺, il faut…",
      opts: ["ajouter un électron", "retirer un électron", "ajouter un proton"],
      task: "Retire un électron au sodium (bouton − des électrons).",
      done: "Na⁺ : 11 protons et 10 électrons, donc une charge +1.",
      why: "Un électron porte une charge négative : en perdre un rend l'atome positif. Le sodium perd facilement son unique électron externe (3s¹) et prend alors la structure électronique du néon, très stable." },
    en: { title: "Make the sodium ion Na⁺",
      ask: "To turn a sodium atom into the Na⁺ ion, you must…",
      opts: ["add an electron", "remove an electron", "add a proton"],
      task: "Remove an electron from sodium (the electrons − button).",
      done: "Na⁺: 11 protons and 10 electrons, so a +1 charge.",
      why: "An electron carries a negative charge: losing one makes the atom positive. Sodium easily loses its single outer electron (3s¹) and then has the electron structure of neon, which is very stable." },
    ar: { title: "اصنع أيون الصوديوم Na⁺",
      ask: "لتحويل ذرّة الصوديوم إلى الأيون Na⁺ يجب…",
      opts: ["إضافة إلكترون", "نزع إلكترون", "إضافة بروتون"],
      task: "انزع إلكترونًا من الصوديوم (زر − للإلكترونات).",
      done: "Na⁺: 11 بروتونًا و10 إلكترونات، أي شحنة +1.",
      why: "يحمل الإلكترون شحنة سالبة، ففقدانه يجعل الذرّة موجبة. يفقد الصوديوم بسهولة إلكترونه الخارجي الوحيد (3s¹) فيصير له التركيب الإلكتروني للنيون، وهو مستقر جدًّا." } },

  { id: "cl", start: 17, goal: (s) => s.Z === 17 && s.q === -1, ans: 2,
    fr: { title: "Fabrique l'ion chlorure Cl⁻",
      ask: "Combien d'électrons possède l'ion chlorure Cl⁻ ?",
      opts: ["16", "17", "18"],
      task: "Ajoute un électron au chlore (bouton + des électrons).",
      done: "Cl⁻ : 17 protons et 18 électrons, donc une charge −1.",
      why: "Le chlore a 7 électrons sur sa couche externe ; en gagnant un électron, il en a 8, comme l'argon. Les ions Na⁺ et Cl⁻ s'attirent fortement : ensemble, ils forment le sel de cuisine, NaCl." },
    en: { title: "Make the chloride ion Cl⁻",
      ask: "How many electrons does the chloride ion Cl⁻ have?",
      opts: ["16", "17", "18"],
      task: "Add an electron to chlorine (the electrons + button).",
      done: "Cl⁻: 17 protons and 18 electrons, so a −1 charge.",
      why: "Chlorine has 7 electrons in its outer shell; by gaining one, it has 8, like argon. Na⁺ and Cl⁻ ions attract each other strongly: together they make table salt, NaCl." },
    ar: { title: "اصنع أيون الكلوريد Cl⁻",
      ask: "كم إلكترونًا يحتوي أيون الكلوريد Cl⁻؟",
      opts: ["16", "17", "18"],
      task: "أضف إلكترونًا إلى الكلور (زر + للإلكترونات).",
      done: "Cl⁻: 17 بروتونًا و18 إلكترونًا، أي شحنة −1.",
      why: "للكلور 7 إلكترونات في طبقته الخارجية، وباكتساب إلكترون يصير له 8 مثل الأرغون. يتجاذب الأيونان Na⁺ وCl⁻ بقوة، ويكوّنان معًا ملح الطعام NaCl." } },

  { id: "ca", start: 20, goal: (s) => s.Z === 20 && s.q === 2, ans: 1,
    fr: { title: "L'ion des os : Ca²⁺",
      ask: "Le calcium a 2 électrons sur sa couche externe. Combien en perd-il pour devenir stable ?",
      opts: ["1", "2", "3"],
      task: "Transforme le calcium en ion Ca²⁺.",
      done: "Ca²⁺ : 20 protons et 18 électrons, donc une charge +2.",
      why: "En perdant ses 2 électrons externes, le calcium prend la structure de l'argon. L'ion Ca²⁺ se trouve dans les os, les dents, les coquillages et le calcaire." },
    en: { title: "The bone ion: Ca²⁺",
      ask: "Calcium has 2 electrons in its outer shell. How many does it lose to become stable?",
      opts: ["1", "2", "3"],
      task: "Turn calcium into the Ca²⁺ ion.",
      done: "Ca²⁺: 20 protons and 18 electrons, so a +2 charge.",
      why: "By losing its 2 outer electrons, calcium takes the structure of argon. The Ca²⁺ ion is found in bones, teeth, shells and limestone." },
    ar: { title: "أيون العظام: Ca²⁺",
      ask: "للكالسيوم إلكترونان في طبقته الخارجية. كم إلكترونًا يفقد ليصير مستقرًّا؟",
      opts: ["1", "2", "3"],
      task: "حوّل الكالسيوم إلى الأيون Ca²⁺.",
      done: "Ca²⁺: 20 بروتونًا و18 إلكترونًا، أي شحنة +2.",
      why: "بفقدان إلكترونيه الخارجيين يأخذ الكالسيوم تركيب الأرغون. يوجد الأيون Ca²⁺ في العظام والأسنان والأصداف والحجر الجيري." } },

  { id: "famille", start: 11, goal: (s) => [3, 19, 37, 55, 87].includes(s.Z), ans: 1,
    fr: { title: "La famille du sodium",
      ask: "Qu'ont en commun les éléments d'une même colonne du tableau périodique ?",
      opts: ["La même masse", "Le même nombre d'électrons sur la couche externe", "Le même nombre de neutrons"],
      task: "Va sur un autre élément qui a, comme le sodium, un seul électron sur sa couche externe (le bouton « Couche externe » t'aide à vérifier).",
      done: "Bravo : cet élément est de la même famille que le sodium, les métaux alcalins.",
      why: "Lithium, sodium, potassium, rubidium, césium, francium : tous ont 1 électron externe et tous réagissent vivement avec l'eau. Le tableau périodique range les éléments pour que ceux d'une même colonne se ressemblent. L'hydrogène a aussi 1 électron externe, mais ce n'est pas un métal : c'est une exception." },
    en: { title: "Sodium's family",
      ask: "What do elements in the same column of the periodic table have in common?",
      opts: ["The same mass", "The same number of outer-shell electrons", "The same number of neutrons"],
      task: "Go to another element that, like sodium, has a single electron in its outer shell (the “Outer shell” button helps you check).",
      done: "Well done: this element belongs to sodium's family, the alkali metals.",
      why: "Lithium, sodium, potassium, rubidium, caesium, francium: all have 1 outer electron and all react strongly with water. The periodic table is arranged so that elements in the same column are alike. Hydrogen also has 1 outer electron, but it is not a metal: it is an exception." },
    ar: { title: "عائلة الصوديوم",
      ask: "ما الذي تشترك فيه عناصر العمود الواحد في الجدول الدوري؟",
      opts: ["الكتلة نفسها", "العدد نفسه من إلكترونات الطبقة الخارجية", "العدد نفسه من النيوترونات"],
      task: "انتقل إلى عنصر آخر له، مثل الصوديوم، إلكترون واحد في طبقته الخارجية (يساعدك زر «الطبقة الخارجية» على التحقق).",
      done: "أحسنت: هذا العنصر من عائلة الصوديوم، الفلزات القلوية.",
      why: "الليثيوم والصوديوم والبوتاسيوم والروبيديوم والسيزيوم والفرانسيوم: لكلٍّ منها إلكترون خارجي واحد، وكلها تتفاعل بشدة مع الماء. رُتّب الجدول الدوري بحيث تتشابه عناصر العمود الواحد. للهيدروجين أيضًا إلكترون خارجي واحد، لكنه ليس فلزًّا: إنه استثناء." } },

  { id: "instable", start: 8, goal: (s) => s.Z === 8 && s.N >= 11, ans: 1,
    fr: { title: "Rends un noyau instable",
      ask: "Que se passe-t-il quand un noyau a beaucoup trop de neutrons ?",
      opts: ["Il reste stable", "Il devient radioactif", "Il perd aussitôt ses électrons"],
      task: "Ajoute des neutrons à l'oxygène jusqu'à sortir des isotopes naturels (ouvre la carte N–Z dans la partie Noyau pour suivre le point).",
      done: "Tu as dépassé les isotopes naturels de l'oxygène : ce noyau est instable.",
      why: "L'oxygène naturel a 8, 9 ou 10 neutrons. Avec trop de neutrons, le noyau se transforme : un neutron devient un proton en émettant un électron (désintégration β⁻). En moins d'une minute, la moitié des noyaux d'oxygène 19 sont devenus du fluor 19." },
    en: { title: "Make a nucleus unstable",
      ask: "What happens when a nucleus has far too many neutrons?",
      opts: ["It stays stable", "It becomes radioactive", "It immediately loses its electrons"],
      task: "Add neutrons to oxygen until you leave the natural isotopes (open the N–Z map in the Nucleus section to follow the dot).",
      done: "You have gone past oxygen's natural isotopes: this nucleus is unstable.",
      why: "Natural oxygen has 8, 9 or 10 neutrons. With too many neutrons, the nucleus transforms: a neutron turns into a proton by emitting an electron (β⁻ decay). In under a minute, half of the oxygen-19 nuclei have become fluorine-19." },
    ar: { title: "اجعل النواة غير مستقرة",
      ask: "ماذا يحدث عندما تحتوي النواة على عدد كبير جدًّا من النيوترونات؟",
      opts: ["تبقى مستقرة", "تصبح مشعّة", "تفقد إلكتروناتها فورًا"],
      task: "أضف نيوترونات إلى الأكسجين حتى تتجاوز النظائر الطبيعية (افتح خريطة N–Z في قسم النواة لتتابع النقطة).",
      done: "تجاوزتَ النظائر الطبيعية للأكسجين: هذه النواة غير مستقرة.",
      why: "للأكسجين الطبيعي 8 أو 9 أو 10 نيوترونات. وعند زيادة النيوترونات تتحوّل النواة: يتحوّل نيوترون إلى بروتون مع إطلاق إلكترون (تفكك β⁻). وفي أقل من دقيقة يتحوّل نصف أنوية الأكسجين 19 إلى فلور 19." } },
];

// Labo du tableau périodique : familles, périodes et liens entre les familles
const LAB_TABLE = [
  { id: "t-periode", start: 10, goal: (s) => s.Z === 11, ans: 1,
    fr: { title: "Pourquoi une nouvelle ligne ?",
      ask: "Au néon (Z = 10), la couche L est pleine. Si tu ajoutes un proton, où va le nouvel électron ?",
      opts: ["Encore sur la couche L", "Sur une nouvelle couche, M", "Dans le noyau"],
      task: "Ajoute un proton au néon.",
      done: "Le sodium ouvre une nouvelle ligne du tableau (la période 3) : son 11e électron occupe la couche M.",
      why: "Chaque ligne du tableau (une période) correspond au remplissage d'une nouvelle couche. Le néon termine la période 2 ; le sodium commence la période 3, et c'est pourquoi il repart tout à gauche." },
    en: { title: "Why a new row?",
      ask: "In neon (Z = 10), the L shell is full. If you add a proton, where does the new electron go?",
      opts: ["Still in the L shell", "Into a new shell, M", "Into the nucleus"],
      task: "Add a proton to neon.",
      done: "Sodium starts a new row of the table (period 3): its 11th electron is in the M shell.",
      why: "Each row of the table (a period) corresponds to filling a new shell. Neon ends period 2; sodium starts period 3, which is why it goes back to the far left." },
    ar: { title: "لماذا سطر جديد؟",
      ask: "في النيون (Z = 10) الطبقة L ممتلئة. إذا أضفتَ بروتونًا، أين يذهب الإلكترون الجديد؟",
      opts: ["إلى الطبقة L أيضًا", "إلى طبقة جديدة هي M", "إلى النواة"],
      task: "أضف بروتونًا إلى النيون.",
      done: "يبدأ الصوديوم سطرًا جديدًا في الجدول (الدورة 3): إلكترونه الحادي عشر في الطبقة M.",
      why: "كل سطر في الجدول (دورة) يوافق ملء طبقة جديدة. ينهي النيون الدورة 2، ويبدأ الصوديوم الدورة 3، ولهذا يعود إلى أقصى اليسار." } },

  { id: "t-gaz-nobles", start: 9, goal: (s) => [2, 10, 18, 36, 54, 86].includes(s.Z), ans: 1,
    fr: { title: "Les gaz nobles, les solitaires",
      ask: "Pourquoi les gaz nobles (hélium, néon, argon…) ne réagissent-ils presque pas ?",
      opts: ["Ils sont trop légers", "Leur couche externe est complète", "Ils n'ont pas d'électrons"],
      task: "Trouve un gaz noble : la dernière colonne du tableau.",
      done: "Tu es sur un gaz noble : sa couche externe est complète.",
      why: "Une couche externe complète est très stable : ces atomes n'ont « besoin » ni de gagner ni de perdre d'électrons. On les utilise là où il ne faut aucune réaction : l'argon dans les ampoules et les soudures, l'hélium dans les ballons." },
    en: { title: "Noble gases, the loners",
      ask: "Why do noble gases (helium, neon, argon…) hardly react?",
      opts: ["They are too light", "Their outer shell is full", "They have no electrons"],
      task: "Find a noble gas: the last column of the table.",
      done: "You are on a noble gas: its outer shell is full.",
      why: "A full outer shell is very stable: these atoms do not “need” to gain or lose electrons. They are used wherever no reaction is wanted: argon in light bulbs and welding, helium in balloons." },
    ar: { title: "الغازات النبيلة، المنعزلة",
      ask: "لماذا لا تكاد الغازات النبيلة (الهيليوم، النيون، الأرغون…) تتفاعل؟",
      opts: ["لأنها خفيفة جدًّا", "لأن طبقتها الخارجية مكتملة", "لأنها بلا إلكترونات"],
      task: "اعثر على غاز نبيل: العمود الأخير من الجدول.",
      done: "أنت على غاز نبيل: طبقته الخارجية مكتملة.",
      why: "الطبقة الخارجية المكتملة مستقرة جدًّا: لا «تحتاج» هذه الذرّات إلى اكتساب إلكترونات ولا إلى فقدانها. تُستعمل حيث لا يُراد أي تفاعل: الأرغون في المصابيح واللحام، والهيليوم في البالونات." } },

  { id: "t-halogenes", start: 9, goal: (s) => [17, 35, 53, 85].includes(s.Z), ans: 1,
    fr: { title: "Les halogènes, les voleurs d'électrons",
      ask: "Le fluor, le chlore, le brome et l'iode forment la famille des halogènes. Combien d'électrons ont-ils sur leur couche externe ?",
      opts: ["1", "7", "8"],
      task: "Trouve un halogène autre que le fluor : l'avant-dernière colonne.",
      done: "Cet halogène a 7 électrons externes, comme le fluor.",
      why: "Avec 7 électrons externes, il ne leur en manque qu'un pour ressembler à un gaz noble : ils en captent un très facilement. Ce sont des éléments très réactifs ; le chlore désinfecte l'eau, l'iode sert d'antiseptique." },
    en: { title: "Halogens, the electron thieves",
      ask: "Fluorine, chlorine, bromine and iodine form the halogen family. How many electrons do they have in their outer shell?",
      opts: ["1", "7", "8"],
      task: "Find a halogen other than fluorine: the second-to-last column.",
      done: "This halogen has 7 outer electrons, like fluorine.",
      why: "With 7 outer electrons, they are only one short of a noble gas: they grab one very easily. They are very reactive elements; chlorine disinfects water, iodine is used as an antiseptic." },
    ar: { title: "الهالوجينات، سارقة الإلكترونات",
      ask: "يكوّن الفلور والكلور والبروم واليود عائلة الهالوجينات. كم إلكترونًا في طبقتها الخارجية؟",
      opts: ["1", "7", "8"],
      task: "اعثر على هالوجين غير الفلور: العمود ما قبل الأخير.",
      done: "لهذا الهالوجين 7 إلكترونات خارجية، مثل الفلور.",
      why: "بسبعة إلكترونات خارجية لا ينقصها إلا إلكترون واحد لتشبه الغاز النبيل، فتلتقطه بسهولة كبيرة. إنها عناصر شديدة التفاعل: الكلور يطهّر الماء، واليود يُستعمل مطهّرًا للجروح." } },

  { id: "t-alcalino", start: 4, goal: (s) => [12, 20, 38, 56, 88].includes(s.Z), ans: 0,
    fr: { title: "La famille du calcium",
      ask: "Le magnésium et le calcium perdent facilement 2 électrons. Où sont-ils dans le tableau ?",
      opts: ["Dans la 2e colonne", "Dans la dernière colonne", "Au milieu du tableau"],
      task: "Trouve un élément de la 2e colonne, autre que le béryllium.",
      done: "Cet élément a 2 électrons externes : c'est un alcalino-terreux.",
      why: "Les éléments de la 2e colonne (les alcalino-terreux) ont 2 électrons externes et forment des ions 2+. Le calcium construit les os ; le magnésium est au cœur de la chlorophylle des plantes." },
    en: { title: "Calcium's family",
      ask: "Magnesium and calcium easily lose 2 electrons. Where are they in the table?",
      opts: ["In the 2nd column", "In the last column", "In the middle of the table"],
      task: "Find an element of the 2nd column other than beryllium.",
      done: "This element has 2 outer electrons: it is an alkaline earth metal.",
      why: "Elements of the 2nd column (the alkaline earth metals) have 2 outer electrons and form 2+ ions. Calcium builds bones; magnesium is at the heart of the chlorophyll in plants." },
    ar: { title: "عائلة الكالسيوم",
      ask: "يفقد المغنيسيوم والكالسيوم إلكترونين بسهولة. أين يقعان في الجدول؟",
      opts: ["في العمود الثاني", "في العمود الأخير", "في وسط الجدول"],
      task: "اعثر على عنصر من العمود الثاني غير البيريليوم.",
      done: "لهذا العنصر إلكترونان خارجيان: إنه فلز قلوي ترابي.",
      why: "لعناصر العمود الثاني (الفلزات القلوية الترابية) إلكترونان خارجيان، وتكوّن أيونات 2+. الكالسيوم يبني العظام، والمغنيسيوم في قلب اليخضور (الكلوروفيل) في النباتات." } },

  { id: "t-transition", start: 20, goal: (s) => s.Z >= 21 && s.Z <= 30, ans: 1,
    fr: { title: "Le bloc des métaux de transition",
      ask: "Après le calcium, une série de dix métaux (du scandium au zinc) apparaît au milieu du tableau. Quelle sous-couche se remplit ?",
      opts: ["4s", "3d", "4p"],
      task: "Entre dans le bloc des métaux de transition (du scandium au zinc).",
      done: "Tu es dans le bloc d : la sous-couche 3d se remplit.",
      why: "Les métaux de transition remplissent la sous-couche 3d (puis 4d et 5d). Ce sont des métaux solides, souvent colorés dans leurs composés : fer, cuivre, nickel, zinc… Le fer est au centre de l'hémoglobine du sang." },
    en: { title: "The transition metal block",
      ask: "After calcium, a series of ten metals (scandium to zinc) appears in the middle of the table. Which subshell is filling?",
      opts: ["4s", "3d", "4p"],
      task: "Enter the transition metal block (scandium to zinc).",
      done: "You are in the d block: the 3d subshell is filling.",
      why: "Transition metals fill the 3d subshell (then 4d and 5d). They are strong metals, often coloured in their compounds: iron, copper, nickel, zinc… Iron sits at the centre of haemoglobin in blood." },
    ar: { title: "فئة الفلزات الانتقالية",
      ask: "بعد الكالسيوم تظهر في وسط الجدول سلسلة من عشرة فلزات (من السكانديوم إلى الزنك). أيّ غلاف فرعي يمتلئ؟",
      opts: ["4s", "3d", "4p"],
      task: "ادخل فئة الفلزات الانتقالية (من السكانديوم إلى الزنك).",
      done: "أنت في الفئة d: الغلاف الفرعي 3d يمتلئ.",
      why: "تملأ الفلزات الانتقالية الغلاف الفرعي 3d (ثم 4d و5d). إنها فلزات صلبة، ومركّباتها ملوّنة غالبًا: الحديد والنحاس والنيكل والزنك… والحديد في قلب الهيموغلوبين في الدم." } },

  { id: "t-silicium", start: 6, goal: (s) => s.Z === 14, ans: 1,
    fr: { title: "Le cousin du carbone",
      ask: "Quel élément ressemble le plus au carbone ?",
      opts: ["L'azote, son voisin de droite", "Le silicium, juste en dessous", "Le bore, son voisin de gauche"],
      task: "Trouve l'élément situé juste sous le carbone dans le tableau.",
      done: "Le silicium : comme le carbone, il a 4 électrons externes.",
      why: "Ressembler, dans le tableau, c'est être dans la même colonne. Le silicium forme lui aussi 4 liaisons. Le carbone est la base de la vie ; le silicium est la base du sable, des roches et des puces électroniques." },
    en: { title: "Carbon's cousin",
      ask: "Which element is most like carbon?",
      opts: ["Nitrogen, its right-hand neighbour", "Silicon, just below it", "Boron, its left-hand neighbour"],
      task: "Find the element just below carbon in the table.",
      done: "Silicon: like carbon, it has 4 outer electrons.",
      why: "In the table, being alike means being in the same column. Silicon also forms 4 bonds. Carbon is the basis of life; silicon is the basis of sand, rocks and microchips." },
    ar: { title: "ابن عمّ الكربون",
      ask: "أيّ عنصر يشبه الكربون أكثر من غيره؟",
      opts: ["النيتروجين، جاره من اليمين", "السيليكون، الواقع تحته مباشرة", "البورون، جاره من اليسار"],
      task: "اعثر على العنصر الواقع تحت الكربون مباشرة في الجدول.",
      done: "السيليكون: له 4 إلكترونات خارجية مثل الكربون.",
      why: "التشابه في الجدول يعني الوجود في العمود نفسه. يكوّن السيليكون أيضًا 4 روابط. الكربون أساس الحياة، والسيليكون أساس الرمل والصخور والرقائق الإلكترونية." } },

  { id: "t-lanthanides", start: 57, goal: (s) => s.Z >= 58 && s.Z <= 71, ans: 1,
    fr: { title: "Les terres rares",
      ask: "Les lanthanides (les « terres rares ») remplissent quelle sous-couche ?",
      opts: ["3d", "4f", "6p"],
      task: "Avance dans la ligne des lanthanides (du cérium au lutécium).",
      done: "Tu es chez les lanthanides : la sous-couche 4f se remplit.",
      why: "La sous-couche 4f est enfouie sous les couches externes : les lanthanides se ressemblent donc beaucoup et sont difficiles à séparer. Le néodyme sert aux aimants les plus puissants, dans les éoliennes, les moteurs électriques et les téléphones." },
    en: { title: "The rare earths",
      ask: "Which subshell do the lanthanides (the “rare earths”) fill?",
      opts: ["3d", "4f", "6p"],
      task: "Move along the lanthanide row (cerium to lutetium).",
      done: "You are among the lanthanides: the 4f subshell is filling.",
      why: "The 4f subshell is buried under the outer shells, so the lanthanides are very alike and hard to separate. Neodymium makes the strongest magnets, in wind turbines, electric motors and phones." },
    ar: { title: "العناصر الأرضية النادرة",
      ask: "أيّ غلاف فرعي تملؤه اللانثانيدات («الأتربة النادرة»)؟",
      opts: ["3d", "4f", "6p"],
      task: "تقدّم في سطر اللانثانيدات (من السيريوم إلى اللوتيتيوم).",
      done: "أنت بين اللانثانيدات: الغلاف الفرعي 4f يمتلئ.",
      why: "الغلاف الفرعي 4f مدفون تحت الطبقات الخارجية، لذلك تتشابه اللانثانيدات كثيرًا ويصعب فصلها. يُصنع من النيوديميوم أقوى المغانط، في توربينات الرياح والمحرّكات الكهربائية والهواتف." } },

  { id: "t-mendeleiev", start: 14, goal: (s) => s.Z === 32, ans: 1,
    fr: { title: "La case vide de Mendeleïev",
      ask: "En 1869, Mendeleïev laissa des cases vides dans son tableau. Pourquoi ?",
      opts: ["Il manquait de place", "Pour des éléments pas encore découverts, dont il prédit les propriétés", "Pour les gaz nobles"],
      task: "Va sur le germanium, découvert en 1886 dans l'une de ces cases : juste sous le silicium.",
      done: "Le germanium occupe la case que Mendeleïev avait laissée vide sous le silicium.",
      why: "Mendeleïev avait prédit l'« éka-silicium » : sa masse, sa densité, ses composés. Le germanium, découvert en 1886, correspondait presque parfaitement. C'est la force d'un bon modèle scientifique : il permet de prédire." },
    en: { title: "Mendeleev's empty box",
      ask: "In 1869, Mendeleev left empty boxes in his table. Why?",
      opts: ["He ran out of space", "For elements not yet discovered, whose properties he predicted", "For the noble gases"],
      task: "Go to germanium, discovered in 1886 in one of those boxes: just below silicon.",
      done: "Germanium fills the box Mendeleev had left empty below silicon.",
      why: "Mendeleev had predicted “eka-silicon”: its mass, its density, its compounds. Germanium, discovered in 1886, matched almost perfectly. That is the strength of a good scientific model: it makes predictions." },
    ar: { title: "خانة مندلييف الفارغة",
      ask: "سنة 1869 ترك مندلييف خانات فارغة في جدوله. لماذا؟",
      opts: ["لضيق المكان", "لعناصر لم تُكتشف بعد، تنبّأ بخصائصها", "للغازات النبيلة"],
      task: "انتقل إلى الجرمانيوم، المكتشف سنة 1886 في إحدى تلك الخانات: تحت السيليكون مباشرة.",
      done: "يشغل الجرمانيوم الخانة التي تركها مندلييف فارغة تحت السيليكون.",
      why: "تنبّأ مندلييف بـ«إيكا-سيليكون»: كتلته وكثافته ومركّباته. وجاء الجرمانيوم، المكتشف سنة 1886، مطابقًا تقريبًا. تلك قوة النموذج العلمي الجيد: إنه يتنبّأ." } },
];

/* ===================== RÉACTIONS NUCLÉAIRES : fusion, fission, désintégration =====================
   Module évolutif : les noyaux et les réactions sont des DONNÉES. Ajouter une réaction = ajouter
   une ligne dans un tableau, sans toucher au moteur d'animation ni au calcul d'énergie.
   Énergie libérée Q = Σ B(produits) − Σ B(réactifs) (énergies de liaison ; B = 0 pour p et n). */
const NUC = {   // noyaux et particules disponibles
  p: { z: 1, n: 0 }, n: { z: 0, n: 1 }, d: { z: 1, n: 1 }, t: { z: 1, n: 2 }, he3: { z: 2, n: 1 }, he4: { z: 2, n: 2 },
  li6: { z: 3, n: 3 }, li7: { z: 3, n: 4 }, c12: { z: 6, n: 6 }, n14: { z: 7, n: 7 }, o16: { z: 8, n: 8 }, fe56: { z: 26, n: 30 },
  u235: { z: 92, n: 143 }, pu239: { z: 94, n: 145 },
  "e+": { lep: "e⁺" }, "e-": { lep: "e⁻" }, nu: { lep: "ν" }, anu: { lep: "ν̄" }, g: { lep: "γ" },
};
const FUSION_PALETTE = ["p", "n", "d", "t", "he3", "he4", "li6", "li7", "c12", "n14", "o16", "fe56"];
const nucB = (id) => { const k = NUC[id]; return !k || k.lep || k.z + k.n < 2 ? 0 : bindingOf(k.z, k.n).B; };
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
const sameSet = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

// Amas de nucléons dessiné à plat (protons et neutrons mêlés), centré sur (0,0)
function Cluster({ z, n, r0 = 3.2 }) {
  const tot = z + n, out = [];
  const R = r0 * 1.05 * Math.sqrt(tot);
  let pc = 0;
  for (let k = 0; k < tot; k++) {
    const rr = R * Math.sqrt((k + 0.5) / tot), a = k * 2.39996;
    const want = Math.round(((k + 1) * z) / tot), isP = want > pc;
    if (isP) pc++;
    out.push(<circle key={k} cx={(rr * Math.cos(a)).toFixed(1)} cy={(rr * Math.sin(a)).toFixed(1)} r={r0} fill={isP ? "url(#rx-p)" : "url(#rx-n)"} />);
  }
  return <g>{out.reverse()}</g>;
}
function Particle({ id }) {
  const k = NUC[id];
  if (k && k.lep) {
    const col = id === "e+" ? "#FF8FB8" : id === "e-" ? "#7FE3FF" : id === "g" ? "#FFE58A" : "#ffffff";
    return <g><circle r={id === "g" ? 5 : id === "nu" || id === "anu" ? 3 : 4.5} fill={col} fillOpacity={id === "nu" || id === "anu" ? 0.7 : 1} /></g>;
  }
  return <Cluster z={k.z} n={k.n} r0={k.z + k.n > 60 ? 1.6 : k.z + k.n > 12 ? 2.4 : 3.4} />;
}
const clusterR = (id) => { const k = NUC[id]; if (!k || k.lep) return 5; const r0 = k.z + k.n > 60 ? 1.6 : k.z + k.n > 12 ? 2.4 : 3.4; return r0 * 1.05 * Math.sqrt(k.z + k.n) + r0; };

// Scène animée : réactifs → (éclair) → produits
function ReactionScene({ inIds, outIds, kind, run, Q, lang }) {
  const gIn = useRef([]), gOut = useRef([]), flash = useRef(null), qtxt = useRef(null), ring = useRef(null), sparks = useRef(null);
  const W = 360, H = 210, cx = 180, cy = 100;
  useEffect(() => {
    if (!run) return;
    let raf, t0 = performance.now();
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    const nIn = inIds.length, nOut = outIds.length;
    const startX = (i) => (nIn === 1 ? 0 : -130 + (260 * i) / (nIn - 1));
    const outAng = (i) => (nOut === 1 ? 0 : -Math.PI / 2 + Math.PI * (i + 0.5) / nOut) + (i % 2 ? Math.PI : 0) * 0;
    const tick = (now) => {
      const t = (now - t0) / 1000;
      const a = Math.min(1, t / 1.1), e = ease(a);
      gIn.current.forEach((g, i) => {
        if (!g) return;
        let x = startX(i) * (1 - e), y = 0, sx = 1, sy = 1;
        if (kind === "fission" && i === 0) { x = -150 * (1 - e); }                  // le neutron arrive
        if (kind === "fission" && i === 1) { x = 0; const s = t > 1.1 ? Math.min(1, (t - 1.1) / 0.4) : 0; sx = 1 + 0.35 * s; sy = 1 - 0.2 * s; }
        if (kind === "decay") { x = 0; const j = t < 1.1 ? Math.sin(t * 40) * 1.5 * a : 0; x += j; }
        g.setAttribute("transform", `translate(${(cx + x).toFixed(1)} ${cy + y}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
        g.style.opacity = t < 1.15 + (kind === "fission" ? 0.4 : 0) ? "1" : "0";
      });
      const tf = kind === "fission" ? 1.55 : 1.15;
      const f = t < tf ? 0 : t < tf + 0.12 ? (t - tf) / 0.12 : Math.max(0, 1 - (t - tf - 0.12) / 0.5);
      if (flash.current) flash.current.setAttribute("opacity", f.toFixed(2));
      // onde de choc et étincelles : d'autant plus grandes que l'énergie libérée est grande
      const pw = Q === null ? 0.8 : Math.max(0.55, Math.min(1.6, 0.6 + Math.log10(1 + Math.abs(Q)) / 2.2));
      const k2 = t < tf ? -1 : Math.min(1, (t - tf) / 0.9);
      if (ring.current) { ring.current.setAttribute("r", (8 + 120 * pw * (k2 < 0 ? 0 : ease(k2))).toFixed(1)); ring.current.setAttribute("opacity", k2 < 0 || k2 >= 1 ? "0" : ((1 - k2) * 0.85).toFixed(2)); }
      if (sparks.current) { sparks.current.setAttribute("transform", `translate(${cx} ${cy}) scale(${(k2 < 0 ? 0.1 : 0.3 + 1.6 * pw * ease(k2)).toFixed(2)})`); sparks.current.setAttribute("opacity", k2 < 0 || k2 >= 1 ? "0" : (1 - k2).toFixed(2)); }
      const b = Math.max(0, Math.min(1, (t - tf) / 1.3)), eb = ease(b);
      gOut.current.forEach((g, i) => {
        if (!g) return;
        const heavy = i === 0 && kind !== "fission";
        const ang = kind === "fission" ? (i === 0 ? Math.PI : i === 1 ? 0 : -Math.PI / 2 + (i - 2) * 0.9 + 0.4) :
                    (nOut === 1 ? 0 : heavy ? Math.PI : -Math.PI / 3 + (i - 1) * (2 * Math.PI / 3) / Math.max(1, nOut - 2));
        const dist = (heavy ? 45 : kind === "fission" && i < 2 ? 95 : 140) * eb;
        g.setAttribute("transform", `translate(${(cx + Math.cos(ang) * dist).toFixed(1)} ${(cy + Math.sin(ang) * dist * 0.75).toFixed(1)})`);
        g.style.opacity = t >= tf ? "1" : "0";
      });
      if (qtxt.current) {
        const k = Math.min(1, Math.max(0, (t - tf) / 0.9));
        qtxt.current.textContent = t >= tf && Q !== null ? (Q >= 0 ? "+ " : "− ") + fmtMeV(Math.abs(Q) * k, lang) + " MeV" : "";
      }
      if (t < tf + 1.6) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="cq-rx-svg" role="img" dir="ltr" aria-label={inIds.map(nucLabel).join(" + ") + " → " + outIds.map(nucLabel).join(" + ")}>
      <defs>
        <radialGradient id="rx-p" cx="36%" cy="32%" r="72%"><stop offset="0%" stopColor="#FFC2B6" /><stop offset="45%" stopColor="#E85A47" /><stop offset="100%" stopColor="#7A2014" /></radialGradient>
        <radialGradient id="rx-n" cx="36%" cy="32%" r="72%"><stop offset="0%" stopColor="#EEF3FB" /><stop offset="45%" stopColor="#8C9AB4" /><stop offset="100%" stopColor="#36425A" /></radialGradient>
        <radialGradient id="rx-f"><stop offset="0%" stopColor="#FFF6D8" /><stop offset="45%" stopColor="#E8C778" stopOpacity="0.6" /><stop offset="100%" stopColor="#E8C778" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x="0" y="0" width={W} height={H} rx="12" className="cq-rx-bg" />
      {inIds.map((id, i) => (
        <g key={"i" + i + run} ref={(el) => { gIn.current[i] = el; }} transform={`translate(${cx + (inIds.length === 1 ? 0 : -130 + (260 * i) / (inIds.length - 1))} ${cy})`}>
          <Particle id={id} />
          <text y={clusterR(id) + 13} textAnchor="middle" className="cq-rx-lbl">{nucLabel(id)}</text>
        </g>
      ))}
      <circle ref={flash} cx={cx} cy={cy} r="70" fill="url(#rx-f)" opacity="0" />
      <circle ref={ring} cx={cx} cy={cy} r="8" fill="none" stroke="#FFE3A3" strokeWidth="2.5" opacity="0" />
      <g ref={sparks} opacity="0" transform={`translate(${cx} ${cy}) scale(0.1)`}>
        {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 2 * Math.PI + (i % 2) * 0.2, r1 = 10 + (i % 3) * 3, r2 = 26 + (i % 4) * 6;
          return <line key={i} x1={(Math.cos(a) * r1).toFixed(1)} y1={(Math.sin(a) * r1).toFixed(1)} x2={(Math.cos(a) * r2).toFixed(1)} y2={(Math.sin(a) * r2).toFixed(1)} stroke={i % 3 ? "#FFD27A" : "#FFF6D8"} strokeWidth="2" strokeLinecap="round" />; })}
      </g>
      {outIds.map((id, i) => (
        <g key={"o" + i + run} ref={(el) => { gOut.current[i] = el; }} transform={`translate(${cx} ${cy})`} style={{ opacity: 0 }}>
          <Particle id={id} />
          <text y={clusterR(id) + 13} textAnchor="middle" className="cq-rx-lbl">{nucLabel(id)}</text>
        </g>
      ))}
      <text ref={qtxt} x={cx} y={H - 12} textAnchor="middle" className="cq-rx-q" />
    </svg>
  );
}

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
  H: { fr: "blanc", en: "white", ar: "أبيض" }, C: { fr: "gris foncé (parfois noir)", en: "dark grey (sometimes black)", ar: "رمادي داكن (أحيانًا أسود)" },
  N: { fr: "bleu", en: "blue", ar: "أزرق" }, O: { fr: "rouge", en: "red", ar: "أحمر" }, S: { fr: "jaune", en: "yellow", ar: "أصفر" },
  P: { fr: "orange", en: "orange", ar: "برتقالي" }, F: { fr: "vert clair", en: "light green", ar: "أخضر فاتح" }, Cl: { fr: "vert", en: "green", ar: "أخضر" },
  Br: { fr: "rouge brun", en: "brownish red", ar: "أحمر بنّي" }, I: { fr: "violet", en: "violet", ar: "بنفسجي" },
};
/* ===================== Carnet de découvertes (sans limite, gardé sur l'appareil) ===================== */
const CARNET_KEY = "cq:carnet";
function carnetLoad() { try { const c = JSON.parse(localStorage.getItem(CARNET_KEY)); if (c && c.mols && c.nucs) return c; } catch (e) {} return { mols: [], nucs: [] }; }
function carnetAdd(kind, entry) {
  const c = carnetLoad();
  if (c[kind].some((x) => x.k === entry.k)) return false;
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
          <p className="cq-links-intro">{kind === "mols" ? L.cnMolIntro.replace("{n}", nNew) : L.cnNucIntro.replace("{n}", nNew)}</p>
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
const symZ = (sy) => ELEMENTS.findIndex((e) => e[0] === sy) + 1;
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
  const B = st.B || 0, dm = B / 931.494;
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
const KEV_PER_K = 8.617e-8;
function barrierPhys(z1, a1, z2, a2) {
  const R = 1.25 * (Math.cbrt(a1) + Math.cbrt(a2));          // fm : contact des deux noyaux
  const Vc = (1440 * z1 * z2) / R;                            // keV (1,44 MeV·fm)
  const mr = ((a1 * a2) / (a1 + a2)) * 931494;               // keV
  const EG = 2 * mr * Math.pow((Math.PI * z1 * z2) / 137.036, 2);   // énergie de Gamow (keV)
  const P = (E) => {
    if (E >= Vc) return 1;
    const x = E / Vc;
    return Math.exp(-Math.sqrt(EG / E) * (2 / Math.PI) * (Math.acos(Math.sqrt(x)) - Math.sqrt(x * (1 - x))));
  };
  const Pgas = (kT) => {   // moyenne sur la distribution de Maxwell-Boltzmann
    let s = 0, w = 0; const M = 600, Emax = 40 * kT;
    for (let i = 1; i <= M; i++) { const E = (i / M) * Emax, f = Math.sqrt(E) * Math.exp(-E / kT); s += f * P(E); w += f; }
    return s / w;
  };
  return { R, Vc, EG, P, Pgas, turn: (E) => (1440 * z1 * z2) / E };
}
function fmtProb(p, lang) {
  if (p >= 0.995) return "≈ 1";
  if (p >= 0.01) return (Math.round(p * 1000) / 10).toString().replace(".", lang === "en" ? "." : ",") + " %";
  if (p <= 0) return "0";
  const e = Math.floor(Math.log10(p)), m = p / Math.pow(10, e);
  return `${m.toFixed(1).replace(".", lang === "en" ? "." : ",")} × 10${e < 0 ? "⁻" : ""}${SUPN(Math.abs(e))}`;
}
function fmtBig(x, lang) {
  if (x < 1e4) return Math.round(x).toLocaleString(lang === "ar" ? "en" : lang).replace(/,/g, lang === "en" ? "," : " ");
  const e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e);
  return `${m.toFixed(1).replace(".", lang === "en" ? "." : ",")} × 10${SUPN(e)}`;
}
const BC_PRESETS = [["bcSun", 15.7e6], ["bcGiant", 1e8], ["bcIter", 1.5e8], ["bcLab", 0]];

function BarrierLab({ L, lang, a, b, onFuse, triple, pp }) {
  const ph = useMemo(() => barrierPhys(a.z, a.z + a.n, b.z, b.z + b.n), [a.z, a.n, b.z, b.n]);
  const [v, setV] = useState(() => Math.round((Math.log10(10) / 3.5) * 1000));   // curseur logarithmique
  const E = Math.pow(10, (v / 1000) * 3.5);     // keV, de 1 à ~3 000
  const T = E / KEV_PER_K;
  const P = ph.P(E), Pg = useMemo(() => ph.Pgas(E), [ph, E]);
  const [res, setRes] = useState(null);       // "fuse" | "bounce" | "over"
  const [stats, setStats] = useState(null);
  const [anim, setAnim] = useState(0);
  const projRef = useRef(null), burstRef = useRef(null), outcome = useRef(null);
  // géométrie du diagramme
  const W = 340, H = 168, X0 = 34, X1 = 330, Y0 = 138, Y1 = 22;
  const rt = Math.min(ph.turn(E), 1e6);
  const rMax = Math.max(4.5 * ph.R, Math.min(rt * 1.2, 12 * ph.R));
  const vTop = ph.Vc * 1.18;
  const xr = (r) => X0 + ((X1 - X0) * Math.min(r, rMax)) / rMax;
  const yv = (vk) => Y0 - ((Y0 - Y1) * Math.max(0, Math.min(vk, vTop))) / vTop;
  let path = `M${xr(ph.R).toFixed(1)} ${(Y0 + 18).toFixed(1)} L${xr(ph.R).toFixed(1)} ${yv(ph.Vc).toFixed(1)}`;
  for (let i = 1; i <= 60; i++) { const r = ph.R + ((rMax - ph.R) * i) / 60; path += ` L${xr(r).toFixed(1)} ${yv((1440 * a.z * b.z) / r).toFixed(1)}`; }
  const yE = yv(E), xT = xr(Math.max(rt, ph.R));
  const tFmt = T >= 1e9 ? L.bcGK.replace("{x}", (T / 1e9).toPrecision(3).replace(".", lang === "en" ? "." : ",")) : L.bcMK.replace("{x}", (T / 1e6).toPrecision(3).replace(".", lang === "en" ? "." : ","));
  const eFmt = E >= 1000 ? (E / 1000).toFixed(2).replace(".", lang === "en" ? "." : ",") + " MeV" : (E >= 10 ? E.toFixed(0) : E.toFixed(1)).replace(".", lang === "en" ? "." : ",") + " keV";

  // animation : le projectile approche, ralentit, puis rebondit ou franchit la barrière
  useEffect(() => {
    if (!anim) return;
    let raf; const t0 = performance.now();
    const fuse = outcome.current !== "bounce";
    const xStart = X1 - 6, xTurn = fuse ? xr(ph.R) + 4 : xT + 6, xEnd = xr(ph.R) + 2;
    const tick = (now) => {
      const t = (now - t0) / 1000, g = projRef.current, bu = burstRef.current;
      let x;
      if (t < 1.1) { const k = t / 1.1; x = xStart + (xTurn - xStart) * (1 - Math.pow(1 - k, 2)); }
      else if (!fuse) { const k = Math.min(1, (t - 1.1) / 1.1); x = xTurn + (xStart - xTurn) * k * k; }
      else x = xEnd;
      if (g) { g.setAttribute("transform", `translate(${x.toFixed(1)} ${(Y0 + 10).toFixed(1)})`); g.style.opacity = fuse && t > 1.25 ? "0" : "1"; }
      if (bu) {
        const k = fuse ? Math.max(0, (t - 1.1) / 0.9) : 0;
        bu.setAttribute("opacity", k > 0 && k < 1 ? (1 - k).toFixed(2) : "0");
        bu.setAttribute("transform", `translate(${xr(0).toFixed(1)} ${(Y0 + 10).toFixed(1)}) scale(${(0.3 + k * 2.2).toFixed(2)})`);
      }
      if (t < 2.3) raf = requestAnimationFrame(tick);
      else { setRes(outcome.current); if (fuse) onFuse(); }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [anim]);
  const collide = () => {
    outcome.current = E >= ph.Vc ? "over" : Math.random() < P ? "fuse" : "bounce";
    setRes(null); setAnim((x) => x + 1);
  };
  const thousand = () => {
    const n = 1000, Pc = E >= ph.Vc ? 1 : Pg, lam = n * Pc;   // énergies tirées au hasard dans le gaz (Maxwell-Boltzmann)
    let k;
    if (lam > 30) k = Math.max(0, Math.round(lam + Math.sqrt(lam * (1 - Pc)) * (Math.random() + Math.random() + Math.random() - 1.5) * 1.4));
    else { let p = Math.exp(-lam), c = p, u = Math.random(); k = 0; while (u > c && k < 1000) { k++; p *= lam / k; c += p; } }
    setStats({ k: Math.min(n, k), n });
  };
  const setT = (TK) => setV(Math.max(0, Math.min(1000, Math.round((Math.log10(TK * KEV_PER_K) / 3.5) * 1000))));
  return (
    <div className="cq-bc">
      <h4 className="cq-bc-h">{L.bcTitle}</h4>
      <p className="cq-nz-txt">{L.bcForces}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="cq-bc-svg" role="img" aria-label={L.bcGraph} dir="ltr">
        <defs>
          <radialGradient id="rx-p" cx="36%" cy="32%" r="72%"><stop offset="0%" stopColor="#FFC2B6" /><stop offset="45%" stopColor="#E85A47" /><stop offset="100%" stopColor="#7A2014" /></radialGradient>
          <radialGradient id="rx-n" cx="36%" cy="32%" r="72%"><stop offset="0%" stopColor="#EEF3FB" /><stop offset="45%" stopColor="#8C9AB4" /><stop offset="100%" stopColor="#36425A" /></radialGradient>
          <radialGradient id="bc-burst"><stop offset="0%" stopColor="#FFF6D8" /><stop offset="40%" stopColor="#FFD27A" stopOpacity="0.8" /><stop offset="100%" stopColor="#E8C778" stopOpacity="0" /></radialGradient>
        </defs>
        <rect x="0" y="0" width={W} height={H} rx="12" className="cq-rx-bg" />
        <line x1={X0} y1={Y0} x2={X1} y2={Y0} className="cq-bc-ax" />
        <line x1={X0} y1={Y1 - 8} x2={X0} y2={Y0 + 20} className="cq-bc-ax" />
        {E < ph.Vc && rt > ph.R && <rect x={xr(ph.R)} y={yE} width={Math.max(0, xT - xr(ph.R))} height={Math.max(0, Y0 - yE)} className="cq-bc-tun" />}
        <path d={path} className="cq-bc-curve" />
        <line x1={X0} y1={yE} x2={X1} y2={yE} className="cq-bc-e" />
        <text x={(X0 + X1) / 2 + 20} y={yE - 4} textAnchor="middle" className="cq-bc-t cq-bc-te">E = {eFmt}</text>
        <text x={xr(ph.R) + 4} y={yv(ph.Vc) - 4} className="cq-bc-t cq-bc-tb">{L.bcBarrierShort} ≈ {fmtMeV(ph.Vc / 1000, lang)} MeV</text>
        {E < ph.Vc && rt < rMax * 1.001 && <text x={Math.min(xT + 3, X1 - 60)} y={Y0 - 6} className="cq-bc-t">{L.bcTurn}</text>}
        {E < ph.Vc && rt > rMax && <text x={X1 - 22} y={Y0 + 15} textAnchor="end" className="cq-bc-t cq-bc-te">{L.bcTurn} → {fmtBig(rt, lang)} fm</text>}
        <text x={X0 + 3} y={Y0 + 27} className="cq-bc-t">{L.bcStrong}</text>
        <text x={X1} y={Y0 + 26} textAnchor="end" className="cq-bc-t cq-bc-dim">{L.bcAxisR}</text>
        <g transform={`translate(${xr(0)} ${Y0 + 10})`}><Particle id={a.id} /></g>
        <g ref={burstRef} opacity="0"><circle r="26" fill="url(#bc-burst)" /></g>
        <g ref={projRef} transform={`translate(${X1 - 6} ${Y0 + 10})`}><Particle id={b.id} /></g>
      </svg>
      <label className="cq-bc-sl">
        <span>{L.bcEnergy}{lang === "fr" ? " :" : ":"} <b dir="ltr">{eFmt}</b> <span className="cq-bc-dim">({L.bcTemp} {tFmt})</span></span>
        <input type="range" min="0" max="1000" value={v} onChange={(e) => { setV(+e.target.value); setRes(null); setStats(null); }} aria-label={L.bcEnergy} />
      </label>
      <div className="cq-rx-row">
        {BC_PRESETS.map(([k, TK]) => (
          <button key={k} type="button" className="cq-orb-btn" onClick={() => { setT(TK || ph.Vc * 1.3 / KEV_PER_K); setRes(null); setStats(null); }}>{L[k]}</button>
        ))}
      </div>
      <p className="cq-nz-txt"><b>{L.bcProb}{lang === "fr" ? " :" : ":"}</b> <span dir="ltr">{E >= ph.Vc ? L.bcAbove : fmtProb(P, lang)}</span></p>
      {E < ph.Vc && <p className="cq-nz-txt">{L.bcGas.replace("{n}", fmtBig(1 / Math.max(Pg, 1e-300), lang))}</p>}
      <div className="cq-rx-row">
        <button type="button" className="cq-lab-go" onClick={collide}>▶ {L.bcCollide}</button>
        <button type="button" className="cq-anim-btn" onClick={thousand}>{L.bc1000}</button>
      </div>
      {res && <p className={"cq-mol-status " + (res === "bounce" ? "hyp" : "ok")} aria-live="polite">{res === "bounce" ? L.bcResBounce : res === "over" ? L.bcResOver : L.bcResFuse}</p>}
      {stats && <p className="cq-nz-txt" aria-live="polite">{L.bcStats.replace("{k}", stats.k).replace("{n}", stats.n)}</p>}
      {pp && <p className="cq-nz-txt cq-rx-note">{L.bcPP}</p>}
      {triple && <p className="cq-nz-txt cq-rx-note">{L.bcTriple}</p>}
      <p className="cq-nz-txt">{L.bcCollisionNote}</p>
      <p className="cq-nrg-src">{L.bcModel}</p>
    </div>
  );
}

/* ===================== Réaction en chaîne (fission) ===================== */
// Modèle pédagogique par générations : chaque neutron s'échappe (fuite), est capturé par les barres de
// contrôle, est absorbé sans fission, ou provoque une nouvelle fission qui libère 2 ou 3 neutrons.
const CH_FUEL = { u235: { nu: 2.43, pf: 1 }, pu239: { nu: 2.87, pf: 0.92 } };
const CH_MOD = { none: 0.24, water: 0.62, graphite: 0.58 };   // probabilité de fission d'un neutron resté dans le cœur
function chainProbs(p) {
  const PL = 0.55 / (1 + 1.6 * p.size);           // fuite : d'autant plus faible que le système est grand
  const PR = 0.5 * p.rods;                         // capture par les barres de contrôle
  const PF = CH_MOD[p.mod] * CH_FUEL[p.fuel].pf;   // fission parmi les neutrons restants
  const pFis = (1 - PL) * (1 - PR) * PF;
  return { PL, PR, PF, pFis, nu: CH_FUEL[p.fuel].nu, k: CH_FUEL[p.fuel].nu * pFis };
}
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
function binom(n, p) {
  if (n <= 0 || p <= 0) return 0;
  if (p >= 1) return n;
  if (n < 400) { let k = 0; for (let i = 0; i < n; i++) if (Math.random() < p) k++; return k; }
  return Math.max(0, Math.min(n, Math.round(n * p + Math.sqrt(n * p * (1 - p)) * gauss())));
}
// Vue globale : nombre de fissions par génération, à partir de 100 fissions
function chainRun(pr) {
  const F = [100], G = 24, CAP = 1e9; let tot = 100;
  for (let g = 1; g <= G; g++) {
    const f = F[g - 1];
    if (f === 0 || f >= CAP) break;
    const n = 2 * f + binom(f, pr.nu - 2);   // neutrons libérés
    const nf = binom(n, pr.pFis);
    F.push(Math.min(nf, CAP)); tot += Math.min(nf, CAP);
  }
  return { F, tot };
}
// Vue microscopique : arbre d'une chaîne qui part d'une seule fission
function chainTree(pr, G, MAXROW) {
  const rows = [[{ id: 0, parent: -1, out: [] }]];
  let id = 1;
  for (let g = 0; g < G; g++) {
    const next = [];
    rows[g].forEach((nd) => {
      if (nd.cut) return;
      const nu = Math.random() < pr.nu - 2 ? 3 : 2;
      for (let k = 0; k < nu; k++) {
        const r = Math.random();
        let t;
        if (r < pr.PL) t = "leak";
        else if (r < pr.PL + (1 - pr.PL) * pr.PR) t = "cap";
        else if (r < pr.PL + (1 - pr.PL) * pr.PR + (1 - pr.PL) * (1 - pr.PR) * pr.PF) t = "fis";
        else t = "abs";
        if (t === "fis" && g + 1 < G) {
          const child = { id: id++, parent: nd.id, out: [], cut: next.length >= MAXROW };
          next.push(child); nd.out.push({ t, child: child.id });
        } else nd.out.push({ t });
      }
    });
    if (!next.length) break;
    rows.push(next);
  }
  return rows;
}
const CH_PRESETS = [["chSub", { size: 1, mod: "water", rods: 0.62, fuel: "u235" }], ["chCrit", { size: 1, mod: "water", rods: 0.31, fuel: "u235" }],
  ["chSuper", { size: 1, mod: "water", rods: 0, fuel: "u235" }]];
function fmtSci(x, lang) {
  if (x >= 1e4) return fmtBig(x, lang);
  if (x >= 0.01) return Number(x.toPrecision(3)).toString().replace(".", lang === "en" ? "." : ",");
  const e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e);
  return `${m.toFixed(1).replace(".", lang === "en" ? "." : ",")} × 10⁻${SUPN(-e)}`;
}
const regimeOf = (k) => (k < 0.97 ? "sub" : k <= 1.03 ? "crit" : "super");

function ChainLab({ L, lang }) {
  const [par, setPar] = useState({ size: 1, mod: "water", rods: 0.31, fuel: "u235" });
  const pr = useMemo(() => chainProbs(par), [par]);
  const [seed, setSeed] = useState(0);
  const run = useMemo(() => chainRun(pr), [pr, seed]);
  const [tseed, setTseed] = useState(0);
  const tree = useMemo(() => chainTree(pr, 6, 26), [pr, seed, tseed]);
  const [shown, setShown] = useState(0);        // générations affichées
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [pred, setPred] = useState(null);
  const [ghosts, setGhosts] = useState([]);
  const [sel, setSel] = useState(null);
  const nGen = run.F.length - 1;
  const done = shown >= nGen;
  useEffect(() => { setShown(0); setPlaying(false); setSel(null); }, [run]);
  useEffect(() => {
    if (!playing) return;
    if (shown >= nGen) { setPlaying(false); return; }
    const t = setTimeout(() => setShown((s) => s + 1), 750 / speed);
    return () => clearTimeout(t);
  }, [playing, shown, speed, nGen]);
  const fm = (x, d) => x.toFixed(d).replace(".", lang === "en" ? "." : ",");
  const big = (x) => (x < 1e4 ? Math.round(x).toLocaleString(lang === "ar" ? "en" : lang).replace(/,/g, lang === "en" ? "," : " ") : fmtBig(x, lang));
  const reg = regimeOf(pr.k);
  const Fs = run.F.slice(0, shown + 1);
  const last = Fs[Fs.length - 1];
  const totShown = Fs.reduce((a, b) => a + b, 0);
  const outcome = !done ? null : run.F[nGen] < 50 ? "dies" : run.F[nGen] > 200 ? "grows" : "steady";
  const setP = (o) => { setPar((p) => ({ ...p, ...o })); setPred(null); };

  // --- graphique (échelle logarithmique) ---
  const GW = 340, GH = 160, gx0 = 34, gx1 = 330, gy0 = 136, gy1 = 12, GMAX = 24;
  const gx = (g) => gx0 + ((gx1 - gx0) * g) / GMAX, gy = (v) => gy0 - ((gy0 - gy1) * Math.log10(Math.max(1, v))) / 9;
  const pathOf = (F) => F.map((v, g) => `${g ? "L" : "M"}${gx(g).toFixed(1)} ${(v === 0 ? gy0 + 8 : gy(v)).toFixed(1)}`).join(" ");
  // --- arbre ---
  const TW = 340, rowH = 46, TH = 22 + rowH * Math.max(1, Math.min(tree.length, shown + 1));
  const pos = {};
  tree.forEach((row, g) => row.forEach((nd, i) => { pos[nd.id] = { x: 14 + ((TW - 28) * (i + 0.5)) / row.length, y: 16 + g * rowH }; }));
  const lineage = new Set();
  if (sel !== null) { let cur = sel; const par0 = {}; tree.forEach((row) => row.forEach((nd) => { par0[nd.id] = nd.parent; })); while (cur !== undefined && cur >= 0) { lineage.add(cur); cur = par0[cur]; } }
  const selGen = sel === null ? -1 : tree.findIndex((row) => row.some((nd) => nd.id === sel));

  return (
    <div className="cq-ch">
      <p className="cq-lab-intro">{L.chIntro}</p>
      <div className="cq-rx-row"><span className="cq-orb-lab">{L.chScen}</span>
        {CH_PRESETS.map(([k, o]) => (
          <button key={k} type="button" className="cq-orb-btn" onClick={() => setP(o)}>{L[k]}</button>
        ))}
      </div>
      <div className="cq-ch-params">
        <label className="cq-bc-sl"><span>{L.chFuel}</span>
          <select value={par.fuel} onChange={(e) => setP({ fuel: e.target.value })}>
            <option value="u235">²³⁵U</option><option value="pu239">²³⁹Pu</option>
          </select></label>
        <label className="cq-bc-sl"><span>{L.chMod}</span>
          <select value={par.mod} onChange={(e) => setP({ mod: e.target.value })}>
            <option value="water">{L.chModWater}</option><option value="graphite">{L.chModGraph}</option><option value="none">{L.chModNone}</option>
          </select></label>
        <label className="cq-bc-sl"><span>{L.chSize} : <b dir="ltr">{fm(par.size, 1)}</b></span>
          <input type="range" min="0.3" max="2" step="0.1" value={par.size} onChange={(e) => setP({ size: +e.target.value })} aria-label={L.chSize} /></label>
        <label className="cq-bc-sl"><span>{L.chRods} : <b dir="ltr">{Math.round(par.rods * 100)} %</b></span>
          <input type="range" min="0" max="1" step="0.01" value={par.rods} onChange={(e) => setP({ rods: +e.target.value })} aria-label={L.chRods} /></label>
      </div>
      <div className={"cq-ch-k cq-ch-" + reg}>
        <b dir="ltr">k ≈ {fm(pr.k, 2)}</b> <span>{L["chReg_" + reg]}</span>
      </div>
      <p className="cq-nz-txt">{L.chKdef}</p>
      <div className="cq-ch-bars" dir="ltr" aria-label={L.chFate}>
        {[["fis", pr.pFis], ["leak", pr.PL], ["cap", (1 - pr.PL) * pr.PR], ["abs", (1 - pr.PL) * (1 - pr.PR) * (1 - pr.PF)]].map(([t, v]) => (
          <i key={t} className={"cq-ch-b-" + t} style={{ width: `${(v * 100).toFixed(1)}%` }} title={L["chT_" + t]} />
        ))}
      </div>
      <p className="cq-ch-legend">{[["fis", pr.pFis], ["leak", pr.PL], ["cap", (1 - pr.PL) * pr.PR], ["abs", (1 - pr.PL) * (1 - pr.PR) * (1 - pr.PF)]].map(([t, v]) => (
        <span key={t}><i className={"cq-ch-dot cq-ch-b-" + t} />{L["chT_" + t]} <b dir="ltr">{Math.round(v * 100)} %</b></span>
      ))}</p>

      {!done && shown === 0 && (
        <div className="cq-ch-pred">
          <p><b>{L.chPredQ}</b></p>
          <div className="cq-rx-row">
            {["dies", "steady", "grows"].map((o) => (
              <button key={o} type="button" className={"cq-orb-btn" + (pred === o ? " on" : "")} aria-pressed={pred === o} onClick={() => setPred(o)}>{L["chOut_" + o]}</button>
            ))}
          </div>
        </div>
      )}
      <div className="cq-rx-row cq-ch-ctl">
        <button type="button" className="cq-lab-go" onClick={() => { if (done) { setSeed((s) => s + 1); setTimeout(() => setPlaying(true), 30); } else setPlaying((p) => !p); }}>
          {playing ? "❚❚ " + L.chPause : done ? "↻ " + L.chAgain : "▶ " + (shown ? L.chResume : L.chStart)}
        </button>
        <button type="button" className="cq-anim-btn" disabled={done || playing} onClick={() => setShown((s) => Math.min(nGen, s + 1))}>+1 {L.chGenShort}</button>
        <button type="button" className="cq-anim-btn" onClick={() => { setSeed((s) => s + 1); }}>{L.chReset}</button>
        {[0.5, 1, 2].map((v) => (
          <button key={v} type="button" className={"cq-orb-btn" + (speed === v ? " on" : "")} onClick={() => setSpeed(v)}>×{String(v).replace(".", lang === "en" ? "." : ",")}</button>
        ))}
      </div>

      <h4 className="cq-bc-h">{L.chTreeH}</h4>
      <p className="cq-rx-hint">{L.chTreeHint}</p>
      <svg viewBox={`0 0 ${TW} ${TH}`} className="cq-ch-tree" role="img" aria-label={L.chTreeH} dir="ltr">
        <rect x="0" y="0" width={TW} height={TH} rx="12" className="cq-rx-bg" />
        {tree.slice(0, shown + 1).map((row, g) => row.map((nd) => {
          const p = pos[nd.id];
          return nd.out.map((o, k) => {
            const n = nd.out.length;
            if (o.child !== undefined && g + 1 <= shown && pos[o.child]) {
              const c = pos[o.child];
              return <line key={nd.id + "-" + k} x1={p.x} y1={p.y} x2={c.x} y2={c.y} className={"cq-ch-edge" + (lineage.has(o.child) ? " on" : "")} />;
            }
            if (g + 1 > shown && o.t === "fis") return null;
            const ex = p.x + Math.sin((k - (n - 1) / 2) * 0.8) * 13, ey = p.y + 15;
            return (
              <g key={nd.id + "-" + k} className={"cq-ch-o cq-ch-o-" + o.t}>
                <line x1={p.x} y1={p.y} x2={ex} y2={ey} />
                {o.t === "cap" ? <rect x={ex - 3} y={ey - 1} width="6" height="2.6" /> : <circle cx={ex} cy={ey} r={o.t === "fis" ? 2.6 : 2} />}
              </g>
            );
          });
        }))}
        {tree.slice(0, shown + 1).map((row) => row.map((nd) => {
          const p = pos[nd.id];
          return (
            <g key={"n" + nd.id} className={"cq-ch-node" + (lineage.has(nd.id) ? " on" : "")} onClick={() => setSel(sel === nd.id ? null : nd.id)} role="button" aria-label={L.chFollow}>
              <circle cx={p.x} cy={p.y} r="9" className="cq-ch-hit" />
              <circle cx={p.x} cy={p.y} r={row.length > 16 ? 3.6 : 5} className="cq-ch-nuc" />
            </g>
          );
        }))}
        {tree.slice(0, shown + 1).map((row, g) => <text key={"g" + g} x={TW - 6} y={16 + g * rowH + 4} textAnchor="end" className="cq-bc-t cq-bc-dim">{g + 1}</text>)}
      </svg>
      <p className="cq-ch-legend">
        <span><i className="cq-ch-dot cq-ch-b-fis" />{L.chT_fis}</span><span><i className="cq-ch-dot cq-ch-b-leak" />{L.chT_leak}</span>
        <span><i className="cq-ch-dot cq-ch-b-cap" />{L.chT_cap}</span><span><i className="cq-ch-dot cq-ch-b-abs" />{L.chT_abs}</span>
      </p>
      {sel !== null && <p className="cq-nb-msg">{L.chFollowTxt.replace("{g}", selGen + 1)}</p>}
      {done && tree.length < 6 && <p className="cq-nz-txt">{L.chTreeDied}</p>}
      <div className="cq-rx-row"><button type="button" className="cq-anim-btn" onClick={() => { setTseed((t) => t + 1); setSel(null); }}>↻ {L.chOtherTree}</button></div>

      <h4 className="cq-bc-h">{L.chGraphH}</h4>
      <svg viewBox={`0 0 ${GW} ${GH + 14}`} className="cq-bc-svg" role="img" aria-label={L.chGraphH} dir="ltr">
        <rect x="0" y="0" width={GW} height={GH + 14} rx="12" className="cq-rx-bg" />
        {[0, 3, 6, 9].map((e) => (
          <g key={e}><line x1={gx0} y1={gy(Math.pow(10, e))} x2={gx1} y2={gy(Math.pow(10, e))} className="cq-ch-grid" />
            <text x={gx0 - 4} y={gy(Math.pow(10, e)) + 3} textAnchor="end" className="cq-bc-t cq-bc-dim">10{SUPN(e)}</text></g>
        ))}
        <line x1={gx0} y1={gy(100)} x2={gx1} y2={gy(100)} className="cq-ch-ref" />
        {ghosts.map((gh, i) => <path key={i} d={pathOf(gh.F)} className="cq-ch-ghost" style={{ stroke: ["#9aa6c2", "#7fb3c9", "#b59ac9"][i] }} />)}
        {ghosts.map((gh, i) => <text key={"t" + i} x={gx(Math.min(GMAX, gh.F.length - 1)) - 2} y={(gh.F[gh.F.length - 1] === 0 ? gy0 + 8 : gy(gh.F[gh.F.length - 1])) - 4} textAnchor="end" className="cq-bc-t cq-bc-dim">k={fm(gh.k, 2)}</text>)}
        <path d={pathOf(Fs)} className={"cq-ch-line cq-ch-l-" + reg} />
        {Fs.map((v, g) => <circle key={g} cx={gx(g)} cy={v === 0 ? gy0 + 8 : gy(v)} r="2.4" className={"cq-ch-pt cq-ch-l-" + reg} />)}
        {[0, 6, 12, 18, 24].map((g) => <text key={g} x={gx(g)} y={GH + 8} textAnchor="middle" className="cq-bc-t cq-bc-dim">{g}</text>)}
      </svg>
      <p className="cq-rx-hint">{L.chGraphHint}</p>
      <div className="cq-mol-tiles" dir="ltr">
        <span><b>{shown}</b><i>{L.chGen}</i></span>
        <span><b>{big(last)}</b><i>{L.chFisGen}</i></span>
        <span><b>{big(totShown)}</b><i>{L.chFisTot}</i></span>
        <span><b>{fmtBig(totShown * 200, lang)} MeV</b><i>{L.chEnergy} (≈ {fmtSci(totShown * 200 * 1.602e-13, lang)} J)</i></span>
      </div>
      <div className="cq-rx-row">
        <button type="button" className="cq-anim-btn" disabled={!done} onClick={() => setGhosts((g) => [...g.slice(-2), { F: run.F, k: pr.k }])}>{L.chKeep}</button>
        {ghosts.length > 0 && <button type="button" className="cq-anim-btn" onClick={() => setGhosts([])}>{L.chClear}</button>}
      </div>
      {outcome && (
        <div className={"cq-mol-status " + (outcome === "grows" ? "bad" : outcome === "steady" ? "ok" : "hyp")} aria-live="polite">
          {L["chRes_" + outcome]}{pred ? " " + (pred === outcome ? L.chPredOk : L.chPredNo) : ""}
        </div>
      )}
      {outcome === "grows" && run.F[nGen] >= 1e9 && <p className="cq-nz-txt cq-rx-note">{L.chRunaway}</p>}
      <p className="cq-nz-txt">{L.chCond}</p>
      <p className="cq-nz-txt">{L.chDelayed}</p>
      <p className="cq-nrg-src">{L.chModel}</p>
    </div>
  );
}

/* ===================== Fission en 3D (animation pédagogique, modèle de la goutte) ===================== */
function fissionScene(ch) {
  const tg = NUC[ch.target], Z = tg.z, N = tg.n + 1, A = Z + N;         // noyau composé (après absorption du neutron)
  const jig = (p, i) => p.map((v, k) => v + Math.sin((i + 1) * (12.9898 + k * 7.31)) * 0.09);
  const base = nbCenter(A).map(jig);
  // le neutron absorbé : le nucléon le plus à gauche ; types répartis comme dans le constructeur
  let nIn = 0; base.forEach((p, i) => { if (p[0] < base[nIn][0]) nIn = i; });
  const types = new Array(A).fill("n"); let pc = 0;
  const order = base.map((_, i) => i).filter((i) => i !== nIn);
  order.forEach((i, k) => { if (Math.round(((k + 1) * Z) / (A - 1)) > pc) { types[i] = "p"; pc++; } });
  // partage : par position le long de l'axe ; les neutrons libres viennent du col, au milieu
  const [[z1, n1], [z2, n2]] = ch.out;
  const byX = (t) => base.map((_, i) => i).filter((i) => types[i] === t).sort((a, b) => base[a][0] - base[b][0]);
  const P = byX("p"), Nn = byX("n");
  const f1 = [...P.slice(0, z1), ...Nn.slice(0, n1)], f2 = [...P.slice(z1), ...Nn.slice(Nn.length - n2)], free = Nn.slice(n1, Nn.length - n2);
  const place = (ids, d) => { const slots = nbCenter(ids.length).map(jig).sort((a, b) => a[0] - b[0]); const s = [...ids].sort((a, b) => base[a][0] - base[b][0]); const o = {}; s.forEach((id, k) => { o[id] = [slots[k][0] + d, slots[k][1], slots[k][2]]; }); return o; };
  const r1 = Math.cbrt(f1.length) * 0.62, r2 = Math.cbrt(f2.length) * 0.62;
  const mk = (gap, spread) => { const o = { ...place(f1, -(r1 + gap)), ...place(f2, r2 + gap) }; free.forEach((id, k) => { const a = (k / free.length) * 2 * Math.PI + 0.6; o[id] = [0.3 * Math.cos(a * 2), Math.cos(a) * spread, Math.sin(a) * spread]; }); return base.map((_, i) => o[i]); };
  const K0 = base.map((p, i) => (i === nIn ? [p[0] - 9, p[1], p[2]] : p));
  const K1 = base;
  const K2 = base.map((p) => [p[0] * 1.55, p[1] * 0.8, p[2] * 0.8]);                         // la goutte s'allonge
  const K3 = mk(0.25, 0.6).map((p, i) => { const q = K2[i]; return [(p[0] * 2 + q[0]) / 3, p[1], p[2]]; });   // le col se resserre
  const K4 = mk(1.2, 2.5), K5 = mk(4.2, 6);                                                    // scission, puis répulsion électrique
  const keys = [[0, K0], [0.2, K1], [0.42, K2], [0.6, K3], [0.74, K4], [1, K5]];
  const atoms = types.map((t) => ({ el: t, color: t === "p" ? "#E85A47" : "#A9B4C8", vdw: 0.5, ball: 0.5, jit: 1, x: 0, y: 0, z: 0 }));
  const posAt = (t) => { let j = 0; while (j < keys.length - 2 && t > keys[j + 1][0]) j++; const [ta, Aa] = keys[j], [tb, B] = keys[j + 1]; let u = Math.max(0, Math.min(1, (t - ta) / (tb - ta))); u = j >= 4 ? 1 - (1 - u) * (1 - u) : u * u * (3 - 2 * u); return Aa.map((p, i) => [0, 1, 2].map((k) => p[k] + (B[i][k] - p[k]) * u)); };
  const fitPts = [...K0, ...mk(4.2, 6)];
  return { atoms, posAt, fitPts, A };
}
function Fission3D({ ch, L, lang, Q }) {
  const box = useRef(null), vw = useRef(null);
  const [st, setSt] = useState(() => (canWebGL() ? "loading" : "fail"));
  const scene = useMemo(() => fissionScene(ch), [ch]);
  const [t, setT] = useState(0), [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(1), [loop, setLoop] = useState(false);
  const sceneRef = useRef(scene); sceneRef.current = scene;
  const modelAt = (sc, tt) => { const P = sc.posAt(tt); return { atoms: sc.atoms.map((a, i) => ({ ...a, x: P[i][0], y: P[i][1], z: P[i][2] })), bonds: [] }; };
  useEffect(() => {
    if (st === "fail") return;
    let alive = true;
    loadCQ3D().then((lib) => {
      if (!alive || !box.current) return;
      if (!lib.supported()) { setSt("fail"); return; }
      try {
        vw.current = lib.create(box.current, { lowPower: lowPowerDevice(), onLost: () => setSt("fail"), style: "spacefill", noSelect: true, margin: 0.8 });
        vw.current.setModel(modelAt(sceneRef.current, 0), "spacefill"); vw.current.fitTo(sceneRef.current.fitPts); vw.current.setJitter(true, 0.04); setSt("ok");
      } catch (e) { setSt("fail"); }
    }).catch(() => { if (alive) setSt("fail"); });
    return () => { alive = false; if (vw.current) { try { vw.current.dispose(); } catch (e) {} vw.current = null; } };
  }, [st === "fail"]);
  useEffect(() => { if (vw.current) { vw.current.setModel(modelAt(scene, 0), "spacefill"); vw.current.fitTo(scene.fitPts); } setT(0); setPlaying(false); }, [scene]);
  useEffect(() => { if (vw.current) vw.current.updatePositions(modelAt(scene, t)); }, [t, scene, st]);
  useEffect(() => {
    if (!playing) return;
    let raf, last = performance.now();
    const tick = (now) => { const dt = (now - last) / 1000; last = now;
      setT((x) => { let n = x + (dt * speed) / 10; if (n >= 1) { if (loop) n = 0; else { n = 1; setPlaying(false); } } return n; });
      raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, loop]);
  if (st === "fail") return null;
  const marks = [{ at: 0, label: L.f3S1 }, { at: 0.2, label: L.f3S2 }, { at: 0.42, label: L.f3S3 }, { at: 0.6, label: L.f3S4 }, { at: 0.74, label: L.f3S5 }, { at: 1, label: L.f3S6 }];
  const phase = t < 0.2 ? 1 : t < 0.42 ? 2 : t < 0.6 ? 3 : t < 0.74 ? 4 : t < 1 ? 5 : 6;
  return (
    <div className="cq-gl-wrap">
      <h4 className="cq-bc-h">{L.f3H}</h4>
      <div className="cq-gl" ref={box} role="img" aria-label={L.f3H}>{st === "loading" && <div className="cq-gl-load">{L.g3Loading}</div>}</div>
      <div className="cq-gl-bar">
        <button type="button" className="cq-anim-btn" onClick={() => vw.current && vw.current.zoom(0.8)} aria-label={L.g3ZoomIn}>＋</button>
        <button type="button" className="cq-anim-btn" onClick={() => vw.current && vw.current.zoom(1.25)} aria-label={L.g3ZoomOut}>－</button>
        <button type="button" className="cq-anim-btn" onClick={() => vw.current && vw.current.reset()}>⟲ {L.g3Reset}</button>
      </div>
      <p className="cq-e3-cap" aria-live="polite"><b>{phase}.</b> {L["f3T" + phase]}{phase === 6 && Q !== null ? " " + L.f3Q.replace("{q}", fmtMeV(Q, lang)) : ""}</p>
      <AnimTimeline L={L} lang={lang} t={t} setT={setT} playing={playing} setPlaying={setPlaying} speed={speed} setSpeed={setSpeed} loop={loop} setLoop={setLoop} marks={marks} />
      <p className="cq-nrg-src">{L.f3Note}</p>
    </div>
  );
}

function ReactorBench({ L, lang, onLoad, init, onBuild }) {
  const I = init || {};
  const [tab, setTab] = useState(I.tab || "build");   // build | fusion | fission | decay
  const [picks, setPicks] = useState(I.picks || ["d", "t"]);
  const [fis, setFis] = useState(I.fis || 0);
  const [dec, setDec] = useState(I.dec || 0);
  const [run, setRun] = useState(0);
  const tx = (o) => (o ? o[lang] || o.fr : "");

  // --- calcul de la réaction choisie ---
  let inIds = [], outIds = [], Q = null, note = "", info = "", measured = true;
  if (tab === "fusion") {
    inIds = picks;
    const known = FUSION_REACTIONS.find((r) => sameSet(r.in, picks));
    if (known) {
      outIds = known.out;
      Q = known.Q !== undefined ? known.Q : outIds.reduce((s, id) => s + nucB(id), 0) - inIds.reduce((s, id) => s + nucB(id), 0);
      measured = [...inIds, ...outIds].every(nucMeasured);
      info = L["rx_" + known.key] || "";
    } else if (picks.length >= 2) {
      const z = picks.reduce((s, id) => s + (NUC[id].z || 0), 0), n = picks.reduce((s, id) => s + (NUC[id].n || 0), 0);
      if (z < 1) { note = L.rxUnbound; } else {
        const key = "cmp" + z + "_" + n;
        NUC[key] = { z, n };
        const Bc = bindingOf(z, n).B;
        if (Bc <= 0) { note = L.rxUnbound; } else {
          outIds = [key];
          Q = Bc - inIds.reduce((s, id) => s + nucB(id), 0);
          measured = false;
          note = Q < 0 ? L.rxEndo : L.rxHypo;
        }
      }
    }
  } else if (tab === "fission") {
    const ch = FISSION_CHANNELS[fis];
    const f1 = "frag" + ch.out[0].join("_"), f2 = "frag" + ch.out[1].join("_");
    NUC[f1] = { z: ch.out[0][0], n: ch.out[0][1] }; NUC[f2] = { z: ch.out[1][0], n: ch.out[1][1] };
    inIds = ["n", ch.target];
    outIds = [f1, f2, ...Array(ch.nOut).fill("n")];
    Q = nucB(f1) + nucB(f2) - nucB(ch.target);
    measured = false;
    info = L.rxFission;
  } else {
    const [z, n, mode, key] = DECAYS[dec];
    const pid = "dp" + z + "_" + n, dd = DECAY_DAUGHTER[mode];
    const did = "dd" + (z + dd[0]) + "_" + (n + dd[1]);
    NUC[pid] = { z, n }; NUC[did] = { z: z + dd[0], n: n + dd[1] };
    inIds = [pid];
    outIds = mode === "alpha" ? [did, "he4"] : mode === "bminus" ? [did, "e-", "anu"] : [did, "e+", "nu"];
    Q = null;
    info = L["dec_" + mode];
    note = L["use_" + key] || "";
  }
  const hl = tab === "decay" ? HALF_LIFE[DECAYS[dec][0] + "-" + (DECAYS[dec][0] + DECAYS[dec][1])] : null;
  const addPick = (id) => { if (picks.length < 3) { setPicks([...picks, id]); setRun(0); } };
  const delPick = (i) => { setPicks(picks.filter((_, k) => k !== i)); setRun(0); };
  // écriture compacte : « n + n + n » devient « 3 n »
  const side = (ids) => { const out = []; ids.map(nucLabel).forEach((l) => { const last = out[out.length - 1]; if (last && last.l === l) last.k++; else out.push({ l, k: 1 }); }); return out.map((o) => (o.k > 1 ? o.k + " " : "") + o.l).join(" + "); };
  let eq = side(inIds) + "  →  " + (outIds.length ? side(outIds) : "?");
  if (tab === "fission") {   // noyau composé excité : n + ²³⁵U → ²³⁶U* → …
    const tk = NUC[FISSION_CHANNELS[fis].target];
    eq = side(inIds) + "  →  " + SUPN(tk.z + tk.n + 1) + ELEMENTS[tk.z - 1][0] + "*  →  " + side(outIds);
  }
  // fusion : barrière électrique entre noyaux chargés (pas de fusion automatique)
  const charged = picks.filter((id) => NUC[id] && !NUC[id].lep && NUC[id].z >= 1);
  const hasNeutron = picks.some((id) => id === "n");
  const barrier = tab === "fusion" && outIds.length > 0 && !hasNeutron && charged.length >= 2;
  const tabsEl = (
    <div className="cq-rx-tabs cq-rx-tabs4" role="tablist">
      {[["build", L.nbTab], ["fusion", L.rxFusion], ["fission", L.rxFissionT], ["chain", L.chTab], ["decay", L.rxDecayT]].map(([k, lab]) => (
        <button key={k} type="button" role="tab" aria-selected={tab === k} className={"cq-orb-btn" + (tab === k ? " on" : "")}
                onClick={() => { setTab(k); setRun(0); }}>{lab}</button>
      ))}
    </div>
  );
  if (tab === "build") return <div className="cq-rx">{tabsEl}<NucleusBuilder L={L} lang={lang} onLoad={onLoad} /></div>;
  if (tab === "chain") return <div className="cq-rx">{tabsEl}<ChainLab L={L} lang={lang} /></div>;

  return (
    <div className="cq-rx">
      {tabsEl}

      {tab === "fusion" && (
        <>
          <p className="cq-lab-intro">{L.rxFusionIntro}</p>
          <div className="cq-rx-row"><span className="cq-orb-lab">{L.rxFamous}</span>
            {FUSION_REACTIONS.map((r) => (
              <button key={r.key} type="button" dir="ltr" className={"cq-orb-btn" + (sameSet(r.in, picks) ? " on" : "")}
                      onClick={() => { setPicks([...r.in]); setRun(0); }}>{r.in.map(nucLabel).join("+")}</button>
            ))}
          </div>
          <div className="cq-rx-row"><span className="cq-orb-lab">{L.rxChosen}</span>
            {picks.map((id, i) => (
              <button key={i} type="button" dir="ltr" className="cq-orb-btn on" onClick={() => delPick(i)} aria-label={L.rxRemove + " " + nucLabel(id)}>{nucLabel(id)} ✕</button>
            ))}
            {picks.length === 0 && <span className="cq-rx-hint">{L.rxPickHint}</span>}
          </div>
          <div className="cq-rx-row"><span className="cq-orb-lab">{L.rxAdd}</span>
            {FUSION_PALETTE.map((id) => (
              <button key={id} type="button" dir="ltr" className="cq-orb-btn" disabled={picks.length >= 3} onClick={() => addPick(id)}>{nucLabel(id)}</button>
            ))}
          </div>
        </>
      )}
      {tab === "fission" && (
        <>
          <p className="cq-lab-intro">{L.rxFissionIntro}</p>
          <div className="cq-rx-row">
            {FISSION_CHANNELS.map((c, i) => (
              <button key={c.key} type="button" dir="ltr" className={"cq-orb-btn" + (fis === i ? " on" : "")} onClick={() => { setFis(i); setRun(0); }}>
                n + {nucLabel(c.target)} → {SUPN(c.out[0][0] + c.out[0][1])}{ELEMENTS[c.out[0][0] - 1][0]} + {SUPN(c.out[1][0] + c.out[1][1])}{ELEMENTS[c.out[1][0] - 1][0]} + {c.nOut} n
              </button>
            ))}
          </div>
        </>
      )}
      {tab === "decay" && (
        <>
          <p className="cq-lab-intro">{L.rxDecayIntro}</p>
          <div className="cq-rx-row">
            {DECAYS.map(([z, n], i) => (
              <button key={i} type="button" dir="ltr" className={"cq-orb-btn" + (dec === i ? " on" : "")} onClick={() => { setDec(i); setRun(0); }}>
                {SUPN(z + n)}{ELEMENTS[z - 1][0]}
              </button>
            ))}
          </div>
        </>
      )}

      <p className="cq-rx-eq" dir="ltr">{eq}</p>
      {onBuild && (() => {
        const seen = new Set(), ids = [...inIds, ...outIds].filter((id) => { const k = NUC[id]; if (!k || k.lep || k.z < 1 || seen.has(k.z + "-" + k.n)) return false; seen.add(k.z + "-" + k.n); return true; });
        return ids.length > 0 && (
          <div className="cq-links-row"><span className="cq-orb-lab">{L.lnkBuild}</span>
            {ids.map((id) => <button key={id} type="button" dir="ltr" className="cq-link-chip" onClick={() => onBuild(NUC[id].z, NUC[id].n)}>⚛ {nucLabel(id)}</button>)}
          </div>
        );
      })()}
      {barrier && (
        <BarrierLab key={picks.join("+")} L={L} lang={lang} onFuse={() => setRun((r) => r + 1)}
                    a={{ id: charged[0], z: NUC[charged[0]].z, n: NUC[charged[0]].n }} b={{ id: charged[1], z: NUC[charged[1]].z, n: NUC[charged[1]].n }}
                    triple={picks.length === 3} pp={picks.length === 2 && picks[0] === "p" && picks[1] === "p"} />
      )}
      {tab === "fusion" && hasNeutron && outIds.length > 0 && <p className="cq-nz-txt cq-rx-note">{L.bcNeutron}</p>}
      {tab === "fission" && <Fission3D ch={FISSION_CHANNELS[fis]} L={L} lang={lang} Q={Q} />}
      {outIds.length > 0 && <ReactionScene inIds={inIds} outIds={outIds} kind={tab} run={run} Q={Q} lang={lang} />}
      <div className="cq-rx-row">
        {!barrier && <button type="button" className="cq-lab-go" disabled={!outIds.length} onClick={() => setRun((r) => r + 1)}>
          ▶ {tab === "fusion" ? L.rxRunFusion : tab === "fission" ? L.rxRunFission : L.rxRunDecay}
        </button>}
        {tab === "decay" && (
          <button type="button" className="cq-anim-btn" onClick={() => onLoad(DECAYS[dec][0], DECAYS[dec][1])}>{L.rxSeeAtom}</button>
        )}
      </div>
      {Q !== null && outIds.length > 0 && (
        <p className="cq-nrg-big" dir="ltr"><b>{measured ? "" : "≈ "}{Q >= 0 ? "+" : "−"}{fmtMeV(Math.abs(Q), lang)} MeV</b>
          <span> · Δm = {(Math.abs(Q) / 931.494).toFixed(4).replace(".", lang === "en" ? "." : ",")} u</span></p>
      )}
      {Q !== null && outIds.length > 0 && <p className="cq-nz-txt">{Q >= 0 ? L.rxEmc2 : L.rxEmc2Endo}</p>}
      {hl && <p className="cq-nz-txt"><b>{L.halfLife || "Demi-vie"}{lang === "fr" ? " :" : ":"}</b> {tx(hl)}</p>}
      {info && <p className="cq-nz-txt">{info}</p>}
      {tab === "fission" && (
        <div className="cq-links-row"><button type="button" className="cq-link-chip" onClick={() => { setTab("chain"); setRun(0); }}>⛓ {L.chGo}</button></div>
      )}
      {note && <p className="cq-nz-txt cq-rx-note">{note}</p>}
      {tab === "fusion" && !barrier && <p className="cq-nrg-src">{L.rxBarrier}</p>}
    </div>
  );
}

function Confetti() {
  const bits = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * 2 * Math.PI, d = 60 + (i % 3) * 22;
    bits.push(<i key={i} style={{ "--dx": `${(Math.cos(a) * d).toFixed(0)}px`, "--dy": `${(Math.sin(a) * d).toFixed(0)}px`,
      background: ["#E8C778", "#6FD3E8", "#F2A65A", "#9AE6F5"][i % 4], animationDelay: `${(i % 4) * 30}ms` }} />);
  }
  return <span className="cq-confetti" aria-hidden="true">{bits}</span>;
}

/* ===================== Laboratoire de réactions chimiques : estérification ===================== */
const CE_ACIDS = [
  { id: "met", R: "H", f: "H–COOH", n: { fr: "acide méthanoïque", en: "methanoic acid", ar: "حمض الميثانويك" }, st: { fr: "méthanoate", en: "methanoate", ar: "ميثانوات" }, mol: "hcooh" },
  { id: "eth", R: "CH₃", f: "CH₃–COOH", n: { fr: "acide éthanoïque", en: "ethanoic acid", ar: "حمض الإيثانويك" }, st: { fr: "éthanoate", en: "ethanoate", ar: "إيثانوات" }, mol: "acetic" },
  { id: "pro", R: "CH₃–CH₂", f: "CH₃–CH₂–COOH", n: { fr: "acide propanoïque", en: "propanoic acid", ar: "حمض البروبانويك" }, st: { fr: "propanoate", en: "propanoate", ar: "بروبانوات" } },
  { id: "but", R: "CH₃–CH₂–CH₂", f: "CH₃–CH₂–CH₂–COOH", n: { fr: "acide butanoïque", en: "butanoic acid", ar: "حمض البوتانويك" }, st: { fr: "butanoate", en: "butanoate", ar: "بوتانوات" } },
];
const CE_ALCS = [
  { id: "meoh", f: "CH₃–OH", oR: "CH₃", cls: 1, n: { fr: "méthanol", en: "methanol", ar: "الميثانول" }, al: { fr: "méthyle", en: "methyl", ar: "الميثيل" }, mol: "methanol" },
  { id: "etoh", f: "CH₃–CH₂–OH", oR: "CH₂–CH₃", cls: 1, n: { fr: "éthanol", en: "ethanol", ar: "الإيثانول" }, al: { fr: "éthyle", en: "ethyl", ar: "الإيثيل" }, mol: "ethanol" },
  { id: "pr1", f: "CH₃–CH₂–CH₂–OH", oR: "CH₂–CH₂–CH₃", cls: 1, n: { fr: "propan-1-ol", en: "propan-1-ol", ar: "بروبان-1-ول" }, al: { fr: "propyle", en: "propyl", ar: "البروبيل" } },
  { id: "iam", f: "(CH₃)₂CH–CH₂–CH₂–OH", oR: "CH₂–CH₂–CH(CH₃)₂", cls: 1, n: { fr: "3-méthylbutan-1-ol", en: "3-methylbutan-1-ol", ar: "3-ميثيل بيوتان-1-ول" }, al: { fr: "3-méthylbutyle", en: "3-methylbutyl", ar: "3-ميثيل بيوتيل" } },
  { id: "pr2", f: "CH₃–CH(OH)–CH₃", oR: "CH(CH₃)₂", cls: 2, n: { fr: "propan-2-ol", en: "propan-2-ol", ar: "بروبان-2-ول" }, al: { fr: "1-méthyléthyle", en: "1-methylethyl", ar: "1-ميثيل إيثيل" }, mol: "propan2ol" },
  { id: "tbu", f: "(CH₃)₃C–OH", oR: "C(CH₃)₃", cls: 3, n: { fr: "2-méthylpropan-2-ol", en: "2-methylpropan-2-ol", ar: "2-ميثيل بروبان-2-ول" }, al: { fr: "1,1-diméthyléthyle", en: "1,1-dimethylethyl", ar: "1،1-ثنائي ميثيل إيثيل" } },
];
const CE_ODOR = { "met-etoh": "rum", "eth-etoh": "varnish", "eth-iam": "banana", "but-etoh": "pineapple", "but-meoh": "apple", "eth-pr1": "pear", "eth-meoh": "solvent" };
const CE_K = { 1: 4, 2: 2.25, 3: 0.0028 };       // constantes d'équilibre (ordres de grandeur classiques : 67 %, 60 %, 5 %)
const CE_KCLS = { 1: 1, 2: 0.5, 3: 0.15 };
const ceEsterName = (a, b, lang) => lang === "fr" ? `${a.st.fr} ${/^[aeiouyé]/i.test(b.al.fr) ? "d'" : "de "}${b.al.fr}` : lang === "en" ? `${b.al.en} ${a.st.en}` : `${a.st.ar} ${b.al.ar}`;
// Modèle : A + B ⇌ E + W, vitesse k(T, catalyseur) × (a·b − e·w/K) ; équation intégrée pas à pas sur 10 heures
function ceSim(p) {
  const K = CE_K[p.cls];
  const k = (p.cat ? 3 : 0.03) * CE_KCLS[p.cls] * Math.exp((60000 / 8.314) * (1 / 353 - 1 / (273 + p.T)));
  let a = p.hyd ? 0 : p.n1, b = p.hyd ? 0 : p.n2, e = p.hyd ? p.n1 : 0, w = p.hyd ? p.n2 : 0;
  const tot = (p.n1 + p.n2) / 2, pts = [], H = 10, steps = 3000, dt = H / steps;
  for (let i = 0; i <= steps; i++) {
    if (i % 10 === 0) pts.push({ t: i * dt, a, b, e, w });
    const v = (k * (a * b - (e * w) / K)) / tot;
    const d = Math.max(-Math.min(e, p.dry ? 1e9 : w), Math.min(v * dt, a, b));
    a -= d; b -= d; e += d; w = p.dry ? 0 : w + d;
  }
  // composition finale d'équilibre (ou totale si l'eau est éliminée)
  let xe;
  if (p.dry && !p.hyd) xe = Math.min(p.n1, p.n2);
  else {
    const A0 = p.hyd ? 0 : p.n1, B0 = p.hyd ? 0 : p.n2, E0 = p.hyd ? p.n1 : 0, W0 = p.hyd ? p.n2 : 0;
    // (E0+x)(W0+x) = K (A0−x)(B0−x)  →  résolution par dichotomie sur x
    let lo = -Math.min(E0, W0), hi = Math.min(A0, B0);
    const f = (x) => (E0 + x) * (W0 + x) - K * (A0 - x) * (B0 - x);
    for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; }
    xe = E0 + (lo + hi) / 2;
  }
  return { pts, K, k, xe };
}
const CE_PRESETS = [
  ["cePcold", { T: 20, cat: false, n1: 1, n2: 1, dry: false, hyd: false }],
  ["cePreflux", { T: 80, cat: true, n1: 1, n2: 1, dry: false, hyd: false }],
  ["cePexcess", { T: 80, cat: true, n1: 1, n2: 3, dry: false, hyd: false }],
  ["cePdry", { T: 80, cat: true, n1: 1, n2: 1, dry: true, hyd: false }],
  ["cePhyd", { T: 80, cat: true, n1: 1, n2: 1, dry: false, hyd: true }],
];
const CE_COL = { a: "#ff7a6b", b: "#6fa8ff", e: "#E8C778", w: "#9FE6F5" };

// Vue moléculaire : liaisons rompues (rouge) et formées (vert), avec l'oxygène marqué ¹⁸O de l'alcool
function EsterBonds({ acid, alc, L, mark }) {
  const [t, setT] = useState(0);
  const [play, setPlay] = useState(false);
  useEffect(() => {
    if (!play) return;
    let raf, last = performance.now();
    const tick = (now) => { const dt = (now - last) / 1000; last = now; setT((x) => { const n = Math.min(1, x + dt / 4); if (n >= 1) setPlay(false); return n; }); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [play]);
  const ph1 = Math.min(1, t / 0.35), ph2 = Math.max(0, Math.min(1, (t - 0.35) / 0.35)), ph3 = Math.max(0, Math.min(1, (t - 0.7) / 0.3));
  const e = (x) => 1 - Math.pow(1 - x, 2);
  // positions
  const C = [110, 78], Od = [110, 46], Oa = [140, 78], Ha = [160, 78];
  const Ob0 = [222, 78], Hb0 = [204, 78];
  const Hb = [Hb0[0] + (172 - Hb0[0]) * e(ph1), 78 + 18 * e(ph1)];
  const water = [44 * e(ph2), 24 * e(ph2)];
  const Ob = [Ob0[0] + (Oa[0] - Ob0[0]) * e(ph2), 78];
  const brk = ph1 > 0 && ph2 < 1, frm = ph2 > 0.6;
  const fx = (p, d) => [p[0] + (d ? d[0] : 0), p[1] + (d ? d[1] : 0)];
  const W1 = fx(Oa, water), W2 = fx(Ha, water), W3 = fx(Hb, water);
  const atom = (p, lab, cls) => (<g><circle cx={p[0]} cy={p[1]} r="11" className={"cq-eb-at " + cls} /><text x={p[0]} y={p[1] + 4} textAnchor="middle" className="cq-eb-t">{lab}</text></g>);
  return (
    <div className="cq-eb">
      <svg viewBox="0 0 360 172" className="cq-bc-svg" role="img" aria-label={L.ceBondsH} dir="ltr">
        <rect x="0" y="0" width="360" height="172" rx="12" className="cq-rx-bg" />
        <text x={C[0] - 16} y={C[1] + 4} textAnchor="end" className="cq-eb-r">{acid.R}</text>
        <line x1={C[0] - 14} y1={C[1]} x2={C[0] - 11} y2={C[1]} className="cq-eb-b" />
        <line x1={C[0] - 3} y1={C[1] - 11} x2={Od[0] - 3} y2={Od[1] + 11} className="cq-eb-b" /><line x1={C[0] + 3} y1={C[1] - 11} x2={Od[0] + 3} y2={Od[1] + 11} className="cq-eb-b" />
        <line x1={C[0] + 11} y1={C[1]} x2={W1[0] - 11} y2={W1[1]} className={"cq-eb-b" + (brk ? " brk" : "")} opacity={ph2 >= 1 ? 0 : 1} />
        <line x1={W1[0] + 11} y1={W1[1]} x2={W2[0] - 11} y2={W2[1]} className="cq-eb-b" />
        {ph1 > 0.95 && <line x1={W1[0] + 8} y1={W1[1] + 8} x2={W3[0] - 6} y2={W3[1] - 6} className={"cq-eb-b" + (ph2 < 1 ? " frm" : "")} />}
        <line x1={Hb[0] + 11} y1={Hb[1]} x2={Ob[0] - 11} y2={Ob[1]} className={"cq-eb-b" + (brk ? " brk" : "")} opacity={ph1 > 0.6 ? 0 : 1} />
        {ph2 > 0.6 && <line x1={C[0] + 11} y1={C[1]} x2={Ob[0] - 11} y2={Ob[1]} className={"cq-eb-b" + (ph3 < 1 ? " frm" : "")} />}
        <line x1={Ob[0] + 11} y1={Ob[1]} x2={Ob[0] + 15} y2={Ob[1]} className="cq-eb-b" />
        <text x={Ob[0] + 17} y={Ob[1] + 4} className="cq-eb-r">{alc.oR}</text>
        {atom(C, "C", "c")}{atom(Od, "O", "o")}{atom(W1, "O", "o")}{atom(W2, "H", "h")}{atom(W3, "H", "h")}
        {atom(Ob, mark ? "¹⁸O" : "O", mark ? "o18" : "o")}
        {ph3 > 0.3 && <text x={W2[0] + 34} y={W2[1] + 4} className="cq-eb-lbl">H₂O</text>}
        <text x="180" y="162" textAnchor="middle" className="cq-bc-t cq-bc-dim">{t < 0.35 ? L.ceStep1 : t < 0.7 ? L.ceStep2 : L.ceStep3}</text>
      </svg>
      <div className="cq-rx-row cq-ch-ctl">
        <button type="button" className="cq-lab-go" onClick={() => { if (t >= 1) setT(0); setPlay((p) => !p); }}>{play ? "❚❚ " + L.chPause : t >= 1 ? "↻ " + L.chAgain : "▶ " + L.ceAnimate}</button>
        <input type="range" min="0" max="1" step="0.01" value={t} onChange={(ev) => { setPlay(false); setT(+ev.target.value); }} aria-label={L.ceScrub} className="cq-eb-scrub" />
      </div>
      <p className="cq-ch-legend"><span><i className="cq-ch-dot" style={{ background: "#ff7a6b" }} />{L.ceBroken}</span><span><i className="cq-ch-dot" style={{ background: "#5fd39b" }} />{L.ceFormed}</span>{mark && <span><i className="cq-ch-dot" style={{ background: "#F2A65A" }} />{L.ce18}</span>}</p>
    </div>
  );
}

// Vue microscopique : les molécules du mélange réagissent dans les deux sens (équilibre dynamique)
function CeParticles({ comp, dry, L }) {
  const svgRef = useRef(null), st = useRef(null);
  const N = 44;
  useEffect(() => {
    const ps = [];
    for (let i = 0; i < N; i++) ps.push({ x: 10 + Math.random() * 320, y: 10 + Math.random() * 110, vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40, ty: "a", fl: 0 });
    st.current = { ps, comp: null };
    const g = svgRef.current;
    if (g) g.innerHTML = ps.map((_, i) => `<circle id="cep${i}" r="5"/>`).join("");
    let raf, last = performance.now();
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const S = st.current, c = S.comp; if (!c || !g) return;
      const tot = c.a + c.b + c.e + c.w || 1, scale = N / (c.a0 + c.b0 + c.e0 + c.w0 || 1);
      const want = { e: Math.round(c.e * scale) };
      const cnt = (ty) => S.ps.filter((p) => p.ty === ty);
      const flip = (from1, from2, to1, to2) => { const A = cnt(from1), B = cnt(from2); if (!A.length || !B.length) return false; const p = A[Math.floor(Math.random() * A.length)], q = B[Math.floor(Math.random() * B.length)]; p.ty = to1; q.ty = to2; q.x = p.x + 8; q.y = p.y; p.fl = q.fl = 1; return true; };
      const ne = cnt("e").length;
      if (ne < want.e) flip("a", "b", "e", dry ? "x" : "w");
      else if (ne > want.e) flip("e", "w", "a", "b");
      else if (c.eq && !dry && Math.random() < 0.02) { if (flip("a", "b", "e", "w")) flip("e", "w", "a", "b"); }   // équilibre : ça réagit toujours, dans les deux sens
      S.ps.forEach((p, i) => {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < 6 || p.x > 334) p.vx *= -1; if (p.y < 6 || p.y > 124) p.vy *= -1;
        p.fl = Math.max(0, p.fl - dt * 1.5);
        const el = g.children[i]; if (!el) return;
        el.setAttribute("cx", p.x.toFixed(1)); el.setAttribute("cy", p.y.toFixed(1));
        el.setAttribute("fill", p.ty === "x" ? "transparent" : CE_COL[p.ty]);
        el.setAttribute("r", (5 + p.fl * 4).toFixed(1));
        el.setAttribute("stroke", p.fl > 0.05 ? "#fff" : "none");
      });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  useEffect(() => {
    const S = st.current; if (!S) return;
    const first = !S.comp || comp.reset;
    S.comp = comp;
    if (first) {   // composition initiale
      const scale = N / (comp.a0 + comp.b0 + comp.e0 + comp.w0 || 1);
      let na = Math.round(comp.a0 * scale), nb = Math.round(comp.b0 * scale), ne = Math.round(comp.e0 * scale);
      S.ps.forEach((p) => { if (na > 0) { p.ty = "a"; na--; } else if (nb > 0) { p.ty = "b"; nb--; } else if (ne > 0) { p.ty = "e"; ne--; } else p.ty = "w"; p.fl = 0; });
    }
  }, [comp]);
  return (
    <svg viewBox="0 0 340 130" className="cq-bc-svg cq-ce-box" role="img" aria-label={L.ceMicroH}>
      <rect x="0" y="0" width="340" height="130" rx="12" className="cq-rx-bg" />
      <g ref={svgRef} />
    </svg>
  );
}

/* ===================== Contrôleur d'animation (réutilisable) ===================== */
// Lecture, pause, retour à l'étape précédente, étape suivante, vitesse, boucle et curseur de progression avec repères.
function AnimTimeline({ L, lang, t, setT, playing, setPlaying, speed, setSpeed, loop, setLoop, marks }) {
  const prev = () => { setPlaying(false); const m = [...marks].reverse().find((x) => x.at < t - 0.005); setT(m ? m.at : 0); };
  const next = () => { setPlaying(false); const m = marks.find((x) => x.at > t + 0.005); setT(m ? m.at : 1); };
  const cur = [...marks].reverse().find((x) => x.at <= t + 0.005) || marks[0];
  return (
    <div className="cq-tl">
      <div className="cq-tl-track">
        <input type="range" min="0" max="1000" value={Math.round(t * 1000)} aria-label={L.tlProgress}
               onChange={(ev) => { setPlaying(false); setT(+ev.target.value / 1000); }} />
        <div className="cq-tl-marks" aria-hidden="true">{marks.map((m) => <i key={m.at} style={{ left: `${m.at * 100}%` }} className={t >= m.at - 0.005 ? "on" : ""} />)}</div>
      </div>
      <div className="cq-gl-bar">
        <button type="button" className="cq-anim-btn" onClick={prev} aria-label={L.tlPrev}>⏮</button>
        <button type="button" className="cq-lab-go" onClick={() => { if (t >= 1 && !playing) setT(0); setPlaying((x) => !x); }}>{playing ? "❚❚ " + L.chPause : t >= 1 ? "↻ " + L.chAgain : "▶ " + (t > 0 ? L.chResume : L.tlPlay)}</button>
        <button type="button" className="cq-anim-btn" onClick={next} aria-label={L.tlNext}>⏭</button>
        {[0.5, 1, 2].map((v) => <button key={v} type="button" className={"cq-orb-btn" + (speed === v ? " on" : "")} onClick={() => setSpeed(v)}>×{String(v).replace(".", lang === "en" ? "." : ",")}</button>)}
        <button type="button" className={"cq-orb-btn" + (loop ? " on" : "")} aria-pressed={loop} onClick={() => setLoop((x) => !x)}>🔁 {L.tlLoop}</button>
      </div>
      <div className="cq-tl-steps" role="list">
        {marks.map((m, i) => (
          <button key={m.at} type="button" role="listitem" className={"cq-tl-step" + (cur === m ? " on" : "")} onClick={() => { setPlaying(false); setT(m.at); }}>
            <b>{i + 1}</b> {m.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ===================== Estérification en 3D ===================== */
// Squelettes : chaîne de l'acide (après le carbone du groupe carboxyle) et groupe alkyle de l'alcool (arbre : parent de chaque carbone)
const CE3_ACID_C = { met: 0, eth: 1, pro: 2, but: 3 };
const CE3_ALK = { meoh: [-1], etoh: [-1, 0], pr1: [-1, 0, 1], iam: [-1, 0, 1, 2, 2], pr2: [-1, 0, 0], tbu: [-1, 0, 0, 0] };
function esterGraphs(acidId, alcId) {
  const at = [], br = [], bp = [];
  const add = (el, x, y) => { at.push([el, x, y]); return at.length - 1; };
  const C = add("C", 0, 0), Od = add("O", 0, -1), Oa = add("O", 0.87, 0.5), Ha = add("H", 1.6, 0.2);
  let prev = C;
  for (let k = 0; k < CE3_ACID_C[acidId]; k++) { const c = add("C", -0.87 * (k + 1), k % 2 ? 0 : 0.5); br.push([prev, c, 1]); prev = c; }
  const Ob = add("O", 4, 0), Hb = add("H", 3.2, 0.3);
  const alk = CE3_ALK[alcId].map((par, k) => add("C", 4.9 + 0.8 * k, (k % 2 ? 0.5 : 0) + (par >= 0 && CE3_ALK[alcId].indexOf(par) !== k - 1 ? -0.8 : 0)));
  CE3_ALK[alcId].forEach((par, k) => br.push([par < 0 ? Ob : alk[par], alk[k], 1]));
  const common = [[C, Od, 2], ...br];
  const react = molMake(at, [...common, [C, Oa, 1], [Oa, Ha, 1], [Ob, Hb, 1]]);
  const prod = molMake(at, [...common, [C, Ob, 1], [Oa, Ha, 1], [Oa, Hb, 1]]);
  return { react, prod, idx: { C, Od, Oa, Ha, Ob, Hb } };
}
// repère orthonormé construit sur trois points (pour superposer deux géométries)
function frame3(a, b, c) {
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], nrm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
  const cr = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const e1 = nrm(sub(b, a)), w = sub(c, a), d = e1[0] * w[0] + e1[1] * w[1] + e1[2] * w[2];
  const e2 = nrm([w[0] - d * e1[0], w[1] - d * e1[1], w[2] - d * e1[2]]), e3 = cr(e1, e2);
  return [e1, e2, e3];
}
// transformation rigide qui envoie le triplet (a,b,c) sur (A,B,C)
function rigid3(a, b, c, A, B, C) {
  const F = frame3(a, b, c), G = frame3(A, B, C);
  return (p) => { const v = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], co = F.map((e) => e[0] * v[0] + e[1] * v[1] + e[2] * v[2]);
    return [0, 1, 2].map((k) => A[k] + co[0] * G[0][k] + co[1] * G[1][k] + co[2] * G[2][k]); };
}
function esterScene(acidId, alcId, mark) {
  const g = esterGraphs(acidId, alcId), I = g.idx;
  const er = molEmbed3D(g.react), ep = molEmbed3D(g.prod);
  const S = 1.54, keep = er.kind.map((k, i) => (k.t === "l" ? -1 : i)).filter((i) => i >= 0);
  const R = er.pts.map((p) => p.map((x) => x * S)), P0 = ep.pts.map((p) => p.map((x) => x * S));
  // fragments (dans les réactifs) : l'alcool = tout ce qui est relié à son oxygène
  const adj = er.pts.map(() => []); er.bonds.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
  const alc = new Set([I.Ob]), st = [I.Ob]; while (st.length) { const x = st.pop(); adj[x].forEach((y) => { if (!alc.has(y)) { alc.add(y); st.push(y); } }); }
  // produits superposés sur l'acide : le groupe C(=O)–O occupe la même place
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], addv = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k, p[2] + v[2] * k], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
  const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  // l'oxygène de l'alcool attaque le carbone par le côté, perpendiculairement au plan du groupe C(=O)OH
  const n = unit(cross(sub(R[I.Od], R[I.C]), sub(R[I.Oa], R[I.C])));
  const alkC = [...alc].find((i) => i !== I.Ob && i !== I.Hb && g.react.atoms[i] && g.react.atoms[i].el === "C");
  const placeAlc = (d, hTo) => { const T = addv(R[I.C], n, d), f = rigid3(R[I.Ob], R[alkC], R[I.Hb], T, addv(T, n, 1.43), addv(T, unit(sub(hTo, T)), 0.96)); return f; };
  const fA = placeAlc(4.4, R[I.Oa]), fB = placeAlc(2.6, R[I.Oa]), fC = placeAlc(1.75, R[I.Oa]);
  const K0 = R.map((p, i) => (alc.has(i) ? fA(p) : p));
  const K1 = R.map((p, i) => (alc.has(i) ? fB(p) : p));
  const K2 = R.map((p, i) => (alc.has(i) ? fC(p) : p));
  K2[I.Hb] = K2[I.Hb].map((v, k) => (v + R[I.Oa][k]) / 2);
  // eau : géométrie de l'eau du produit, qui s'éloigne du côté opposé à l'attaque
  const wat = [I.Oa, I.Ha, I.Hb], w = unit(addv(unit(sub(R[I.Oa], R[I.C])), n, -1));
  const Wc = addv(R[I.Oa], w, 1.7), Wc2 = addv(R[I.Oa], w, 3.0);
  // l'ester se place dans la continuité de l'attaque : son O–alkyle du côté d'où l'alcool est arrivé
  const P = P0.map(rigid3(P0[I.C], P0[I.Od], P0[I.Ob], R[I.C], R[I.Od], K2[I.Ob]));
  const K3 = P.map((p, i) => (wat.includes(i) ? addv(Wc, sub(p, P[I.Oa]), 1) : p));
  const K4 = P.map((p, i) => (wat.includes(i) ? addv(Wc2, sub(p, P[I.Oa]), 1) : p));
  // orientation d'ensemble : l'attaque se voit de biais, le groupe C=O pointe vers le haut ; scène centrée
  const G = rigid3(R[I.C], addv(R[I.C], n, 1), R[I.Od], [0, 0, 0], unit([1, 0, -0.7]), [0, 1, 0]);
  const KK = [K0, K1, K2, K3, K4].map((K) => K.map(G));
  const cen = [0, 1, 2].map((k) => KK[1].reduce((s2, p) => s2 + p[k], 0) / KK[1].length);
  KK.forEach((K) => K.forEach((p) => { p[0] -= cen[0]; p[1] -= cen[1]; p[2] -= cen[2]; }));
  const keys = [[0, KK[0]], [0.3, KK[1]], [0.55, KK[2]], [0.75, KK[3]], [1, KK[4]]];
  // ensemble des liaisons (réactifs ∪ produits) et leur état au cours du temps
  const keyOf = (a, b) => (a < b ? a + "-" + b : b + "-" + a);
  const rset = new Map(er.bonds.map(([a, b, o]) => [keyOf(a, b), o])), pset = new Map(ep.bonds.map(([a, b, o]) => [keyOf(a, b), o]));
  const all = [...new Set([...rset.keys(), ...pset.keys()])];
  const map = {}; keep.forEach((i, k) => { map[i] = k; });
  const bonds = all.map((k) => { const [a, b] = k.split("-").map(Number); return { a: map[a], b: map[b], o: rset.get(k) || pset.get(k), r: rset.has(k), p: pset.has(k) }; });
  const atoms = keep.map((i) => { const el = er.kind[i].el; return { el, color: mark && i === I.Ob ? "#d9822b" : MCOL[el] || "#ccc", vdw: VDW[el] || 1.5, ball: BALL_R(el), x: 0, y: 0, z: 0 }; });
  const ease = (x) => x * x * (3 - 2 * x);
  const posAt = (t) => {
    let j = 0; while (j < keys.length - 2 && t > keys[j + 1][0]) j++;
    const [ta, A] = keys[j], [tb, B] = keys[j + 1], u = ease(Math.max(0, Math.min(1, (t - ta) / (tb - ta))));
    return keep.map((i) => [0, 1, 2].map((k) => A[i][k] + (B[i][k] - A[i][k]) * u));
  };
  const modesAt = (t) => bonds.map((b) => (b.r && b.p ? "n" : b.r ? (t < 0.45 ? "n" : t < 0.62 ? "brk" : "hide") : t < 0.45 ? "hide" : t < 0.8 ? "frm" : "n"));
  const allPts = KK.flatMap((K) => keep.map((i) => K[i]));
  return { atoms, bonds, posAt, modesAt, allPts };
}

function Ester3D({ acid, alc, A, B, L, lang, mark }) {
  const box = useRef(null), vw = useRef(null);
  const [st, setSt] = useState(() => (canWebGL() ? "loading" : "fail"));
  const scene = useMemo(() => { try { return esterScene(acid, alc, mark); } catch (e) { return null; } }, [acid, alc, mark]);
  const [t, setT] = useState(0), [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(1), [loop, setLoop] = useState(false);
  const sceneRef = useRef(scene); sceneRef.current = scene;
  const modelAt = (sc, tt) => { const P = sc.posAt(tt); return { atoms: sc.atoms.map((a, i) => ({ ...a, x: P[i][0], y: P[i][1], z: P[i][2] })), bonds: sc.bonds }; };
  useEffect(() => {
    if (st === "fail" || !scene) return;
    let alive = true;
    loadCQ3D().then((lib) => {
      if (!alive || !box.current) return;
      if (!lib.supported()) { setSt("fail"); return; }
      try {
        vw.current = lib.create(box.current, { lowPower: lowPowerDevice(), onLost: () => setSt("fail"), style: "ballstick", noSelect: true, margin: 0.88 });
        vw.current.setModel(modelAt(sceneRef.current, 0), "ballstick"); vw.current.fitTo(sceneRef.current.allPts); vw.current.setBondModes(sceneRef.current.modesAt(0)); setSt("ok");
      } catch (e) { setSt("fail"); }
    }).catch(() => { if (alive) setSt("fail"); });
    return () => { alive = false; if (vw.current) { try { vw.current.dispose(); } catch (e) {} vw.current = null; } };
  }, [st === "fail"]);
  useEffect(() => { if (vw.current && scene) { vw.current.setModel(modelAt(scene, 0), "ballstick"); vw.current.fitTo(scene.allPts); vw.current.setBondModes(scene.modesAt(0)); } setT(0); setPlaying(false); }, [scene]);
  const lastModes = useRef("");
  useEffect(() => {
    if (!vw.current || !scene) return;
    vw.current.updatePositions(modelAt(scene, t));
    const md = scene.modesAt(t), key = md.join();
    if (key !== lastModes.current) { vw.current.setBondModes(md); lastModes.current = key; }
  }, [t, scene, st]);
  useEffect(() => {
    if (!playing) return;
    let raf, last = performance.now();
    const tick = (now) => {
      const dt = (now - last) / 1000; last = now;
      setT((x) => { let n = x + (dt * speed) / 9; if (n >= 1) { if (loop) n = 0; else { n = 1; setPlaying(false); } } return n; });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, loop]);
  if (st === "fail" || !scene) return <EsterBonds key={acid + alc} acid={A} alc={B} L={L} mark={mark} />;
  const marks = [{ at: 0, label: L.e3S1 }, { at: 0.3, label: L.e3S2 }, { at: 0.55, label: L.e3S3 }, { at: 0.75, label: L.e3S4 }, { at: 1, label: L.e3S5 }];
  const phase = t < 0.3 ? 1 : t < 0.55 ? 2 : t < 0.75 ? 3 : t < 1 ? 4 : 5;
  return (
    <div className="cq-gl-wrap">
      <div className="cq-gl" ref={box} role="img" aria-label={L.ceBondsH}>{st === "loading" && <div className="cq-gl-load">{L.g3Loading}</div>}</div>
      <div className="cq-gl-bar">
        <button type="button" className="cq-anim-btn" onClick={() => vw.current && vw.current.zoom(0.8)} aria-label={L.g3ZoomIn}>＋</button>
        <button type="button" className="cq-anim-btn" onClick={() => vw.current && vw.current.zoom(1.25)} aria-label={L.g3ZoomOut}>－</button>
        <button type="button" className="cq-anim-btn" onClick={() => vw.current && vw.current.reset()}>⟲ {L.g3Reset}</button>
      </div>
      <p className="cq-e3-cap" aria-live="polite"><b>{phase}.</b> {L["e3T" + phase]}</p>
      <AnimTimeline L={L} lang={lang} t={t} setT={setT} playing={playing} setPlaying={setPlaying} speed={speed} setSpeed={setSpeed} loop={loop} setLoop={setLoop} marks={marks} />
      <p className="cq-ch-legend"><span><i className="cq-ch-dot" style={{ background: "#ff5a48" }} />{L.ceBroken}</span><span><i className="cq-ch-dot" style={{ background: "#5fd39b" }} />{L.ceFormed}</span>{mark && <span><i className="cq-ch-dot" style={{ background: "#d9822b" }} />{L.ce18}</span>}</p>
      <p className="cq-nrg-src">{L.e3Note}</p>
    </div>
  );
}

function EsterLab({ L, lang, onMol }) {
  const [acid, setAcid] = useState("eth"), [alc, setAlc] = useState("etoh");
  const A = CE_ACIDS.find((x) => x.id === acid), B = CE_ALCS.find((x) => x.id === alc);
  const [par, setPar] = useState({ T: 80, cat: true, n1: 1, n2: 1, dry: false, hyd: false });
  const p = { ...par, cls: B.cls };
  const sim = useMemo(() => ceSim(p), [par.T, par.cat, par.n1, par.n2, par.dry, par.hyd, B.cls]);
  const [i, setI] = useState(0);             // indice du point affiché
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [pred, setPred] = useState(null);
  const [ghosts, setGhosts] = useState([]);
  const [mark, setMark] = useState(false);
  const [rst, setRst] = useState(0);
  const NP = sim.pts.length - 1, done = i >= NP;
  useEffect(() => { setI(0); setPlaying(false); setRst((r) => r + 1); }, [sim]);
  useEffect(() => {
    if (!playing) return;
    if (i >= NP) { setPlaying(false); return; }
    const tm = setTimeout(() => setI((x) => Math.min(NP, x + 2)), 40 / speed);
    return () => clearTimeout(tm);
  }, [playing, i, speed, NP]);
  const set = (o) => { setPar((q) => ({ ...q, ...o })); setPred(null); };
  const fm = (x, d) => x.toFixed(d).replace(".", lang === "en" ? "." : ",");
  const pt = sim.pts[i], lim = par.hyd ? Math.min(par.n1, par.n2) : Math.min(par.n1, par.n2);
  const yieldNow = par.hyd ? (par.n1 - pt.e) / lim : pt.e / lim;
  const yieldEq = par.hyd ? (par.n1 - sim.xe) / lim : sim.xe / lim;
  const Qr = pt.a * pt.b > 1e-9 ? (pt.e * pt.w) / (pt.a * pt.b) : Infinity;
  const nearEq = Math.abs(pt.e - sim.xe) < 0.01 * lim;
  const eName = ceEsterName(A, B, lang), eForm = `${A.R}–COO–${B.oR}`;
  const odor = !par.hyd && CE_ODOR[acid + "-" + alc];
  const comp = useMemo(() => ({ a: pt.a, b: pt.b, e: pt.e, w: pt.w, a0: sim.pts[0].a, b0: sim.pts[0].b, e0: sim.pts[0].e, w0: sim.pts[0].w, eq: nearEq, reset: i === 0 }), [i, sim, rst]);
  // graphique : quantité d'ester (mol) en fonction du temps (h)
  const GW = 340, GH = 170, x0 = 34, x1 = 330, y0 = 146, y1 = 14, ymax = Math.max(par.n1, par.n2, 1) * 1.05;
  const X = (t) => x0 + ((x1 - x0) * t) / 10, Y = (v) => y0 - ((y0 - y1) * v) / ymax;
  const path = (pts, upto) => pts.slice(0, upto + 1).map((q, k) => `${k ? "L" : "M"}${X(q.t).toFixed(1)} ${Y(q.e).toFixed(1)}`).join(" ");
  const outcome = done ? (yieldEq < 0.3 ? "low" : yieldEq <= 0.8 ? "mid" : "high") : null;
  const reached = done && Math.abs(sim.pts[NP].e - sim.xe) < 0.02 * lim;
  return (
    <div className="cq-ce">
      <p className="cq-lab-intro">{L.ceIntro}</p>
      <div className="cq-rx-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={!par.hyd} className={"cq-orb-btn" + (!par.hyd ? " on" : "")} onClick={() => set({ hyd: false })}>{L.ceEster}</button>
        <button type="button" role="tab" aria-selected={par.hyd} className={"cq-orb-btn" + (par.hyd ? " on" : "")} onClick={() => set({ hyd: true, dry: false })}>{L.ceHydro}</button>
      </div>
      <div className="cq-ch-params">
        <label className="cq-bc-sl"><span>{L.ceAcid}</span>
          <select value={acid} onChange={(ev) => { setAcid(ev.target.value); setPred(null); }}>{CE_ACIDS.map((x) => <option key={x.id} value={x.id}>{x.n[lang] || x.n.fr}</option>)}</select></label>
        <label className="cq-bc-sl"><span>{L.ceAlc}</span>
          <select value={alc} onChange={(ev) => { setAlc(ev.target.value); setPred(null); }}>{CE_ALCS.map((x) => <option key={x.id} value={x.id}>{x.n[lang] || x.n.fr} ({L["ceCls" + x.cls]})</option>)}</select></label>
      </div>
      <div className="cq-ce-eq" dir="ltr">
        {par.hyd ? <><span>{eForm}</span> + <span>H₂O</span> ⇌ <span>{A.f}</span> + <span>{B.f}</span></>
                 : <><span>{A.f}</span> + <span>{B.f}</span> ⇌ <span>{eForm}</span> + <span>H₂O</span></>}
      </div>
      <p className="cq-nz-txt"><b>{L.ceProduct}{lang === "fr" ? " :" : ":"}</b> {eName}{odor ? " — " + L["ceOdor_" + odor] : ""}</p>
      {onMol && (
        <div className="cq-links-row">
          {[A.mol, B.mol, acid === "eth" && alc === "etoh" ? "etoac" : null, "h2o"].filter(Boolean).map((id) => (
            <button key={id} type="button" className="cq-link-chip" onClick={() => onMol(id)}>⬡ {MOLLIB[id].n[lang] || MOLLIB[id].n.fr}</button>
          ))}
        </div>
      )}

      <h4 className="cq-bc-h">{L.ceBondsH}</h4>
      <p className="cq-rx-hint">{L.ceBondsHint}</p>
      <Ester3D acid={acid} alc={alc} A={A} B={B} L={L} lang={lang} mark={mark} />
      <div className="cq-rx-row"><button type="button" className={"cq-orb-btn" + (mark ? " on" : "")} aria-pressed={mark} onClick={() => setMark((m) => !m)}>¹⁸O {L.ceMark}</button></div>
      {mark && <p className="cq-nz-txt">{L.ce18txt}</p>}

      <h4 className="cq-bc-h">{L.ceCondH}</h4>
      <div className="cq-rx-row"><span className="cq-orb-lab">{L.chScen}</span>
        {CE_PRESETS.map(([k, o]) => (
          <button key={k} type="button" className="cq-orb-btn" onClick={() => set(o)}>{L[k]}</button>
        ))}
      </div>
      <div className="cq-ch-params">
        <label className="cq-bc-sl"><span>{L.ceTemp} : <b dir="ltr">{par.T} °C</b>{par.T >= 60 ? " · " + L.ceReflux : ""}</span>
          <input type="range" min="20" max="100" step="5" value={par.T} onChange={(ev) => set({ T: +ev.target.value })} aria-label={L.ceTemp} /></label>
        <label className="cq-bc-sl"><span>{par.hyd ? L.ceNester : L.ceNacid} : <b dir="ltr">{fm(par.n1, 1)} mol</b></span>
          <input type="range" min="0.5" max="3" step="0.5" value={par.n1} onChange={(ev) => set({ n1: +ev.target.value })} aria-label={par.hyd ? L.ceNester : L.ceNacid} /></label>
        <label className="cq-bc-sl"><span>{par.hyd ? L.ceNwater : L.ceNalc} : <b dir="ltr">{fm(par.n2, 1)} mol</b></span>
          <input type="range" min="0.5" max="3" step="0.5" value={par.n2} onChange={(ev) => set({ n2: +ev.target.value })} aria-label={par.hyd ? L.ceNwater : L.ceNalc} /></label>
        <div className="cq-ce-toggles">
          <button type="button" className={"cq-orb-btn" + (par.cat ? " on" : "")} aria-pressed={par.cat} onClick={() => set({ cat: !par.cat })}>{L.ceCat}</button>
          {!par.hyd && <button type="button" className={"cq-orb-btn" + (par.dry ? " on" : "")} aria-pressed={par.dry} onClick={() => set({ dry: !par.dry })}>{L.ceDry}</button>}
        </div>
      </div>

      {i === 0 && !playing && (
        <div className="cq-ch-pred">
          <p><b>{L.cePredQ}</b></p>
          <div className="cq-rx-row">
            {["low", "mid", "high"].map((o) => (
              <button key={o} type="button" className={"cq-orb-btn" + (pred === o ? " on" : "")} aria-pressed={pred === o} onClick={() => setPred(o)}>{L["ceY_" + o]}</button>
            ))}
          </div>
        </div>
      )}
      <div className="cq-rx-row cq-ch-ctl">
        <button type="button" className="cq-lab-go" onClick={() => { if (done) { setI(0); setRst((r) => r + 1); setTimeout(() => setPlaying(true), 30); } else setPlaying((x) => !x); }}>
          {playing ? "❚❚ " + L.chPause : done ? "↻ " + L.chAgain : "▶ " + (i ? L.chResume : L.ceRun)}
        </button>
        <button type="button" className="cq-anim-btn" onClick={() => { setPlaying(false); setI(0); setRst((r) => r + 1); }}>{L.ceResetBtn}</button>
        {[0.5, 1, 3].map((v) => (
          <button key={v} type="button" className={"cq-orb-btn" + (speed === v ? " on" : "")} onClick={() => setSpeed(v)}>×{String(v).replace(".", lang === "en" ? "." : ",")}</button>
        ))}
      </div>

      <h4 className="cq-bc-h">{L.ceMicroH}</h4>
      <CeParticles comp={comp} dry={par.dry && !par.hyd} L={L} />
      <p className="cq-ch-legend">
        {["a", "b", "e", "w"].map((k) => <span key={k}><i className="cq-ch-dot" style={{ background: CE_COL[k] }} />{k === "a" ? A.n[lang] || A.n.fr : k === "b" ? B.n[lang] || B.n.fr : k === "e" ? L.ceEsterW : L.ceWater}</span>)}
      </p>
      <p className="cq-rx-hint">{L.ceMicroHint}</p>

      <h4 className="cq-bc-h">{L.ceGraphH}</h4>
      <svg viewBox={`0 0 ${GW} ${GH + 12}`} className="cq-bc-svg" role="img" aria-label={L.ceGraphH} dir="ltr">
        <rect x="0" y="0" width={GW} height={GH + 12} rx="12" className="cq-rx-bg" />
        <line x1={x0} y1={y0} x2={x1} y2={y0} className="cq-bc-ax" /><line x1={x0} y1={y1} x2={x0} y2={y0} className="cq-bc-ax" />
        <line x1={x0} y1={Y(sim.xe)} x2={x1} y2={Y(sim.xe)} className="cq-ch-ref" />
        <text x={x1 - 2} y={Y(sim.xe) - 4} textAnchor="end" className="cq-bc-t cq-bc-te">{par.dry && !par.hyd ? L.ceTotal : L.ceEqLine}</text>
        {ghosts.map((gh, k) => <path key={k} d={path(gh.pts, gh.pts.length - 1)} className="cq-ch-ghost" style={{ stroke: ["#9aa6c2", "#7fb3c9", "#b59ac9"][k] }} />)}
        {ghosts.map((gh, k) => <text key={"g" + k} x={X(10) - 2} y={Y(gh.pts[gh.pts.length - 1].e) + 11} textAnchor="end" className="cq-bc-t cq-bc-dim">{gh.lab}</text>)}
        <path d={path(sim.pts, i)} className="cq-ce-line" />
        <circle cx={X(pt.t)} cy={Y(pt.e)} r="3.5" className="cq-ce-pt" />
        {[0, 2, 4, 6, 8, 10].map((h) => <text key={h} x={X(h)} y={GH + 6} textAnchor="middle" className="cq-bc-t cq-bc-dim">{h} h</text>)}
        <text x={x0 + 4} y={y1 + 2} className="cq-bc-t cq-bc-dim">{L.ceNe} (mol)</text>
        {[0.5, 1, 2, 3].filter((v) => v < ymax).map((v) => <text key={v} x={x0 - 4} y={Y(v) + 3} textAnchor="end" className="cq-bc-t cq-bc-dim">{fm(v, 1)}</text>)}
      </svg>
      <div className="cq-mol-tiles" dir="ltr">
        <span><b>{fm(pt.t, 1)} h</b><i>{L.ceTime}</i></span>
        <span><b>{fm(pt.e, 2)} mol</b><i>{L.ceNe}</i></span>
        <span><b>{Math.round(yieldNow * 100)} %</b><i>{par.hyd ? L.ceHydRate : L.ceYield}</i></span>
        <span><b>{Qr === Infinity ? "∞" : fm(Qr, Qr < 0.1 ? 3 : 2)}</b><i>Qr (K = {fm(sim.K, sim.K < 0.1 ? 4 : 2)})</i></span>
      </div>
      <p className={"cq-mol-status " + (nearEq ? "ok" : "hyp")}>{nearEq ? (par.dry && !par.hyd ? L.ceStateTotal : L.ceStateEq) : Qr < sim.K ? L.ceStateFwd : L.ceStateBack}</p>
      <div className="cq-rx-row">
        <button type="button" className="cq-anim-btn" disabled={!done} onClick={() => setGhosts((g) => [...g.slice(-2), { pts: sim.pts, lab: `${par.T} °C${par.cat ? " H⁺" : ""}${par.dry ? " −H₂O" : ""} ${fm(par.n1, 1)}:${fm(par.n2, 1)}` }])}>{L.chKeep}</button>
        {ghosts.length > 0 && <button type="button" className="cq-anim-btn" onClick={() => setGhosts([])}>{L.chClear}</button>}
      </div>
      {done && (
        <div className={"cq-mol-status " + (outcome === "high" ? "ok" : "hyp")} aria-live="polite">
          {L.ceFinal.replace("{y}", Math.round(yieldEq * 100))}{!reached ? " " + L.ceNotYet : ""}{pred ? " " + (pred === outcome ? L.chPredOk : L.cePredNo) : ""}
        </div>
      )}
      <p className="cq-nz-txt">{B.cls === 3 ? L.ceTert : B.cls === 2 ? L.ceSec : L.cePrim}</p>
      <p className="cq-nz-txt">{L.ceKeys}</p>

      <h4 className="cq-bc-h">{L.ceProfileH}</h4>
      <svg viewBox="0 0 340 130" className="cq-bc-svg" role="img" aria-label={L.ceProfileH} dir="ltr">
        <rect x="0" y="0" width="340" height="130" rx="12" className="cq-rx-bg" />
        <path d="M20 96 L80 96 C120 96 130 22 170 22 C210 22 220 94 260 94 L320 94" className="cq-ce-prof" />
        <path d="M20 96 L80 96 C120 96 130 62 170 62 C210 62 220 94 260 94 L320 94" className="cq-ce-prof2" />
        <text x="22" y="112" className="cq-bc-t">{L.ceReact}</text><text x="318" y="112" textAnchor="end" className="cq-bc-t">{L.ceProd}</text>
        <text x="170" y="16" textAnchor="middle" className="cq-bc-t cq-bc-tb">{L.ceEaNo}</text>
        <text x="170" y="56" textAnchor="middle" className="cq-bc-t cq-bc-te">{L.ceEaCat}</text>
        <text x="170" y="122" textAnchor="middle" className="cq-bc-t cq-bc-dim">ΔH ≈ 0</text>
      </svg>
      <p className="cq-nz-txt">{L.ceProfileTxt}</p>

      <details className="cq-ce-mech">
        <summary>{L.ceMechH}</summary>
        <ol>{[1, 2, 3, 4].map((k) => <li key={k}>{L["ceMech" + k]}</li>)}</ol>
      </details>
      <p className="cq-nz-txt cq-rx-note">⚠ {L.ceSafety}</p>
      <p className="cq-nrg-src">{L.ceModel}</p>
    </div>
  );
}

/* ===================== Titrage acide-base : l'élève verse lui-même ===================== */
const TI_ACIDS = { hcl: { f: "HCl", strong: true }, eth: { f: "CH₃COOH", pKa: 4.76 } };
const TI_IND = {
  bbt: { lo: 6.0, hi: 7.6, c1: [232, 212, 77], c2: [59, 125, 216] },
  phph: { lo: 8.2, hi: 10.0, c1: [214, 232, 245], c2: [232, 79, 160] },
  hel: { lo: 3.1, hi: 4.4, c1: [232, 80, 58], c2: [242, 194, 48] },
};
const TI_VA = 20, TI_CB = 0.1, TI_VMAX = 40;
function tiPH(acid, ca, vb) {
  const V = TI_VA + vb, na = (ca * TI_VA) / V, nb = (TI_CB * vb) / V, Kw = 1e-14;
  if (TI_ACIDS[acid].strong) { const d = na - nb, h = d / 2 + Math.sqrt((d * d) / 4 + Kw); return -Math.log10(h); }
  const Ka = Math.pow(10, -TI_ACIDS[acid].pKa);
  let lo = 0, hi = 14;   // électroneutralité : [H₃O⁺] + [Na⁺] = [HO⁻] + [A⁻]
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, h = Math.pow(10, -m); if (h + nb - Kw / h - (na * Ka) / (Ka + h) > 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
const tiColor = (ind, pH) => { const I = TI_IND[ind], f = Math.max(0, Math.min(1, (pH - I.lo) / (I.hi - I.lo))); return `rgb(${I.c1.map((c, k) => Math.round(c + (I.c2[k] - c) * f)).join(",")})`; };

function TitrationLab({ L, lang }) {
  const [acid, setAcid] = useState("hcl"), [ind, setInd] = useState("bbt");
  const [mystery, setMystery] = useState(false), [ca, setCa] = useState(0.1);
  const [vb, setVb] = useState(0), [pts, setPts] = useState([[0, 0]]);
  const [pred, setPred] = useState(null), [guess, setGuess] = useState(""), [checked, setChecked] = useState(false), [drop, setDrop] = useState(0);
  const hold = useRef(null);
  const fm = (x, d) => x.toFixed(d).replace(".", lang === "en" ? "." : ",");
  const pH = tiPH(acid, ca, vb), ve = (ca * TI_VA) / TI_CB, pHe = tiPH(acid, ca, ve);
  const reset = (o) => { setVb(0); setPts([[0, 0]]); setPred(null); setGuess(""); setChecked(false); if (o) o(); };
  const newMystery = () => reset(() => { setMystery(true); setCa([0.04, 0.06, 0.075, 0.09, 0.11, 0.125, 0.14, 0.16][Math.floor(Math.random() * 8)]); });
  const pour = (dv) => { setVb((v) => { const n = Math.min(TI_VMAX, Math.round((v + dv) * 100) / 100); setPts((p) => (p[p.length - 1][0] === n ? p : [...p, [n, 0]])); return n; }); setDrop((d) => d + 1); };
  const stop = () => { if (hold.current) { clearInterval(hold.current); hold.current = null; } };
  useEffect(() => stop, []);
  const passed = vb > ve + 0.3;
  const eqClass = pHe < 6.5 ? "lt" : pHe > 7.5 ? "gt" : "eq";
  // meilleur indicateur : celui dont la zone de virage contient le pH à l'équivalence
  const good = Object.keys(TI_IND).filter((k) => pHe >= TI_IND[k].lo - 0.6 && pHe <= TI_IND[k].hi + 0.6);
  // courbe
  const GW = 340, GH = 170, x0 = 30, x1 = 332, y0 = 150, y1 = 12;
  const X = (v) => x0 + ((x1 - x0) * v) / TI_VMAX, Y = (p) => y0 - ((y0 - y1) * p) / 14;
  const path = pts.map(([v], k) => `${k ? "L" : "M"}${X(v).toFixed(1)} ${Y(tiPH(acid, ca, v)).toFixed(1)}`).join(" ");
  const col = tiColor(ind, pH), lvl = 150 * (vb / TI_VMAX);
  const g = parseFloat(String(guess).replace(",", ".")), ok = checked && Math.abs(g - ca) / ca < 0.06;
  return (
    <div className="cq-ti">
      <p className="cq-lab-intro">{L.tiIntro}</p>
      <div className="cq-ch-params">
        <label className="cq-bc-sl"><span>{L.tiAcid}</span>
          <select value={acid} onChange={(ev) => reset(() => setAcid(ev.target.value))}><option value="hcl">{L.tiHcl}</option><option value="eth">{L.tiEth}</option></select></label>
        <label className="cq-bc-sl"><span>{L.tiInd}</span>
          <select value={ind} onChange={(ev) => setInd(ev.target.value)}>{Object.keys(TI_IND).map((k) => <option key={k} value={k}>{L["tiI_" + k]} ({fm(TI_IND[k].lo, 1)} – {fm(TI_IND[k].hi, 1)})</option>)}</select></label>
      </div>
      <div className="cq-rx-row">
        {[0.05, 0.1, 0.15].map((c) => <button key={c} type="button" className={"cq-orb-btn" + (!mystery && ca === c ? " on" : "")} onClick={() => reset(() => { setMystery(false); setCa(c); })}><span dir="ltr">{fm(c, 2)} mol/L</span></button>)}
        <button type="button" className={"cq-orb-btn" + (mystery ? " on" : "")} onClick={newMystery}>❓ {L.tiMystery}</button>
      </div>
      <p className="cq-nz-txt">{L.tiSetup.replace("{va}", TI_VA).replace("{f}", TI_ACIDS[acid].f).replace("{ca}", mystery ? "?" : fm(ca, 2)).replace("{cb}", fm(TI_CB, 2))}</p>
      {vb === 0 && (
        <div className="cq-ch-pred"><p><b>{L.tiPredQ}</b></p>
          <div className="cq-rx-row">{["lt", "eq", "gt"].map((o) => <button key={o} type="button" className={"cq-orb-btn" + (pred === o ? " on" : "")} aria-pressed={pred === o} onClick={() => setPred(o)}>{L["tiP_" + o]}</button>)}</div></div>
      )}
      <svg viewBox="0 0 340 250" className="cq-bc-svg" role="img" aria-label={L.tiSceneA} dir="ltr">
        <rect x="0" y="0" width="340" height="250" rx="12" className="cq-rx-bg" />
        {/* burette */}
        <rect x="160" y="10" width="20" height="150" rx="3" className="cq-ti-glass" />
        <rect x="161.5" y={11 + lvl} width="17" height={148 - lvl} className="cq-ti-base" />
        {[0, 10, 20, 30, 40].map((v) => <g key={v}><line x1="180" y1={10 + 150 * (v / 40)} x2="186" y2={10 + 150 * (v / 40)} className="cq-bc-ax" /><text x="189" y={13 + 150 * (v / 40)} className="cq-bc-t cq-bc-dim">{v}</text></g>)}
        <path d="M166 160 L174 160 L171.5 174 L168.5 174 Z" className="cq-ti-glass" />
        {drop > 0 && <circle key={drop} cx="170" cy="178" r="3" className="cq-ti-drop" />}
        <text x="150" y="24" textAnchor="end" className="cq-bc-t">NaOH</text>
        <text x="150" y="36" textAnchor="end" className="cq-bc-t cq-bc-dim">{L.tiPoured}</text>
        <text x="150" y="52" textAnchor="end" className="cq-ti-big">{fm(vb, 2)} mL</text>
        {/* bécher */}
        <path d={`M120 ${232 - 44 - vb * 0.45} L220 ${232 - 44 - vb * 0.45} L220 232 Q220 238 214 238 L126 238 Q120 238 120 232 Z`} style={{ fill: col, transition: "fill .25s" }} opacity="0.85" />
        <path d="M118 176 L118 232 Q118 240 126 240 L214 240 Q222 240 222 232 L222 176" className="cq-ti-beaker" />
        {/* pH-mètre */}
        <rect x="236" y="186" width="92" height="46" rx="8" className="cq-ti-meter" />
        <text x="282" y="202" textAnchor="middle" className="cq-bc-t cq-bc-dim">{L.tiMeter}</text>
        <text x="282" y="224" textAnchor="middle" className="cq-ti-big">pH {fm(pH, 2)}</text>
        <line x1="236" y1="200" x2="212" y2="216" className="cq-bc-ax" />
        <rect x="10" y="196" width="96" height="36" rx="8" className="cq-ti-meter" />
        <text x="58" y="210" textAnchor="middle" className="cq-bc-t cq-bc-dim">{L["tiI_" + ind]}</text>
        <rect x="20" y="216" width="76" height="9" rx="4" style={{ fill: col, transition: "fill .25s" }} />
      </svg>
      <div className="cq-rx-row cq-ch-ctl">
        <button type="button" className="cq-lab-go cq-ti-hold" disabled={vb >= TI_VMAX}
                onPointerDown={(e) => { e.preventDefault(); pour(0.2); stop(); hold.current = setInterval(() => pour(0.2), 110); }}
                onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pour(0.5); } }}>💧 {L.tiHold}</button>
        <button type="button" className="cq-anim-btn" disabled={vb >= TI_VMAX} onClick={() => pour(0.05)}>{L.tiDrop}</button>
        <button type="button" className="cq-anim-btn" disabled={vb >= TI_VMAX} onClick={() => pour(1)}>+1 mL</button>
        <button type="button" className="cq-anim-btn" onClick={() => reset()}>{L.ceResetBtn}</button>
      </div>
      <p className="cq-rx-hint">{L.tiHint}</p>
      <h4 className="cq-bc-h">{L.tiCurveH}</h4>
      <svg viewBox={`0 0 ${GW} ${GH + 12}`} className="cq-bc-svg" role="img" aria-label={L.tiCurveH} dir="ltr">
        <rect x="0" y="0" width={GW} height={GH + 12} rx="12" className="cq-rx-bg" />
        <rect x={x0} y={Y(TI_IND[ind].hi)} width={x1 - x0} height={Y(TI_IND[ind].lo) - Y(TI_IND[ind].hi)} className="cq-ti-zone" />
        <line x1={x0} y1={y0} x2={x1} y2={y0} className="cq-bc-ax" /><line x1={x0} y1={y1} x2={x0} y2={y0} className="cq-bc-ax" />
        <line x1={x0} y1={Y(7)} x2={x1} y2={Y(7)} className="cq-ch-ref" />
        {[0, 7, 14].map((p) => <text key={p} x={x0 - 4} y={Y(p) + 3} textAnchor="end" className="cq-bc-t cq-bc-dim">{p}</text>)}
        {[0, 10, 20, 30, 40].map((v) => <text key={v} x={X(v)} y={GH + 6} textAnchor="middle" className="cq-bc-t cq-bc-dim">{v}</text>)}
        <text x={x0 + 4} y={y1 + 4} className="cq-bc-t cq-bc-dim">pH</text><text x={x1} y={y0 - 4} textAnchor="end" className="cq-bc-t cq-bc-dim">V NaOH (mL)</text>
        {passed && !mystery && <><line x1={X(ve)} y1={y1} x2={X(ve)} y2={y0} className="cq-bc-e" /><text x={X(ve) + 3} y={y1 + 14} className="cq-bc-t cq-bc-te">Vₑ = {fm(ve, 1)} mL · pH {fm(pHe, 1)}</text></>}
        <path d={path} className="cq-ce-line" />
        <circle cx={X(vb)} cy={Y(pH)} r="3.5" className="cq-ce-pt" />
        <text x={x1 - 2} y={Y(TI_IND[ind].hi) - 3} textAnchor="end" className="cq-bc-t cq-bc-dim">{L.tiZone}</text>
      </svg>
      <p className={"cq-mol-status " + (passed ? "ok" : "hyp")} aria-live="polite">{vb === 0 ? L.tiSt0 : !passed && vb < ve - 0.3 ? L.tiStBefore : !passed ? L.tiStNear : L.tiStAfter}</p>
      {passed && !mystery && <p className="cq-nz-txt">{L["tiEq_" + eqClass].replace("{p}", fm(pHe, 1))}{pred ? " " + (pred === eqClass ? L.chPredOk : L.tiPredNo) : ""} {good.includes(ind) ? L.tiIndOk : L.tiIndBad.replace("{x}", good.map((k) => L["tiI_" + k]).join(", "))}</p>}
      {passed && !mystery && <p className="cq-nz-txt" dir="ltr">Cₐ·Vₐ = C(NaOH)·Vₑ → Cₐ = {fm(TI_CB, 2)} × {fm(ve, 1)} / {TI_VA} = {fm(ca, 3)} mol/L</p>}
      {mystery && passed && (
        <div className="cq-ch-pred"><p><b>{L.tiAsk}</b></p>
          <div className="cq-rx-row">
            <input className="cq-ti-in" inputMode="decimal" value={guess} onChange={(ev) => { setGuess(ev.target.value); setChecked(false); }} aria-label={L.tiAsk} placeholder="0,000" /> <span className="cq-orb-lab">mol/L</span>
            <button type="button" className="cq-lab-go" disabled={!(g > 0)} onClick={() => setChecked(true)}>{L.tiCheck}</button>
          </div>
          {checked && <p className={"cq-mol-status " + (ok ? "ok" : "bad")}>{ok ? L.tiRight.replace("{c}", fm(ca, 3)).replace("{v}", fm(ve, 1)) : L.tiWrong}</p>}
        </div>
      )}
      <p className="cq-nz-txt" dir="ltr"><b>{TI_ACIDS[acid].strong ? "H₃O⁺ + HO⁻ → 2 H₂O" : "CH₃COOH + HO⁻ → CH₃COO⁻ + H₂O"}</b></p>
      <p className="cq-nz-txt">{TI_ACIDS[acid].strong ? L.tiExplStrong : L.tiExplWeak}</p>
      <p className="cq-nz-txt cq-rx-note">⚠ {L.tiSafety}</p>
      <p className="cq-nrg-src">{L.tiModel}</p>
    </div>
  );
}
/* ===================== Laboratoire des conditions : température et pression ===================== */
const pKwAt = (tc) => { const T = tc + 273.15; return 4470.99 / T - 6.0875 + 0.01706 * T; };          // eau liquide (Harned et Owen)
const waterTeb = (atm) => { const lg = Math.log10(atm * 760); return atm > 1 ? 1810.94 / (8.14019 - lg) - 244.485 : 1730.63 / (8.07131 - lg) - 233.426; };   // équation d'Antoine
const CD_PRESETS = [["cdP_cntp", 0, 1], ["cdP_amb", 25, 1], ["cdP_niamey", 42, 0.98], ["cdP_everest", 20, 0.33], ["cdP_cooker", 110, 2]];
function ParticleBox({ mode, speed, fill, n, label }) {
  const ref = useRef(null), st = useRef({ ps: [], mode, speed, fill, n });
  st.current.mode = mode; st.current.speed = speed; st.current.fill = fill; st.current.n = n;
  useEffect(() => {
    const W = 340, H = 150, NMAX = 48, S = st.current;
    for (let i = 0; i < NMAX; i++) S.ps.push({ x: 10 + Math.random() * (W - 20), y: 10 + Math.random() * (H - 20), a: Math.random() * 6.28, ph: Math.random() * 6.28 });
    const g = ref.current; g.innerHTML = S.ps.map(() => '<circle r="4.5"/>').join("");
    let raf, last = performance.now(), vis = true, io;
    try { io = new IntersectionObserver((e) => { vis = e[0].isIntersecting; }); io.observe(g.ownerSVGElement); } catch (e) {}
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!vis) return;
      const top = S.mode === "gas" ? H * (1 - S.fill) + 6 : S.mode === "liquid" ? H * 0.52 : H * 0.5;
      S.ps.forEach((p, i) => {
        const el = g.children[i]; if (i >= S.n) { el.setAttribute("opacity", "0"); return; } el.setAttribute("opacity", "1");
        if (S.mode === "solid") {
          const c = i % 8, r = Math.floor(i / 8), tx = 100 + c * 20, ty = H - 12 - r * 14, j = 1.2 + S.speed * 2.5;
          p.x += (tx - p.x) * Math.min(1, dt * 6); p.y += (ty - p.y) * Math.min(1, dt * 6);
          el.setAttribute("cx", (p.x + Math.sin(now / 90 + p.ph) * j).toFixed(1)); el.setAttribute("cy", (p.y + Math.cos(now / 110 + p.ph * 2) * j).toFixed(1));
        } else {
          const v = S.mode === "gas" ? 60 + 190 * S.speed : 14 + 26 * S.speed;
          if (S.mode === "liquid") p.a += (Math.random() - 0.5) * dt * 9;
          p.x += Math.cos(p.a) * v * dt; p.y += Math.sin(p.a) * v * dt;
          if (p.x < 6) { p.x = 6; p.a = Math.PI - p.a; } if (p.x > W - 6) { p.x = W - 6; p.a = Math.PI - p.a; }
          if (p.y > H - 6) { p.y = H - 6; p.a = -p.a; }
          if (p.y < top) { if (p.y < top - 4) p.y += (top - p.y) * Math.min(1, dt * 5); else p.y = top; if (Math.sin(p.a) < 0) p.a = -p.a; }
          el.setAttribute("cx", p.x.toFixed(1)); el.setAttribute("cy", p.y.toFixed(1));
        }
      });
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); try { io && io.disconnect(); } catch (e) {} };
  }, []);
  const lidY = mode === "gas" && fill < 1 ? 150 * (1 - fill) : -10;
  return (
    <svg viewBox="0 0 340 150" className={"cq-bc-svg cq-pb cq-pb-" + mode} role="img" aria-label={label}>
      <rect x="0" y="0" width="340" height="150" rx="12" className="cq-rx-bg" />
      <rect x="0" y={lidY - 6} width="340" height="6" className="cq-pb-lid" style={{ transition: "y .3s" }} />
      <g ref={ref} />
    </svg>
  );
}
function ConditionsLab({ L, lang }) {
  const [tc, setTc] = useState(25), [p, setP] = useState(1), [sol, setSol] = useState("water"), [n, setN] = useState(1);
  const [won, setWon] = useState({});
  const fm = (x, d) => x.toFixed(d).replace(".", lang === "en" ? "." : ",");
  const teb = waterTeb(p), state = tc < 0 ? "solid" : tc < teb ? "liquid" : "gas";
  const pKw = pKwAt(Math.max(0, Math.min(tc, 150))), Kw = Math.pow(10, -pKw), neutral = pKw / 2;
  const C = 0.01, x = C / 2 + Math.sqrt((C * C) / 4 + Kw);
  const pH = sol === "water" ? neutral : sol === "hcl" ? -Math.log10(x) : pKw + Math.log10(x);
  const V = (n * 0.082057 * (tc + 273.15)) / p, Vm = V / n;
  useEffect(() => {
    const w = {};
    if (state === "gas" && tc >= 76 && tc <= 84) w.boil80 = true;
    if (Math.abs(Vm - 22.4) < 0.15) w.vm = true;
    if (sol === "water" && state === "liquid" && neutral < 6.6) w.ph = true;
    if (Object.keys(w).some((k) => !won[k])) setWon((o) => ({ ...o, ...w }));
  }, [tc, p, sol, state, Vm, neutral]);
  return (
    <div className="cq-ti">
      <p className="cq-lab-intro">{L.cdIntro}</p>
      <div className="cq-rx-row"><span className="cq-orb-lab">{L.cdPresets}</span>
        {CD_PRESETS.map(([k, t, pp]) => <button key={k} type="button" className={"cq-orb-btn" + (tc === t && p === pp ? " on" : "")} onClick={() => { setTc(t); setP(pp); }}>{L[k]}</button>)}
      </div>
      <div className="cq-ch-params">
        <label className="cq-bc-sl"><span>{L.ceTemp}{lang === "fr" ? " :" : ":"} <b dir="ltr">{tc} °C</b> <span className="cq-bc-dim" dir="ltr">({fm(tc + 273.15, 0)} K)</span></span>
          <input type="range" min="-40" max="200" step="1" value={tc} onChange={(ev) => setTc(+ev.target.value)} aria-label={L.ceTemp} /></label>
        <label className="cq-bc-sl"><span>{L.cdPress}{lang === "fr" ? " :" : ":"} <b dir="ltr">{fm(p, 2)} atm</b> <span className="cq-bc-dim" dir="ltr">({fm(p * 1013.25, 0)} hPa)</span></span>
          <input type="range" min="0.1" max="5" step="0.01" value={p} onChange={(ev) => setP(+ev.target.value)} aria-label={L.cdPress} /></label>
      </div>
      <div className="cq-ch-pred"><p><b>{L.cdChal}</b></p>
        {["boil80", "vm", "ph"].map((k) => <p key={k} className={won[k] ? "cq-cd-won" : ""}>{won[k] ? "✅" : "⬜"} {L["cdC_" + k]}</p>)}
      </div>

      <h4 className="cq-bc-h">{L.cdWaterH}</h4>
      <ParticleBox mode={state} speed={Math.max(0.05, (tc + 40) / 240)} fill={1} n={48} label={L["cdSt_" + state]} />
      <p className={"cq-mol-status " + (state === "liquid" ? "ok" : "hyp")} aria-live="polite">{L["cdSt_" + state]}</p>
      <p className="cq-nz-txt">{L.cdTeb.replace("{p}", fm(p, 2)).replace("{t}", fm(teb, 0))} {p < 0.9 ? L.cdLowP : p > 1.1 ? L.cdHighP : L.cdNormP}</p>
      <p className="cq-rx-hint">{L.cdWaterNote}</p>

      <h4 className="cq-bc-h">{L.cdPhH}</h4>
      <div className="cq-rx-row">
        {[["water", L.cdSolW], ["hcl", "HCl 0,01 mol/L"], ["naoh", "NaOH 0,01 mol/L"]].map(([k, lab]) => <button key={k} type="button" className={"cq-orb-btn" + (sol === k ? " on" : "")} onClick={() => setSol(k)}>{lang === "en" ? lab.replace(",", ".") : lab}</button>)}
      </div>
      {state !== "liquid" ? <p className="cq-nz-txt">{L.cdPhNo}</p> : (
        <>
          <div className="cq-mol-tiles" dir="ltr">
            <span><b>{fm(pH, 2)}</b><i>pH</i></span>
            <span><b>{fm(neutral, 2)}</b><i>{L.cdNeutral}</i></span>
            <span><b>{fm(pKw, 2)}</b><i>pKe</i></span>
          </div>
          <svg viewBox="0 0 340 46" className="cq-bc-svg" role="img" aria-label="pH" dir="ltr">
            <defs><linearGradient id="cd-ph" x1="0" x2="1"><stop offset="0" stopColor="#e8503a" /><stop offset="0.5" stopColor="#5fd39b" /><stop offset="1" stopColor="#6f5fd8" /></linearGradient></defs>
            <rect x="10" y="14" width="320" height="10" rx="5" fill="url(#cd-ph)" />
            <line x1={10 + (320 * neutral) / 14} y1="8" x2={10 + (320 * neutral) / 14} y2="30" className="cq-bc-e" />
            <text x={10 + (320 * neutral) / 14} y="42" textAnchor="middle" className="cq-bc-t cq-bc-te">{L.cdNeutralS}</text>
            <circle cx={10 + (320 * Math.max(0, Math.min(14, pH))) / 14} cy="19" r="6" className="cq-ce-pt" />
          </svg>
          <p className="cq-nz-txt">{sol === "water" ? L.cdPhWater : sol === "hcl" ? L.cdPhAcid : L.cdPhBase}</p>
        </>
      )}

      <h4 className="cq-bc-h">{L.cdGasH}</h4>
      <label className="cq-bc-sl"><span>{L.cdN}{lang === "fr" ? " :" : ":"} <b dir="ltr">{fm(n, 1)} mol</b></span>
        <input type="range" min="0.5" max="2" step="0.1" value={n} onChange={(ev) => setN(+ev.target.value)} aria-label={L.cdN} /></label>
      <ParticleBox mode="gas" speed={Math.sqrt((tc + 273.15) / 473)} fill={Math.max(0.12, Math.min(1, V / 80))} n={Math.round(n * 24)} label={L.cdGasH} />
      <div className="cq-mol-tiles" dir="ltr">
        <span><b>{fm(V, 1)} L</b><i>{L.cdVol}</i></span>
        <span><b>{fm(Vm, 1)} L/mol</b><i>{L.cdVm}</i></span>
      </div>
      <p className="cq-nz-txt" dir="ltr"><b>P·V = n·R·T</b> → V = {fm(n, 1)} × {fm(0.0821, 4)} × {fm(tc + 273.15, 0)} / {fm(p, 2)} = {fm(V, 1)} L</p>
      <p className="cq-nz-txt">{L.cdGasTxt}</p>
      <p className="cq-nrg-src">{L.cdModel}</p>
    </div>
  );
}

/* ===================== Nature des solutions : acide, base, neutre ; fort ou faible ===================== */
const SO_LIST = [
  { id: "hcl", f: "HCl", t: "sa" }, { id: "hno3", f: "HNO₃", t: "sa" }, { id: "hcooh", f: "HCOOH", t: "wa", pKa: 3.75 }, { id: "ch3cooh", f: "CH₃COOH", t: "wa", pKa: 4.76 },
  { id: "nh4cl", f: "NH₄Cl", t: "wa", pKa: 9.25 }, { id: "nacl", f: "NaCl", t: "n" }, { id: "ch3coona", f: "CH₃COONa", t: "wb", pKa: 4.76 }, { id: "nh3", f: "NH₃", t: "wb", pKa: 9.25 },
  { id: "naoh", f: "NaOH", t: "sb" }, { id: "koh", f: "KOH", t: "sb" },
];
function soPH(s, C) {
  const Kw = 1e-14;
  if (s.t === "n") return { pH: 7, a: null };
  if (s.t === "sa") return { pH: -Math.log10(C / 2 + Math.sqrt((C * C) / 4 + Kw)), a: 1 };
  if (s.t === "sb") return { pH: 14 + Math.log10(C / 2 + Math.sqrt((C * C) / 4 + Kw)), a: 1 };
  const Ka = Math.pow(10, -s.pKa); let lo = 0, hi = 14;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, h = Math.pow(10, -m);
    const f = s.t === "wa" ? h - Kw / h - (C * Ka) / (Ka + h) : h + (C * h) / (Ka + h) - Kw / h;
    if (f > 0) lo = m; else hi = m; }
  const pH = (lo + hi) / 2, h = Math.pow(10, -pH);
  return { pH, a: s.t === "wa" ? Ka / (Ka + h) : h / (Ka + h) };
}
function SolutionsLab({ L, lang }) {
  const [id, setId] = useState("ch3cooh"), [lc, setLc] = useState(-1), [id2, setId2] = useState("hcl");
  const fm = (x, d) => x.toFixed(d).replace(".", lang === "en" ? "." : ",");
  const s = SO_LIST.find((x) => x.id === id), s2 = SO_LIST.find((x) => x.id === id2), C = Math.pow(10, lc);
  const r = soPH(s, C), r2 = soPH(s2, C);
  const cFmt = lc >= -2 ? fm(C, lc >= -1 ? 2 : 3) : `10${"⁻" + SUPN(Math.round(-lc))}`;
  const bar = (pH, cls) => <circle cx={10 + (320 * Math.max(0, Math.min(14, pH))) / 14} cy="19" r="6" className={cls} />;
  const row = (sub, res) => (
    <div className="cq-so-row">
      <p className="cq-mol-name" dir="ltr">{sub.f} <span className="cq-so-nm">{L["soN_" + sub.id]}</span></p>
      <p className={"cq-mol-status " + (sub.t === "n" ? "ok" : sub.t[1] === "a" ? "bad" : "hyp")}>{L["soT_" + sub.t]}</p>
      <div className="cq-mol-tiles" dir="ltr">
        <span><b>{fm(res.pH, 2)}</b><i>pH</i></span>
        {res.a !== null && <span><b>{res.a > 0.995 ? "100" : res.a < 0.001 ? "< 0,1".replace(",", lang === "en" ? "." : ",") : fm(res.a * 100, res.a < 0.1 ? 1 : 0)} %</b><i>{sub.t[1] === "a" || sub.t === "sb" ? L.soAlphaA : L.soAlphaB}</i></span>}
        {sub.pKa && <span><b>{fm(sub.pKa, 2)}</b><i>pKa</i></span>}
      </div>
      <div className="cq-so-ind">{Object.keys(TI_IND).map((k) => <span key={k}><i style={{ background: tiColor(k, res.pH) }} />{L["tiI_" + k]}</span>)}</div>
    </div>
  );
  return (
    <div className="cq-ti">
      <p className="cq-lab-intro">{L.soIntro}</p>
      <div className="cq-ch-params">
        <label className="cq-bc-sl"><span>{L.soSub}</span>
          <select value={id} onChange={(ev) => setId(ev.target.value)}>{SO_LIST.map((x) => <option key={x.id} value={x.id}>{x.f} — {L["soN_" + x.id]}</option>)}</select></label>
        <label className="cq-bc-sl"><span>{L.soCmp}</span>
          <select value={id2} onChange={(ev) => setId2(ev.target.value)}>{SO_LIST.map((x) => <option key={x.id} value={x.id}>{x.f} — {L["soN_" + x.id]}</option>)}</select></label>
      </div>
      <label className="cq-bc-sl"><span>{L.soConc}{lang === "fr" ? " :" : ":"} <b dir="ltr">{cFmt} mol/L</b></span>
        <input type="range" min="-5" max="0" step="0.5" value={lc} onChange={(ev) => setLc(+ev.target.value)} aria-label={L.soConc} /></label>
      <div className="cq-rx-row">
        <button type="button" className="cq-lab-go" disabled={lc <= -5} onClick={() => setLc((x) => Math.max(-5, x - 1))}>💧 {L.soDilute}</button>
        <button type="button" className="cq-anim-btn" onClick={() => setLc(-1)}>{L.ceResetBtn}</button>
      </div>
      <svg viewBox="0 0 340 50" className="cq-bc-svg" role="img" aria-label="pH" dir="ltr">
        <defs><linearGradient id="so-ph" x1="0" x2="1"><stop offset="0" stopColor="#e8503a" /><stop offset="0.5" stopColor="#5fd39b" /><stop offset="1" stopColor="#6f5fd8" /></linearGradient></defs>
        <rect x="10" y="14" width="320" height="10" rx="5" fill="url(#so-ph)" />
        {[0, 7, 14].map((p) => <text key={p} x={10 + (320 * p) / 14} y="42" textAnchor="middle" className="cq-bc-t cq-bc-dim">{p}</text>)}
        <text x="90" y="42" textAnchor="middle" className="cq-bc-t cq-bc-dim">{L.soAcid}</text><text x="250" y="42" textAnchor="middle" className="cq-bc-t cq-bc-dim">{L.soBasic}</text>
        {bar(r2.pH, "cq-so-pt2")}{bar(r.pH, "cq-ce-pt")}
      </svg>
      {row(s, r)}
      <p className="cq-nz-txt">{L["soX_" + s.t]}</p>
      <h4 className="cq-bc-h">{L.soCmpH}</h4>
      {row(s2, r2)}
      <p className="cq-nz-txt">{L.soDilTxt}</p>
      <p className="cq-nrg-src">{L.soModel}</p>
    </div>
  );
}

/* ===================== Oxydoréduction : lame de métal et pile ===================== */
const RX_COUPLES = [   // potentiels standard à 25 °C (V) ; sf : solution usuelle ; test : réactif, couleur et formule du précipité
  { m: "Ag", ion: "Ag⁺", n: 1, E: 0.80, mc: "#d8dde6", ic: [214, 232, 245], sf: "AgNO₃", cn: "none", test: ["cl", "#f2f2f2", "AgCl", "white"] },
  { m: "Fe²⁺", ion: "Fe³⁺", n: 1, E: 0.77, mc: null, ic: [222, 150, 50], soln: true, sf: "FeCl₃", cn: "rust", test: ["naoh", "#a8501e", "Fe(OH)₃", "rustp"] },
  { m: "Cu", ion: "Cu²⁺", n: 2, E: 0.34, mc: "#c8743a", ic: [70, 150, 235], sf: "CuSO₄", cn: "blue", test: ["naoh", "#3f7fe0", "Cu(OH)₂", "blue"] },
  { m: "H₂", ion: "H⁺", n: 1, E: 0, mc: "#ffffff", ic: [214, 232, 245], gas: true, sf: "HCl", cn: "none", test: ["bbt", "#e8d44d", "", "yellow"] },
  { m: "Pb", ion: "Pb²⁺", n: 2, E: -0.13, mc: "#6a7080", ic: [214, 232, 245], sf: "Pb(NO₃)₂", cn: "none", test: ["naoh", "#f2f2f2", "Pb(OH)₂", "white", true] },
  { m: "Fe", ion: "Fe²⁺", n: 2, E: -0.44, mc: "#7d8594", ic: [170, 215, 170], sf: "FeSO₄", cn: "palegreen", test: ["naoh", "#5f8f5a", "Fe(OH)₂", "green"] },
  { m: "Zn", ion: "Zn²⁺", n: 2, E: -0.76, mc: "#aab4c4", ic: [214, 232, 245], sf: "ZnSO₄", cn: "none", test: ["naoh", "#f2f2f2", "Zn(OH)₂", "white", true] },
  { m: "Al", ion: "Al³⁺", n: 3, E: -1.66, mc: "#cfd6e0", ic: [214, 232, 245], sf: "Al₂(SO₄)₃", cn: "none", test: ["naoh", "#f2f2f2", "Al(OH)₃", "white", true] },
  { m: "Mg", ion: "Mg²⁺", n: 2, E: -2.37, mc: "#dfe4ec", ic: [214, 232, 245], sf: "MgSO₄", cn: "none", test: ["naoh", "#f2f2f2", "Mg(OH)₂", "white"] },
];
const rxC = (m) => RX_COUPLES.find((c) => c.m === m);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
function rxEquation(red, ox) {   // red : métal réducteur ; ox : couple dont l'ion est l'oxydant
  let Lm = (red.n * ox.n) / gcd(red.n, ox.n), a = Lm / red.n, b = Lm / ox.n;
  if (ox.gas && b % 2) { a *= 2; b *= 2; }
  const k = (n) => (n === 1 ? "" : n + " ");
  if (red.ion === ox.m) return `${k(a)}${red.m} + ${k(b)}${ox.ion} → ${k(a + b)}${ox.m}`;
  return `${k(a)}${red.m} + ${k(b)}${ox.ion} → ${k(a)}${red.ion} + ${ox.gas ? k(b / 2) : k(b)}${ox.m}`;
}
function RedoxLab({ L, lang }) {
  const [metal, setMetal] = useState("Zn"), [sol, setSol] = useState("Cu"), [t, setT] = useState(0), [run, setRun] = useState(false), [pred, setPred] = useState(null);
  const [pa, setPa] = useState("Zn"), [pb, setPb] = useState("Cu"), [closed, setClosed] = useState(false);
  const fm = (x, d) => x.toFixed(d).replace(".", lang === "en" ? "." : ",");
  const red = rxC(metal), ox = rxC(sol), reacts = metal !== sol && ox.E > red.E;
  const [tested, setTested] = useState(false);
  const reset = () => { setT(0); setRun(false); setPred(null); setTested(false); };
  useEffect(() => {
    if (!run) return;
    let raf, last = performance.now();
    const tick = (now) => { const dt = (now - last) / 1000; last = now; setT((x) => { const n = Math.min(1, x + dt / 5); if (n >= 1) setRun(false); return n; }); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [run]);
  const k = reacts ? t : 0, plunged = t > 0 || run;
  const endC = ox.soln ? red.ic.map((c, i) => (c + [170, 215, 170][i]) / 2) : red.ic;
  const col = `rgb(${ox.ic.map((c, i) => Math.round(c + (endC[i] - c) * k)).join(",")})`;
  const metals = RX_COUPLES.filter((c) => !c.gas && !c.soln);
  // pile
  const ca = rxC(pa), cb = rxC(pb), an = ca.E < cb.E ? ca : cb, cat = ca.E < cb.E ? cb : ca, emf = cat.E - an.E, same = pa === pb;
  return (
    <div className="cq-ti">
      <p className="cq-lab-intro">{L.rdIntro}</p>
      <h4 className="cq-bc-h">{L.rdBladeH}</h4>
      <div className="cq-ch-params">
        <label className="cq-bc-sl"><span>{L.rdMetal}</span>
          <select value={metal} onChange={(ev) => { setMetal(ev.target.value); reset(); }}>{metals.map((c) => <option key={c.m} value={c.m}>{c.m} — {NM(symZ(c.m), lang)}</option>)}</select></label>
        <label className="cq-bc-sl"><span>{L.rdSol}</span>
          <select value={sol} onChange={(ev) => { setSol(ev.target.value); reset(); }}>{RX_COUPLES.map((c) => <option key={c.m} value={c.m}>{c.sf} — {L["rdS_" + c.sf.replace(/[^A-Za-z]/g, "")]} ({c.ion})</option>)}</select></label>
      </div>
      <div className="cq-so-row">
        <p className="cq-mol-name"><span dir="ltr">{ox.ion}</span> <span className="cq-so-nm">{L.rdIdH}</span></p>
        <div className="cq-rd-id">
          <svg viewBox="0 0 70 110" className="cq-rd-tube" role="img" aria-label={ox.ion}>
            <path d="M20 6 L20 86 Q20 104 35 104 Q50 104 50 86 L50 6" className="cq-ti-beaker" />
            <path d="M22 30 L22 86 Q22 102 35 102 Q48 102 48 86 L48 30 Z" style={{ fill: tested && ox.test[0] === "bbt" ? ox.test[1] : `rgb(${ox.ic.join(",")})`, transition: "fill .4s" }} opacity="0.85" />
            {tested && ox.test[0] !== "bbt" && <path d="M22 70 L22 86 Q22 102 35 102 Q48 102 48 86 L48 70 Z" style={{ fill: ox.test[1] }} />}
          </svg>
          <div>
            <p className="cq-nz-txt"><i className="cq-cpk-dot" style={{ background: `rgb(${ox.ic.join(",")})` }} />{L.rdIdCol}{lang === "fr" ? " :" : ":"} <b>{L["rdCol_" + ox.cn]}</b></p>
            <button type="button" className="cq-anim-btn" onClick={() => setTested((x) => !x)}>💧 {tested ? L.rdTestUndo : L["rdAdd_" + ox.test[0]]}</button>
            {tested && <p className="cq-nz-txt" aria-live="polite">{ox.test[0] === "bbt" ? L.rdTestH : L.rdPrec.replace("{c}", L["rdCol_" + ox.test[3]]).replace("{f}", ox.test[2])}{ox.test[4] ? " " + L.rdAmph : ""}{ox.test[2] === "Fe(OH)₂" ? " " + L.rdFe2Air : ""}{ox.test[2] === "AgCl" ? " " + L.rdAgLight : ""}</p>}
          </div>
        </div>
      </div>
      {!plunged && (
        <div className="cq-ch-pred"><p><b>{L.rdPredQ}</b></p>
          <div className="cq-rx-row">{[["y", L.rdYes], ["n", L.rdNo]].map(([o, lab]) => <button key={o} type="button" className={"cq-orb-btn" + (pred === o ? " on" : "")} aria-pressed={pred === o} onClick={() => setPred(o)}>{lab}</button>)}</div></div>
      )}
      <svg viewBox="0 0 340 190" className="cq-bc-svg" role="img" aria-label={L.rdBladeH} dir="ltr">
        <rect x="0" y="0" width="340" height="190" rx="12" className="cq-rx-bg" />
        <rect x="158" y={plunged ? 40 : 6} width="24" height="120" rx="2" style={{ fill: red.mc, transition: "y .6s" }} />
        <text x="170" y={plunged ? 34 : 140} textAnchor="middle" className="cq-bc-t" style={{ transition: "y .6s" }}>{plunged ? red.m : ""}</text>
        <rect x="112" y="92" width="116" height="80" style={{ fill: col }} opacity="0.8" />
        {plunged && reacts && !ox.gas && !ox.soln && <rect x={156 - 3 * k} y="94" width={28 + 6 * k} height="66" rx="3" style={{ fill: ox.mc }} opacity={Math.min(1, k * 1.6)} />}
        {plunged && reacts && ox.gas && t < 1 && [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={150 + i * 8} cy={150 - ((t * 400 + i * 23) % 56)} r="3" className="cq-rd-bub" />)}
        <path d="M110 76 L110 172 Q110 180 118 180 L222 180 Q230 180 230 172 L230 76" className="cq-ti-beaker" />
        <text x="244" y="130" className="cq-bc-t">{reacts && k > 0.6 ? red.ion + (ox.soln ? " + Fe²⁺" : "") : ox.ion}</text>
        {plunged && reacts && !ox.gas && !ox.soln && k > 0.3 && <text x="100" y="130" textAnchor="end" className="cq-bc-t cq-bc-te">{L.rdDeposit.replace("{m}", ox.m)}</text>}
      </svg>
      <div className="cq-rx-row">
        <button type="button" className="cq-lab-go" disabled={run || t >= 1} onClick={() => { setT(0.001); setRun(true); }}>⬇ {L.rdPlunge}</button>
        <button type="button" className="cq-anim-btn" onClick={reset}>{L.ceResetBtn}</button>
      </div>
      {plunged && (
        <>
          <p className={"cq-mol-status " + (reacts ? "ok" : "hyp")} aria-live="polite">{reacts ? L.rdReact : metal === sol ? L.rdSame : L.rdNoReact}{pred ? " " + ((pred === "y") === reacts ? L.chPredOk : L.rdPredNo) : ""}</p>
          {reacts ? (
            <>
              <p className="cq-nz-txt" dir="ltr"><b>{rxEquation(red, ox)}</b></p>
              <p className="cq-nz-txt" dir="ltr">{L.rdOxid}: {red.m} → {red.ion} + {red.n} e⁻<br />{L.rdRedu}: {ox.gas ? "2 H⁺ + 2 e⁻ → H₂" : `${ox.ion} + ${ox.n} e⁻ → ${ox.m}`}</p>
              {ox.soln && <p className="cq-nz-txt">{L.rdFe3Note}</p>}
              <p className="cq-nz-txt">{L.rdWhy.replace("{ox}", ox.ion).replace("{red}", red.m).replace("{e1}", fm(ox.E, 2)).replace("{e2}", fm(red.E, 2))}</p>
            </>
          ) : metal !== sol && <p className="cq-nz-txt">{L.rdWhyNo.replace("{ox}", ox.ion).replace("{red}", red.m).replace("{e1}", fm(ox.E, 2)).replace("{e2}", fm(red.E, 2))}</p>}
        </>
      )}
      <h4 className="cq-bc-h">{L.rdScaleH}</h4>
      <div className="cq-rd-scale" dir="ltr">
        {RX_COUPLES.map((c) => <div key={c.m} className={"cq-rd-c" + (c.m === metal ? " red" : "") + (c.m === sol ? " ox" : "")}><b>{c.ion}</b><span>{c.E > 0 ? "+" : ""}{fm(c.E, 2)} V</span><b>{c.m}</b></div>)}
      </div>
      <p className="cq-rx-hint">{L.rdScaleNote}</p>

      <h4 className="cq-bc-h">{L.rdPileH}</h4>
      <div className="cq-ch-params">
        {[[pa, setPa], [pb, setPb]].map(([v, set], i) => (
          <label key={i} className="cq-bc-sl"><span>{L.rdElectrode} {i + 1}</span>
            <select value={v} onChange={(ev) => { set(ev.target.value); setClosed(false); }}>{metals.map((c) => <option key={c.m} value={c.m}>{c.m} / {c.ion}</option>)}</select></label>
        ))}
      </div>
      <svg viewBox="0 0 340 170" className="cq-bc-svg" role="img" aria-label={L.rdPileH} dir="ltr">
        <rect x="0" y="0" width="340" height="170" rx="12" className="cq-rx-bg" />
        <path d="M82 60 L82 28 L258 28 L258 60" className={"cq-rd-wire" + (closed && !same ? " on" : "")} />
        <circle cx="170" cy="28" r="13" className={"cq-rd-bulb" + (closed && !same ? " on" : "")} />
        <text x="170" y="32" textAnchor="middle" className="cq-bc-t">{closed && !same ? "💡" : "○"}</text>
        {[[ca, 82], [cb, 258]].map(([c, x]) => (
          <g key={x}>
            <rect x={x - 38} y="92" width="76" height="60" style={{ fill: `rgb(${c.ic.join(",")})` }} opacity="0.75" />
            <path d={`M${x - 40} 80 L${x - 40} 148 Q${x - 40} 156 ${x - 32} 156 L${x + 32} 156 Q${x + 40} 156 ${x + 40} 148 L${x + 40} 80`} className="cq-ti-beaker" />
            <rect x={x - 7} y="56" width="14" height="86" rx="2" style={{ fill: c.mc }} />
            <text x={x} y="52" textAnchor="middle" className="cq-bc-t">{c.m} {!same ? (c === an ? "(−)" : "(+)") : ""}</text>
            <text x={x} y="167" textAnchor="middle" className="cq-bc-t cq-bc-dim">{c.ion}</text>
          </g>
        ))}
        <path d="M118 100 L118 72 Q118 64 126 64 L214 64 Q222 64 222 72 L222 100" className="cq-rd-bridge" />
        <text x="170" y="78" textAnchor="middle" className="cq-bc-t cq-bc-dim">{L.rdBridge}</text>
        {closed && !same && <text x="170" y="12" textAnchor="middle" className="cq-bc-t cq-bc-te">e⁻ {an === ca ? "→" : "←"}</text>}
      </svg>
      <div className="cq-rx-row"><button type="button" className="cq-lab-go" onClick={() => setClosed((c) => !c)}>{closed ? L.rdOpen : "🔌 " + L.rdClose}</button></div>
      {closed && (same ? <p className="cq-mol-status hyp">{L.rdPileSame}</p> : (
        <>
          <div className="cq-mol-tiles" dir="ltr"><span><b>{fm(emf, 2)} V</b><i>{L.rdEmf}</i></span><span><b>{an.m}</b><i>{L.rdAnode}</i></span><span><b>{cat.m}</b><i>{L.rdCathode}</i></span></div>
          <p className="cq-nz-txt" dir="ltr"><b>{rxEquation(an, cat)}</b></p>
          <p className="cq-nz-txt">{L.rdPileTxt.replace("{a}", an.m).replace("{c}", cat.m)}</p>
        </>
      ))}
      <p className="cq-nrg-src">{L.rdModel}</p>
    </div>
  );
}

/* ===================== Atelier des équations : équilibrer en manipulant les molécules ===================== */
const EQ_SP = {
  h2: { f: "H₂", a: [["H", -5, 0], ["H", 5, 0]] }, o2: { f: "O₂", a: [["O", -6, 0], ["O", 6, 0]] }, n2: { f: "N₂", a: [["N", -6, 0], ["N", 6, 0]] }, cl2: { f: "Cl₂", a: [["Cl", -7, 0], ["Cl", 7, 0]] },
  h2o: { f: "H₂O", a: [["O", 0, -2], ["H", -8, 5], ["H", 8, 5]] }, co2: { f: "CO₂", a: [["O", -12, 0], ["O", 12, 0], ["C", 0, 0]] }, co: { f: "CO", a: [["C", -5, 0], ["O", 6, 0]] }, c: { f: "C", a: [["C", 0, 0]] },
  ch4: { f: "CH₄", a: [["C", 0, 0], ["H", -8, -6], ["H", 8, -6], ["H", -8, 6], ["H", 8, 6]] }, nh3: { f: "NH₃", a: [["N", 0, -2], ["H", -9, 4], ["H", 0, 8], ["H", 9, 4]] },
  hcl: { f: "HCl", a: [["Cl", 4, 0], ["H", -7, 0]] }, ch3cl: { f: "CH₃Cl", a: [["C", -3, 0], ["Cl", 10, 0], ["H", -11, -5], ["H", -11, 5], ["H", -3, -9]] },
  h2o2: { f: "H₂O₂", a: [["O", -5, 0], ["O", 6, 0], ["H", -12, -5], ["H", 13, 5]] },
  eth: { f: "C₂H₆O", a: [["C", -10, 0], ["C", 2, 0], ["O", 13, 2], ["H", -17, -5], ["H", -17, 5], ["H", -10, -9], ["H", 2, -9], ["H", 2, 9], ["H", 20, 7]] },
  c3h8: { f: "C₃H₈", a: [["C", -12, 0], ["C", 0, 0], ["C", 12, 0], ["H", -19, -5], ["H", -19, 5], ["H", -12, -9], ["H", 0, -9], ["H", 0, 9], ["H", 12, -9], ["H", 19, -5], ["H", 19, 5]] },
};
const EQ_RX = [
  { id: "water", t: "syn", l: ["h2", "o2"], r: ["h2o"] }, { id: "hcl", t: "syn", l: ["h2", "cl2"], r: ["hcl"] }, { id: "nh3", t: "syn", l: ["n2", "h2"], r: ["nh3"] },
  { id: "carbon", t: "comb", l: ["c", "o2"], r: ["co2"] }, { id: "co", t: "comb", l: ["co", "o2"], r: ["co2"] }, { id: "methane", t: "comb", l: ["ch4", "o2"], r: ["co2", "h2o"] },
  { id: "ethanol", t: "comb", l: ["eth", "o2"], r: ["co2", "h2o"] }, { id: "propane", t: "comb", l: ["c3h8", "o2"], r: ["co2", "h2o"] },
  { id: "elec", t: "dec", l: ["h2o"], r: ["h2", "o2"] }, { id: "h2o2", t: "dec", l: ["h2o2"], r: ["h2o", "o2"] }, { id: "subst", t: "sub", l: ["ch4", "cl2"], r: ["ch3cl", "hcl"] },
];
const EQ_M = { H: 1, C: 12, N: 14, O: 16, Cl: 35.5 }, EQ_RAD = { H: 5, Cl: 8.5 };
function eqLayout(ids, coefs, x0, w, H) {
  const inst = []; ids.forEach((id, k) => { for (let i = 0; i < coefs[k]; i++) inst.push(id); });
  const n = inst.length, cols = n <= 3 ? 1 : n <= 8 ? 2 : n <= 15 ? 3 : 4, rows = Math.ceil(n / cols), cw = w / cols, ch = H / rows, sc = Math.min(1.25, cw / 50, ch / 26);
  const out = [];
  inst.forEach((id, i) => { const cx = x0 + cw * ((i % cols) + 0.5), cy = 10 + ch * (Math.floor(i / cols) + 0.5);
    EQ_SP[id].a.forEach(([el, x, y]) => out.push({ el, x: cx + x * sc, y: cy + y * sc, cx, cy, r: (EQ_RAD[el] || 7) * sc })); });
  return out;
}
const eqTally = (ids, coefs) => { const t = {}; ids.forEach((id, k) => EQ_SP[id].a.forEach(([el]) => { t[el] = (t[el] || 0) + coefs[k]; })); return t; };
function EquationLab({ L, lang }) {
  const [ri, setRi] = useState(0), rx = EQ_RX[ri], nl = rx.l.length, all = [...rx.l, ...rx.r];
  const [cf, setCf] = useState(() => all.map(() => 1)), [won, setWon] = useState({}), [hint, setHint] = useState(false);
  const [t, setT] = useState(0), [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(1), [loop, setLoop] = useState(false);
  const pick = (i) => { setRi(i); setCf([...EQ_RX[i].l, ...EQ_RX[i].r].map(() => 1)); setT(0); setPlaying(false); setHint(false); };
  const step = (k, d) => { setCf((c) => c.map((v, i) => (i === k ? Math.max(1, Math.min(8, v + d)) : v))); setT(0); setPlaying(false); };
  const cl = cf.slice(0, nl), cr = cf.slice(nl), TL = eqTally(rx.l, cl), TR = eqTally(rx.r, cr), els = Object.keys(TL).sort((a, b) => symZ(a) - symZ(b));
  const balanced = els.every((e) => TL[e] === TR[e]), g = cf.reduce((a, b) => gcd(a, b));
  const mass = (T) => els.reduce((s, e) => s + (T[e] || 0) * EQ_M[e], 0);
  const fm = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(1).replace(".", lang === "en" ? "." : ","));
  const AL = eqLayout(rx.l, cl, 6, 150, 180), AR = eqLayout(rx.r, cr, 184, 150, 180);
  useEffect(() => { if (balanced && !won[rx.id]) setWon((w) => ({ ...w, [rx.id]: true })); }, [balanced, rx.id]);
  useEffect(() => {
    if (!playing) return;
    let raf, last = performance.now();
    const tick = (now) => { const dt = (now - last) / 1000; last = now;
      setT((x) => { let n = x + (dt * speed) / 7; if (n >= 1) { if (loop) n = 0; else { n = 1; setPlaying(false); } } return n; }); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [playing, speed, loop]);
  // atomes en mouvement : chaque atome des réactifs rejoint une place du même élément dans les produits
  let moving = null;
  if (balanced) {
    const used = {}; const ex = (a) => [a.cx + (a.x - a.cx) * 2.1, a.cy + (a.y - a.cy) * 2.1], ez = (x) => x * x * (3 - 2 * x);
    moving = AL.map((a) => { const list = AR.filter((b) => b.el === a.el), b = list[(used[a.el] = (used[a.el] || 0) + 1) - 1];
      const K = [[a.x, a.y], ex(a), ex(b), [b.x, b.y]], T = [0, 0.3, 0.7, 1]; let j = t < 0.3 ? 0 : t < 0.7 ? 1 : 2; const u = ez((t - T[j]) / (T[j + 1] - T[j]));
      return { el: a.el, x: K[j][0] + (K[j + 1][0] - K[j][0]) * u, y: K[j][1] + (K[j + 1][1] - K[j][1]) * u, r: a.r + (b.r - a.r) * t }; });
  }
  const ball = (a, i, op) => <circle key={i} cx={a.x.toFixed(1)} cy={a.y.toFixed(1)} r={a.r.toFixed(1)} fill={MCOL[a.el] || "#ccc"} stroke="#0b1020" strokeWidth="0.8" opacity={op || 1} />;
  const marks = [{ at: 0, label: L.eqS1 }, { at: 0.3, label: L.eqS2 }, { at: 0.7, label: L.eqS3 }, { at: 1, label: L.eqS4 }];
  const phase = t < 0.3 ? 1 : t < 0.7 ? 2 : t < 1 ? 3 : 4;
  const side = (ids, off) => ids.map((id, k) => (
    <span key={id} className="cq-eq-sp">
      {k > 0 && <b className="cq-eq-plus">+</b>}
      <span className="cq-eq-step">
        <button type="button" onClick={() => step(off + k, 1)} aria-label={"+ " + EQ_SP[id].f}>+</button>
        <b>{cf[off + k]}</b>
        <button type="button" onClick={() => step(off + k, -1)} disabled={cf[off + k] <= 1} aria-label={"− " + EQ_SP[id].f}>−</button>
      </span>
      <span className="cq-eq-f">{EQ_SP[id].f}</span>
    </span>
  ));
  return (
    <div className="cq-ti">
      <p className="cq-lab-intro">{L.eqIntro}</p>
      <label className="cq-bc-sl cq-eq-pick"><span>{L.eqPick} <b dir="ltr">({Object.keys(won).length} / {EQ_RX.length} ✓)</b></span>
        <select value={ri} onChange={(ev) => pick(+ev.target.value)}>{EQ_RX.map((r, i) => <option key={r.id} value={i}>{won[r.id] ? "✓ " : ""}{L["eqR_" + r.id]} — {L["eqT_" + r.t]}</option>)}</select></label>
      <div className="cq-eq-row" dir="ltr">{side(rx.l, 0)}<b className="cq-eq-arrow">→</b>{side(rx.r, nl)}</div>
      <svg viewBox="0 0 340 200" className="cq-bc-svg" role="img" aria-label={L["eqR_" + rx.id]} dir="ltr">
        <rect x="0" y="0" width="340" height="200" rx="12" className="cq-rx-bg" />
        <text x="170" y="104" textAnchor="middle" className="cq-eq-arr">→</text>
        {moving ? <>{t < 0.02 && AR.map((a, i) => ball(a, "g" + i, 0.22))}{moving.map((a, i) => ball(a, i))}</> : <>{AL.map((a, i) => ball(a, "l" + i))}{AR.map((a, i) => ball(a, "r" + i))}</>}
      </svg>
      <h4 className="cq-bc-h">{L.eqTallyH}</h4>
      <div className="cq-eq-tally" dir="ltr">
        {els.map((e) => <div key={e} className={TL[e] === TR[e] ? "ok" : "no"}><span><i className="cq-cpk-dot" style={{ background: MCOL[e] }} />{e}</span><b>{TL[e]}</b><span>{TL[e] === TR[e] ? "=" : "≠"}</span><b>{TR[e] || 0}</b></div>)}
        <div className={balanced ? "ok" : "no"}><span>{L.eqMass}</span><b>{fm(mass(TL))} g</b><span>{balanced ? "=" : "≠"}</span><b>{fm(mass(TR))} g</b></div>
      </div>
      <p className={"cq-mol-status " + (balanced ? "ok" : "hyp")} aria-live="polite">{balanced ? (g > 1 ? L.eqSimplify.replace("{k}", g) : L.eqBalanced) : L.eqNot}</p>
      {balanced ? (
        <>
          <p className="cq-e3-cap"><b>{phase}.</b> {L["eqC" + phase]}</p>
          <AnimTimeline L={L} lang={lang} t={t} setT={setT} playing={playing} setPlaying={setPlaying} speed={speed} setSpeed={setSpeed} loop={loop} setLoop={setLoop} marks={marks} />
          <p className="cq-nz-txt">{L.eqLaw}</p>
        </>
      ) : (
        <>
          <div className="cq-rx-row"><button type="button" className="cq-anim-btn" onClick={() => setHint((h) => !h)}>💡 {L.eqHint}</button></div>
          {hint && <p className="cq-nz-txt">{L.eqHintTxt}</p>}
        </>
      )}
      <p className="cq-nrg-src">{L.eqModel}</p>
    </div>
  );
}

/* ===================== Atelier des liaisons : construire une molécule électron par électron ===================== */
const LW_COL = { H: ["#e8eef8", "#1b2436"], C: ["#59627a", "#fff"], N: ["#4a7bff", "#fff"], O: ["#ff5a5a", "#fff"], Cl: ["#3fcf6a", "#0c2416"], F: ["#9be37a", "#0c2416"] };
const LW_MOLS = [
  { id: "h2", f: "H₂", lib: "h2", at: [["H", 125, 95], ["H", 215, 95]] },
  { id: "cl2", f: "Cl₂", at: [["Cl", 125, 95], ["Cl", 215, 95]] },
  { id: "hcl", f: "HCl", lib: "hcl", at: [["H", 125, 95], ["Cl", 215, 95]] },
  { id: "h2o", f: "H₂O", lib: "h2o", at: [["O", 170, 75], ["H", 105, 135], ["H", 235, 135]] },
  { id: "nh3", f: "NH₃", lib: "nh3", at: [["N", 170, 70], ["H", 95, 120], ["H", 170, 150], ["H", 245, 120]] },
  { id: "ch4", f: "CH₄", lib: "ch4", at: [["C", 170, 95], ["H", 170, 30], ["H", 250, 95], ["H", 170, 160], ["H", 90, 95]] },
  { id: "o2", f: "O₂", lib: "o2", at: [["O", 130, 95], ["O", 210, 95]] },
  { id: "n2", f: "N₂", lib: "n2", at: [["N", 130, 95], ["N", 210, 95]] },
  { id: "co2", f: "CO₂", lib: "co2", at: [["C", 170, 95], ["O", 85, 95], ["O", 255, 95]] },
  { id: "hcn", f: "HCN", at: [["C", 170, 95], ["H", 85, 95], ["N", 255, 95]] },
  { id: "c2h4", f: "C₂H₄", lib: "ethene", at: [["C", 135, 95], ["C", 205, 95], ["H", 80, 45], ["H", 80, 145], ["H", 260, 45], ["H", 260, 145]] },
  { id: "c2h2", f: "C₂H₂", lib: "ethyne", at: [["C", 140, 95], ["C", 200, 95], ["H", 70, 95], ["H", 270, 95]] },
];
const LW_TXT = {
  fr: { tab: "Liaisons", intro: "Chaque atome arrive avec ses électrons de valence. Les points dorés sont des électrons célibataires : touche un atome, puis un autre, pour qu'ils mettent chacun un électron en commun. Cela forme un doublet liant. Touche une liaison pour la retirer.",
    pick: "Molécule à construire :", pred: "Prédis d'abord : combien de liaisons l'atome {x} va-t-il former ?", ok: "Bonne prédiction.", no: "Pas tout à fait : construis la molécule pour le vérifier.",
    val: "Électrons de valence au total :", bp: "doublets liants", lp: "doublets non liants", se: "électrons célibataires", dots: "Points (électrons)", lines: "Traits (liaisons)", reset: "Recommencer",
    sel: "{x} est choisi : touche l'atome avec lequel il va partager un électron.", none: "{x} n'a plus d'électron célibataire à partager.", max: "Pas plus de trois liaisons entre deux atomes.",
    split: "Chaque atome est complet, mais tu as formé plusieurs molécules séparées au lieu d'une seule. Retire une liaison et essaie autrement.",
    dead: "Impasse : il reste des électrons célibataires qui ne peuvent plus s'associer. Retire une liaison en la touchant.",
    done: "Molécule terminée : chaque atome a ses couches complètes et il ne reste aucun électron célibataire.",
    rule: "Règle de l'octet : en mettant des électrons en commun, chaque atome s'entoure de 8 électrons (2 pour l'hydrogène, la règle du duet), comme le gaz noble le plus proche.",
    check: "Vérification : {v} électrons de valence = 2 × ({b} + {l}) doublets.", see: "Voir cette molécule en 3D",
    note: "Modèle de Lewis : une représentation simple, très utile pour prévoir les liaisons. Il ne montre ni la forme réelle dans l'espace (voir la 3D), ni les cas particuliers (molécules qui ne respectent pas l'octet)." },
  en: { tab: "Bonds", intro: "Each atom arrives with its valence electrons. Gold dots are unpaired electrons: tap one atom, then another, so that each shares one electron. This makes a bonding pair. Tap a bond to remove it.",
    pick: "Molecule to build:", pred: "Predict first: how many bonds will the {x} atom form?", ok: "Good prediction.", no: "Not quite: build the molecule to check.",
    val: "Total valence electrons:", bp: "bonding pairs", lp: "lone pairs", se: "unpaired electrons", dots: "Dots (electrons)", lines: "Lines (bonds)", reset: "Start again",
    sel: "{x} is selected: tap the atom it will share an electron with.", none: "{x} has no unpaired electron left to share.", max: "No more than three bonds between two atoms.",
    split: "Every atom is complete, but you made several separate molecules instead of one. Remove a bond and try another way.",
    dead: "Dead end: some unpaired electrons can no longer pair up. Remove a bond by tapping it.",
    done: "Molecule complete: every atom has full shells and no unpaired electron is left.",
    rule: "Octet rule: by sharing electrons, each atom surrounds itself with 8 electrons (2 for hydrogen, the duet rule), like the nearest noble gas.",
    check: "Check: {v} valence electrons = 2 × ({b} + {l}) pairs.", see: "See this molecule in 3D",
    note: "Lewis model: a simple picture, very useful to predict bonds. It shows neither the real shape in space (see 3D) nor special cases (molecules that break the octet rule)." },
  ar: { tab: "الروابط", intro: "تأتي كل ذرّة بإلكترونات تكافئها. النقاط الذهبية إلكترونات منفردة: المس ذرّة ثم أخرى لتضع كلٌّ منهما إلكترونًا مشتركًا، فيتكوّن زوج رابط. المس رابطة لإزالتها.",
    pick: "الجزيء المراد بناؤه:", pred: "تنبّأ أوّلًا: كم رابطة ستكوّن ذرّة {x}؟", ok: "تنبّؤ صحيح.", no: "ليس تمامًا: ابنِ الجزيء للتحقّق.",
    val: "مجموع إلكترونات التكافؤ:", bp: "أزواج رابطة", lp: "أزواج غير رابطة", se: "إلكترونات منفردة", dots: "نقاط (إلكترونات)", lines: "خطوط (روابط)", reset: "أعد",
    sel: "اختيرت {x}: المس الذرّة التي ستشاركها إلكترونًا.", none: "لم يبقَ لدى {x} إلكترون منفرد للمشاركة.", max: "لا أكثر من ثلاث روابط بين ذرّتين.",
    split: "كل ذرّة مكتملة، لكنك كوّنت عدة جزيئات منفصلة بدل جزيء واحد. أزل رابطة وجرّب طريقة أخرى.",
    dead: "طريق مسدود: بقيت إلكترونات منفردة لا يمكنها أن تتزاوج. أزل رابطة بلمسها.",
    done: "اكتمل الجزيء: لكل ذرّة طبقات مكتملة ولم يبقَ أي إلكترون منفرد.",
    rule: "قاعدة الثمانية: بمشاركة الإلكترونات تحيط كل ذرّة نفسها بـ8 إلكترونات (2 للهيدروجين، قاعدة الثنائية) مثل أقرب غاز نبيل.",
    check: "تحقّق: {v} إلكترون تكافؤ = 2 × ({b} + {l}) زوجًا.", see: "شاهد هذا الجزيء ثلاثي الأبعاد",
    note: "نموذج لويس: تمثيل بسيط ومفيد جدًّا لتوقّع الروابط. لا يُظهر الشكل الحقيقي في الفضاء (انظر العرض ثلاثي الأبعاد) ولا الحالات الخاصة (جزيئات لا تحترم قاعدة الثمانية)." },
};
const LW_V = { H: 1, C: 4, N: 5, O: 6, Cl: 7, F: 7 };
function lwState(mol, bonds) {
  return mol.at.map(([el], i) => {
    const v = LW_V[el], s0 = v <= 4 ? v : 8 - v, nb = bonds.filter((b) => b.a === i || b.b === i).reduce((t, b) => t + b.o, 0);
    const s = s0 - nb, lp = (v - nb - s) / 2, full = el === "H" ? 2 : 8;
    return { el, v, nb, s, lp, around: v + nb, full };
  });
}
function LewisLab({ L, lang, onMol }) {
  const T = LW_TXT[lang] || LW_TXT.fr;
  const [mi, setMi] = useState(3), [bonds, setBonds] = useState([]), [sel, setSel] = useState(null), [msg, setMsg] = useState(null);
  const [lines, setLines] = useState(false), [pred, setPred] = useState({}), [flash, setFlash] = useState(null);
  const mol = LW_MOLS[mi], st = lwState(mol, bonds);
  const centre = st.reduce((best, a, i) => (a.full - a.v > st[best].full - st[best].v ? i : best), 0);
  const need = st[centre].full - st[centre].v, p = pred[mol.id];
  const nS = st.reduce((t, a) => t + a.s, 0), nB = bonds.reduce((t, b) => t + b.o, 0), nL = st.reduce((t, a) => t + a.lp, 0), nV = st.reduce((t, a) => t + a.v, 0);
  const linked = (() => { const seen = new Set([0]), q = [0]; while (q.length) { const i = q.pop(); bonds.forEach((b) => { const j = b.a === i ? b.b : b.b === i ? b.a : -1; if (j >= 0 && !seen.has(j)) { seen.add(j); q.push(j); } }); } return seen.size === mol.at.length; })();
  const full = nS === 0 && st.every((a) => a.around === a.full), done = full && linked, split = full && !linked;
  const dead = !done && nS > 0 && st.filter((a) => a.s > 0).length <= 1;
  const choose = (k) => { setMi(k); setBonds([]); setSel(null); setMsg(null); };
  const tapAtom = (i) => {
    if (sel === null) { if (st[i].s === 0) { setMsg(T.none.replace("{x}", st[i].el)); return; } setSel(i); setMsg(T.sel.replace("{x}", st[i].el)); return; }
    if (sel === i) { setSel(null); setMsg(null); return; }
    if (st[i].s === 0) { setMsg(T.none.replace("{x}", st[i].el)); return; }
    const k = bonds.findIndex((b) => (b.a === sel && b.b === i) || (b.a === i && b.b === sel));
    if (k >= 0 && bonds[k].o >= 3) { setMsg(T.max); setSel(null); return; }
    setBonds(k >= 0 ? bonds.map((b, j) => (j === k ? { ...b, o: b.o + 1 } : b)) : [...bonds, { a: sel, b: i, o: 1 }]);
    setFlash(sel + "-" + i + "-" + Date.now()); setSel(null); setMsg(null);
  };
  const tapBond = (k) => { setBonds(bonds.flatMap((b, j) => (j !== k ? [b] : b.o > 1 ? [{ ...b, o: b.o - 1 }] : []))); setSel(null); setMsg(null); };
  // positions des électrons autour de chaque atome (4 directions : droite, bas, gauche, haut)
  const DIRS = [0, 90, 180, 270];
  const dots = [];
  mol.at.forEach(([el, x, y], i) => {
    const used = new Set();
    bonds.filter((b) => b.a === i || b.b === i).forEach((b) => {
      const j = b.a === i ? b.b : b.a, [, x2, y2] = mol.at[j];
      const ang = ((Math.atan2(y2 - y, x2 - x) * 180) / Math.PI + 360) % 360;
      let best = -1, bd = 999; DIRS.forEach((d, k) => { if (used.has(k)) return; const dd = Math.min(Math.abs(d - ang), 360 - Math.abs(d - ang)); if (dd < bd) { bd = dd; best = k; } });
      if (best >= 0) used.add(best);
    });
    // éviter de mettre des électrons vers un atome voisin non encore lié
    const free = DIRS.map((d, k) => k).filter((k) => !used.has(k));
    const score = (k) => { const d = DIRS[k]; let m = 999; mol.at.forEach(([, x2, y2], j) => { if (j === i) return; const a = ((Math.atan2(y2 - y, x2 - x) * 180) / Math.PI + 360) % 360; m = Math.min(m, Math.min(Math.abs(d - a), 360 - Math.abs(d - a))); }); return -m; };
    free.sort((a, b) => score(a) - score(b));
    const a = st[i], items = [...Array(a.lp).fill(2), ...Array(a.s).fill(1)];
    items.forEach((n, q) => {
      const k = free[q]; if (k === undefined) return; const r = (DIRS[k] * Math.PI) / 180, R = el === "H" ? 25 : 31;
      const cx = x + R * Math.cos(r), cy = y + R * Math.sin(r), px = -Math.sin(r) * 5, py = Math.cos(r) * 5;
      if (n === 2) { dots.push({ x: cx + px, y: cy + py, c: "lp" }, { x: cx - px, y: cy - py, c: "lp" }); } else dots.push({ x: cx, y: cy, c: "s" });
    });
  });
  return (
    <div className="cq-ti">
      <p className="cq-lab-intro">{T.intro}</p>
      <p className="cq-nz-txt"><b>{T.pick}</b></p>
      <div className="cq-rx-row cq-lw-mols" dir="ltr">{LW_MOLS.map((m, k) => <button key={m.id} type="button" className={"cq-orb-btn" + (k === mi ? " on" : "")} aria-pressed={k === mi} onClick={() => choose(k)}>{m.f}</button>)}</div>
      <div className="cq-ch-pred"><p><b>{T.pred.replace("{x}", st[centre].el)}</b></p>
        <div className="cq-rx-row cq-wi-btns" dir="ltr">{[1, 2, 3, 4].map((n) => <button key={n} type="button" data-n={n} disabled={p !== undefined} className={"cq-orb-btn" + (p === n ? " on" : "") + (p !== undefined && n === need ? " good" : "")} onClick={() => setPred((x) => ({ ...x, [mol.id]: n }))}>{n}</button>)}</div>
        {p !== undefined && <p className={"cq-mol-status " + (p === need ? "ok" : "hyp")}>{p === need ? T.ok : T.no}</p>}
      </div>
      <div className="cq-so-row">
        <svg viewBox="0 -8 340 206" className="cq-rx-svg cq-lw-svg" role="img" aria-label={mol.f} dir="ltr">
          {bonds.map((b, k) => {
            const [, x1, y1] = mol.at[b.a], [, x2, y2] = mol.at[b.b], dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, nx = -uy, ny = ux;
            const offs = b.o === 1 ? [0] : b.o === 2 ? [-5, 5] : [-8, 0, 8];
            const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
            return (
              <g key={k} className="cq-lw-bond" role="button" tabIndex={0} aria-label={"−"} onClick={() => tapBond(k)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tapBond(k); } }}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth="22" />
                {lines ? offs.map((o, q) => <line key={q} x1={x1 + ux * 22 + nx * o} y1={y1 + uy * 22 + ny * o} x2={x2 - ux * 22 + nx * o} y2={y2 - uy * 22 + ny * o} stroke="#cfe0ff" strokeWidth="2.6" strokeLinecap="round" />)
                  : offs.map((o, q) => <g key={q}>{[-1, 1].map((sgn) => <circle key={sgn} cx={mx + ux * sgn * 5 + nx * o * 1.1} cy={my + uy * sgn * 5 + ny * o * 1.1} r="3.3" fill="#6FD3E8" />)}</g>)}
              </g>
            );
          })}
          {mol.at.map(([el, x, y], i) => {
            const [bg, fg] = LW_COL[el] || ["#888", "#fff"], a = st[i], ok = a.around === a.full;
            return (
              <g key={i} className="cq-lw-atom" role="button" tabIndex={0} aria-pressed={sel === i} aria-label={el} onClick={() => tapAtom(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tapAtom(i); } }}>
                <circle cx={x} cy={y} r="30" fill="transparent" />
                {sel === i && <circle cx={x} cy={y} r={el === "H" ? 19 : 23} fill="none" stroke="#E8C778" strokeWidth="2.5" className="cq-lw-sel" />}
                <circle cx={x} cy={y} r={el === "H" ? 14 : 18} fill={bg} />
                <text x={x} y={y + 4.5} textAnchor="middle" fill={fg} fontSize={el === "Cl" ? 14 : 15.5} fontWeight="700">{el}</text>
                <text x={x + (el === "H" ? 15 : 20)} y={y - (el === "H" ? 14 : 18)} fill={ok ? "#5fd39b" : "#f3e3b5"} fontSize="11" fontWeight="700">{a.around}{ok ? "✓" : "/" + a.full}</text>
              </g>
            );
          })}
          {dots.map((d, k) => <circle key={k} cx={d.x} cy={d.y} r={d.c === "s" ? 4 : 3.3} fill={d.c === "s" ? "#E8C778" : "#9fb1d1"} className={d.c === "s" ? "cq-lw-single" : ""} pointerEvents="none" />)}
        </svg>
        <div className="cq-rx-row cq-wi-btns">
          <button type="button" className={"cq-orb-btn" + (!lines ? " on" : "")} aria-pressed={!lines} onClick={() => setLines(false)}>{T.dots}</button>
          <button type="button" className={"cq-orb-btn" + (lines ? " on" : "")} aria-pressed={lines} onClick={() => setLines(true)}>{T.lines}</button>
          <button type="button" className="cq-anim-btn" onClick={() => choose(mi)}>↺ {T.reset}</button>
        </div>
        <p className="cq-nz-txt cq-lw-count"><b>{T.val}</b> <span dir="ltr">{nV}</span> · <span style={{ color: "#6FD3E8" }}>● {nB} {T.bp}</span> · <span style={{ color: "#9fb1d1" }}>● {nL} {T.lp}</span> · <span style={{ color: "#E8C778" }}>● {nS} {T.se}</span></p>
        {msg && !done && <p className="cq-mol-status hyp" aria-live="polite">{msg}</p>}
        {dead && <p className="cq-mol-status hyp" aria-live="polite">{T.dead}</p>}
        {split && <p className="cq-mol-status hyp" aria-live="polite">{T.split}</p>}
        {done && <>
          <p className="cq-mol-status ok" aria-live="polite">✓ {T.done}</p>
          <p className="cq-nz-txt">{T.rule}</p>
          <p className="cq-nz-txt" dir="ltr" style={{ textAlign: "center" }}><b>{T.check.replace("{v}", nV).replace("{b}", nB).replace("{l}", nL)}</b></p>
          {mol.lib && onMol && <div className="cq-rx-row"><button type="button" className="cq-lab-go" onClick={() => onMol(mol.lib)}>⚛ {T.see}</button></div>}
        </>}
      </div>
      <p className="cq-nrg-src">{T.note}</p>
    </div>
  );
}

function ChemLab({ L, lang, onMol }) {
  const [exp, setExp] = useState("eq");
  return (
    <div>
      <div className="cq-rx-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={exp === "eq"} className={"cq-orb-btn" + (exp === "eq" ? " on" : "")} onClick={() => setExp("eq")}>⚖ {L.eqTab}</button>
        <button type="button" role="tab" aria-selected={exp === "lw"} className={"cq-orb-btn" + (exp === "lw" ? " on" : "")} onClick={() => setExp("lw")}>e⁻ {(LW_TXT[lang] || LW_TXT.fr).tab}</button>
        <button type="button" role="tab" aria-selected={exp === "ester"} className={"cq-orb-btn" + (exp === "ester" ? " on" : "")} onClick={() => setExp("ester")}>{L.ceEster}</button>
        <button type="button" role="tab" aria-selected={exp === "tit"} className={"cq-orb-btn" + (exp === "tit" ? " on" : "")} onClick={() => setExp("tit")}>{L.tiTab}</button>
        <button type="button" role="tab" aria-selected={exp === "cond"} className={"cq-orb-btn" + (exp === "cond" ? " on" : "")} onClick={() => setExp("cond")}>🌡 {L.cdTab}</button>
        <button type="button" role="tab" aria-selected={exp === "sol"} className={"cq-orb-btn" + (exp === "sol" ? " on" : "")} onClick={() => setExp("sol")}>🧪 {L.soTab}</button>
        <button type="button" role="tab" aria-selected={exp === "redox"} className={"cq-orb-btn" + (exp === "redox" ? " on" : "")} onClick={() => setExp("redox")}>⚡ {L.rdTab}</button>
      </div>
      {exp === "eq" ? <EquationLab L={L} lang={lang} /> : exp === "lw" ? <LewisLab L={L} lang={lang} onMol={onMol} /> : exp === "ester" ? <EsterLab L={L} lang={lang} onMol={onMol} /> : exp === "tit" ? <TitrationLab L={L} lang={lang} /> : exp === "cond" ? <ConditionsLab L={L} lang={lang} /> : exp === "sol" ? <SolutionsLab L={L} lang={lang} /> : <RedoxLab L={L} lang={lang} />}
    </div>
  );
}
// Journal des versions, affiché dans « Nouveautés »
const CHANGELOG = [
  ["63", { fr: "Atelier des liaisons : construire une molécule électron par électron (modèle de Lewis, règle de l'octet).", en: "Bond workshop: build a molecule electron by electron (Lewis model, octet rule).", ar: "ورشة الروابط: ابنِ جزيئًا إلكترونًا بإلكترون (نموذج لويس، قاعدة الثمانية)." }],
  ["62", { fr: "« Et si… ? » : trois expériences de pensée à manipuler (atome géant, eau sans liaisons hydrogène, électron classique).", en: "\u201cWhat if…?\u201d: three hands-on thought experiments (giant atom, water without hydrogen bonds, classical electron).", ar: "«ماذا لو…؟»: ثلاث تجارب فكرية للتجريب (ذرّة عملاقة، ماء دون روابط هيدروجينية، إلكترون كلاسيكي)." }],
  ["61", { fr: "Parcours des modèles de l'atome, de Dalton au modèle quantique.", en: "Journey through atomic models, from Dalton to the quantum model.", ar: "مسار نماذج الذرّة من دالتون إلى النموذج الكمومي." }],
  ["60", { fr: "Enquête de Bohr : niveaux d'énergie, émission et absorption, spectre de l'hydrogène.", en: "Bohr investigation: energy levels, emission and absorption, hydrogen spectrum.", ar: "تحقيق بور: مستويات الطاقة، الإصدار والامتصاص، طيف الهيدروجين." }],
  ["59", { fr: "Enquête de Rutherford : démarche scientifique, expérience de la feuille d'or et carnet de laboratoire.", en: "Rutherford investigation: scientific method, gold-foil experiment and lab notebook.", ar: "تحقيق رذرفورد: المنهج العلمي وتجربة صفيحة الذهب ودفتر المختبر." }],
  ["58", { fr: "Atelier des équations : équilibrer une réaction en manipulant les molécules.", en: "Equation workshop: balance a reaction by handling the molecules.", ar: "ورشة المعادلات: وازِن تفاعلًا بتحريك الجزيئات." }],
  ["57", { fr: "Oxydoréduction : vraies solutions (sulfate de cuivre, fer II, fer III…) et carte d'identité des ions avec tests de reconnaissance.", en: "Redox: real solutions (copper sulfate, iron II, iron III…) and ion identity cards with identification tests.", ar: "الأكسدة والاختزال: محاليل حقيقية (كبريتات النحاس، الحديد II وIII…) وبطاقات هوية للأيونات مع اختبارات الكشف." }],
  ["56", { fr: "Acides et bases (forts, faibles, dilution) et oxydoréduction (lame de métal, pile).", en: "Acids and bases (strong, weak, dilution) and redox (metal strip, cell).", ar: "الأحماض والقواعد (قوية، ضعيفة، تمديد) والأكسدة والاختزال (صفيحة فلز، عمود)." }],
  ["55", { fr: "Température et pression : états de l'eau, pH selon la température, gaz et volume molaire.", en: "Temperature and pressure: states of water, pH versus temperature, gases and molar volume.", ar: "الحرارة والضغط: حالات الماء، الـpH بحسب الحرارة، الغازات والحجم المولي." }],
  ["54", { fr: "Carnet de découvertes sans limite et bouton « Découvrir au hasard ».", en: "Unlimited discovery notebook and a “Discover at random” button.", ar: "دفتر اكتشافات بلا حدّ وزرّ «اكتشف عشوائيًّا»." }],
  ["53", { fr: "Titrage acide-base à réaliser soi-même, goutte à goutte ; journal des nouveautés.", en: "Do-it-yourself acid-base titration, drop by drop; what's-new log.", ar: "معايرة حمض-قاعدة تنجزها بنفسك قطرةً قطرة؛ سجلّ المستجدّات." }],
  ["52", { fr: "Fission en 3D, étape par étape.", en: "Fission in 3D, step by step.", ar: "الانشطار بالأبعاد الثلاثة مرحلةً بمرحلة." }],
  ["51", { fr: "Estérification en 3D avec ligne du temps.", en: "Esterification in 3D with a timeline.", ar: "الأسترة بالأبعاد الثلاثة مع خط زمني." }],
  ["50", { fr: "Noyau en vraie 3D, quarks confinés, vue éclatée.", en: "Nucleus in true 3D, confined quarks, exploded view.", ar: "النواة بأبعاد ثلاثية حقيقية، كواركات محصورة، منظر مفكّك." }],
  ["49", { fr: "Molécules en mouvement : vibrations, atomes à déplacer, rotation des liaisons.", en: "Molecules in motion: vibrations, draggable atoms, bond rotation.", ar: "جزيئات متحرّكة: اهتزازات، ذرّات تُسحَب، دوران حول الروابط." }],
  ["47", { fr: "Moteur 3D : molécules à tourner, zoomer, sélectionner.", en: "3D engine: rotate, zoom and select molecules.", ar: "محرّك ثلاثي الأبعاد: تدوير الجزيئات وتكبيرها وتحديدها." }],
  ["46", { fr: "Laboratoire de réactions chimiques : estérification.", en: "Chemical reactions lab: esterification.", ar: "مختبر التفاعلات الكيميائية: الأسترة." }],
  ["45", { fr: "Réaction en chaîne : facteur k, trois régimes.", en: "Chain reaction: k factor, three regimes.", ar: "التفاعل المتسلسل: المعامل k وثلاثة أنظمة." }],
  ["44", { fr: "Quatre espaces et passerelles entre les notions.", en: "Four spaces and links between ideas.", ar: "أربعة فضاءات وجسور بين المفاهيم." }],
  ["43", { fr: "Constructeur de noyaux, fusion avec barrière et effet tunnel.", en: "Nucleus builder, fusion with barrier and tunnelling.", ar: "مُنشئ الأنوية، واندماج بحاجز ونفق كمومي." }],
];
function WhatsNew({ L, lang }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="cq-fb">
      <button type="button" className="cq-fb-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>✨ {L.wnBtn}</button>
      {open && (
        <div className="cq-fb-box">
          <p>{L.wnIntro}</p>
          <ul className="cq-wn">{CHANGELOG.map(([v, t]) => <li key={v}><b dir="ltr">v{v}</b> {t[lang] || t.fr}</li>)}</ul>
        </div>
      )}
    </div>
  );
}

/* ===================== Enquête historique : l'expérience de Rutherford (Geiger et Marsden, 1909-1913) ===================== */
const RU_METALS = { Au: { Z: 79, n: 5.9e-17 }, Ag: { Z: 47, n: 5.86e-17 }, Al: { Z: 13, n: 6.03e-17 } };   // n : atomes par fm³
const RU_EDGES = [10, 30, 60, 90];
function ruProbs(Z, E, tUm, n) {   // probabilité de déviation au-delà de θ (diffusion de Rutherford, une seule collision)
  const d = (1.44 * 2 * Z) / E, nt = n * tUm * 1e9;
  return RU_EDGES.map((th) => Math.min(1, Math.PI * nt * Math.pow((d / 2) / Math.tan((th * Math.PI) / 360), 2)));
}
function poisson(l) {
  if (l <= 0) return 0;
  if (l > 40) return Math.max(0, Math.round(l + Math.sqrt(l) * gauss()));
  let k = 0, p = Math.exp(-l), c = p; const u = Math.random(); while (u > c && k < 500) { k++; p *= l / k; c += p; } return k;
}
const NOTES_KEY = "cq:notes";
const notesLoad = () => { try { const n = JSON.parse(localStorage.getItem(NOTES_KEY)); return Array.isArray(n) ? n : []; } catch (e) { return []; } };
function RutherfordLab({ L, lang }) {
  const [model, setModel] = useState("ruth"), [metal, setMetal] = useState("Au"), [E, setE] = useState(5), [beam, setBeam] = useState(100), [t, setT] = useState(0.4);
  const [run, setRun] = useState(false), [hyp, setHyp] = useState(null), [counts, setCounts] = useState(null), [total, setTotal] = useState(0), [notes, setNotes] = useState(notesLoad), [saved, setSaved] = useState(false);
  const gRef = useRef(null), st = useRef({ ps: [], last: 0, spawn: 0 });
  const fm = (x, d) => x.toFixed(d).replace(".", lang === "en" ? "." : ",");
  const Z = RU_METALS[metal].Z, dfm = (1.44 * 2 * Z) / E, dDisp = dfm * 0.1357;   // distance minimale d'approche ; affichage agrandi 200 fois
  const cfg = useRef({}); cfg.current = { model, dDisp, beam };
  useEffect(() => {
    let raf, vis = true, io; const S = st.current, g = gRef.current;
    try { io = new IntersectionObserver((e) => { vis = e[0].isIntersecting; }); io.observe(g.ownerSVGElement); } catch (e) {}
    const path = (b) => {   // trajectoire calculée pas à pas (force électrique répulsive)
      const C = cfg.current, pts = []; let x = -5, y = 130 + b, vx = 1.6, vy = 0;
      for (let i = 0; i < 900; i++) {
        const dx = x - 170, dy = y - 130, r = Math.hypot(dx, dy) || 1e-3; let a;
        if (C.model === "ruth") a = (C.dDisp * 1.28) / Math.max(r * r, 0.6);
        else a = r < 95 ? 0.000003 * r : 0;   // charge diluée : déviation inférieure à 1°
        vx += (a * dx) / r * 0.5; vy += (a * dy) / r * 0.5; x += vx * 0.5; y += vy * 0.5;
        if (i % 3 === 0) pts.push([x, y]);
        if (x < -10 || x > 350 || y < -10 || y > 270) break;
      }
      return pts;
    };
    const tick = (now) => {
      raf = requestAnimationFrame(tick); if (!vis || !g) return;
      if (S.on && now - S.spawn > 140 && S.ps.length < 14) { S.spawn = now; const b = (Math.random() * 2 - 1) * cfg.current.beam; S.ps.push({ p: path(b), i: 0 }); }
      let h = "";
      S.ps.forEach((q) => { q.i += 3; const k = Math.min(q.i, q.p.length - 1), a = Math.max(0, k - 28), seg = q.p.slice(a, k + 1);
        if (seg.length > 1) h += `<polyline points="${seg.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ")}" class="cq-ru-tr"/>`;
        h += `<circle cx="${q.p[k][0].toFixed(1)}" cy="${q.p[k][1].toFixed(1)}" r="2.6" class="cq-ru-a"/>`; });
      S.ps = S.ps.filter((q) => q.i < q.p.length + 28);
      g.innerHTML = h;
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); try { io && io.disconnect(); } catch (e) {} };
  }, []);
  useEffect(() => { st.current.on = run; }, [run]);
  useEffect(() => { setCounts(null); setTotal(0); setSaved(false); }, [model, metal, E, t]);
  const fire = (N) => {
    const P = model === "ruth" ? ruProbs(Z, E, t, RU_METALS[metal].n) : [0, 0, 0, 0];
    const c = counts ? [...counts] : [0, 0, 0, 0, 0];
    const k = [0, 1, 2, 3].map((i) => poisson(N * (P[i] - (P[i + 1] || 0))));
    k.forEach((v, i) => { c[i + 1] += v; }); c[0] += N - k.reduce((a, b) => a + b, 0);
    setCounts(c); setTotal((x) => x + N); setRun(true);
  };
  const back = counts ? counts[4] : 0, big = (x) => Math.round(x).toLocaleString(lang === "ar" ? "en" : lang).replace(/,/g, lang === "en" ? "," : " ");
  const concluded = counts && total >= 100000;
  const step = !hyp ? 3 : !counts ? 4 : !concluded ? 5 : 6;
  const save = () => {
    const n = [{ d: new Date().toISOString().slice(0, 10), q: L.ruQ, h: L["ruH_" + hyp], r: L.ruRes.replace("{n}", big(total)).replace("{b}", big(back)), c: model === "ruth" ? L.ruConclR : L.ruConclT }, ...notes].slice(0, 50);
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(n)); } catch (e) {} setNotes(n); setSaved(true);
  };
  const bars = counts ? counts.map((v) => (v > 0 ? Math.max(4, (Math.log10(v + 1) / Math.log10(Math.max(10, total + 1))) * 100) : 0)) : null;
  return (
    <div className="cq-ti">
      <p className="cq-lab-intro">{L.ruIntro}</p>
      <ol className="cq-ru-steps">{[1, 2, 3, 4, 5, 6, 7].map((k) => <li key={k} className={k < step ? "done" : k === step ? "on" : ""}>{L["ruStep" + k]}</li>)}</ol>
      <div className="cq-so-row"><p className="cq-nz-txt"><b>1. {L.ruStep1}</b> — {L.ruObs}</p><p className="cq-nz-txt"><b>2. {L.ruStep2}</b> — {L.ruQ}</p></div>
      <div className="cq-ch-pred"><p><b>3. {L.ruStep3}</b> — {L.ruHypQ}</p>
        <div className="cq-rx-row">{["straight", "few", "many"].map((o) => <button key={o} type="button" className={"cq-orb-btn" + (hyp === o ? " on" : "")} aria-pressed={hyp === o} onClick={() => setHyp(o)}>{L["ruH_" + o]}</button>)}</div></div>
      <h4 className="cq-bc-h">4. {L.ruStep4}</h4>
      <div className="cq-rx-tabs" role="tablist">
        {[["thom", L.ruThom], ["ruth", L.ruRuth]].map(([k, lab]) => <button key={k} type="button" role="tab" aria-selected={model === k} className={"cq-orb-btn" + (model === k ? " on" : "")} onClick={() => setModel(k)}>{lab}</button>)}
      </div>
      <svg viewBox="0 0 340 260" className="cq-bc-svg" role="img" aria-label={L.ruStep4} dir="ltr">
        <defs><radialGradient id="ru-th"><stop offset="0" stopColor="#ff8f7a" stopOpacity=".35" /><stop offset="1" stopColor="#ff8f7a" stopOpacity=".12" /></radialGradient></defs>
        <rect x="0" y="0" width="340" height="260" rx="12" className="cq-rx-bg" />
        <rect x="0" y={130 - beam} width="14" height={beam * 2} className="cq-ru-beam" />
        {model === "thom" ? <circle cx="170" cy="130" r="95" fill="url(#ru-th)" stroke="#ff8f7a55" />
          : <><circle cx="170" cy="130" r="95" className="cq-ru-cloud" /><circle cx="170" cy="130" r={Math.max(2.5, dDisp * 0.35)} className="cq-ru-nuc" /></>}
        {model === "thom" && [[-50, -40], [30, -60], [55, 20], [-20, 55], [-65, 15], [10, -10], [40, 65], [-40, -75]].map(([x, y], i) => <circle key={i} cx={170 + x} cy={130 + y} r="3" className="cq-ru-e" />)}
        <g ref={gRef} />
        <text x="6" y="252" className="cq-bc-t cq-bc-dim">{model === "ruth" ? L.ruScaleR : L.ruScaleT}</text>
      </svg>
      <div className="cq-rx-row cq-ch-ctl">
        <button type="button" className="cq-lab-go" onClick={() => setRun((r) => !r)}>{run ? "❚❚ " + L.chPause : "▶ " + L.ruShoot}</button>
      </div>
      <div className="cq-ch-params">
        <label className="cq-bc-sl"><span>{L.ruFoil}</span>
          <select value={metal} onChange={(ev) => setMetal(ev.target.value)}>{Object.keys(RU_METALS).map((k) => <option key={k} value={k}>{k} — {NM(RU_METALS[k].Z, lang)} (Z = {RU_METALS[k].Z})</option>)}</select></label>
        <label className="cq-bc-sl"><span>{L.ruE}{lang === "fr" ? " :" : ":"} <b dir="ltr">{fm(E, 1)} MeV</b></span>
          <input type="range" min="2" max="10" step="0.5" value={E} onChange={(ev) => setE(+ev.target.value)} aria-label={L.ruE} /></label>
        <label className="cq-bc-sl"><span>{L.ruBeam}{lang === "fr" ? " :" : ":"} <b dir="ltr">{Math.round((beam / 95) * 100)} %</b></span>
          <input type="range" min="4" max="120" step="2" value={beam} onChange={(ev) => setBeam(+ev.target.value)} aria-label={L.ruBeam} /></label>
        <label className="cq-bc-sl"><span>{L.ruThick}{lang === "fr" ? " :" : ":"} <b dir="ltr">{fm(t, 1)} µm</b></span>
          <input type="range" min="0.1" max="2" step="0.1" value={t} onChange={(ev) => setT(+ev.target.value)} aria-label={L.ruThick} /></label>
      </div>
      <p className="cq-rx-hint">{model === "ruth" ? L.ruHintR.replace("{d}", fm(dfm, 0)) : L.ruHintT}</p>
      <h4 className="cq-bc-h">5. {L.ruStep5}</h4>
      <div className="cq-rx-row">
        <button type="button" className="cq-anim-btn" onClick={() => fire(1000)}>{L.ruFire.replace("{n}", big(1000))}</button>
        <button type="button" className="cq-lab-go" onClick={() => fire(100000)}>{L.ruFire.replace("{n}", big(100000))}</button>
        <button type="button" className="cq-anim-btn" onClick={() => { setCounts(null); setTotal(0); setSaved(false); }}>{L.ceResetBtn}</button>
      </div>
      {counts && (
        <div className="cq-ru-tab" dir="ltr">
          {counts.map((v, i) => (
            <div key={i}><span>{i === 0 ? "0 – 10°" : `${RU_EDGES[i - 1]} – ${RU_EDGES[i] || 180}°`}</span><i><b style={{ width: bars[i] + "%" }} className={i === 4 ? "back" : ""} /></i><em>{big(v)}</em></div>
          ))}
          <p className="cq-nz-txt" dir={lang === "ar" ? "rtl" : "ltr"}>{L.ruRes.replace("{n}", big(total)).replace("{b}", big(back))}{back > 0 ? " " + L.ruOneIn.replace("{x}", big(total / back)) : ""}</p>
        </div>
      )}
      {concluded && (
        <div className="cq-so-row">
          <p className="cq-nz-txt"><b>6. {L.ruStep6}</b> — {model === "ruth" ? L.ruConclR : L.ruConclT}</p>
          {hyp && <p className={"cq-mol-status " + ((model === "ruth" ? hyp === "few" : hyp === "straight") ? "ok" : "hyp")}>{(model === "ruth" ? hyp === "few" : hyp === "straight") ? L.ruHypOk : L.ruHypNo}</p>}
          <p className="cq-nz-txt"><b>7. {L.ruStep7}</b> — {L.ruLimits}</p>
          <div className="cq-rx-row"><button type="button" className="cq-anim-btn" disabled={saved} onClick={save}>📓 {saved ? L.ruSaved : L.ruSave}</button></div>
        </div>
      )}
      {notes.length > 0 && (
        <details className="cq-ce-mech">
          <summary>📓 {L.ruNotes} ({notes.length})</summary>
          {notes.map((n, i) => <div key={i} className="cq-ru-note"><b dir="ltr">{n.d}</b><p><i>{L.ruStep2}</i> {n.q}</p><p><i>{L.ruStep3}</i> {n.h}</p><p><i>{L.ruStep5}</i> {n.r}</p><p><i>{L.ruStep6}</i> {n.c}</p></div>)}
          <button type="button" className="cq-anim-btn" onClick={() => { try { localStorage.removeItem(NOTES_KEY); } catch (e) {} setNotes([]); }}>{L.cnClear}</button>
        </details>
      )}
      <p className="cq-nrg-src">{L.ruModel}</p>
    </div>
  );
}

/* ===================== Enquête : pourquoi l'hydrogène n'émet-il que certaines couleurs ? (Bohr, 1913) ===================== */
const BH_E = (n) => -13.6057 / (n * n);                     // niveaux d'énergie de l'hydrogène (eV)
const BH_LAM = (a, b) => 1239.84 / Math.abs(BH_E(a) - BH_E(b));   // longueur d'onde du photon (nm)
const BALMER = [[3, 2], [4, 2], [5, 2], [6, 2]];
function lamColor(l) {   // couleur approchée d'une lumière visible
  let r = 0, g = 0, b = 0;
  if (l >= 380 && l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; }
  else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else if (l <= 750) { r = 1; }
  const f = l < 420 ? 0.35 + (0.65 * (l - 380)) / 40 : l > 700 ? 0.35 + (0.65 * (750 - l)) / 50 : 1;
  return `rgb(${[r, g, b].map((c) => Math.round(255 * Math.pow(c * f, 0.8))).join(",")})`;
}
const lamX = (l) => 10 + ((l - 380) / 370) * 320;
function notesSave(entry) { const n = [entry, ...notesLoad()].slice(0, 50); try { localStorage.setItem(NOTES_KEY, JSON.stringify(n)); } catch (e) {} return n; }
function NotesList({ L, notes, setNotes }) {
  if (!notes.length) return null;
  return (
    <details className="cq-ce-mech">
      <summary>📓 {L.ruNotes} ({notes.length})</summary>
      {notes.map((n, i) => <div key={i} className="cq-ru-note"><b dir="ltr">{n.d}</b><p><i>{L.ruStep2}</i> {n.q}</p><p><i>{L.ruStep3}</i> {n.h}</p><p><i>{L.ruStep5}</i> {n.r}</p><p><i>{L.ruStep6}</i> {n.c}</p></div>)}
      <button type="button" className="cq-anim-btn" onClick={() => { try { localStorage.removeItem(NOTES_KEY); } catch (e) {} setNotes([]); }}>{L.cnClear}</button>
    </details>
  );
}
function BohrLab({ L, lang }) {
  const [hyp, setHyp] = useState(null), [lvl, setLvl] = useState(1), [lines, setLines] = useState([]), [flash, setFlash] = useState(null);
  const [mode, setMode] = useState("emit"), [ph, setPh] = useState(10.2), [msg, setMsg] = useState(null), [notes, setNotes] = useState(notesLoad), [saved, setSaved] = useState(false);
  const fm = (x, d) => x.toFixed(d).replace(".", lang === "en" ? "." : ",");
  const key = (a, b) => a + "-" + b, found = new Set(lines.map((x) => key(x[0], x[1])));
  const nBal = BALMER.filter(([a, b]) => found.has(key(a, b))).length, done = nBal === 4;
  const step = !hyp ? 3 : lines.length === 0 ? 4 : !done ? 5 : 6;
  const jump = (n) => {
    if (n === lvl) return;
    if (n > lvl) { setMsg({ k: "up", a: lvl, b: n }); setLvl(n); return; }   // monter demande d'apporter exactement ΔE
    const l = BH_LAM(lvl, n); setFlash({ l, a: lvl, b: n, t: Date.now() }); setMsg({ k: "down", a: lvl, b: n, l });
    if (!found.has(key(lvl, n))) setLines((x) => [...x, [lvl, n, l]]); setLvl(n);
  };
  const shine = () => {   // un photon d'énergie choisie arrive sur l'atome
    for (let n = lvl + 1; n <= 6; n++) if (Math.abs(BH_E(n) - BH_E(lvl) - ph) < 0.06) { setMsg({ k: "abs", a: lvl, b: n }); setLvl(n); return; }
    if (ph >= -BH_E(lvl)) { setMsg({ k: "ion" }); setLvl(1); return; }
    setMsg({ k: "pass" });
  };
  const R = (n) => 14 + 13 * n, Y = (n) => 166 - (1 - BH_E(n) / BH_E(1)) * 148, ord = ["", "K", "L", "M", "N", "O", "P"];
  return (
    <div className="cq-ti">
      <p className="cq-lab-intro">{L.bhIntro}</p>
      <ol className="cq-ru-steps">{[1, 2, 3, 4, 5, 6, 7].map((k) => <li key={k} className={k < step ? "done" : k === step ? "on" : ""}>{L["ruStep" + k]}</li>)}</ol>
      <div className="cq-so-row">
        <p className="cq-nz-txt"><b>1. {L.ruStep1}</b> — {L.bhObs}</p>
        <svg viewBox="0 0 340 40" className="cq-bc-svg" role="img" aria-label={L.bhObsSpec} dir="ltr">
          <rect x="10" y="6" width="320" height="22" rx="3" fill="#05070f" />
          {BALMER.map(([a, b]) => { const l = BH_LAM(a, b); return <rect key={a} x={lamX(l) - 1.5} y="6" width="3" height="22" fill={lamColor(l)} />; })}
          {[400, 500, 600, 700].map((l) => <text key={l} x={lamX(l)} y="38" textAnchor="middle" className="cq-bc-t cq-bc-dim">{l} nm</text>)}
        </svg>
        <p className="cq-nz-txt"><b>2. {L.ruStep2}</b> — {L.bhQ}</p>
      </div>
      <div className="cq-ch-pred"><p><b>3. {L.ruStep3}</b> — {L.bhHypQ}</p>
        <div className="cq-rx-row">{["any", "quant", "temp"].map((o) => <button key={o} type="button" className={"cq-orb-btn" + (hyp === o ? " on" : "")} aria-pressed={hyp === o} onClick={() => setHyp(o)}>{L["bhH_" + o]}</button>)}</div></div>
      <h4 className="cq-bc-h">4. {L.ruStep4}</h4>
      <div className="cq-rx-tabs" role="tablist">
        {[["emit", L.bhModeEmit], ["abs", L.bhModeAbs]].map(([k, lab]) => <button key={k} type="button" role="tab" aria-selected={mode === k} className={"cq-orb-btn" + (mode === k ? " on" : "")} onClick={() => { setMode(k); setMsg(null); }}>{lab}</button>)}
      </div>
      <svg viewBox="0 0 340 190" className="cq-bc-svg" role="img" aria-label={L.bhSceneA} dir="ltr">
        <rect x="0" y="0" width="340" height="190" rx="12" className="cq-rx-bg" />
        {[1, 2, 3, 4, 5, 6].map((n) => <circle key={n} cx="80" cy="95" r={R(n) * 0.82} className={"cq-bh-orb" + (n === lvl ? " on" : "")} />)}
        <circle cx="80" cy="95" r="4" className="cq-ru-nuc" />
        <circle cx={80 + R(lvl) * 0.82} cy="95" r="4.5" className="cq-bh-el" style={{ transition: "cx .5s" }} />
        {flash && Date.now() - flash.t < 2500 && <path key={flash.t} d="M90 95 q6 -8 12 0 t12 0 t12 0 t12 0 t12 0" className="cq-bh-ph" style={{ stroke: flash.l <= 750 && flash.l >= 380 ? lamColor(flash.l) : "#9aa6c2" }} />}
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <g key={n} className={"cq-bh-lv" + (n === lvl ? " on" : "")} onClick={() => mode === "emit" && jump(n)} role="button" aria-label={L.bhLevel + " " + n}>
            {(() => { const top = n === 6 ? Y(6) - 6 : (Y(n) + Y(n + 1)) / 2, bot = n === 1 ? Y(1) + 9 : (Y(n) + Y(n - 1)) / 2; return <rect x="180" y={top} width="110" height={Math.max(1, bot - top)} fill="transparent" />; })()}
            <line x1="190" y1={Y(n)} x2="270" y2={Y(n)} />
            {n <= 3 && <text x="186" y={Y(n) + 4} textAnchor="end" className="cq-bc-t">n={n}</text>}
            {n <= 3 && <text x="274" y={Y(n) + 4} className="cq-bc-t cq-bc-dim">{fm(BH_E(n), 2)} eV</text>}
          </g>
        ))}
        <circle cx="230" cy={Y(lvl)} r="5" className="cq-bh-el" style={{ transition: "cy .5s" }} />
        <text x="186" y={Y(5) + 3} textAnchor="end" className="cq-bc-t">n=4…6</text>
        <text x="274" y={Y(6) - 6} className="cq-bc-t cq-bc-dim">0 eV</text>
        <text x="230" y="186" textAnchor="middle" className="cq-bc-t cq-bc-dim">{L.bhLadder}</text>
      </svg>
      {mode === "emit" && (
        <div className="cq-rx-row cq-bh-btns" dir="ltr">{[1, 2, 3, 4, 5, 6].map((n) => (
          <button key={n} type="button" className={"cq-orb-btn" + (n === lvl ? " on" : "")} onClick={() => jump(n)}>n = {n}<small>{fm(BH_E(n), 2)} eV</small></button>
        ))}</div>
      )}
      {mode === "emit" ? <p className="cq-rx-hint">{L.bhHintEmit}</p> : (
        <>
          <label className="cq-bc-sl"><span>{L.bhPh}{lang === "fr" ? " :" : ":"} <b dir="ltr">{fm(ph, 2)} eV</b></span>
            <input type="range" min="0.5" max="14" step="0.01" value={ph} onChange={(ev) => setPh(+ev.target.value)} aria-label={L.bhPh} /></label>
          <div className="cq-rx-row"><button type="button" className="cq-lab-go" onClick={shine}>💡 {L.bhShine}</button>
            <button type="button" className="cq-anim-btn" onClick={() => { setLvl(1); setMsg(null); }}>{L.bhGround}</button></div>
        </>
      )}
      {msg && <p className={"cq-mol-status " + (msg.k === "pass" ? "hyp" : "ok")} aria-live="polite">{
        msg.k === "down" ? L.bhDown.replace("{a}", msg.a).replace("{b}", msg.b).replace("{e}", fm(BH_E(msg.a) - BH_E(msg.b), 2)).replace("{l}", fm(msg.l, 0)) + " " + (msg.l < 380 ? L.bhUV : msg.l > 750 ? L.bhIR : L.bhVis)
        : msg.k === "up" ? L.bhUp.replace("{a}", msg.a).replace("{b}", msg.b).replace("{e}", fm(BH_E(msg.b) - BH_E(msg.a), 2))
        : msg.k === "abs" ? L.bhAbs.replace("{a}", msg.a).replace("{b}", msg.b) : msg.k === "ion" ? L.bhIon : L.bhPass}</p>}
      <h4 className="cq-bc-h">5. {L.ruStep5}</h4>
      <svg viewBox="0 0 340 70" className="cq-bc-svg" role="img" aria-label={L.bhMySpec} dir="ltr">
        <text x="10" y="10" className="cq-bc-t cq-bc-dim">{L.bhMySpec}</text>
        <rect x="10" y="14" width="320" height="22" rx="3" fill="#05070f" />
        {lines.filter((x) => x[2] >= 380 && x[2] <= 750).map((x) => <rect key={x[0] + "-" + x[1]} x={lamX(x[2]) - 1.5} y="14" width="3" height="22" fill={lamColor(x[2])} />)}
        <text x="10" y="50" className="cq-bc-t cq-bc-dim">{L.bhObsSpec}</text>
        <rect x="10" y="54" width="320" height="10" rx="2" fill="#05070f" />
        {BALMER.map(([a, b]) => { const l = BH_LAM(a, b); return <rect key={a} x={lamX(l) - 1.5} y="54" width="3" height="10" fill={lamColor(l)} opacity="0.7" />; })}
      </svg>
      <p className="cq-nz-txt">{L.bhCount.replace("{n}", nBal)}{lines.some((x) => x[2] < 380 || x[2] > 750) ? " " + L.bhInvis.replace("{x}", lines.filter((x) => x[2] < 380 || x[2] > 750).map((x) => `${x[0]}→${x[1]} (${fm(x[2], 0)} nm)`).join(", ")) : ""}</p>
      {lines.length > 0 && (
        <div className="cq-ru-tab" dir="ltr">{lines.slice().sort((p, q) => q[2] - p[2]).map((x) => (
          <div key={x[0] + "-" + x[1]}><span>{x[0]} → {x[1]}</span><i><b style={{ width: "100%", background: x[2] >= 380 && x[2] <= 750 ? lamColor(x[2]) : "#56627e" }} /></i><em>{fm(x[2], 1)} nm</em></div>
        ))}</div>
      )}
      {done && (
        <div className="cq-so-row">
          <p className="cq-nz-txt"><b>6. {L.ruStep6}</b> — {L.bhConcl}</p>
          {hyp && <p className={"cq-mol-status " + (hyp === "quant" ? "ok" : "hyp")}>{hyp === "quant" ? L.ruHypOk : L.ruHypNo}</p>}
          <p className="cq-nz-txt" dir="ltr"><b>Eₙ = −13,6 eV / n²   ·   λ = h·c / ΔE</b></p>
          <p className="cq-nz-txt"><b>7. {L.ruStep7}</b> — {L.bhLimits}</p>
          <div className="cq-rx-row"><button type="button" className="cq-anim-btn" disabled={saved} onClick={() => { setNotes(notesSave({ d: new Date().toISOString().slice(0, 10), q: L.bhQ, h: L["bhH_" + (hyp || "quant")], r: L.bhCount.replace("{n}", nBal), c: L.bhConcl })); setSaved(true); }}>📓 {saved ? L.ruSaved : L.ruSave}</button></div>
        </div>
      )}
      <NotesList L={L} notes={notes} setNotes={setNotes} />
      <p className="cq-nrg-src">{L.bhModel}</p>
    </div>
  );
}
/* ===================== Le parcours des modèles de l'atome ===================== */
const MJ = [
  { k: "dalton", y: "1808", who: "John Dalton", m: null, z: null,
    fr: { idea: "Les atomes sont de petites sphères pleines et indivisibles ; chaque élément a ses propres atomes, de masse définie.", ex: "Les lois de la chimie : les éléments se combinent toujours dans les mêmes proportions de masse (eau : 8 g d'oxygène pour 1 g d'hydrogène).", lim: "Il ne dit rien de l'intérieur de l'atome. La découverte d'une particule plus petite, l'électron, montre que l'atome n'est pas indivisible.", q: "Quelle découverte montre que l'atome de Dalton est incomplet ?", o: ["Des particules négatives sortent de toute matière (l'électron)", "Les gaz se dilatent quand on les chauffe", "Les métaux conduisent l'électricité"] },
    en: { idea: "Atoms are tiny solid, indivisible spheres; each element has its own atoms, with a definite mass.", ex: "The laws of chemistry: elements always combine in the same mass proportions (water: 8 g of oxygen for 1 g of hydrogen).", lim: "It says nothing about the inside of the atom. The discovery of a smaller particle, the electron, shows that the atom is not indivisible.", q: "Which discovery shows that Dalton's atom is incomplete?", o: ["Negative particles come out of all matter (the electron)", "Gases expand when heated", "Metals conduct electricity"] },
    ar: { idea: "الذرّات كرات صغيرة مصمتة لا تتجزّأ، ولكل عنصر ذرّاته ذات الكتلة المحدّدة.", ex: "قوانين الكيمياء: تتّحد العناصر دائمًا بالنسب الكتلية نفسها (الماء: 8 g أكسجين لكل 1 g هيدروجين).", lim: "لا يقول شيئًا عن داخل الذرّة. واكتشاف جسيم أصغر، الإلكترون، يبيّن أن الذرّة ليست غير قابلة للتجزئة.", q: "أي اكتشاف يبيّن أن ذرّة دالتون ناقصة؟", o: ["جسيمات سالبة تخرج من كل مادة (الإلكترون)", "تتمدّد الغازات حين تُسخَّن", "توصل الفلزات الكهرباء"] } },
  { k: "thomson", y: "1904", who: "J. J. Thomson", m: "thomson", z: 6,
    fr: { idea: "L'atome est une sphère de charge positive dans laquelle sont incrustés les électrons négatifs (le « pudding aux raisins »).", ex: "L'existence des électrons (découverts en 1897) et la neutralité de l'atome.", lim: "Dans l'expérience de la feuille d'or, quelques particules alpha rebondissent : impossible si la charge positive est diluée.", q: "Quelle expérience a réfuté ce modèle ?", o: ["La déviation des particules alpha par une feuille d'or", "La décomposition de la lumière par un prisme", "La pesée des gaz"] },
    en: { idea: "The atom is a sphere of positive charge with negative electrons embedded in it (the “plum pudding”).", ex: "The existence of electrons (discovered in 1897) and the neutrality of the atom.", lim: "In the gold-foil experiment a few alpha particles bounce back: impossible if the positive charge is diluted.", q: "Which experiment refuted this model?", o: ["The scattering of alpha particles by a gold foil", "Splitting light with a prism", "Weighing gases"] },
    ar: { idea: "الذرّة كرة من الشحنة الموجبة تنغرس فيها الإلكترونات السالبة («كعكة الزبيب»).", ex: "وجود الإلكترونات (المكتشفة سنة 1897) وتعادل الذرّة.", lim: "في تجربة صفيحة الذهب ترتدّ بعض جسيمات ألفا: وهذا مستحيل إن كانت الشحنة الموجبة مخفّفة.", q: "أي تجربة دحضت هذا النموذج؟", o: ["انحراف جسيمات ألفا بصفيحة ذهب", "تحليل الضوء بموشور", "وزن الغازات"] } },
  { k: "rutherford", y: "1911", who: "Ernest Rutherford", m: "rutherford", z: 6,
    fr: { idea: "Un noyau minuscule, positif et très lourd au centre ; les électrons tournent autour ; l'atome est presque vide.", ex: "Les rebonds rares mais violents des particules alpha (enquête de Rutherford).", lim: "Selon la physique classique, un électron qui tourne doit rayonner et tomber sur le noyau ; et le modèle n'explique pas les raies des spectres.", q: "Quel problème ce modèle ne résout-il pas ?", o: ["La stabilité de l'atome et les raies des spectres", "L'existence du noyau", "La neutralité de l'atome"] },
    en: { idea: "A tiny, positive and very heavy nucleus at the centre; electrons orbit it; the atom is almost empty.", ex: "The rare but violent rebounds of alpha particles (Rutherford investigation).", lim: "According to classical physics, an orbiting electron should radiate and fall into the nucleus; and the model does not explain spectral lines.", q: "Which problem does this model not solve?", o: ["The stability of the atom and the lines in spectra", "The existence of the nucleus", "The neutrality of the atom"] },
    ar: { idea: "نواة صغيرة جدًّا وموجبة وثقيلة في المركز، تدور حولها الإلكترونات، والذرّة شبه فارغة.", ex: "الارتدادات النادرة والعنيفة لجسيمات ألفا (تحقيق رذرفورد).", lim: "وفق الفيزياء الكلاسيكية يجب أن يشعّ الإلكترون الدائر ويسقط على النواة، ولا يفسّر النموذج خطوط الأطياف.", q: "أي مشكلة لا يحلّها هذا النموذج؟", o: ["استقرار الذرّة وخطوط الأطياف", "وجود النواة", "تعادل الذرّة"] } },
  { k: "bohr", y: "1913", who: "Niels Bohr", m: "bohr", z: 1,
    fr: { idea: "Les électrons ne peuvent occuper que certaines orbites, d'énergies bien précises ; ils émettent ou absorbent de la lumière en sautant d'une orbite à l'autre.", ex: "Le spectre de l'hydrogène, raie par raie (enquête de Bohr), et la stabilité de l'atome.", lim: "Il ne marche bien que pour l'hydrogène ; il n'explique pas la structure fine des raies ni les atomes à plusieurs électrons.", q: "Pour quel atome ce modèle donne-t-il des résultats exacts ?", o: ["L'hydrogène", "L'uranium", "Tous les atomes"] },
    en: { idea: "Electrons can only occupy certain orbits with precise energies; they emit or absorb light by jumping between orbits.", ex: "The hydrogen spectrum, line by line (Bohr investigation), and the stability of the atom.", lim: "It only works well for hydrogen; it explains neither the fine structure of the lines nor atoms with several electrons.", q: "For which atom does this model give exact results?", o: ["Hydrogen", "Uranium", "All atoms"] },
    ar: { idea: "لا يمكن للإلكترونات أن تشغل إلا مدارات ذات طاقات محدّدة، وتُصدر الضوء أو تمتصّه بالقفز من مدار إلى آخر.", ex: "طيف الهيدروجين خطًّا خطًّا (تحقيق بور) واستقرار الذرّة.", lim: "لا ينجح جيّدًا إلا مع الهيدروجين، ولا يفسّر البنية الدقيقة للخطوط ولا الذرّات ذات الإلكترونات المتعدّدة.", q: "لأي ذرّة يعطي هذا النموذج نتائج دقيقة؟", o: ["الهيدروجين", "اليورانيوم", "كل الذرّات"] } },
  { k: "sommerfeld", y: "1916", who: "Arnold Sommerfeld", m: "sommerfeld", z: 1,
    fr: { idea: "Bohr perfectionné : les orbites peuvent être des ellipses, d'où de nouveaux nombres pour décrire l'électron.", ex: "Une partie de la structure fine des raies : une même raie est en réalité faite de plusieurs raies très proches.", lim: "Il garde l'image d'une petite bille sur une trajectoire précise, que la mécanique quantique va abandonner.", q: "Comment la science a-t-elle avancé ici ?", o: ["En perfectionnant un modèle existant", "En revenant au modèle de Dalton", "En abandonnant toute notion d'énergie"] },
    en: { idea: "Bohr refined: orbits can be ellipses, which brings new numbers to describe the electron.", ex: "Part of the fine structure of the lines: one line is in fact several very close lines.", lim: "It keeps the picture of a small ball on a precise path, which quantum mechanics will drop.", q: "How did science move forward here?", o: ["By refining an existing model", "By going back to Dalton's model", "By dropping any idea of energy"] },
    ar: { idea: "تحسين لنموذج بور: يمكن أن تكون المدارات إهليلجية، ومن ثَمّ أعداد جديدة لوصف الإلكترون.", ex: "جزء من البنية الدقيقة للخطوط: الخط الواحد هو في الحقيقة عدة خطوط متقاربة جدًّا.", lim: "يحتفظ بصورة كرية صغيرة على مسار محدّد، وهي صورة ستتخلّى عنها ميكانيكا الكم.", q: "كيف تقدّم العلم هنا؟", o: ["بتحسين نموذج موجود", "بالعودة إلى نموذج دالتون", "بالتخلّي عن كل مفهوم للطاقة"] } },
  { k: "quantum", y: "1926", who: "Schrödinger, Heisenberg, Born", m: "quantum", z: 1,
    fr: { idea: "On ne peut pas suivre l'électron sur une trajectoire : on décrit seulement où il a des chances de se trouver. Plus le nuage est dense, plus la probabilité de présence est grande.", ex: "Tous les atomes, les liaisons chimiques, la forme des molécules, les propriétés du tableau périodique.", lim: "C'est le modèle actuel. Ses images (nuages, orbitales) restent des représentations : personne ne « voit » un électron ainsi.", q: "Que représente le nuage autour du noyau ?", o: ["La probabilité de trouver l'électron à chaque endroit", "La trajectoire exacte de l'électron", "La forme réelle et dure de l'atome"] },
    en: { idea: "The electron cannot be followed along a path: we only describe where it is likely to be. The denser the cloud, the higher the probability of finding it there.", ex: "All atoms, chemical bonds, the shape of molecules, the properties of the periodic table.", lim: "This is today's model. Its pictures (clouds, orbitals) are still representations: nobody “sees” an electron like that.", q: "What does the cloud around the nucleus represent?", o: ["The probability of finding the electron at each place", "The exact path of the electron", "The real, hard shape of the atom"] },
    ar: { idea: "لا يمكن تتبّع الإلكترون على مسار: نصف فقط أين يُحتمَل وجوده. وكلما كانت السحابة أكثف كان احتمال الوجود أكبر.", ex: "كل الذرّات، والروابط الكيميائية، وأشكال الجزيئات، وخصائص الجدول الدوري.", lim: "إنه النموذج الحالي. وصوره (السحب والمَدارات) تبقى تمثيلات: لا أحد «يرى» الإلكترون هكذا.", q: "ماذا تمثّل السحابة حول النواة؟", o: ["احتمال وجود الإلكترون في كل موضع", "المسار الدقيق للإلكترون", "الشكل الحقيقي الصلب للذرّة"] } },
];
function ModelsJourney({ L, lang, onModel }) {
  const [i, setI] = useState(0), [ans, setAns] = useState({});
  const s = MJ[i], T = s[lang] || s.fr, a = ans[s.k];
  const nOk = MJ.filter((x) => ans[x.k] === 0).length;
  return (
    <div className="cq-ti">
      <p className="cq-lab-intro">{L.mjIntro}</p>
      <div className="cq-mj-line" role="tablist" dir="ltr">
        {MJ.map((x, k) => (
          <button key={x.k} type="button" role="tab" aria-selected={k === i} className={"cq-mj-dot" + (k === i ? " on" : "") + (ans[x.k] === 0 ? " ok" : "")} onClick={() => setI(k)}>
            <b>{x.y}</b><span>{L["mjN_" + x.k]}</span>
          </button>
        ))}
      </div>
      <div className="cq-so-row">
        <p className="cq-mol-name"><span dir="ltr">{s.y}</span> · {s.who}</p>
        {s.k === "dalton" ? (
          <svg viewBox="0 0 340 90" className="cq-bc-svg" role="img" aria-label="Dalton">
            <defs><radialGradient id="mj-d" cx="35%" cy="30%"><stop offset="0" stopColor="#f3f6fc" /><stop offset="1" stopColor="#5a6478" /></radialGradient></defs>
            {[[110, 45, 26], [170, 45, 18], [222, 45, 30]].map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r} fill="url(#mj-d)" />)}
          </svg>
        ) : (
          <div className="cq-rx-row"><button type="button" className="cq-lab-go" onClick={() => onModel(s.m, s.z)}>⚛ {L.mjSee}</button></div>
        )}
        <p className="cq-nz-txt"><b>{L.mjIdea}</b> {T.idea}</p>
        <p className="cq-nz-txt"><b>{L.mjEx}</b> {T.ex}</p>
      </div>
      <div className="cq-ch-pred"><p><b>{T.q}</b></p>
        <div className="cq-rx-row cq-mj-opts">{[0, 1, 2].map((j) => (j + i) % 3).map((k) => [k, T.o[k]]).map(([k, o]) => (
          <button key={k} data-k={k} type="button" className={"cq-orb-btn" + (a === k ? " on" : "") + (a !== undefined && k === 0 ? " good" : "")} aria-pressed={a === k} onClick={() => setAns((x) => ({ ...x, [s.k]: k }))}>{o}</button>
        ))}</div>
        {a !== undefined && <p className={"cq-mol-status " + (a === 0 ? "ok" : "hyp")}>{a === 0 ? L.mjRight : L.mjWrong}</p>}
      </div>
      {a !== undefined && <p className="cq-nz-txt"><b>{L.mjLim}</b> {T.lim}</p>}
      <div className="cq-rx-row">
        <button type="button" className="cq-anim-btn" disabled={i === 0} onClick={() => setI(i - 1)}>← {L.mjPrev}</button>
        <button type="button" className="cq-anim-btn" disabled={i === MJ.length - 1} onClick={() => setI(i + 1)}>{L.mjNext} →</button>
        <span className="cq-orb-lab" dir="ltr">{nOk} / {MJ.length} ✓</span>
      </div>
      {i === MJ.length - 1 && <p className="cq-nz-txt">{L.mjEnd}</p>}
      <p className="cq-nrg-src">{L.mjNote}</p>
    </div>
  );
}

/* ===================== « Et si… ? » — expériences de pensée ===================== */
// Données mesurées : rayon de Bohr 52,9 pm, rayon de charge du proton 0,841 fm ;
// or : rayon atomique 144 pm, rayon de charge du noyau 5,44 fm. Températures d'ébullition sous 1 bar.
const WI_RATIO = { H: 52.9e-12 / 0.841e-15, Au: 144e-12 / 5.44e-15 };   // ≈ 63 000 et ≈ 26 500
const WI_SIZES = [["ball", 0.22], ["room", 10], ["stadium", 105], ["km", 1000]];
const WI_BP = { g14: [-161.5, -111.9, -88.1, -51.8], g16: [100, -60.3, -41.3, -2.2] };
const WI_F16 = (() => { const y = WI_BP.g16.slice(1), m = (y[0] + y[1] + y[2]) / 3, a = (y[2] - y[0]) / 2; return m - 2 * a; })();  // extrapolation à la période 2 ≈ −93 °C
const WI_TXT = {
  fr: {
    tags: { obs: "Mesuré / observé", ext: "Extrapolation", hyp: "Hypothétique", cla: "Calcul classique, contredit par l'expérience" },
    s: {
      scale: { t: "Et si l'atome était géant ?", q: "Si un atome d'hydrogène était aussi grand qu'un stade de football, le noyau serait grand comme…", o: ["une tête d'épingle (environ 2 mm)", "un ballon de football", "la moitié du stade"],
        pick: "Agrandis l'atome :", el: "Atome :", sz: { ball: "un ballon (22 cm)", room: "une salle de classe (10 m)", stadium: "un stade (105 m)", km: "1 km" }, nuc: "Le noyau mesurerait", rat: "L'atome est environ {r} fois plus large que son noyau.", mass: "Pourtant le noyau contient plus de 99,9 % de la masse de l'atome : tout le reste est un nuage d'électrons presque vide.",
        go: "Et si on supprimait le vide ?", res: "Si toute la matière était tassée comme dans un noyau, une cuillère à café (5 mL) pèserait environ un milliard de tonnes. Cela existe : c'est la matière des étoiles à neutrons.", les: "La matière qui nous paraît pleine est surtout faite de vide ; c'est la répulsion entre les nuages d'électrons qui nous empêche de traverser les murs." },
      water: { t: "Et si l'eau n'avait pas de liaisons hydrogène ?", q: "Sans liaisons hydrogène, à quelle température l'eau bouillirait-elle ?", o: ["vers −90 °C", "toujours à 100 °C", "vers 300 °C"],
        go: "Supprimer les liaisons hydrogène", back: "Rétablir les liaisons hydrogène", g14: "CH₄, SiH₄, GeH₄, SnH₄ (pas de liaison hydrogène)", g16: "H₂O, H₂S, H₂Se, H₂Te", amb: "25 °C", per: "période", ghost: "H₂O sans liaisons H",
        res: "En prolongeant la tendance de H₂Te, H₂Se et H₂S, l'eau devrait bouillir vers {t} °C. À 25 °C, elle serait un gaz : pas d'océans, pas de pluie, et pas la vie telle que nous la connaissons.", les: "Les liaisons hydrogène, faibles une à une, retiennent les molécules d'eau ensemble : c'est grâce à elles que l'eau est liquide sur Terre." },
      orbit: { t: "Et si l'électron obéissait à la physique classique ?", q: "Selon la physique classique, combien de temps un atome d'hydrogène durerait-il ?", o: ["moins d'un milliardième de seconde", "pour toujours", "environ un an"],
        cla: "Physique classique", qua: "Mécanique quantique", go: "Lâcher l'électron", again: "Recommencer",
        resC: "L'électron qui tourne rayonne de la lumière, perd de l'énergie et tombe en spirale sur le noyau en environ 1,6 × 10⁻¹¹ seconde (16 picosecondes). La lumière émise changerait sans cesse de couleur : un spectre continu.",
        resQ: "L'électron reste sur des niveaux d'énergie permis : l'atome est stable, et il n'émet que quelques couleurs précises, les raies du spectre.",
        spec: "Spectre émis :", les: "Les atomes existent et durent des milliards d'années : la physique classique ne suffit pas à l'échelle de l'atome. C'est l'une des raisons de la naissance de la mécanique quantique." },
    },
    pred: "Prédis d'abord :", ok: "Bonne prédiction.", no: "Ta prédiction était différente : c'est comme cela qu'on apprend.", les: "Ce que ça nous apprend :",
    intro: "Des expériences de pensée : on change une seule chose dans la nature, et on observe les conséquences. Chaque résultat indique s'il est mesuré, extrapolé ou hypothétique.",
    note: "Expériences de pensée : les situations « et si » n'existent pas (sauf mention contraire). Les valeurs de départ sont mesurées ; les conséquences sont des ordres de grandeur.",
  },
  en: {
    tags: { obs: "Measured / observed", ext: "Extrapolation", hyp: "Hypothetical", cla: "Classical calculation, contradicted by experiment" },
    s: {
      scale: { t: "What if the atom were giant?", q: "If a hydrogen atom were as big as a football stadium, the nucleus would be as big as…", o: ["a pinhead (about 2 mm)", "a football", "half the stadium"],
        pick: "Enlarge the atom:", el: "Atom:", sz: { ball: "a ball (22 cm)", room: "a classroom (10 m)", stadium: "a stadium (105 m)", km: "1 km" }, nuc: "The nucleus would measure", rat: "The atom is about {r} times wider than its nucleus.", mass: "Yet the nucleus holds more than 99.9% of the atom's mass: everything else is an almost empty electron cloud.",
        go: "What if we removed the empty space?", res: "If all matter were packed like a nucleus, a teaspoon (5 mL) would weigh about a billion tonnes. This exists: it is the matter of neutron stars.", les: "Matter that looks solid is mostly empty space; it is the repulsion between electron clouds that stops us from walking through walls." },
      water: { t: "What if water had no hydrogen bonds?", q: "Without hydrogen bonds, at what temperature would water boil?", o: ["around −90 °C", "still at 100 °C", "around 300 °C"],
        go: "Remove hydrogen bonds", back: "Restore hydrogen bonds", g14: "CH₄, SiH₄, GeH₄, SnH₄ (no hydrogen bonds)", g16: "H₂O, H₂S, H₂Se, H₂Te", amb: "25 °C", per: "period", ghost: "H₂O without H bonds",
        res: "Extending the trend of H₂Te, H₂Se and H₂S, water should boil around {t} °C. At 25 °C it would be a gas: no oceans, no rain, and no life as we know it.", les: "Hydrogen bonds, weak one by one, hold water molecules together: they are why water is liquid on Earth." },
      orbit: { t: "What if the electron obeyed classical physics?", q: "According to classical physics, how long would a hydrogen atom last?", o: ["less than a billionth of a second", "forever", "about a year"],
        cla: "Classical physics", qua: "Quantum mechanics", go: "Release the electron", again: "Start again",
        resC: "The orbiting electron radiates light, loses energy and spirals into the nucleus in about 1.6 × 10⁻¹¹ second (16 picoseconds). The emitted light would keep changing colour: a continuous spectrum.",
        resQ: "The electron stays on allowed energy levels: the atom is stable, and it only emits a few precise colours, the lines of the spectrum.",
        spec: "Emitted spectrum:", les: "Atoms exist and last for billions of years: classical physics is not enough at the scale of the atom. This is one of the reasons quantum mechanics was born." },
    },
    pred: "Predict first:", ok: "Good prediction.", no: "Your prediction was different: that is how we learn.", les: "What this teaches us:",
    intro: "Thought experiments: change one thing in nature and observe the consequences. Each result says whether it is measured, extrapolated or hypothetical.",
    note: "Thought experiments: the “what if” situations do not exist (unless stated). Starting values are measured; consequences are orders of magnitude.",
  },
  ar: {
    tags: { obs: "مُقاس / مُلاحَظ", ext: "استقراء", hyp: "افتراضي", cla: "حساب كلاسيكي تنقضه التجربة" },
    s: {
      scale: { t: "ماذا لو كانت الذرّة عملاقة؟", q: "لو كانت ذرّة الهيدروجين بحجم ملعب كرة قدم، لكانت النواة بحجم…", o: ["رأس دبّوس (نحو 2 mm)", "كرة قدم", "نصف الملعب"],
        pick: "كبّر الذرّة:", el: "الذرّة:", sz: { ball: "كرة (22 cm)", room: "قاعة درس (10 m)", stadium: "ملعب (105 m)", km: "1 km" }, nuc: "ستقيس النواة", rat: "الذرّة أعرض من نواتها بنحو {r} مرة.", mass: "ومع ذلك تحوي النواة أكثر من 99,9 % من كتلة الذرّة: وكل الباقي سحابة إلكترونات شبه فارغة.",
        go: "ماذا لو أزلنا الفراغ؟", res: "لو رُصّت كل المادة كما في النواة، لوزنت ملعقة صغيرة (5 mL) نحو مليار طن. وهذا موجود: إنها مادة النجوم النيوترونية.", les: "المادة التي تبدو لنا ممتلئة معظمها فراغ، والتنافر بين سحب الإلكترونات هو ما يمنعنا من اختراق الجدران." },
      water: { t: "ماذا لو لم تكن في الماء روابط هيدروجينية؟", q: "دون روابط هيدروجينية، عند أي درجة حرارة يغلي الماء؟", o: ["نحو ‎−90 °C", "دائمًا عند 100 °C", "نحو 300 °C"],
        go: "أزل الروابط الهيدروجينية", back: "أعد الروابط الهيدروجينية", g14: "CH₄، SiH₄، GeH₄، SnH₄ (لا روابط هيدروجينية)", g16: "H₂O، H₂S، H₂Se، H₂Te", amb: "25 °C", per: "الدورة", ghost: "H₂O دون روابط H",
        res: "بتمديد اتجاه H₂Te وH₂Se وH₂S، ينبغي أن يغلي الماء نحو {t} °C. وعند 25 °C سيكون غازًا: لا محيطات ولا مطر ولا حياة كما نعرفها.", les: "الروابط الهيدروجينية، الضعيفة كلٌّ على حدة، تمسك جزيئات الماء معًا: وبفضلها يكون الماء سائلًا على الأرض." },
      orbit: { t: "ماذا لو خضع الإلكترون للفيزياء الكلاسيكية؟", q: "وفق الفيزياء الكلاسيكية، كم تدوم ذرّة الهيدروجين؟", o: ["أقل من جزء من مليار من الثانية", "إلى الأبد", "نحو سنة"],
        cla: "الفيزياء الكلاسيكية", qua: "ميكانيكا الكم", go: "أطلق الإلكترون", again: "أعد",
        resC: "الإلكترون الدائر يشعّ ضوءًا ويفقد طاقة ويسقط حلزونيًّا على النواة في نحو ‎1,6 × 10⁻¹¹ ثانية (16 بيكوثانية). وسيتغيّر لون الضوء المنبعث باستمرار: طيف متّصل.",
        resQ: "يبقى الإلكترون في مستويات طاقة مسموحة: الذرّة مستقرّة، ولا تُصدر إلا ألوانًا محدّدة قليلة هي خطوط الطيف.",
        spec: "الطيف المنبعث:", les: "الذرّات موجودة وتدوم مليارات السنين: الفيزياء الكلاسيكية لا تكفي على مستوى الذرّة. وهذا أحد أسباب نشأة ميكانيكا الكم." },
    },
    pred: "تنبّأ أوّلًا:", ok: "تنبّؤ صحيح.", no: "كان تنبّؤك مختلفًا: هكذا نتعلّم.", les: "ما يعلّمنا ذلك:",
    intro: "تجارب فكرية: نغيّر شيئًا واحدًا في الطبيعة ونلاحظ النتائج. وكل نتيجة تبيّن هل هي مُقاسة أم مُستقرأة أم افتراضية.",
    note: "تجارب فكرية: حالات «ماذا لو» غير موجودة (ما لم يُذكر خلاف ذلك). القيم المنطلَق منها مُقاسة، والنتائج رتب مقادير.",
  },
};
function WiTag({ k, T }) { return <span className={"cq-wi-tag cq-wi-" + k}>{T.tags[k]}</span>; }
function wiLen(m, lang) {
  const loc = lang === "ar" ? "ar-u-nu-latn" : lang === "en" ? "en-US" : "fr-FR";
  const f = (v, u) => v.toLocaleString(loc, { maximumSignificantDigits: 3 }) + " " + u;
  return m >= 1 ? f(m, "m") : m >= 0.01 ? f(m * 100, "cm") : m >= 1e-3 ? f(m * 1000, "mm") : f(m * 1e6, "µm");
}
function WhatIfLab({ L, lang }) {
  const T = WI_TXT[lang] || WI_TXT.fr;
  const loc = lang === "ar" ? "ar-u-nu-latn" : lang === "en" ? "en-US" : "fr-FR";
  const [ex, setEx] = useState("scale");
  const [pred, setPred] = useState({});
  const [size, setSize] = useState("stadium"), [el, setEl] = useState("H"), [dense, setDense] = useState(false);
  const [noHB, setNoHB] = useState(false);
  const [mode, setMode] = useState("cla"), [t, setT] = useState(0), [run, setRun] = useState(false);
  const [notes, setNotes] = useState(notesLoad), [saved, setSaved] = useState({});
  const S = T.s[ex], p = pred[ex], done = p !== undefined;
  // animation de la spirale classique (4 s à l'écran pour 16 ps réelles)
  useEffect(() => {
    if (!run) return;
    let raf, t0 = null;
    const loop = (ts) => { if (t0 === null) t0 = ts; const v = Math.min(1, (ts - t0) / 4000); setT(v); if (v < 1) raf = requestAnimationFrame(loop); else setRun(false); };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, [run]);
  const order = { scale: [1, 0, 2], water: [1, 2, 0], orbit: [1, 0, 2] }[ex];
  const result = ex === "scale" ? S.res : ex === "water" ? S.res.replace("{t}", "\u2212" + Math.abs(Math.round(WI_F16 / 10) * 10)) : mode === "cla" ? S.resC : S.resQ;
  // --- vues ---
  let view = null;
  if (ex === "scale") {
    const D = WI_SIZES.find((x) => x[0] === size)[1], r = WI_RATIO[el];
    view = (<>
      <p className="cq-nz-txt"><b>{S.pick}</b></p>
      <div className="cq-rx-row cq-wi-btns">{WI_SIZES.map(([k]) => <button key={k} type="button" className={"cq-orb-btn" + (size === k ? " on" : "")} aria-pressed={size === k} onClick={() => setSize(k)}>{S.sz[k]}</button>)}</div>
      <div className="cq-rx-row"><span className="cq-orb-lab">{S.el}</span>{["H", "Au"].map((k) => <button key={k} type="button" className={"cq-orb-btn" + (el === k ? " on" : "")} aria-pressed={el === k} onClick={() => setEl(k)}>{k === "H" ? "H" : "Au"}</button>)}</div>
      <svg viewBox="0 0 340 170" className="cq-rx-svg" role="img" aria-label={S.t} dir="ltr">
        <defs><radialGradient id="wi-cl"><stop offset="0" stopColor="#6FD3E8" stopOpacity=".35" /><stop offset="1" stopColor="#6FD3E8" stopOpacity="0" /></radialGradient></defs>
        <circle cx="120" cy="85" r={dense ? 1.2 : 75} fill="url(#wi-cl)" stroke="#6FD3E844" style={{ transition: "r 1.2s ease" }} />
        <circle cx="120" cy="85" r="1.2" fill="#ff6b6b" />
        <line x1="123" y1="85" x2="210" y2="40" stroke="#ff6b6b88" strokeDasharray="3 3" />
        <circle cx="262" cy="48" r="32" fill="none" stroke="#ff6b6b55" />
        <circle cx="262" cy="48" r="2.5" fill="#ff6b6b" />
        <text x="262" y="12" textAnchor="middle" fill="#c9d3ea" fontSize="11">🔍</text>
        <text x="262" y="96" textAnchor="middle" fill="#ffb3b3" fontSize="11">⌀ {wiLen(D / r, lang)}</text>
        <text x="120" y="166" textAnchor="middle" fill="#9fb1d1" fontSize="10.5">⌀ {wiLen(D, lang)}</text>
      </svg>
      <p className="cq-nz-txt"><b>{S.nuc} {wiLen(D / r, lang)}.</b> <WiTag k="obs" T={T} /></p>
      <p className="cq-nz-txt">{S.rat.replace("{r}", (Math.round(r / 500) * 500).toLocaleString(loc))} {S.mass}</p>
      {done && <div className="cq-rx-row"><button type="button" className="cq-lab-go" aria-pressed={dense} onClick={() => setDense(!dense)}>{dense ? "↺ " : "🌌 "}{S.go}</button></div>}
      {dense && <p className="cq-nz-txt">{S.res} <WiTag k="hyp" T={T} /> <WiTag k="obs" T={T} /></p>}
    </>);
  } else if (ex === "water") {
    const X = (i) => 60 + i * 80, Y = (v) => 15 + ((110 - v) * 160) / 290;
    const ln = (a) => a.map((v, i) => X(i) + "," + Y(v)).join(" ");
    const h2o = noHB ? WI_F16 : 100;
    view = (<>
      <svg viewBox="0 0 340 200" className="cq-rx-svg" role="img" aria-label={S.t} dir="ltr">
        {[100, 0, -100].map((v) => <g key={v}><line x1="40" x2="330" y1={Y(v)} y2={Y(v)} stroke="#ffffff14" /><text x="36" y={Y(v) + 3} textAnchor="end" fill="#8d9bb8" fontSize="9">{v} °C</text></g>)}
        <line x1="40" x2="330" y1={Y(25)} y2={Y(25)} stroke="#E8C77888" strokeDasharray="4 3" /><text x="328" y={Y(25) - 3} textAnchor="end" fill="#E8C778" fontSize="9">{S.amb}</text>
        <polyline points={ln(WI_BP.g14)} fill="none" stroke="#9fb1d1" strokeWidth="1.6" />
        {WI_BP.g14.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r="3.5" fill="#9fb1d1" />)}
        <polyline points={ln([h2o, ...WI_BP.g16.slice(1)])} fill="none" stroke="#6FD3E8" strokeWidth="2" style={{ transition: "all .9s" }} />
        {noHB && <><circle cx={X(0)} cy={Y(100)} r="4" fill="none" stroke="#6FD3E8" strokeDasharray="2 2" /><text x={X(0) - 18} y={Y(WI_F16) - 22} fill="#f3e3b5" fontSize="9.5">{S.ghost}</text></>}
        {WI_BP.g16.map((v, i) => <circle key={i} cx={X(i)} cy={Y(i === 0 ? h2o : v)} r={i === 0 ? 5 : 3.5} fill={i === 0 && noHB ? "#E8C778" : "#6FD3E8"} style={{ transition: "all .9s" }} />)}
        <text x={X(0) + 8} y={Y(100) + 4} fill="#6FD3E8" fontSize="10">H₂O</text>
        {[2, 3, 4, 5].map((n, i) => <text key={n} x={X(i)} y="196" textAnchor="middle" fill="#8d9bb8" fontSize="9">{S.per} {n}</text>)}
      </svg>
      <p className="cq-nrg-src"><span style={{ color: "#6FD3E8" }}>●</span> {S.g16} · <span style={{ color: "#9fb1d1" }}>●</span> {S.g14} <WiTag k="obs" T={T} /></p>
      {done && <div className="cq-rx-row"><button type="button" className="cq-lab-go" aria-pressed={noHB} onClick={() => setNoHB(!noHB)}>{noHB ? "↺ " + S.back : "✂ " + S.go}</button></div>}
      {noHB && <p className="cq-nz-txt">{result} <WiTag k="ext" T={T} /></p>}
    </>);
  } else {
    const R0 = 70, rr = mode === "cla" ? R0 * Math.cbrt(Math.max(0, 1 - t)) : R0;
    const pts = [];
    if (mode === "cla") for (let k = 0; k <= 400; k++) { const u = (k / 400) * t, r = R0 * Math.cbrt(Math.max(0, 1 - u)), a = 24 * Math.PI * (1 - Math.sqrt(Math.max(0, 1 - u))); pts.push([170 + r * Math.cos(a), 85 + r * Math.sin(a)]); }
    const last = pts.length ? pts[pts.length - 1] : [170 + R0, 85];
    view = (<>
      <div className="cq-rx-row cq-wi-btns">{["cla", "qua"].map((k) => <button key={k} type="button" className={"cq-orb-btn" + (mode === k ? " on" : "")} aria-pressed={mode === k} onClick={() => { setMode(k); setT(0); setRun(false); }}>{S[k]}</button>)}</div>
      <svg viewBox="0 0 340 176" className="cq-rx-svg" role="img" aria-label={S.t} dir="ltr">
        <circle cx="170" cy="85" r="5" fill="#ff6b6b" />
        {mode === "qua" ? <>
          {[1, 2, 3].map((n) => <circle key={n} cx="170" cy="85" r={n * n * 8} fill="none" stroke="#6FD3E833" />)}
          <circle cx="170" cy="85" r="18" fill="#6FD3E822" />
          <circle cx="178" cy="85" r="3.5" fill="#6FD3E8" className="cq-wi-orb" style={{ transformOrigin: "170px 85px" }} />
        </> : <>
          <circle cx="170" cy="85" r={R0} fill="none" stroke="#ffffff10" />
          {pts.length > 1 && <polyline points={pts.map((q) => q.join(",")).join(" ")} fill="none" stroke="#E8C778" strokeWidth="1.2" />}
          <circle cx={last[0]} cy={last[1]} r="3.5" fill="#6FD3E8" />
          {t >= 1 && <text x="170" y="172" textAnchor="middle" fill="#ff9b9b" fontSize="11">💥 1,6 × 10⁻¹¹ s</text>}
        </>}
      </svg>
      <p className="cq-nz-txt"><b>{S.spec}</b></p>
      <svg viewBox="0 0 340 26" className="cq-rx-svg" role="img" aria-label={S.spec} dir="ltr">
        <rect x="10" y="3" width="320" height="20" fill="#000" rx="3" />
        {mode === "qua" ? BALMER.map(([a, b]) => { const l = BH_LAM(a, b); return <rect key={a} x={lamX(l) - 1.5} y="3" width="3" height="20" fill={lamColor(l)} />; })
          : Array.from({ length: 80 }, (_, k) => { const l = 750 - k * (370 / 80); return k / 80 <= t ? <rect key={k} x={lamX(l) - 2.2} y="3" width="4.4" height="20" fill={lamColor(l)} opacity="0.85" /> : null; })}
      </svg>
      {mode === "cla" && done && <div className="cq-rx-row"><button type="button" className="cq-lab-go" onClick={() => { setT(0); setRun(true); }} disabled={run}>{t >= 1 ? "↺ " + S.again : "▶ " + S.go}</button></div>}
      {done && (mode === "qua" || t >= 1) && <p className="cq-nz-txt">{result} <WiTag k={mode === "cla" ? "cla" : "obs"} T={T} /></p>}
    </>);
  }
  const shown = done && (ex === "scale" ? dense : ex === "water" ? noHB : mode === "qua" || t >= 1);
  return (
    <div className="cq-ti">
      <p className="cq-lab-intro">{T.intro}</p>
      <div className="cq-rx-row cq-wi-pick">{Object.keys(T.s).map((k) => <button key={k} type="button" className={"cq-orb-btn" + (ex === k ? " on" : "")} aria-pressed={ex === k} onClick={() => setEx(k)}>💭 {T.s[k].t}</button>)}</div>
      <div className="cq-ch-pred"><p><b>{T.pred}</b> {S.q}</p>
        <div className="cq-rx-row cq-mj-opts">{order.map((k) => (
          <button key={k} data-k={k} type="button" disabled={done} className={"cq-orb-btn" + (p === k ? " on" : "") + (done && k === 0 ? " good" : "")} aria-pressed={p === k} onClick={() => setPred((x) => ({ ...x, [ex]: k }))}>{S.o[k]}</button>
        ))}</div>
        {done && <p className={"cq-mol-status " + (p === 0 ? "ok" : "hyp")}>{p === 0 ? T.ok : T.no}</p>}
      </div>
      <div className="cq-so-row">{view}</div>
      {shown && <>
        <p className="cq-nz-txt"><b>{T.les}</b> {S.les}</p>
        <div className="cq-rx-row"><button type="button" className="cq-anim-btn" disabled={!!saved[ex]} onClick={() => { setNotes(notesSave({ d: new Date().toISOString().slice(0, 10), q: S.q, h: S.o[p], r: result.replace("{t}", ""), c: S.les })); setSaved((x) => ({ ...x, [ex]: true })); }}>📓 {saved[ex] ? L.ruSaved : L.ruSave}</button></div>
      </>}
      <NotesList L={L} notes={notes} setNotes={setNotes} />
      <p className="cq-nrg-src">{T.note}</p>
    </div>
  );
}

function InvPanel({ L, lang, onModel }) {
  const [k, setK] = useState("mj");
  return (
    <div>
      <div className="cq-rx-tabs" role="tablist">
        {[["mj", "🕰 " + L.invMj], ["wi", "💭 " + L.invWi], ["ruth", "1909 · " + L.invRuth], ["bohr", "1913 · " + L.invBohr]].map(([id, lab]) => <button key={id} type="button" role="tab" aria-selected={k === id} className={"cq-orb-btn" + (k === id ? " on" : "")} onClick={() => setK(id)}>{lab}</button>)}
      </div>
      {k === "mj" ? <ModelsJourney L={L} lang={lang} onModel={onModel} /> : k === "wi" ? <WhatIfLab L={L} lang={lang} /> : k === "ruth" ? <RutherfordLab L={L} lang={lang} /> : <BohrLab L={L} lang={lang} />}
    </div>
  );
}

function LabPanel({ L, lang, state, labDone, setLabDone, startAt, onLoad, init, onBuild, onMol, onModel }) {
  const [which, setWhich] = useState((init && init.which) || "atom");  // atom | table | nuc
  const LABX = which === "atom" ? LAB : LAB_TABLE;
  const [cur, setCur] = useState(null);       // index de l'activité ouverte
  const [step, setStep] = useState("ask");    // ask | do | done
  const [pick, setPick] = useState(null);
  const [party, setParty] = useState(0);
  const act = cur !== null ? LABX[cur] : null;
  const T = act ? act[lang] || act.fr : null;
  const panelRef = useRef(null);

  // vérification en direct de l'objectif, pendant l'expérience
  useEffect(() => {
    if (!act || step !== "do") return;
    if (act.goal(state)) {
      setStep("done"); setParty((x) => x + 1);
      setLabDone((s) => { const n = new Set(s); n.add(act.id); return n; });
      try { if (navigator.vibrate) navigator.vibrate(40); } catch (e) {}
      setTimeout(() => { try { panelRef.current && panelRef.current.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {} }, 900);
    }
  }, [state.Z, state.N, state.q, step, cur]);

  const open = (i) => { setCur(i); setStep("ask"); setPick(null); };
  const go = () => {
    setStep("do"); startAt(act.start);
    setTimeout(() => { try { document.querySelector(".cq-controls").scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {} }, 120);
  };
  const nDone = LABX.filter((a) => labDone.has(a.id)).length;
  const nAtom = LAB.filter((a) => labDone.has(a.id)).length, nTable = LAB_TABLE.filter((a) => labDone.has(a.id)).length;

  return (
    <section className="cq-lab" ref={panelRef} aria-labelledby="cq-lab-h">
      <div className="cq-lab-head">
        <h2 id="cq-lab-h" className="cq-lab-h">{which === "atom" ? L.labTitle : which === "table" ? L.labTitle2 : which === "chem" ? L.ceTitle : which === "inv" ? L.invTitle : L.labTitle3}</h2>
        {which !== "nuc" && which !== "chem" && which !== "inv" && <span className="cq-lab-prog" dir="ltr">{nDone} / {LABX.length} ★</span>}
      </div>
      <div className="cq-lab-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={which === "atom"} className={"cq-lab-tab" + (which === "atom" ? " on" : "")}
                onClick={() => { setWhich("atom"); setCur(null); }}>⚛ {L.labAtom} <span dir="ltr">{nAtom}/{LAB.length}</span></button>
        <button type="button" role="tab" aria-selected={which === "table"} className={"cq-lab-tab" + (which === "table" ? " on" : "")}
                onClick={() => { setWhich("table"); setCur(null); }}>▦ {L.labTable} <span dir="ltr">{nTable}/{LAB_TABLE.length}</span></button>
        <button type="button" role="tab" aria-selected={which === "nuc"} className={"cq-lab-tab" + (which === "nuc" ? " on" : "")}
                onClick={() => { setWhich("nuc"); setCur(null); }}>☢ {L.labNuc}</button>
        <button type="button" role="tab" aria-selected={which === "inv"} className={"cq-lab-tab" + (which === "inv" ? " on" : "")}
                onClick={() => { setWhich("inv"); setCur(null); }}>🔍 {L.labInv}</button>
        <button type="button" role="tab" aria-selected={which === "chem"} className={"cq-lab-tab" + (which === "chem" ? " on" : "")}
                onClick={() => { setWhich("chem"); setCur(null); }}>⚗ {L.labChem}</button>
      </div>
      {which === "chem" && <ChemLab L={L} lang={lang} onMol={onMol} />}
      {which === "inv" && <InvPanel L={L} lang={lang} onModel={onModel} />}
      {which === "nuc" && <ReactorBench L={L} lang={lang} onLoad={onLoad} init={init} onBuild={onBuild} />}
      {which !== "nuc" && which !== "chem" && which !== "inv" && <div className="cq-lab-bar"><i style={{ width: `${(100 * nDone) / LABX.length}%` }} /></div>}

      {which !== "nuc" && which !== "chem" && which !== "inv" && !act && (
        <>
          <p className="cq-lab-intro">{which === "atom" ? L.labIntro : L.labIntro2}</p>
          <ol className="cq-lab-list">
            {LABX.map((a, i) => (
              <li key={a.id}>
                <button type="button" className={"cq-lab-item" + (labDone.has(a.id) ? " ok" : "")} onClick={() => open(i)}>
                  <span className="cq-lab-num" dir="ltr">{labDone.has(a.id) ? "★" : i + 1}</span>
                  <span>{(a[lang] || a.fr).title}</span>
                </button>
              </li>
            ))}
          </ol>
          {nDone === LABX.length && <p className="cq-lab-all">{which === "atom" ? L.labAll : L.labAll2}</p>}
        </>
      )}

      {which !== "nuc" && which !== "chem" && which !== "inv" && act && (
        <div className="cq-lab-act">
          <button type="button" className="cq-lab-back" onClick={() => setCur(null)}>{lang === "ar" ? "→" : "←"} {L.labList}</button>
          <h3 className="cq-lab-t"><span dir="ltr">{cur + 1}.</span> {T.title}</h3>

          <div className={"cq-lab-step" + (step === "ask" ? " on" : " past")}>
            <div className="cq-lab-lab">① {L.labQ}</div>
            <p className="cq-lab-ask">{T.ask}</p>
            <div className="cq-lab-opts" role="radiogroup" aria-label={L.labQ}>
              {T.opts.map((o, i) => (
                <button key={i} type="button" role="radio" aria-checked={pick === i} disabled={step !== "ask"}
                        className={"cq-lab-opt" + (pick === i ? " on" : "") +
                          (step === "done" && i === act.ans ? " good" : "") + (step === "done" && pick === i && i !== act.ans ? " bad" : "")}
                        onClick={() => setPick(i)}>{o}</button>
              ))}
            </div>
            {step === "ask" && (
              <button type="button" className="cq-lab-go" disabled={pick === null} onClick={go}>{L.labGo} {lang === "ar" ? "←" : "→"}</button>
            )}
          </div>

          {step !== "ask" && (
            <div className={"cq-lab-step" + (step === "do" ? " on" : " past")}>
              <div className="cq-lab-lab">② {L.labExp}</div>
              <p>{T.task}</p>
              <p className="cq-lab-now" dir="auto">{L.labNow} : <b>{NM(state.Z, lang)} {state.Z + state.N}</b> · <span dir="ltr">{state.Z} p · {state.N} n · {state.Z - state.q} e⁻</span></p>
            </div>
          )}

          {step === "done" && (
            <div className="cq-lab-step on cq-lab-win">
              {party > 0 && <Confetti key={party} />}
              <div className="cq-lab-lab">③ {L.labObs}</div>
              <p className="cq-lab-goal">✓ {L.labReached}</p>
              <p>{T.done}</p>
              <p className={"cq-lab-pred " + (pick === act.ans ? "good" : "bad")}>
                {pick === act.ans ? `${L.labPredOk}` : `${L.labPredNo} « ${T.opts[act.ans]} ».`}
              </p>
              <div className="cq-lab-lab">④ {L.labWhy}</div>
              <p>{T.why}</p>
              <div className="cq-lab-nav">
                {cur + 1 < LABX.length && <button type="button" className="cq-lab-go" onClick={() => open(cur + 1)}>{L.labNext} {lang === "ar" ? "←" : "→"}</button>}
                <button type="button" className="cq-lab-back" onClick={() => open(cur)}>{L.labRedo}</button>
              </div>
            </div>
          )}
        </div>
      )}

      {act && step === "do" && (
        <div className="cq-lab-dock" role="status" aria-live="polite">
          <span className="cq-lab-dock-t">{T.task}</span>
          <span className="cq-lab-dock-now" dir="ltr">{ELEMENTS[state.Z - 1][0]} · {state.Z} p · {state.N} n · {state.Z - state.q} e⁻</span>
        </div>
      )}
    </section>
  );
}

/* ===================== MOLÉCULES : moteur + constructeur =====================
   Moteur réutilisable (base de la future chimie organique) : une molécule est un graphe
   { atoms:[{el,x,y}], bonds:[{a,b,o}] } où les hydrogènes peuvent rester implicites.
   Tout le reste (formule, masse, familles, forme 3D, défis) est CALCULÉ à partir du graphe. */
const MVAL = { H: 1, C: 4, N: 3, O: 2, S: 2, P: 3, F: 1, Cl: 1, Br: 1, I: 1 };
const MVE = { H: 1, C: 4, N: 5, O: 6, S: 6, P: 5, F: 7, Cl: 7, Br: 7, I: 7 };     // électrons de valence
const MMASS = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, S: 32.06, P: 30.974, F: 18.998, Cl: 35.45, Br: 79.904, I: 126.904 };
const MCOL = { H: "#F2F4F8", C: "#5B6475", N: "#4F7DF2", O: "#E8483B", S: "#E8C547", P: "#F28C38", F: "#8EE06A", Cl: "#3FCF6E", Br: "#A0462E", I: "#8E4FCF" };
const MOL_ELEMS = ["C", "H", "O", "N", "S", "Cl", "F", "Br", "I", "P"];

const molBondSum = (m, i) => m.bonds.reduce((s, b) => s + (b.a === i || b.b === i ? b.o : 0), 0);
const molHimp = (m, i) => Math.max(0, (MVAL[m.atoms[i].el] || 0) - molBondSum(m, i));
const molOver = (m, i) => molBondSum(m, i) > (MVAL[m.atoms[i].el] || 0);
const molNb = (m, i) => m.bonds.filter((b) => b.a === i || b.b === i).map((b) => ({ j: b.a === i ? b.b : b.a, o: b.o }));

function molCounts(m) {
  const c = {};
  m.atoms.forEach((a, i) => { c[a.el] = (c[a.el] || 0) + 1; const h = molHimp(m, i); if (h) c.H = (c.H || 0) + h; });
  return c;
}
const SUBD = ["₀", "₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈", "₉"];
const subN = (n) => (n === 1 ? "" : String(n).split("").map((d) => SUBD[+d]).join(""));
function molFormula(m) {   // ordre de Hill : C, H, puis alphabétique
  const c = molCounts(m), keys = Object.keys(c);
  const order = c.C ? ["C", "H", ...keys.filter((k) => k !== "C" && k !== "H").sort()] : keys.sort();
  return order.filter((k) => c[k]).map((k) => k + subN(c[k])).join("");
}
const molMass = (m) => { const c = molCounts(m); return Object.keys(c).reduce((s, k) => s + c[k] * MMASS[k], 0); };
function molDBE(m) {    // insaturations : C − H/2 − X/2 + N/2 + 1
  const c = molCounts(m), X = (c.F || 0) + (c.Cl || 0) + (c.Br || 0) + (c.I || 0);
  if (!c.C) return null;
  return c.C - (c.H || 0) / 2 - X / 2 + ((c.N || 0) + (c.P || 0)) / 2 + 1;
}
// Empreinte canonique (Morgan simplifiée) : reconnaît une molécule quel que soit le dessin
function molKey(m) {
  const n = m.atoms.length;
  let inv = m.atoms.map((a, i) => `${a.el}${molHimp(m, i)}`);
  for (let it = 0; it < 5; it++) {
    inv = inv.map((v, i) => v + "(" + molNb(m, i).map((x) => x.o + inv[x.j]).sort().join(",") + ")");
    const uniq = [...new Set(inv)].sort();
    inv = inv.map((v) => "#" + uniq.indexOf(v) + v.slice(0, 3));
  }
  return molFormula(m) + "|" + inv.sort().join("") + "|" + n;
}
// Cycles (petits) : recherche des cycles simples jusqu'à 8 atomes
function molRings(m) {
  const n = m.atoms.length, adj = m.atoms.map((_, i) => molNb(m, i).map((x) => x.j)), rings = [], seen = new Set();
  const dfs = (start, cur, path) => {
    if (path.length > 8) return;
    for (const j of adj[cur]) {
      if (j === start && path.length >= 3) {
        const key = [...path].sort((a, b) => a - b).join(",");
        if (!seen.has(key)) { seen.add(key); rings.push([...path]); }
      } else if (j > start && !path.includes(j)) dfs(start, j, [...path, j]);
    }
  };
  for (let s = 0; s < n; s++) dfs(s, s, [s]);
  return rings;
}
const molBondO = (m, i, j) => { const b = m.bonds.find((x) => (x.a === i && x.b === j) || (x.a === j && x.b === i)); return b ? b.o : 0; };
function molAromatic(m, rings) {   // cycle à 6 atomes C/N aux doubles liaisons alternées (Kekulé)
  const ar = new Set();
  rings.filter((r) => r.length === 6 && r.every((i) => m.atoms[i].el === "C" || m.atoms[i].el === "N")).forEach((r) => {
    let dbl = 0; for (let k = 0; k < 6; k++) if (molBondO(m, r[k], r[(k + 1) % 6]) === 2) dbl++;
    if (dbl === 3) r.forEach((i) => ar.add(i));
  });
  return ar;
}
// Groupes fonctionnels et famille principale
function molAnalyze(m) {
  const g = [], A = m.atoms, rings = molRings(m), arom = molAromatic(m, rings);
  const add = (k, at) => { if (!g.some((x) => x.k === k && x.at === at)) g.push({ k, at }); };
  const cOnly = A.every((a) => a.el === "C" || a.el === "H");
  A.forEach((a, i) => {
    const nb = molNb(m, i), h = molHimp(m, i);
    if (a.el === "C") {
      const dO = nb.find((x) => x.o === 2 && A[x.j].el === "O");
      if (dO) {
        const others = nb.filter((x) => x.j !== dO.j);
        const oh = others.find((x) => A[x.j].el === "O" && molHimp(m, x.j) === 1);
        const oc = others.find((x) => A[x.j].el === "O" && molHimp(m, x.j) === 0 && molNb(m, x.j).length === 2);
        const nN = others.find((x) => A[x.j].el === "N");
        if (oh) add("acid", i); else if (oc) add("ester", i); else if (nN) add("amide", i);
        else if (h >= 1 || others.some((x) => A[x.j].el === "H")) add("aldehyde", i);
        else if (others.filter((x) => A[x.j].el === "C").length === 2) add("ketone", i);
      }
      nb.forEach((x) => { if (A[x.j].el === "C" && x.j > i) { if (x.o === 2 && !(arom.has(i) && arom.has(x.j))) add("alkene", i); if (x.o === 3) add("alkyne", i); } });
      if (nb.some((x) => x.o === 3 && A[x.j].el === "N")) add("nitrile", i);
    }
    if (a.el === "O" && nb.every((x) => x.o === 1)) {
      const cs = nb.filter((x) => A[x.j].el === "C");
      const carbonyl = (j) => molNb(m, j).some((x) => x.o === 2 && A[x.j].el === "O");
      if (h === 1 && cs.length === 1 && !carbonyl(cs[0].j)) add(arom.has(cs[0].j) ? "phenol" : "alcohol", i);
      if (h === 0 && cs.length === 2 && !cs.some((x) => carbonyl(x.j))) add("ether", i);
    }
    if (a.el === "N" && !nb.some((x) => x.o === 3)) {
      const cs = nb.filter((x) => A[x.j].el === "C");
      const acyl = cs.some((x) => molNb(m, x.j).some((y) => y.o === 2 && A[y.j].el === "O"));
      if (cs.length && !acyl && nb.every((x) => x.o === 1)) add("amine", i);
    }
    if (a.el === "S" && nb.every((x) => x.o === 1)) {
      const cs = nb.filter((x) => A[x.j].el === "C");
      if (h === 1 && cs.length === 1) add("thiol", i);
      if (h === 0 && cs.length === 2) add("sulfide", i);
    }
    if (["F", "Cl", "Br", "I"].includes(a.el) && nb.some((x) => A[x.j].el === "C")) add("halide", i);
  });
  if (arom.size) add("aromatic", [...arom][0]);
  const PRIO = ["acid", "ester", "amide", "nitrile", "aldehyde", "ketone", "alcohol", "phenol", "amine", "ether", "thiol", "sulfide", "halide", "aromatic", "alkyne", "alkene"];
  let fam = null;
  for (const k of PRIO) if (g.some((x) => x.k === k)) { fam = k; break; }
  const hasC = A.some((a) => a.el === "C");
  const nH = (molCounts(m).H || 0);
  if (!hasC || (nH === 0 && A.length <= 3 && A.every((a) => a.el === "C" || a.el === "O"))) fam = "inorganic";   // H₂O, NH₃, CO₂…
  else if (!fam && cOnly) fam = rings.length ? "cycloalkane" : "alkane";
  // classe d'un alcool : primaire / secondaire / tertiaire
  let alcClass = null;
  const al = g.find((x) => x.k === "alcohol");
  if (al) { const c = molNb(m, al.at).find((x) => A[x.j].el === "C"); if (c) { const k = molNb(m, c.j).filter((x) => A[x.j].el === "C").length; alcClass = k <= 1 ? 1 : k === 2 ? 2 : 3; } }
  return { groups: [...new Set(g.map((x) => x.k))], fam, rings: rings.length, arom: arom.size > 0, alcClass };
}

/* ---------- Géométrie 3D (VSEPR + relaxation douce) ---------- */
function molGeometry(m) {   // pour chaque atome central : nombre stérique, doublets non liants, forme
  return m.atoms.map((a, i) => {
    const nb = molNb(m, i), h = molHimp(m, i), deg = nb.length + h;
    const bonding = molBondSum(m, i) + h;
    const lp = Math.max(0, Math.round(((MVE[a.el] || 0) - bonding) / 2));
    return { deg, lp, sn: deg + (deg >= 2 ? lp : 0) };
  });
}
const SHAPE = (sn, lp) => sn === 4 ? (lp === 0 ? "tetra" : lp === 1 ? "pyram" : "bent4") : sn === 3 ? (lp === 0 ? "trig" : "bent3") : sn === 2 ? "linear" : null;
const ANGLE = { tetra: 109.5, pyram: 107, bent4: 104.5, trig: 120, bent3: 117, linear: 180 };
function molEmbed3D(m) {
  const geo = molGeometry(m), P = [], E = [], kind = [];  // P : positions ; kind : 'a' atome, 'h' hydrogène implicite, 'l' doublet
  m.atoms.forEach((a, i) => { P.push([a.x, -a.y, (i % 3 - 1) * 0.15]); kind.push({ t: "a", el: a.el, i }); });
  const nbs = m.atoms.map((_, i) => molNb(m, i).map((x) => ({ j: x.j, o: x.o })));
  let rnd = 7; const rr = () => { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647 - 0.5; };
  m.atoms.forEach((a, i) => {
    const h = molHimp(m, i), lp = geo[i].deg >= 2 ? geo[i].lp : 0;
    for (let k = 0; k < h + lp; k++) {
      const id = P.length;
      P.push([P[i][0] + rr() * 0.8, P[i][1] + rr() * 0.8, P[i][2] + rr() * 0.8]);
      const isH = k < h;
      kind.push({ t: isH ? "h" : "l", el: isH ? "H" : "", i: id });
      nbs[i].push({ j: id, o: 1, lp: !isH });
      nbs.push([{ j: i, o: 1 }]);
    }
  });
  const cons = [];   // contraintes de distance [i, j, d, poids]
  const blen = (i, j, o) => {
    const hi = kind[i].el === "H" || kind[j].el === "H";
    if (kind[i].t === "l" || kind[j].t === "l") return 0.55;
    return hi ? 0.72 : o === 3 ? 0.8 : o === 2 ? 0.88 : 1.0;
  };
  nbs.forEach((list, i) => list.forEach((x) => { if (x.j > i) cons.push([i, x.j, blen(i, x.j, x.o), 1]); }));
  m.atoms.forEach((a, i) => {
    const list = nbs[i]; if (list.length < 2) return;
    const shp = SHAPE(geo[i].sn, geo[i].lp); if (!shp) return;
    const ang = (ANGLE[shp] * Math.PI) / 180;
    for (let p = 0; p < list.length; p++) for (let q = p + 1; q < list.length; q++) {
      const a1 = list[p], a2 = list[q];
      let th = ang;
      if (a1.lp || a2.lp) th = geo[i].sn === 4 ? 1.95 : geo[i].sn === 3 ? 2.12 : ang;   // les doublets « poussent » davantage
      const d1 = blen(i, a1.j, a1.o), d2 = blen(i, a2.j, a2.o);
      cons.push([a1.j, a2.j, Math.sqrt(d1 * d1 + d2 * d2 - 2 * d1 * d2 * Math.cos(th)), 0.6]);
    }
  });
  // cycles à 6 atomes : atomes opposés à deux longueurs de liaison → cycle plan (benzène)
  molRings(m).filter((r) => r.length === 6).forEach((r) => { for (let k = 0; k < 3; k++) cons.push([r[k], r[k + 3], 1.88, 0.5]); });
  const N = P.length;
  for (let it = 0; it < 600; it++) {
    for (const [i, j, d, w] of cons) {
      const dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1], dz = P[j][2] - P[i][2];
      const L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, f = ((L - d) / L) * 0.5 * w;
      P[i][0] += dx * f; P[i][1] += dy * f; P[i][2] += dz * f; P[j][0] -= dx * f; P[j][1] -= dy * f; P[j][2] -= dz * f;
    }
    if (it % 3 === 0) for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {   // pas de chevauchement
      if (kind[i].t === "l" || kind[j].t === "l") continue;
      const dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1], dz = P[j][2] - P[i][2];
      const L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
      if (L < 0.95 && !nbs[i].some((x) => x.j === j)) { const f = ((L - 0.95) / L) * 0.15; P[i][0] += dx * f; P[i][1] += dy * f; P[i][2] += dz * f; P[j][0] -= dx * f; P[j][1] -= dy * f; P[j][2] -= dz * f; }
    }
  }
  const cx = P.reduce((s, p) => s + p[0], 0) / N, cy = P.reduce((s, p) => s + p[1], 0) / N, cz = P.reduce((s, p) => s + p[2], 0) / N;
  const pts = P.map((p) => [p[0] - cx, p[1] - cy, p[2] - cz]);
  const bonds = [];
  m.bonds.forEach((b) => bonds.push([b.a, b.b, b.o]));
  nbs.forEach((list, i) => list.forEach((x) => { if (x.j > i && x.j >= m.atoms.length && kind[x.j].t === "h") bonds.push([i, x.j, 1]); }));
  return { pts, kind, bonds };
}

/* ---------- Bibliothèque : molécules simples (graphes 2D) ---------- */
const HEX = (r = 1, rot = 30) => [0, 1, 2, 3, 4, 5].map((k) => [r * Math.cos(((rot + 60 * k) * Math.PI) / 180), r * Math.sin(((rot + 60 * k) * Math.PI) / 180)]);
const ZIG = (n, x0 = 0) => Array.from({ length: n }, (_, k) => [x0 + k * 0.87, k % 2 ? -0.5 : 0]);
function molMake(atoms, bonds) { return { atoms: atoms.map(([el, x, y]) => ({ el, x, y })), bonds: bonds.map(([a, b, o]) => ({ a, b, o: o || 1 })) }; }
const ring6 = (els, dbl) => { const h = HEX(); return { at: h.map((p, k) => [els[k] || "C", p[0], p[1]]), bo: [0, 1, 2, 3, 4, 5].map((k) => [k, (k + 1) % 6, dbl && k % 2 === 0 ? 2 : 1]) }; };
const MOLLIB = (() => {
  const L = {};
  const def = (id, fr, en, ar, atoms, bonds, f) => { L[id] = { id, n: { fr, en, ar }, m: molMake(atoms, bonds), f }; };
  def("h2", "dihydrogène", "hydrogen (H₂)", "ثنائي الهيدروجين", [["H", 0, 0], ["H", 0.75, 0]], [[0, 1]]);
  def("o2", "dioxygène", "oxygen (O₂)", "ثنائي الأكسجين", [["O", 0, 0], ["O", 0.9, 0]], [[0, 1, 2]]);
  def("n2", "diazote", "nitrogen (N₂)", "ثنائي النيتروجين", [["N", 0, 0], ["N", 0.85, 0]], [[0, 1, 3]]);
  def("h2o", "eau", "water", "الماء", [["O", 0, 0]], [], "H₂O");
  def("co2", "dioxyde de carbone", "carbon dioxide", "ثاني أكسيد الكربون", [["O", -1, 0], ["C", 0, 0], ["O", 1, 0]], [[0, 1, 2], [1, 2, 2]]);
  def("ch4", "méthane", "methane", "الميثان", [["C", 0, 0]], []);
  def("nh3", "ammoniac", "ammonia", "الأمونيا", [["N", 0, 0]], [], "NH₃");
  def("hcl", "chlorure d'hydrogène", "hydrogen chloride", "كلوريد الهيدروجين", [["Cl", 0, 0]], [], "HCl");
  def("ethane", "éthane", "ethane", "الإيثان", [["C", 0, 0], ["C", 1, 0]], [[0, 1]]);
  def("ethene", "éthène (éthylène)", "ethene (ethylene)", "الإيثين (الإيثيلين)", [["C", 0, 0], ["C", 1, 0]], [[0, 1, 2]]);
  def("ethyne", "éthyne (acétylène)", "ethyne (acetylene)", "الإيثاين (الأسيتيلين)", [["C", 0, 0], ["C", 1, 0]], [[0, 1, 3]]);
  def("propane", "propane", "propane", "البروبان", ZIG(3).map((p) => ["C", ...p]), [[0, 1], [1, 2]]);
  def("butane", "butane", "butane", "البوتان", ZIG(4).map((p) => ["C", ...p]), [[0, 1], [1, 2], [2, 3]]);
  def("isobutane", "méthylpropane", "methylpropane", "ميثيل بروبان", [["C", 0, 0], ["C", 0.87, -0.5], ["C", 1.74, 0], ["C", 0.87, -1.5]], [[0, 1], [1, 2], [1, 3]]);
  def("cyclopropane", "cyclopropane", "cyclopropane", "البروبان الحلقي", [["C", 0, 0], ["C", 1, 0], ["C", 0.5, -0.87]], [[0, 1], [1, 2], [2, 0]]);
  { const r = ring6("CCCCCC", false); def("cyclohexane", "cyclohexane", "cyclohexane", "الهكسان الحلقي", r.at, r.bo); }
  { const r = ring6("CCCCCC", true); def("benzene", "benzène", "benzene", "البنزين", r.at, r.bo); }
  { const r = ring6("CCCCCC", true); def("toluene", "toluène (méthylbenzène)", "toluene (methylbenzene)", "التولوين (ميثيل البنزين)", [...r.at, ["C", 1.73, 1]], [...r.bo, [0, 6]]); }
  { const r = ring6("CCCCCC", true); def("phenol", "phénol", "phenol", "الفينول", [...r.at, ["O", 1.73, 1]], [...r.bo, [0, 6]]); }
  def("methanol", "méthanol", "methanol", "الميثانول", [["C", 0, 0], ["O", 1, 0]], [[0, 1]]);
  def("ethanol", "éthanol", "ethanol", "الإيثانول", [["C", 0, 0], ["C", 0.87, -0.5], ["O", 1.74, 0]], [[0, 1], [1, 2]]);
  def("propan2ol", "propan-2-ol", "propan-2-ol", "البروبان-2-ول", [["C", 0, 0], ["C", 0.87, -0.5], ["C", 1.74, 0], ["O", 0.87, -1.5]], [[0, 1], [1, 2], [1, 3]]);
  def("dme", "méthoxyméthane", "methoxymethane", "ميثوكسي ميثان", [["C", 0, 0], ["O", 0.87, -0.5], ["C", 1.74, 0]], [[0, 1], [1, 2]]);
  def("methanal", "méthanal (formaldéhyde)", "methanal (formaldehyde)", "الميثانال (الفورمالديهيد)", [["C", 0, 0], ["O", 1, 0]], [[0, 1, 2]]);
  def("ethanal", "éthanal", "ethanal", "الإيثانال", [["C", 0, 0], ["C", 0.87, -0.5], ["O", 1.74, 0]], [[0, 1], [1, 2, 2]]);
  def("propanone", "propanone (acétone)", "propanone (acetone)", "البروبانون (الأسيتون)", [["C", 0, 0], ["C", 0.87, -0.5], ["C", 1.74, 0], ["O", 0.87, -1.5]], [[0, 1], [1, 2], [1, 3, 2]]);
  def("hcooh", "acide méthanoïque", "methanoic acid", "حمض الميثانويك", [["O", 0, -0.5], ["C", 0.87, 0], ["O", 1.74, -0.5]], [[0, 1, 2], [1, 2]]);
  def("acetic", "acide éthanoïque (acide acétique)", "ethanoic (acetic) acid", "حمض الإيثانويك (حمض الخل)", [["C", 0, 0], ["C", 0.87, -0.5], ["O", 1.74, 0], ["O", 0.87, -1.5]], [[0, 1], [1, 2], [1, 3, 2]]);
  def("etoac", "éthanoate d'éthyle", "ethyl ethanoate", "إيثانوات الإيثيل", [["C", 0, 0], ["C", 0.87, -0.5], ["O", 0.87, -1.5], ["O", 1.74, 0], ["C", 2.61, -0.5], ["C", 3.48, 0]], [[0, 1], [1, 2, 2], [1, 3], [3, 4], [4, 5]]);
  def("methylamine", "méthylamine (méthanamine)", "methylamine (methanamine)", "ميثيل أمين", [["C", 0, 0], ["N", 1, 0]], [[0, 1]]);
  def("acetamide", "éthanamide", "ethanamide", "الإيثاناميد", [["C", 0, 0], ["C", 0.87, -0.5], ["N", 1.74, 0], ["O", 0.87, -1.5]], [[0, 1], [1, 2], [1, 3, 2]]);
  def("acetonitrile", "éthanenitrile", "ethanenitrile", "الإيثان نتريل", [["C", 0, 0], ["C", 1, 0], ["N", 1.85, 0]], [[0, 1], [1, 2, 3]]);
  def("ch3cl", "chlorométhane", "chloromethane", "كلوروميثان", [["C", 0, 0], ["Cl", 1, 0]], [[0, 1]]);
  def("ethanethiol", "éthanethiol", "ethanethiol", "الإيثان ثيول", [["C", 0, 0], ["C", 0.87, -0.5], ["S", 1.74, 0]], [[0, 1], [1, 2]]);
  def("glycine", "glycine (acide aminé)", "glycine (amino acid)", "الغلايسين (حمض أميني)", [["N", 0, 0], ["C", 0.87, -0.5], ["C", 1.74, 0], ["O", 1.74, 1], ["O", 2.61, -0.5]], [[0, 1], [1, 2], [2, 3, 2], [2, 4]]);
  Object.values(L).forEach((e) => { e.key = molKey(e.m); });
  return L;
})();
const molFind = (m) => { const k = molKey(m); return Object.values(MOLLIB).find((e) => e.key === k) || null; };
const molClone = (m) => ({ atoms: m.atoms.map((a) => ({ ...a })), bonds: m.bonds.map((b) => ({ ...b })) });

// Défis de construction (même démarche : construire, vérifier, comprendre)
const MOL_CHALLENGES = [
  { id: "m-h2o", target: "h2o" }, { id: "m-co2", target: "co2" }, { id: "m-ch4", target: "ch4" }, { id: "m-nh3", target: "nh3" },
  { id: "m-ethene", target: "ethene" }, { id: "m-ethanol", target: "ethanol" },
  { id: "m-isomer", formula: "C₂H₆O", not: "ethanol" }, { id: "m-acetic", target: "acetic" }, { id: "m-benzene", target: "benzene" },
];
const chOk = (ch, m) => {
  if (!m.atoms.length || m.atoms.some((_, i) => molOver(m, i))) return false;
  if (ch.target) return molKey(m) === MOLLIB[ch.target].key;
  return molFormula(m) === ch.formula && molKey(m) !== MOLLIB[ch.not].key;
};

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
const BOND_REF = { "C1C": 1.54, "C2C": 1.34, "C3C": 1.20, "C1H": 1.09, "C1O": 1.43, "C2O": 1.21, "H1O": 0.96, "C1N": 1.47, "C2N": 1.28, "C3N": 1.16,
  "H1N": 1.01, "C1Cl": 1.77, "C1F": 1.35, "Br1C": 1.94, "C1I": 2.14, "C1S": 1.82, "H1S": 1.34, "O2O": 1.21, "O1O": 1.48, "N3N": 1.10, "N1N": 1.45, "N2N": 1.25,
  "H1H": 0.74, "Cl1H": 1.27, "F1H": 0.92, "Br1H": 1.41, "H1I": 1.61, "C1P": 1.84, "H1P": 1.42, "O1S": 1.58, "O2S": 1.43, "N1O": 1.36 };
const bondRef = (a, b, o) => { const [x, y] = [a, b].sort(); return BOND_REF[x + o + y]; };
const BALL_R = (el) => (el === "H" ? 0.26 : ["Cl", "Br", "I", "S", "P"].includes(el) ? 0.48 : 0.38);

function Mol3DGL({ m, L, lang, compact, onAtom }) {
  const box = useRef(null), vw = useRef(null);
  const [st, setSt] = useState(() => (canWebGL() ? "loading" : "fail"));
  const [style, setStyle] = useState(compact ? "spacefill" : "ballstick");
  const [auto, setAuto] = useState(false);
  const [sel, setSel] = useState(null);
  const [hiEl, setHiEl] = useState(null);
  const [vibOn, setVibOn] = useState(false), [temp, setTemp] = useState(300), [manip, setManip] = useState(false), [tw, setTw] = useState(0);
  const emb = useMemo(() => molEmbed3D(m), [m]);
  const geo = useMemo(() => molGeometry(m), [m]);
  // modèle transmis à la visionneuse : coordonnées en ångströms (1 unité du modèle = liaison C–C, 1,54 Å)
  const model = useMemo(() => {
    const map = {}, atoms = [];
    emb.kind.forEach((k, i) => {
      if (k.t === "l") return;
      map[i] = atoms.length;
      const p = emb.pts[i];
      atoms.push({ x: p[0] * 1.54, y: p[1] * 1.54, z: p[2] * 1.54, el: k.el, color: MCOL[k.el] || "#cccccc", vdw: VDW[k.el] || 1.6, ball: BALL_R(k.el), src: k.t === "a" ? k.i : null });
    });
    const bonds = emb.bonds.filter(([a, b]) => map[a] !== undefined && map[b] !== undefined).map(([a, b, o]) => ({ a: map[a], b: map[b], o }));
    bonds.forEach((b) => { [[b.a, b.b], [b.b, b.a]].forEach(([x, y]) => { if (atoms[x].src === null && atoms[y].src !== null) atoms[x].parent = atoms[y].el; }); });
    return { atoms, bonds };
  }, [emb]);
  const modelRef = useRef(model); modelRef.current = model;
  const styleRef = useRef(style); styleRef.current = style;
  useEffect(() => { setStyle(compact ? "spacefill" : "ballstick"); }, [compact]);
  useEffect(() => {
    if (st === "fail") return;
    let alive = true;
    loadCQ3D().then((lib) => {
      if (!alive || !box.current) return;
      if (!lib.supported()) { setSt("fail"); return; }
      try {
        vw.current = lib.create(box.current, { onSelect: (s) => setSel(s), lowPower: lowPowerDevice(), onLost: () => setSt("fail"), style: styleRef.current });
        vw.current.setModel(modelRef.current, styleRef.current);
        setSt("ok");
      } catch (e) { setSt("fail"); }
    }).catch(() => { if (alive) setSt("fail"); });
    return () => { alive = false; if (vw.current) { try { vw.current.dispose(); } catch (e) {} vw.current = null; } };
  }, [st === "fail"]);
  useEffect(() => { if (vw.current) { vw.current.setModel(model, style); setSel(null); } setHiEl(null); }, [model]);
  useEffect(() => { if (vw.current) vw.current.highlight(hiEl); }, [hiEl, st]);
  // amplitude d'agitation (ångströms) : proportionnelle à √T, très agrandie pour être visible
  useEffect(() => { if (vw.current) vw.current.setVibration(vibOn, 0.11 * Math.sqrt(Math.max(temp, 20) / 300)); }, [vibOn, temp, st]);
  useEffect(() => { if (vw.current) vw.current.setManipulate(manip); }, [manip, st]);
  useEffect(() => { setTw(0); }, [sel && sel.kind, sel && sel.id]);
  useEffect(() => { if (vw.current) { vw.current.setStyle(style); setSel(null); } }, [style]);
  useEffect(() => { if (vw.current) vw.current.setAutoRotate(auto); }, [auto, st]);
  if (st === "fail") return (<><Mol3D m={m} L={L} compact={compact} /><p className="cq-rx-hint">{L.g3Fallback}</p></>);

  // fiche de l'objet sélectionné
  let info = null;
  if (sel && sel.kind === "atom" && model.atoms[sel.id]) {
    const a = model.atoms[sel.id], z = symZ(a.el);
    if (a.src === null) info = <p className="cq-nz-txt">{L.g3HOn.replace("{x}", a.parent || "?")}</p>;
    else {
      const g = geo[a.src], shp = SHAPE(g.sn, g.lp), nb = molNb(m, a.src).length, h = molHimp(m, a.src);
      info = (
        <>
          <p className="cq-nz-txt"><b dir="ltr">{a.el}</b> — {NM(z, lang)} · {L.g3Bonds.replace("{n}", nb + h).replace("{h}", h)}{g.lp ? " · " + L.g3Lp.replace("{n}", g.lp) : ""}</p>
          {shp && g.deg >= 2 && <p className="cq-nz-txt">{L.g3Shape}{lang === "fr" ? " :" : ":"} {L["shape_" + shp]} <span dir="ltr">(≈ {String(ANGLE[shp]).replace(".", lang === "en" ? "." : ",")}°)</span></p>}
          {onAtom && <div className="cq-links-row"><button type="button" className="cq-link-chip" onClick={() => onAtom(z)}>⚛ {L.g3Sheet}</button></div>}
        </>
      );
    }
  } else if (sel && sel.kind === "bond" && model.bonds[sel.id]) {
    const b = model.bonds[sel.id], ea = model.atoms[b.a].el, eb = model.atoms[b.b].el, d = bondRef(ea, eb, b.o);
    const can = b.o >= 2 ? "double" : vw.current ? vw.current.canTwist(sel.id) : "none";
    info = (
      <>
        <p className="cq-nz-txt"><b dir="ltr">{ea}{["", "–", "=", "≡"][b.o]}{eb}</b> — {L["g3BondO" + b.o]}{d ? " · " + L.g3Len.replace("{d}", String(d).replace(".", lang === "en" ? "." : ",")) : ""}</p>
        {can === "ok" && (
          <label className="cq-bc-sl cq-mv-tw"><span>{L.mvTwist}{lang === "fr" ? " :" : ":"} <b dir="ltr">{tw}°</b></span>
            <input type="range" min="-180" max="180" step="5" value={tw} aria-label={L.mvTwist}
                   onChange={(ev) => { const v = +ev.target.value; setTw(v); if (vw.current) vw.current.twist(sel.id, v); }} />
          </label>
        )}
        <p className="cq-nz-txt">{can === "ok" ? L.mvTwistOk : can === "double" ? L.mvTwistDouble : can === "ring" ? L.mvTwistRing : ""}</p>
      </>
    );
  }
  return (
    <div className="cq-gl-wrap">
      <div className="cq-gl" ref={box} role="img" aria-label={L.g3Hint}>
        {st === "loading" && <div className="cq-gl-load">{L.g3Loading}</div>}
      </div>
      <div className="cq-gl-bar" role="toolbar" aria-label={L.molViews}>
        {[["ballstick", L.g3Ball], ["sticks", L.g3Sticks], ["spacefill", L.g3Space], ["wire", L.g3Wire]].map(([k, lab]) => (
          <button key={k} type="button" className={"cq-orb-btn" + (style === k ? " on" : "")} aria-pressed={style === k} onClick={() => setStyle(k)}>{lab}</button>
        ))}
      </div>
      <div className="cq-gl-bar">
        <button type="button" className="cq-anim-btn" onClick={() => vw.current && vw.current.zoom(0.8)} aria-label={L.g3ZoomIn}>＋</button>
        <button type="button" className="cq-anim-btn" onClick={() => vw.current && vw.current.zoom(1.25)} aria-label={L.g3ZoomOut}>－</button>
        <button type="button" className="cq-anim-btn" onClick={() => vw.current && vw.current.recenter()}>◎ {L.g3Center}</button>
        <button type="button" className="cq-anim-btn" onClick={() => { setAuto(false); vw.current && vw.current.reset(); }}>⟲ {L.g3Reset}</button>
        <button type="button" className={"cq-orb-btn" + (auto ? " on" : "")} aria-pressed={auto} onClick={() => setAuto((x) => !x)}>↻ {L.g3Auto}</button>
      </div>
      <p className="cq-rx-hint">{manip ? L.mvManipNote : L.g3Hint}</p>
      <div className="cq-mv">
        <span className="cq-orb-lab">{L.mvTitle}</span>
        <div className="cq-gl-bar">
          <button type="button" className={"cq-orb-btn" + (vibOn ? " on" : "")} aria-pressed={vibOn} onClick={() => setVibOn((x) => !x)}>〰 {L.mvVib}</button>
          <button type="button" className={"cq-orb-btn" + (manip ? " on" : "")} aria-pressed={manip} onClick={() => setManip((x) => !x)}>✋ {L.mvManip}</button>
          <button type="button" className="cq-anim-btn" onClick={() => { setTw(0); vw.current && vw.current.restoreGeometry(); }}>↺ {L.mvRestore}</button>
        </div>
        {vibOn && (
          <label className="cq-bc-sl"><span>{L.mvTemp}{lang === "fr" ? " :" : ":"} <b dir="ltr">{temp} K</b> <span className="cq-bc-dim">({temp - 273} °C)</span></span>
            <input type="range" min="20" max="1200" step="10" value={temp} onChange={(ev) => setTemp(+ev.target.value)} aria-label={L.mvTemp} />
          </label>
        )}
        {vibOn && <p className="cq-rx-hint">{L.mvVibNote}</p>}
      </div>
      <div className="cq-gl-legend">
        <span className="cq-orb-lab">{L.g3Legend}</span>
        <div className="cq-links-row">
          {Object.entries(model.atoms.reduce((c, a) => { c[a.el] = (c[a.el] || 0) + 1; return c; }, {})).sort((a, b) => symZ(a[0]) - symZ(b[0])).map(([el, n]) => (
            <button key={el} type="button" className={"cq-link-chip cq-gl-el" + (hiEl === el ? " on" : "")} aria-pressed={hiEl === el} onClick={() => setHiEl(hiEl === el ? null : el)}>
              <i style={{ background: MCOL[el] || "#ccc" }} /><b dir="ltr">{el}</b> {NM(symZ(el), lang)} <span dir="ltr">× {n}</span>
            </button>
          ))}
        </div>
        <p className="cq-rx-hint">{L.g3LegendNote}</p>
      </div>
      {info && (
        <div className="cq-gl-info" aria-live="polite">
          {info}
          <button type="button" className="cq-gl-x" onClick={() => { setSel(null); if (vw.current) vw.current.select(null); }} aria-label={L.g3Close}>✕</button>
        </div>
      )}
      <p className="cq-nrg-src">{L.g3Model}</p>
    </div>
  );
}

function Mol3D({ m, L, compact }) {
  const svgRef = useRef(null), gRef = useRef(null);
  const emb = useMemo(() => molEmbed3D(m), [m]);
  const rot = useRef({ R: IDENTITY.slice(), drag: null, t: 0 });
  useEffect(() => {
    let raf; const r = rot.current;
    const ext = Math.max(0.5, ...emb.pts.map((p) => Math.hypot(p[0], p[1], p[2])));
    const scale = compact ? Math.min(90, 120 / (ext + 1.1)) : Math.min(105, 112 / ext);
    const draw = () => {
      if (!r.drag) r.R = matMul(rotY(0.008), r.R);
      const R = r.R, g = gRef.current;
      if (g) {
        const P = emb.pts.map((p) => [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]]);
        const items = [];
        if (!compact) emb.bonds.forEach(([a, b, o]) => {
          const pa = P[a], pb = P[b], z = (pa[2] + pb[2]) / 2;
          const x1 = pa[0] * scale, y1 = pa[1] * scale, x2 = pb[0] * scale, y2 = pb[1] * scale;
          const dx = x2 - x1, dy = y2 - y1, L2 = Math.hypot(dx, dy) || 1, nx = (-dy / L2) * 3.2, ny = (dx / L2) * 3.2;
          const offs = o === 1 ? [0] : o === 2 ? [-1, 1] : [-1.6, 0, 1.6];
          offs.forEach((k) => items.push({ z, s: `<line x1="${(x1 + nx * k).toFixed(1)}" y1="${(y1 + ny * k).toFixed(1)}" x2="${(x2 + nx * k).toFixed(1)}" y2="${(y2 + ny * k).toFixed(1)}" class="cq-m3-bond"/>` }));
        });
        emb.kind.forEach((k, i) => {
          if (k.t === "l") return;
          const p = P[i], el = k.el, rad = (compact ? (VDW[el] / 1.54) * scale : el === "H" ? 9 : 14) * (1 + p[2] * 0.08);
          items.push({ z: p[2] + 0.01, s: `<circle cx="${(p[0] * scale).toFixed(1)}" cy="${(p[1] * scale).toFixed(1)}" r="${rad.toFixed(1)}" fill="url(#m3-${el})"/>` +
            (el !== "H" && el !== "C" ? `<text x="${(p[0] * scale).toFixed(1)}" y="${(p[1] * scale + 4).toFixed(1)}" class="cq-m3-lbl">${el}</text>` : "") });
        });
        items.sort((a, b) => a.z - b.z);
        g.innerHTML = items.map((x) => x.s).join("");
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [emb, compact]);
  const down = (e) => { rot.current.drag = { x: e.clientX, y: e.clientY }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) {} };
  const move = (e) => { const r = rot.current; if (!r.drag) return; const dx = e.clientX - r.drag.x, dy = e.clientY - r.drag.y; r.R = matMul(rotX(-dy * 0.01), matMul(rotY(dx * 0.01), r.R)); r.drag = { x: e.clientX, y: e.clientY }; };
  const up = () => { rot.current.drag = null; };
  return (
    <svg ref={svgRef} viewBox="-180 -130 360 260" className="cq-m3" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="img" aria-label="3D">
      <defs>
        {Object.keys(MCOL).map((el) => (
          <radialGradient key={el} id={`m3-${el}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="30%" stopColor={MCOL[el]} />
            <stop offset="100%" stopColor="#0b1020" />
          </radialGradient>
        ))}
      </defs>
      <g ref={gRef} />
    </svg>
  );
}

/* ---------- Constructeur 2D ---------- */
function MolEditor({ m, setM, tool, el, lewis }) {
  const svgRef = useRef(null);
  const [sel, setSel] = useState(null);
  const geoL = useMemo(() => (lewis ? molGeometry(m) : null), [m, lewis]);
  const S = 52;
  const xs = m.atoms.map((a) => a.x), ys = m.atoms.map((a) => a.y);
  const minX = Math.min(0, ...xs) - 1.2, maxX = Math.max(3, ...xs) + 1.2, minY = Math.min(-1.5, ...ys) - 1.2, maxY = Math.max(1, ...ys) + 1.2;
  const vb = [minX * S, minY * S, (maxX - minX) * S, (maxY - minY) * S];
  const toWorld = (e) => {
    const svg = svgRef.current, pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse()); return { x: p.x / S, y: p.y / S };
  };
  const freeDir = (i) => {   // direction libre pour une nouvelle branche
    const nb = molNb(m, i).map((x) => Math.atan2(m.atoms[x.j].y - m.atoms[i].y, m.atoms[x.j].x - m.atoms[i].x));
    let best = 0, bestD = -1;
    for (let k = 0; k < 24; k++) { const a = (k * Math.PI) / 12 - Math.PI / 6; const d = nb.length ? Math.min(...nb.map((b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))))) : 10 - Math.abs(a + Math.PI / 6); if (d > bestD) { bestD = d; best = a; } }
    return best;
  };
  const clickBg = (e) => {
    if (tool !== "add") { setSel(null); return; }
    const p = toWorld(e); const n = molClone(n0()); n.atoms.push({ el, x: p.x, y: p.y }); setM(n);
  };
  const n0 = () => m;
  const clickAtom = (i, e) => {
    e.stopPropagation();
    const n = molClone(m);
    if (tool === "add") {
      const a = freeDir(i); n.atoms.push({ el, x: m.atoms[i].x + Math.cos(a) * 0.95, y: m.atoms[i].y + Math.sin(a) * 0.95 });
      n.bonds.push({ a: i, b: n.atoms.length - 1, o: 1 }); setM(n);
    } else if (tool === "bond") {
      if (sel === null) { setSel(i); return; }
      if (sel !== i) {
        const b = n.bonds.find((x) => (x.a === sel && x.b === i) || (x.a === i && x.b === sel));
        if (b) b.o = b.o >= 3 ? 1 : b.o + 1; else n.bonds.push({ a: sel, b: i, o: 1 });
        setM(n);
      }
      setSel(null);
    } else if (tool === "swap") {
      n.atoms[i].el = el; setM(n);
    } else if (tool === "erase") {
      n.atoms.splice(i, 1);
      n.bonds = n.bonds.filter((b) => b.a !== i && b.b !== i).map((b) => ({ a: b.a > i ? b.a - 1 : b.a, b: b.b > i ? b.b - 1 : b.b, o: b.o }));
      setM(n);
    }
  };
  const clickBond = (k, e) => {
    e.stopPropagation();
    const n = molClone(m);
    if (tool === "erase") n.bonds.splice(k, 1); else n.bonds[k].o = n.bonds[k].o >= 3 ? 1 : n.bonds[k].o + 1;
    setM(n);
  };
  return (
    <svg ref={svgRef} viewBox={vb.join(" ")} className="cq-med" onClick={clickBg} role="application" aria-label="éditeur">
      <rect x={vb[0]} y={vb[1]} width={vb[2]} height={vb[3]} className="cq-med-bg" />
      {m.bonds.map((b, k) => {
        const A = m.atoms[b.a], B = m.atoms[b.b]; if (!A || !B) return null;
        const x1 = A.x * S, y1 = A.y * S, x2 = B.x * S, y2 = B.y * S, dx = x2 - x1, dy = y2 - y1, L2 = Math.hypot(dx, dy) || 1, nx = (-dy / L2) * 4, ny = (dx / L2) * 4;
        const offs = b.o === 1 ? [0] : b.o === 2 ? [-0.8, 0.8] : [-1.4, 0, 1.4];
        return (
          <g key={k} onClick={(e) => clickBond(k, e)} className="cq-med-bondg">
            <line x1={x1} y1={y1} x2={x2} y2={y2} className="cq-med-hit" />
            {offs.map((o, q) => <line key={q} x1={x1 + nx * o} y1={y1 + ny * o} x2={x2 + nx * o} y2={y2 + ny * o} className="cq-med-bond" />)}
          </g>
        );
      })}
      {lewis && m.atoms.map((a, i) => {   // Lewis : hydrogènes explicites et doublets non liants (paires de points)
        const h = molHimp(m, i), lp = molOver(m, i) ? 0 : geoL[i].lp;
        const taken = molNb(m, i).map((x) => Math.atan2(m.atoms[x.j].y - a.y, m.atoms[x.j].x - a.x));
        const dirs = freeAngles(taken, h + lp);
        return (
          <g key={"lw" + i} pointerEvents="none">
            {dirs.slice(0, h).map((t, k) => (
              <g key={"h" + k}>
                <line x1={a.x * S + Math.cos(t) * 17} y1={a.y * S + Math.sin(t) * 17} x2={a.x * S + Math.cos(t) * 30} y2={a.y * S + Math.sin(t) * 30} className="cq-med-bond" />
                <text x={a.x * S + Math.cos(t) * 39} y={a.y * S + Math.sin(t) * 39 + 5} textAnchor="middle" className="cq-med-lbl cq-med-h">H</text>
              </g>
            ))}
            {dirs.slice(h).map((t, k) => {
              const cx = a.x * S + Math.cos(t) * 23, cy = a.y * S + Math.sin(t) * 23, px = -Math.sin(t) * 4.5, py = Math.cos(t) * 4.5;
              return <g key={"l" + k}><circle cx={cx + px} cy={cy + py} r="2.4" className="cq-med-lp" /><circle cx={cx - px} cy={cy - py} r="2.4" className="cq-med-lp" /></g>;
            })}
          </g>
        );
      })}
      {m.atoms.map((a, i) => {
        const h = molHimp(m, i), over = molOver(m, i);
        const lab = a.el + (!lewis && h ? "H" + (h > 1 ? subN(h) : "") : "");
        return (
          <g key={i} transform={`translate(${a.x * S} ${a.y * S})`} onClick={(e) => clickAtom(i, e)} className={"cq-med-atom" + (sel === i ? " sel" : "") + (over ? " over" : "")}>
            <circle r="17" fill={MCOL[a.el]} fillOpacity="0.22" stroke={over ? "#ff6b6b" : sel === i ? "#E8C778" : MCOL[a.el]} strokeWidth={sel === i || over ? 2.5 : 1.4} />
            <text y="5" textAnchor="middle" className="cq-med-lbl" dir="ltr">{lab}</text>
          </g>
        );
      })}
    </svg>
  );
}

// Indications de plausibilité (simplifiées) : elles n'affirment pas qu'un composé existe
function molFlags(m) {
  const f = [], rings = molRings(m);
  if (rings.some((r) => r.length === 3 || r.length === 4)) f.push("strain");
  if (m.bonds.some((b) => b.o === 1 && m.atoms[b.a].el === "O" && m.atoms[b.b].el === "O")) f.push("peroxide");
  if (rings.some((r) => r.length < 8 && r.some((i, k) => molBondO(m, i, r[(k + 1) % r.length]) === 3))) f.push("ringTriple");
  if (m.atoms.some((a, i) => a.el === "C" && molNb(m, i).filter((x) => x.o >= 2).length >= 2 && molNb(m, i).every((x) => m.atoms[x.j].el === "C"))) f.push("cumulene");
  if (m.bonds.some((b) => b.o === 1 && m.atoms[b.a].el === "N" && m.atoms[b.b].el === "N")) f.push("nn");
  return f;
}
const VDW = { H: 1.2, C: 1.7, N: 1.55, O: 1.52, S: 1.8, P: 1.8, F: 1.47, Cl: 1.75, Br: 1.85, I: 1.98 };
// Directions libres autour d'un atome (en 2D) pour placer H et doublets
function freeAngles(taken, n) {
  const out = [], all = [...taken];
  for (let k = 0; k < n; k++) {
    let best = 0, bestD = -1;
    for (let c = 0; c < 36; c++) {
      const a = (c * Math.PI) / 18;
      const d = all.length ? Math.min(...all.map((b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))))) : (c === 0 ? 9 : 0);
      if (d > bestD + 1e-6) { bestD = d; best = a; }
    }
    out.push(best); all.push(best);
  }
  return out;
}
// Signaler une erreur / suggérer : message préparé, envoyé par la messagerie de l'utilisateur (rien n'est collecté)
function Feedback({ L, ctx }) {
  const [open, setOpen] = useState(false);
  const text = `${L.fbIntro}\n\n[Chemistry Quest v${APP_VERSION} · ${ctx}]\n`;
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
function MoleculeLab({ L, lang, labDone, setLabDone, init, onAtom }) {
  const [m, setMraw] = useState(() => (init && init.atoms ? molClone(init) : molClone(MOLLIB[init && MOLLIB[init] ? init : "h2o"].m)));
  const [hist, setHist] = useState([]);
  const [tool, setTool] = useState("add");
  const [el, setEl] = useState("C");
  const [view, setView] = useState("2d");
  const [ch, setCh] = useState(null);       // défi en cours
  const [won, setWon] = useState(null);
  const setM = (n) => { setHist((h) => [...h.slice(-30), m]); setMraw(n); };
  const undo = () => { if (hist.length) { setMraw(hist[hist.length - 1]); setHist(hist.slice(0, -1)); } };
  const found = useMemo(() => (m.atoms.length ? molFind(m) : null), [m]);
  const ana = useMemo(() => molAnalyze(m), [m]);
  const over = m.atoms.some((_, i) => molOver(m, i));
  const geo = useMemo(() => molGeometry(m), [m]);
  const dbe = molDBE(m);
  const flags = useMemo(() => molFlags(m), [m]);
  const loc = lang === "ar" ? "ar-u-nu-latn" : lang === "en" ? "en-US" : "fr-FR";
  useEffect(() => {
    if (!ch || won === ch.id) return;
    if (chOk(ch, m)) {
      setWon(ch.id); setLabDone((s) => { const n = new Set(s); n.add(ch.id); return n; });
      try { if (navigator.vibrate) navigator.vibrate(40); } catch (e) {}
    }
  }, [m, ch]);
  const shapes = m.atoms.map((a, i) => ({ i, a, g: geo[i], shp: SHAPE(geo[i].sn, geo[i].lp) })).filter((x) => x.g.deg >= 2 && x.shp);
  const nDone = MOL_CHALLENGES.filter((c) => labDone.has(c.id)).length;
  const fixable = m.atoms.length > 0;
  useEffect(() => {   // toute molécule valide construite rejoint le carnet (après un court temps de stabilité)
    if (over || m.atoms.length < 1 || m.bonds.length < m.atoms.length - 1) return;
    const tm = setTimeout(() => carnetAdd("mols", { k: molKey(m), f: molFormula(m), lib: found ? found.id : null, m: { atoms: m.atoms.map((a) => ({ el: a.el, x: +a.x.toFixed(2), y: +a.y.toFixed(2) })), bonds: m.bonds } }), 1500);
    return () => clearTimeout(tm);
  }, [m, over, found]);
  return (
    <section className="cq-lab cq-mol" aria-labelledby="cq-mol-h">
      <div className="cq-lab-head">
        <h2 id="cq-mol-h" className="cq-lab-h">{L.molTitle}</h2>
        <span className="cq-lab-prog" dir="ltr">{nDone} / {MOL_CHALLENGES.length} ★</span>
      </div>
      <p className="cq-lab-intro">{L.molIntro}</p>

      {/* défis */}
      <div className="cq-rx-row"><span className="cq-orb-lab">{L.molChallenges}</span>
        {MOL_CHALLENGES.map((c, i) => (
          <button key={c.id} type="button" className={"cq-orb-btn" + (ch && ch.id === c.id ? " on" : "") + (labDone.has(c.id) ? " done" : "")}
                  onClick={() => { setCh(c); setWon(null); setM({ atoms: [], bonds: [] }); setView("2d"); }}>
            {labDone.has(c.id) ? "★" : i + 1}
          </button>
        ))}
      </div>
      {ch && (
        <div className={"cq-lab-step on" + (won === ch.id ? " cq-lab-win" : "")}>
          {won === ch.id && <Confetti key={ch.id} />}
          <p className="cq-lab-ask">{L["mc_" + ch.id.slice(2)]}</p>
          {won === ch.id ? <p><b className="cq-lab-goal">✓ {L.labReached}</b> {L["mw_" + ch.id.slice(2)]}</p>
                         : <p className="cq-lab-now">{L.molHint}</p>}
        </div>
      )}

      {/* bibliothèque */}
      <label className="cq-mol-lib">
        <span className="cq-orb-lab">{L.molLibrary}</span>
        <select value="" onChange={(e) => { if (e.target.value) { setCh(null); setM(molClone(MOLLIB[e.target.value].m)); } }}>
          <option value="">{L.molPick}</option>
          {Object.values(MOLLIB).map((e) => <option key={e.id} value={e.id}>{e.n[lang] || e.n.fr} — {e.f || molFormula(e.m)}</option>)}
        </select>
      </label>

      {/* outils */}
      <div className="cq-rx-row" role="toolbar" aria-label={L.molTools}>
        {[["add", "＋ " + L.molAdd], ["bond", "⟋ " + L.molBond], ["swap", "⇄ " + L.molSwap], ["erase", "⌫ " + L.molErase]].map(([k, lab]) => (
          <button key={k} type="button" className={"cq-orb-btn" + (tool === k ? " on" : "")} onClick={() => setTool(k)}>{lab}</button>
        ))}
        <button type="button" className="cq-orb-btn" aria-label={L.molRing} title={L.molRing} onClick={() => {
          // gabarit : cycle de 6 carbones posé à droite de la molécule
          const n = molClone(m), x0 = m.atoms.length ? Math.max(...m.atoms.map((a) => a.x)) + 2 : 1.5;
          const base = n.atoms.length;
          HEX().forEach(([x, y]) => n.atoms.push({ el: "C", x: x0 + x, y }));
          for (let k = 0; k < 6; k++) n.bonds.push({ a: base + k, b: base + ((k + 1) % 6), o: 1 });
          setM(n);
        }}>⬡</button>
        <button type="button" className="cq-orb-btn" onClick={undo} disabled={!hist.length}>↶</button>
        <button type="button" className="cq-orb-btn" onClick={() => { setM({ atoms: [], bonds: [] }); }}>{L.molClear}</button>
      </div>
      <div className="cq-rx-row" role="radiogroup" aria-label={L.molElement}>
        {MOL_ELEMS.map((x) => (
          <button key={x} type="button" role="radio" aria-checked={el === x} className={"cq-mol-el" + (el === x ? " on" : "")}
                  style={{ "--c": MCOL[x] }} onClick={() => setEl(x)} dir="ltr">{x}</button>
        ))}
      </div>
      <p className="cq-rx-hint">{L["molHelp_" + tool]}</p>

      <div className="cq-rx-tabs cq-mol-views" role="tablist" aria-label={L.molViews}>
        {[["2d", L.molV2d], ["lewis", "Lewis"], ["3d", L.molV3d], ["cpk", L.molVcpk]].map(([k, lab]) => (
          <button key={k} type="button" role="tab" aria-selected={view === k} className={"cq-orb-btn" + (view === k ? " on" : "")}
                  disabled={(k === "3d" || k === "cpk") && (over || !fixable)} onClick={() => setView(k)}>{lab}</button>
        ))}
      </div>
      {view === "2d" || view === "lewis" || over || !fixable
        ? <MolEditor m={m} setM={setM} tool={tool} el={el} lewis={view === "lewis"} />
        : <Mol3DGL m={m} L={L} lang={lang} compact={view === "cpk"} onAtom={onAtom} />}
      <p className="cq-rx-hint">{L["molVh_" + (view === "lewis" ? "lewis" : view === "cpk" ? "cpk" : view)]}</p>

      {/* analyse */}
      {fixable && (
        <div className="cq-mol-info">
          {over ? <><p className="cq-mol-status bad">✗ {L.molStInvalid}</p><p className="cq-mol-err">⚠ {L.molOver}</p></> : (
            <>
              <p className="cq-mol-name">{found ? (found.n[lang] || found.n.fr) : L.molUnknown}</p>
              <p className={"cq-mol-status " + (found ? "ok" : "hyp")}>{found ? "✓ " + L.molStKnown : "◐ " + L.molStHyp}</p>
              {flags.map((k) => <p key={k} className="cq-mol-flag">⚠ {L["molFl_" + k]}</p>)}
              <div className="cq-mol-tiles" dir="ltr">
                <span><b>{(found && found.f) || molFormula(m)}</b><i>{L.molFormula}</i></span>
                <span><b>{molMass(m).toLocaleString(loc, { maximumFractionDigits: 2 })}</b><i>g/mol</i></span>
                {dbe !== null && ana.fam !== "inorganic" && <span><b>{dbe}</b><i>{L.molDBE}</i></span>}
              </div>
              {ana.fam && <p className="cq-nz-txt"><b>{L.molFamily}{lang === "fr" ? " :" : ":"}</b> {L["fam_" + ana.fam]}{ana.alcClass ? ` (${L["alc" + ana.alcClass]})` : ""}</p>}
              {ana.groups.length > 0 && <p className="cq-nz-txt"><b>{L.molGroups}{lang === "fr" ? " :" : ":"}</b> {ana.groups.map((k) => L["fam_" + k]).join(" · ")}</p>}
              {shapes.length > 0 && shapes.length <= 4 && (
                <ul className="cq-mol-shapes">
                  {shapes.map((x) => <li key={x.i}><b dir="ltr">{x.a.el}</b> : {L["shape_" + x.shp]} <span dir="ltr">(≈ {String(ANGLE[x.shp]).replace(".", lang === "en" ? "." : ",")}°)</span></li>)}
                </ul>
              )}
              {found && L["mi_" + found.id] && <p className="cq-nz-txt">{L["mi_" + found.id]}</p>}
              {!found && <p className="cq-nrg-src">{L.molDrawable}</p>}
              {onAtom && (
                <div className="cq-links-row"><span className="cq-orb-lab">{L.lnkAtoms}</span>
                  {Object.keys(molCounts(m)).sort((a, b) => symZ(a) - symZ(b)).map((sy) => (
                    <button key={sy} type="button" className="cq-link-chip" onClick={() => onAtom(symZ(sy))}><b dir="ltr">{sy}</b> {NM(symZ(sy), lang)}</button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
      <Feedback L={L} ctx={`${L.molTab} · ${m.atoms.length ? molFormula(m) : "—"}${found ? " · " + (found.n[lang] || found.n.fr) : ""}`} />
    </section>
  );
}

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
  const [mode, setMode] = useState(DEEP.mode === "defi" ? "defi" : DEEP.mode === "labo" ? "labo" : DEEP.mode === "mol" ? "mol" : DEEP.mode === "nuc" ? "nuc" : "explore"); // 'explore' | 'mol' | 'nuc' | 'labo' | 'defi'
  // Passerelles entre espaces : la cible (molécule, noyau, réaction…) est lue par le module à son ouverture
  const [navK, setNavK] = useState(0);
  const navRef = useRef({});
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
  const [lang, setLang] = useState(() => DEEP.lang || (STORED.lang === "fr" || STORED.lang === "en" || STORED.lang === "ar" ? STORED.lang : detectLang()));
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
      setSolved(true);
      setScore((s) => s + (hintShown ? 5 : 10));
      setStreak((k) => k + 1);
      setDone((d) => d + 1);
    }
  }, [Z, neutrons, charge, mode, challenge, solved, hintShown]);

  // Propriétés physico-chimiques de l'élément courant
  const [mass, mp, bp, dens, en, state, dy, who] = ELDATA[Z - 1];
  const STATE_COLOR = { solide: "#9FB0C8", liquide: "#7FD3E8", gaz: "#E8C778", "?": "#6A7894" };
  const stLabel = state === "?" ? L.undetermined : L.states[state];
  const fmtT = (v) => (v === null ? "—" : `${v} °C`);
  const fmtDens = (v) =>
    v === null ? "—" : state === "gaz" ? `${(v * 1000).toFixed(2)} g/L` : `${v} g/cm³`;
  const fmtEN = (v) => (v === null ? "—" : v);
  const whoDisp = who === "Connu depuis l'Antiquité" ? L.antiquity : who;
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
    setVisited((s) => { const n = new Set(s); n.add(Z); return n; });
  }, [Z, A]);

  // Mémoire locale : langue et exploration survivent à la fermeture (silencieux si le stockage est bloqué)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify({ lang, visited: Array.from(visited), lab: Array.from(labDone) }));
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
    ? L[nLost === 1 ? "lost1" : nLost === 2 ? "lost2" : "lostN"].replace("{n}", nLost)
    : charge < 0
      ? L[nLost === 1 ? "gained1" : nLost === 2 ? "gained2" : "gainedN"].replace("{n}", nLost)
      : L.ionNeutral;
  const isoNoble = charge !== 0 && NOBLE_BY_E[electrons]
    ? L.isoTpl.replace("{s}", SY(electrons)).replace("{n}", electrons) : null;
  const isCommonIon = charge !== 0 && COMMON_IONS.some(([z, q]) => z === Z && q === charge);

  const jump = (z) => setZ(Math.max(1, Math.min(118, z)));
  const scrollTo = (sel, block) => setTimeout(() => { try { document.querySelector(sel).scrollIntoView({ behavior: "smooth", block: block || "start" }); } catch (e) {} }, 120);
  // afficher un atome précis (Z, N) dans l'espace Explorer
  const loadAtom = (z, n) => {
    if (z === Z) { setNeutrons(n); setIon({ z, q: 0 }); } else { deepRef.current = { z, n, q: 0 }; jump(z); }
  };
  const go = (t) => {
    navRef.current = t; setNavK((k) => k + 1);
    if (t.space === "explore") { setMode("explore"); if (t.n !== undefined) loadAtom(t.z, t.n); else if (t.z) jump(t.z); scrollTo("svg.cq-atom", "center"); return; }
    if (t.space === "mol" || t.space === "nuc") setLastBuild(t.space);
    setMode(t.space); scrollTo(".cq-modes");
  };
  const nav = navRef.current;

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
        <div className="cq-logo">K</div>
        <div className="cq-head-txt">
          <div className="cq-eyebrow">{L.eyebrow}</div>
          <h1 className="cq-title">{L.title}</h1>
        </div>
        <div className="cq-lang" role="group" aria-label="Language">
          <button className={"cq-lang-btn" + (lang === "fr" ? " on" : "")}
                  onClick={() => setLang("fr")}>FR</button>
          <button className={"cq-lang-btn" + (lang === "en" ? " on" : "")}
                  onClick={() => setLang("en")}>EN</button>
          <button className={"cq-lang-btn" + (lang === "ar" ? " on" : "")}
                  onClick={() => setLang("ar")}>ع</button>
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
      </div>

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
      {mode === "mol" && <MoleculeLab key={"ml" + navK} L={L} lang={lang} labDone={labDone} setLabDone={setLabDone} init={nav.mol}
                                      onAtom={(z) => go({ space: "explore", z })} />}
      {mode === "mol" && <Carnet L={L} lang={lang} kind="mols" onOpen={(x) => go({ space: "mol", mol: x.m })} />}

      {/* LABO : activités guidées (question → prédiction → expérience → explication) */}
      {mode === "labo" && (
        <LabPanel key={"lp" + navK} L={L} lang={lang} state={{ Z, N: neutrons, q: charge }} labDone={labDone} setLabDone={setLabDone}
                  init={nav.lab} onBuild={(z, n) => go({ space: "nuc", nuc: [z, n] })} onMol={(id) => go({ space: "mol", mol: id })}
                  onModel={(m, z) => { LAST_MODEL.v = m; go({ space: "explore", z }); setTimeout(() => { try { window.dispatchEvent(new CustomEvent("cq:model", { detail: m })); } catch (e) {} }, 60); }}
                  onLoad={(z, n) => { loadAtom(z, n); scrollTo("svg.cq-atom", "center"); }}
                  startAt={(z) => { jump(z); setNeutrons(ELEMENTS[z - 1][2] - z); setIon({ z, q: 0 }); }} />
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
                    <span className="cq-search-sym" style={{ color: CATS[catOf(z)].c }} dir="ltr">{ELEMENTS[z - 1][0]}</span>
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
      {mode === "defi" && !partie && (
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
        <AtomView key={Z} Z={Z} neutrons={neutrons} charge={charge} color={color} lang={lang} />

        <div className="cq-id" style={{ "--cc": color }}>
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
        <div className="cq-count"><b style={{ color: "#E8C778" }}>{Z}</b> {L.protons}</div>
        <div className="cq-count"><b style={{ color: "#9FB0C8" }}>{neutrons}</b> {L.neutrons}</div>
        <div className="cq-count"><b style={{ color: "#7FD3E8" }}>{electrons}</b> {L.electrons}</div>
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
      <div className="cq-sheet" style={{ "--cc": color }}>
        <div className="cq-sheet-head">
          <span className="cq-sheet-title">{L.sheet} · {dispName}</span>
          <span className="cq-state">
            <i style={{ background: STATE_COLOR[state] }} />
            <span className="cq-state-w">{stLabel}</span> {L.at25}
          </span>
        </div>
        <div className="cq-sheet-grid">
          <div className="cq-tile">
            <span className="cq-tile-lab">{L.atomicMass}</span>
            <span className="cq-tile-val">{mass} u</span>
          </div>
          <div className="cq-tile">
            <span className="cq-tile-lab">{L.electroneg}</span>
            <span className="cq-tile-val">{fmtEN(en)}</span>
          </div>
          <div className="cq-tile">
            <span className="cq-tile-lab">{L.melting}</span>
            <span className="cq-tile-val">{fmtT(mp)}</span>
          </div>
          <div className="cq-tile">
            <span className="cq-tile-lab">{L.boiling}</span>
            <span className="cq-tile-val">{fmtT(bp)}</span>
          </div>
          <div className="cq-tile">
            <span className="cq-tile-lab">{L.density}</span>
            <span className="cq-tile-val">{fmtDens(dens)}</span>
          </div>
          <div className="cq-tile">
            <span className="cq-tile-lab">{L.family}</span>
            <span className="cq-tile-val" style={{ color }}>{catL(cat)}</span>
          </div>
        </div>
        <div className="cq-disc">
          <span className="cq-info-lab">{L.discovery}</span>
          <span>{discovery}</span>
        </div>
        {USAGE[Z] && <div className="cq-fact"><b>{L.realLife}</b> {m3(USAGE[Z], USAGE_EN[Z], USAGE_AR[Z])}.</div>}
        {CPK_NAME[sym] && <div className="cq-fact"><b><i className="cq-cpk-dot" style={{ background: MCOL[sym] }} />{L.cpkFiche}</b> {CPK_NAME[sym][lang] || CPK_NAME[sym].fr}. {L.cpkWhy}</div>}
        {GEO[Z] && <div className="cq-fact"><b>🌍 {L.where}</b> {m3(GEO[Z].fr, GEO[Z].en, GEO[Z].ar)}.</div>}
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
            <h3 id="cq-links-h" className="cq-links-h">{L.lnkTitle}</h3>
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
        <PeriodicTable Z={Z} onPick={jump} lang={lang} />
        <div className="cq-legend">
          {Object.entries(CATS).map(([k, v]) => (
            <span key={k} className="cq-leg-item">
              <i style={{ background: v.c }} />{m3(v.l, v.le, v.la)}
            </span>
          ))}
        </div>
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
                    onClick={() => pickSupport(m)} style={{ "--mc": m.color, "--mc-soft": m.color + "22", "--mc-glow": m.color + "88" }}
                    aria-pressed={!!(revealed && revealed.id === m.id)} aria-label={m.label}>
              <img className="cq-logo-img" src={m.logo} alt="" width="56" height="56" />
              <span className="cq-logo-name">{m.label}</span>
            </button>
          ))}
        </div>
        <div className={"cq-support-card" + (revealed ? " show" : "")} style={revealed ? { "--mc": revealed.color, "--mc-soft": revealed.color + "22", "--mc-glow": revealed.color + "66" } : undefined}
             aria-live="polite">
          {revealed ? (
            <>
              <div className="cq-sc-head">
                <img className="cq-sc-logo" src={revealed.logo} alt="" width="28" height="28" />
                <span className="cq-sc-name">{revealed.label}</span>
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
        <div className="cq-foot-ver" dir="ltr">v{APP_VERSION}</div>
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
  text-shadow:0 0 22px color-mix(in srgb,var(--cc) 45%,transparent);min-width:64px;}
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
.cq-qbox-cell{display:flex;align-items:center;justify-content:center;width:31px;height:32px;
  border:1.5px solid;border-radius:5px;background:#ffffff06;box-sizing:border-box;}
.cq-qarrow{all:unset;box-sizing:border-box;cursor:pointer;width:13px;height:28px;display:flex;
  align-items:center;justify-content:center;font-size:17px;font-weight:700;line-height:1;
  border-radius:4px;-webkit-tap-highlight-color:transparent;}
.cq-qarrow.on{background:#ffffff1f;box-shadow:0 0 0 1.5px currentColor;}
.cq-qarrow:focus-visible{outline:2px solid #fff;outline-offset:1px;}
.cq-qgap{width:13px;height:28px;display:block;}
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
.cq-reset{margin-left:auto;background:none;border:none;color:var(--gold);
  font-size:12px;cursor:pointer;text-decoration:underline;font-family:inherit;}
.cq-slider-wrap{display:flex;align-items:center;gap:11px;margin-top:4px;}
.cq-slider{flex:1;-webkit-appearance:none;appearance:none;height:4px;border-radius:4px;
  background:linear-gradient(90deg,var(--gold),#3a4f7e);outline:none;}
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
.cq-ptable-scroll{overflow-x:auto;padding-bottom:8px;
  -webkit-overflow-scrolling:touch;scrollbar-width:thin;}
.cq-ptable{display:grid;grid-template-columns:repeat(18,46px);
  grid-auto-rows:46px;gap:4px;width:max-content;padding:2px;}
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
  .cq-ptable-scroll{overflow-x:visible;display:block;padding-bottom:0;}
  .cq-ptable{grid-template-columns:repeat(18,minmax(0,1fr));
    grid-auto-rows:clamp(38px,5vw,82px);width:100%;gap:clamp(3px,0.5vw,6px);}
  .cq-cell-sym{font-size:clamp(13px,1.55vw,22px);}
  .cq-cell-z{font-size:clamp(8px,0.8vw,12px);}
  .cq-cell-mass{font-size:clamp(6.5px,0.62vw,10px);}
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
  .cq-ptable{grid-template-columns:repeat(18,42px);grid-auto-rows:42px;}
}
@media (prefers-reduced-motion:reduce){
  .cq-nucleus,.cq-atom{animation:none!important;}
}

/* bascule de langue */
.cq-head-txt{flex:1;min-width:0;}
.cq-lang{display:flex;gap:4px;flex:none;background:#ffffff0d;border:1px solid #ffffff1a;
  border-radius:10px;padding:3px;}
.cq-lang-btn{padding:5px 9px;border-radius:7px;font-family:'Space Grotesk',sans-serif;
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
.cq-support-logos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;max-width:400px;margin:0 auto;}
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
.cq-sc-num{font-family:'Space Mono','Courier New',monospace;font-size:clamp(18px,5.8vw,25px);font-weight:700;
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
.cq-actions{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-start;margin:2px 2px 12px;position:relative;z-index:2;}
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
.cq-rtl .cq-ptable,.cq-rtl .cq-stage,.cq-rtl .cq-id,.cq-rtl .cq-counts,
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
.cq-shell-lbl text{fill:#9AD8FF;fill-opacity:.8;font-family:'Space Grotesk',sans-serif;font-size:13px;font-weight:600;}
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
.cq-lab-tabs{display:flex;gap:6px;margin:10px 0 0;}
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
.cq-emit-lbl{fill:#e6ecf8;font-family:'Space Grotesk',sans-serif;font-size:15px;font-weight:600;}
.cq-emit-nulbl{font-size:12px;fill-opacity:.8;}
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
.cq-bc-t{direction:ltr;unicode-bidi:plaintext;fill:#dfe6f5;font-size:9.5px;font-family:'Space Grotesk',sans-serif;}
.cq-bc-tb{fill:#FFB4A6;}
.cq-bc-te{fill:#9FE6F5;font-weight:600;}
.cq-bc-dim{fill:#9aa6c2;color:#9aa6c2;}
.cq-bc-sl{display:block;margin:6px 0;font-size:12.5px;color:#dfe6f5;}
.cq-bc-sl input{display:block;width:100%;margin-top:6px;accent-color:#E8C778;}
.cq-rx-tabs4{grid-template-columns:repeat(5,minmax(0,1fr));}
@media (max-width:440px){.cq-rx-tabs4{grid-template-columns:repeat(3,minmax(0,1fr));}}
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
.cq-ti-big{font-family:'Space Mono',monospace;font-size:14px;font-weight:700;fill:#f3e3b5;}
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
.cq-mj-dot span{font-size:10px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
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
.cq-rx-svg{display:block;width:100%;max-width:520px;height:auto;margin:0 auto;}
.cq-rx-bg{fill:#081130;stroke:#ffffff14;}
.cq-rx-lbl{fill:#e6ecf8;font-family:'Space Mono',monospace;font-size:11px;font-weight:700;}
.cq-rx-q{fill:#FFE9A8;font-family:'Space Mono',monospace;font-size:17px;font-weight:700;}
.cq-rx-note{color:#f3e3b5;}
.cq-orb-btn:disabled{opacity:.4;cursor:default;}
.cq-mode{padding:11px 4px;}
.cq-mol-lib{display:flex;align-items:center;gap:8px;margin:8px 0;}
.cq-mol-lib select{flex:1;min-width:0;padding:8px 10px;border-radius:9px;background:#0b1635;color:#e6ecf8;border:1px solid #ffffff22;font-family:'Space Grotesk',sans-serif;font-size:13px;}
.cq-mol-el{min-width:38px;padding:6px 8px;border-radius:9px;cursor:pointer;font-family:'Space Mono',monospace;font-weight:700;font-size:13px;color:#fff;
  background:color-mix(in srgb,var(--c) 22%,transparent);background:#ffffff0d;border:1.5px solid var(--c);}
.cq-mol-el.on{background:var(--c);color:#0b1020;box-shadow:0 0 0 2px #E8C77866;}
.cq-orb-btn.done{border-color:#d8b15a88;color:#E8C778;}
.cq-med{display:block;width:100%;height:auto;max-height:360px;touch-action:manipulation;border-radius:12px;margin-top:6px;}
.cq-med-bg{fill:#081130;stroke:#ffffff14;}
.cq-med-bond{stroke:#c9d3ea;stroke-width:2.6;stroke-linecap:round;}
.cq-med-hit{stroke:transparent;stroke-width:16;}
.cq-med-bondg{cursor:pointer;}
.cq-med-atom{cursor:pointer;}
.cq-med-lbl{fill:#fff;font-family:'Space Mono',monospace;font-weight:700;font-size:14px;pointer-events:none;}
.cq-m3{display:block;width:100%;height:auto;max-height:340px;touch-action:none;border-radius:12px;margin-top:6px;background:#081130;cursor:grab;}
.cq-m3-bond{stroke:#aab6cf;stroke-width:3.2;stroke-linecap:round;}
.cq-m3-lbl{fill:#fff;font-family:'Space Mono',monospace;font-weight:700;font-size:11px;text-anchor:middle;pointer-events:none;}
.cq-mol-info{margin-top:10px;}
.cq-mol-name{margin:0 0 6px;font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:600;color:#fff;}
.cq-mol-tiles{display:flex;flex-wrap:wrap;gap:8px;}
.cq-mol-tiles span{display:flex;flex-direction:column;padding:7px 11px;border-radius:10px;background:#ffffff08;border:1px solid #ffffff14;}
.cq-mol-tiles b{font-family:'Space Mono',monospace;font-size:16px;color:#E8C778;}
.cq-mol-tiles i{font-style:normal;font-size:11px;color:var(--muted);}
.cq-mol-err{color:#ff9b8f;font-size:13.5px;}
.cq-mol-shapes{margin:6px 0;padding-inline-start:18px;font-size:13px;color:#dfe6f5;line-height:1.6;}
.cq-med-lp{fill:#E8C778;}
.cq-med-h{font-size:12px;fill:#e6ecf8;}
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
.cq-nz-eqlbl{fill:#9fb6e2;font-size:9.5px;font-family:'Space Mono',monospace;}
.cq-nz-nat{stroke:#7fb2ff;stroke-opacity:.75;stroke-width:2.6;stroke-linecap:round;fill:none;}
.cq-nz-you{fill:#E8C778;}
.cq-nz-you-ring{fill:none;stroke:#E8C778;stroke-width:1.4;stroke-opacity:.8;}
.cq-nz-tick{fill:#8d9bb8;font-size:9px;font-family:'Space Mono',monospace;}
.cq-nz-ax{fill:#c9d3ea;font-size:10px;font-family:'Space Grotesk',sans-serif;font-weight:600;}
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
.cq-cell-radio{position:absolute;top:2px;right:3px;font-size:8px;line-height:1;
  opacity:.85;pointer-events:none;}
.cq-radio{margin-top:8px;font-size:13px;font-weight:600;color:#ffd54a;line-height:1.4;
  display:flex;align-items:center;gap:5px;}
.cq-rtl .cq-radio{flex-direction:row-reverse;text-align:right;}
`;
