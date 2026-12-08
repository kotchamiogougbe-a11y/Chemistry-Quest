/* Constantes physiques — Chemistry Quest, couche « moteurs scientifiques ».
   Source : CODATA 2018 (NIST, https://physics.nist.gov/cuu/Constants/), valeurs recommandées.
   « exact » : valeur fixée par la définition du SI (2019). Aucune valeur ici n'est arrondie pour l'affichage :
   l'arrondi se fait au moment d'afficher, jamais dans le calcul. */

export const H = 6.62607015e-34;          // constante de Planck, J·s (exact)
export const C = 299792458;               // vitesse de la lumière, m/s (exact)
export const E_CHARGE = 1.602176634e-19;  // charge élémentaire, C (exact)
export const HC_EV_NM = (H * C / E_CHARGE) * 1e9;   // hc en eV·nm = 1239,841984… (exact par construction)
export const RY_EV = 13.605693122994;     // énergie de Rydberg R∞·h·c, eV (noyau de masse infinie)
export const MP_ME = 1836.15267343;       // rapport masse du proton / masse de l'électron
export const A0_PM = 52.917721090;        // rayon de Bohr a0, pm
export const U_MEV = 931.49410242;        // énergie de masse d'une unité de masse atomique, MeV
export const MEV_J = 1.602176634e-13;     // 1 MeV en joules (exact)
