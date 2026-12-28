/* Constantes physiques — Chemistry Quest, couche « moteurs scientifiques ».
   Source : CODATA 2022 (NIST SP 961, mai 2024 ; https://physics.nist.gov/cuu/Constants/), valeurs recommandées.
   Passage de CODATA 2018 à 2022 le 22 déc. 2026 (énergie de Rydberg, mp/me, rayon de Bohr, u en MeV) : aucun affichage ne change.
   « exact » : valeur fixée par la définition du SI (2019). Aucune valeur ici n'est arrondie pour l'affichage :
   l'arrondi se fait au moment d'afficher, jamais dans le calcul. */

export const H = 6.62607015e-34;          // constante de Planck, J·s (exact)
export const C = 299792458;               // vitesse de la lumière, m/s (exact)
export const E_CHARGE = 1.602176634e-19;  // charge élémentaire, C (exact)
export const HC_EV_NM = (H * C / E_CHARGE) * 1e9;   // hc en eV·nm = 1239,841984… (exact par construction)
export const RY_EV = 13.605693122990;     // énergie de Rydberg R∞·h·c, eV (noyau de masse infinie)
export const MP_ME = 1836.152673426;       // rapport masse du proton / masse de l'électron
export const A0_PM = 52.9177210544;        // rayon de Bohr a0, pm
export const U_MEV = 931.49410372;        // énergie de masse d'une unité de masse atomique, MeV
export const MEV_J = 1.602176634e-13;     // 1 MeV en joules (exact)

// Particules (étape 2.3, fiches du proton, du neutron et de l'électron). Source : CODATA 2022 (NIST),
// reprises par le Particle Data Group, « Physical constants » (RPP 2025). Masses au repos.
export const MP_U = 1.0072764665789;      // masse du proton, u
export const MN_U = 1.00866491606;        // masse du neutron, u
export const ME_U = 5.485799090441e-4;    // masse de l'électron, u
export const MP_MEV = 938.27208943;       // énergie de masse du proton, MeV
export const MN_MEV = 939.56542194;       // énergie de masse du neutron, MeV
export const ME_MEV = 0.51099895069;      // énergie de masse de l'électron, MeV

// Constante de Boltzmann (SI 2019, exacte) : 1,380 649 × 10⁻²³ J/K ; en eV/K = k / e = 8,617 333 262… × 10⁻⁵
export const K_B = 1.380649e-23;
export const K_B_EV = K_B / E_CHARGE;
