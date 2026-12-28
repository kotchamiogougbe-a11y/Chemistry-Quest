// SOLUTION ENGINE 001 — logique pure pour les missions « Les solutions » : concentrations, préparation, dilution, mélange.
// Volumes en mL dans les données ; concentrations en g/L (massiques) et mol/L (molaires) ; masses en g.
export const massConc = (m, VmL) => m / (VmL / 1000);
export const molarConc = (m, VmL, M) => m / M / (VmL / 1000);
export const prepMass = (C, VmL, M) => C * (VmL / 1000) * M;
export const dilVolume = (C1, C2, V2) => (C2 * V2) / C1;          // volume de solution mère à prélever
export const dilConc = (C1, V1, V2) => (C1 * V1) / V2;            // concentration après dilution
export const mixConc = (C1, V1, C2, V2) => (C1 * V1 + C2 * V2) / (V1 + V2);
