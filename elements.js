/* Données scientifiques des éléments — Chemistry Quest, couche « données ».
   Ce fichier ne contient que des données et leur statut, sans affichage. Toute modification doit être sourcée
   (SOURCES-DONNEES.md) : le test tests/data.test.mjs vérifie leur cohérence et signale tout changement non documenté. */
import { EA_S, RCOV_S } from "./extended.js";

// Éléments qui se subliment à pression atmosphérique : la « température d'ébullition » affichée est celle de sublimation.
// Arsenic : la fusion (817 °C) n'a lieu que sous pression (≈ 36 atm).
// Éléments sans masse atomique standard (aucun isotope stable ni composition isotopique terrestre caractéristique, IUPAC/CIAAW) :
// la fiche affiche le nombre de masse de l'isotope de référence entre crochets.
export const NO_STD_W = (z) => z === 43 || z === 61 || (z >= 84 && z <= 89) || z >= 93;
export const SUBLIM = { 6: 1, 33: 1 };

// Valeurs jamais mesurées sur un échantillon visible (prédictions théoriques ou extrapolations) : affichées « ≈ … (estimé) ».
// m = température de fusion, d = masse volumique.
export const ESTIM = { 85: "md", 88: "d", 99: "d", 100: "md", 101: "md", 102: "md", 103: "md", 104: "d", 105: "d", 106: "d", 107: "d", 108: "d", 109: "d", 110: "d", 111: "d", 112: "d", 113: "d", 114: "d", 115: "d", 116: "d", 117: "d", 118: "d" };

/* Statut de chaque donnée affichée : "m" mesuré, "e" estimé (valeur approchée, faute de mesure fiable),
   "p" prédit (calcul théorique, jamais mesuré : éléments 104 et au-delà), "o" modèle (grandeur définie par un modèle :
   électronégativité de Pauling ; rayon de van der Waals, déduit des distances entre atomes ou calculé). Les valeurs « m » viennent de IUPAC/CIAAW, NIST et PubChem (SOURCES-DONNEES.md). */
export const dataStatus = (Z, field) => {
  if (field === "en" || field === "rad") return "o";
  if (field === "ea") { const s = EA_S[Z - 1]; return s === "c" ? "c" : s === "e" ? "e" : s === "p" ? "p" : "m"; }
  if (field === "rcov") return RCOV_S[Z - 1] === "e" ? "e" : "m";
  const k = field === "melt" ? "m" : field === "dens" ? "d" : null;
  if (k && ESTIM[Z] && ESTIM[Z].includes(k)) return Z >= 104 ? "p" : "e";
  return "m";
};

export const ELDATA = [
  [1.008,-259.2,-252.9,8.988e-05,2.2,"gaz",1766,"Henry Cavendish"],
  [4.003,null,-268.9,0.0001786,null,"gaz",1895,"William Ramsay, Per Teodor Cleve, Nils Abraham Langlet"],
  [6.94,180.5,1342.0,0.534,0.98,"solide",1817,"Johan August Arfwedson"],
  [9.012,1287.0,2468.0,1.85,1.57,"solide",1798,"Louis-Nicolas Vauquelin"],
  [10.81,2077.0,4000.0,2.34,2.04,"solide",1808,"Humphry Davy, Joseph Louis Gay-Lussac, Louis Jacques Thénard"],
  [12.011,null,3642.0,2.2,2.55,"solide",null,"Connu depuis l'Antiquité"],
  [14.007,-210.0,-195.8,0.0012506,3.04,"gaz",1772,"Daniel Rutherford"],
  [15.999,-218.8,-183.0,0.001429,3.44,"gaz",1774,"Joseph Priestley, Carl Wilhelm Scheele"],
  [18.998,-219.7,-188.1,0.001696,3.98,"gaz",1886,"Henri Moissan"],
  [20.18,-248.6,-246.0,0.0009002,null,"gaz",1898,"William Ramsay, Morris William Travers"],
  [22.99,97.8,882.9,0.97,0.93,"solide",1807,"Humphry Davy"],
  [24.305,650.0,1090.0,1.74,1.31,"solide",1808,"Humphry Davy"],
  [26.982,660.3,2519.0,2.7,1.61,"solide",1825,"Hans Christian Ørsted"],
  [28.085,1414.0,3265.0,2.33,1.9,"solide",1824,"Jöns Berzelius"],
  [30.974,44.15,280.5,1.823,2.19,"solide",1669,"Hennig Brand"],   // phosphore blanc (CRC Handbook)
  [32.06,115.21,444.6,2.07,2.58,"solide",null,"Connu depuis l'Antiquité"],
  [35.45,-101.5,-34.0,0.003214,3.16,"gaz",1774,"Carl Wilhelm Scheele"],
  [39.948,-189.3,-185.8,0.001784,null,"gaz",1894,"Lord Rayleigh, William Ramsay"],
  [39.098,63.5,759.0,0.89,0.82,"solide",1807,"Humphry Davy"],
  [40.078,842.0,1484.0,1.54,1.0,"solide",1808,"Humphry Davy"],
  [44.956,1541.0,2836.0,2.99,1.36,"solide",1879,"Lars Fredrik Nilson"],
  [47.867,1670.0,3287.0,4.506,1.54,"solide",1791,"William Gregor"],
  [50.941,1910.0,3407.0,6.0,1.63,"solide",1830,"Nils Gabriel Sefström"],
  [51.996,1907.0,2671.0,7.15,1.66,"solide",1797,"Louis-Nicolas Vauquelin"],
  [54.938,1246.0,2061.0,7.3,1.55,"solide",1774,"Johan Gottlieb Gahn"],
  [55.845,1538.0,2861.0,7.87,1.83,"solide",null,"Connu depuis l'Antiquité"],
  [58.933,1495.0,2927.0,8.86,1.88,"solide",1735,"Georg Brandt"],
  [58.693,1455.0,2913.0,8.9,1.91,"solide",1751,"Axel Cronstedt"],
  [63.546,1084.6,2560.0,8.96,1.9,"solide",null,"Connu depuis l'Antiquité"],
  [65.38,419.5,907.0,7.134,1.65,"solide",null,"Connu depuis l'Antiquité"],
  [69.723,29.8,2229.0,5.91,1.81,"solide",1875,"Paul Émile Lecoq de Boisbaudran"],
  [72.63,938.3,2833.0,5.323,2.01,"solide",1886,"Clemens Winkler"],
  [74.922,817.0,614.0,5.75,2.18,"solide",null,"Connu depuis l'Antiquité"],
  [78.971,221,685.0,4.809,2.55,"solide",1817,"Jöns Jacob Berzelius, Johan Gottlieb Gahn"],
  [79.904,-7.2,58.8,3.103,2.96,"liquide",1826,"Antoine Jérôme Balard"],
  [83.798,-157.4,-153.4,0.003749,null,"gaz",1898,"William Ramsay, Morris William Travers"],
  [85.468,39.3,688.0,1.53,0.82,"solide",1861,"Robert Bunsen, Gustav Kirchhoff"],
  [87.62,777.0,1377.0,2.64,0.95,"solide",1790,"Adair Crawford"],
  [88.906,1522.0,3345.0,4.47,1.22,"solide",1794,"Johan Gadolin"],
  [91.224,1854.0,4406.0,6.52,1.33,"solide",1789,"Martin Klaproth"],
  [92.906,2477.0,4741.0,8.57,1.6,"solide",1801,"Charles Hatchett"],
  [95.95,2622.0,4639.0,10.2,2.16,"solide",1778,"Carl Wilhelm Scheele"],
  [97.907,2157.0,4262.0,11.0,2.1,"solide",1937,"Carlo Perrier, Emilio Segrè"],
  [101.07,2333.0,4147.0,12.1,2.2,"solide",1844,"Karl Ernst Claus"],
  [102.906,1963.0,3695.0,12.4,2.28,"solide",1803,"William Wollaston"],
  [106.42,1554.8,2963.0,12.0,2.2,"solide",1803,"William Wollaston"],
  [107.868,961.8,2162.0,10.5,1.93,"solide",null,"Connu depuis l'Antiquité"],
  [112.414,321.1,767.0,8.69,1.69,"solide",1817,"Friedrich Stromeyer"],
  [114.818,156.6,2027.0,7.31,1.78,"solide",1863,"Ferdinand Reich, Hieronymus Theodor Richter"],
  [118.71,231.93,2586.0,7.287,1.96,"solide",null,"Connu depuis l'Antiquité"],
  [121.76,630.6,1587.0,6.68,2.05,"solide",null,"Connu depuis l'Antiquité"],
  [127.6,449.5,988.0,6.232,2.1,"solide",1782,"Franz Müller von Reichenstein"],
  [126.904,113.7,184.4,4.933,2.66,"solide",1811,"Bernard Courtois"],
  [131.293,-111.8,-108.1,0.005894,2.6,"gaz",1898,"William Ramsay, Morris William Travers"],
  [132.905,28.5,671.0,1.873,0.79,"solide",1860,"Robert Bunsen, Gustav Kirchhoff"],
  [137.327,727.0,1845.0,3.62,0.89,"solide",1808,"Humphry Davy"],
  [138.905,920.0,3464.0,6.15,1.1,"solide",1839,"Carl Mosander"],
  [140.116,799.0,3443.0,6.77,1.12,"solide",1803,"Wilhelm Hisinger, Jöns Jacob Berzelius, Martin Heinrich Klaproth"],
  [140.908,931.0,3520.0,6.773,1.13,"solide",1885,"Carl Auer von Welsbach"],
  [144.242,1016.0,3074.0,7.01,1.14,"solide",1885,"Carl Auer von Welsbach"],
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
  [183.84,3414.0,5555.0,19.3,1.7,"solide",1783,"Juan José Elhuyar, Fausto Elhuyar"],
  [186.207,3185.0,5590.0,20.8,1.9,"solide",1925,"Walter Noddack, Ida Tacke, Otto Berg"],
  [190.23,3033.0,5008.0,22.587,2.2,"solide",1803,"Smithson Tennant"],
  [192.217,2446.0,4428.0,22.562,2.2,"solide",1803,"Smithson Tennant, Hippolyte-Victor Collet-Descotils"],
  [195.084,1768.2,3825.0,21.5,2.2,"solide",1748,"Antonio de Ulloa"],
  [196.967,1064.2,2836.0,19.3,2.4,"solide",null,"Connu depuis l'Antiquité"],
  [200.592,-38.8,356.6,13.534,1.9,"liquide",null,"Connu depuis l'Antiquité"],
  [204.38,304.0,1473.0,11.8,1.8,"solide",1861,"Sir William Crookes"],
  [207.2,327.5,1749.0,11.3,1.8,"solide",null,"Connu depuis l'Antiquité"],
  [208.98,271.4,1564.0,9.79,1.9,"solide",null,"Connu depuis l'Antiquité"],
  [209.0,254.0,962.0,9.2,2.0,"solide",1898,"Pierre Curie, Marie Curie"],
  [210.0,302.0,null,7.0,2.2,"solide",1940,"Dale R. Corson, Kenneth R. MacKenzie, Emilio Segrè"],
  [222.0,-71.0,-61.7,0.00973,null,"gaz",1899,"Ernest Rutherford, Robert B. Owens"],
  [223.0,null,null,null,0.7,"?",1939,"Marguerite Perey"],
  [226.0,696.0,null,5.5,0.9,"solide",1898,"Pierre Curie, Marie Curie"],
  [227.0,1050.0,3200.0,10.0,1.1,"solide",1899,"André Debierne"],
  [232.038,1750.0,4785.0,11.7,1.3,"solide",1828,"Jöns Berzelius"],
  [231.036,1572.0,null,15.4,1.5,"solide",1913,"Kasimir Fajans, Oswald Helmuth Göhring"],
  [238.029,1135.0,4131.0,19.1,1.7,"solide",1789,"Martin Klaproth"],
  [237.0,644.0,null,20.2,1.3,"solide",1940,"Edwin McMillan, Philip Abelson"],
  [244.0,640.0,3228.0,19.7,1.3,"solide",1940,"Glenn T. Seaborg, Arthur C. Wahl, Joseph W. Kennedy, Edwin McMillan"],
  [243.0,1176.0,null,12.0,null,"solide",1944,"Glenn T. Seaborg, Ralph A. James, Leon O. Morgan, Albert Ghiorso"],
  [247.0,1345.0,null,13.51,null,"solide",1944,"Glenn T. Seaborg, Ralph A. James, Albert Ghiorso"],
  [247.0,986.0,null,14.78,null,"solide",1949,"Glenn T. Seaborg, Stanley G. Thompson, Albert Ghiorso"],
  [251.0,900.0,null,15.1,null,"solide",1950,"Glenn T. Seaborg, Stanley G. Thompson, Albert Ghiorso, Kenneth Street Jr."],
  [252.0,860.0,null,8.84,null,"solide",1952,"Albert Ghiorso et al. (Argonne, Los Alamos, Berkeley)"],
  [257.0,1527.0,null,9.7,null,"solide",1953,"Albert Ghiorso et al. (Argonne, Los Alamos, Berkeley)"],
  [258.0,827.0,null,10.3,null,"solide",1955,"Albert Ghiorso, Bernard G. Harvey, Gregory R. Choppin, Stanley G. Thompson, Glenn T. Seaborg"],
  [259.0,827.0,null,9.9,null,"solide",1965,"JINR Dubna (E. D. Donets et al.)"],
  [262.0,1627.0,null,15.6,null,"solide",1961,"Albert Ghiorso, Torbjørn Sikkeland, Almon E. Larsh, Robert M. Latimer"],
  [267.0,null,null,23.3,null,"?",1969,"Berkeley (A. Ghiorso et al.), JINR Dubna (I. Zvara et al.)"],
  [268.0,null,null,29.3,null,"?",1970,"Berkeley (A. Ghiorso et al.), JINR Dubna (V. A. Druin et al.)"],
  [271.0,null,null,35.0,null,"?",1974,"Berkeley (A. Ghiorso et al.)"],
  [274.0,null,null,37.1,null,"?",1981,"GSI Darmstadt (G. Münzenberg et al.)"],
  [269.0,null,null,40.7,null,"?",1984,"GSI Darmstadt (G. Münzenberg, P. Armbruster et al.)"],
  [276.0,null,null,37.4,null,"?",1982,"GSI Darmstadt (G. Münzenberg, P. Armbruster et al.)"],
  [281.0,null,null,34.8,null,"?",1994,"GSI Darmstadt (S. Hofmann et al.)"],
  [281.0,null,null,28.7,null,"?",1994,"GSI Darmstadt (S. Hofmann et al.)"],
  [285.0,null,null,14.0,null,"?",1996,"GSI Darmstadt (S. Hofmann et al.)"],
  [286.0,null,null,16.0,null,"?",2004,"RIKEN Wakō (K. Morita et al.)"],
  [289.0,null,null,9.928,null,"?",1999,"JINR Dubna, LLNL (Y. Oganessian et al.)"],
  [288.0,null,null,13.5,null,"?",2003,"JINR Dubna, LLNL, ORNL (Y. Oganessian et al.)"],
  [293.0,null,null,12.9,null,"?",2000,"JINR Dubna, LLNL (Y. Oganessian et al.)"],
  [294.0,null,null,7.2,null,"?",2010,"JINR Dubna, LLNL, ORNL (Y. Oganessian et al.)"],
  [294.0,null,null,7.0,null,"?",2002,"JINR Dubna, LLNL (Y. Oganessian et al.)"]
];

// Données PubChem Periodic Table (NIH, domaine public), récupérées le 25 sept. 2023 (paquet periodic-table-data 1.1.1, licence MIT) :
// énergie de première ionisation (eV, valeurs NIST) et rayon de van der Waals (pm). null : pas de valeur.
// Énergies de première ionisation (eV) : NIST Atomic Spectra Database (valeurs vérifiées en décembre 2026).
export const IE1 = [13.598,24.587,5.392,9.323,8.298,11.26,14.534,13.618,17.423,21.565,5.139,7.646,5.986,8.152,10.487,10.36,12.968,15.76,4.341,6.113,6.561,6.828,6.746,6.767,7.434,7.902,7.881,7.64,7.726,9.394,5.999,7.9,9.815,9.752,11.814,14,4.177,5.695,6.217,6.634,6.759,7.092,7.119,7.361,7.459,8.337,7.576,8.994,5.786,7.344,8.64,9.01,10.451,12.13,3.894,5.212,5.577,5.539,5.464,5.525,5.582,5.644,5.67,6.15,5.864,5.939,6.022,6.108,6.184,6.254,5.426,6.825,7.55,7.864,7.834,8.438,8.967,9,9.226,10.438,6.108,7.417,7.289,8.417,9.318,10.745,4.073,5.279,5.38,6.307,5.89,6.194,6.266,6.026,5.993,6.02,6.198,6.3,6.368,6.5,6.58,6.65,4.96,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null];
export const RVDW = [120,140,182,153,192,170,155,152,135,154,227,173,184,210,180,180,175,188,275,231,211,187,179,189,197,194,192,163,140,139,187,211,185,190,183,202,303,249,219,186,207,209,209,207,195,202,172,158,193,217,206,206,198,216,343,268,240,235,239,229,236,229,233,237,221,229,216,235,227,242,221,212,217,210,217,216,202,209,166,209,196,202,207,197,202,220,348,283,260,237,243,240,221,243,244,245,244,245,245,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null];
