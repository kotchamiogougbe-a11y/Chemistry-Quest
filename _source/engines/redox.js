// REDOX ENGINE 001 — logique pure pour les missions « Oxydoréduction ».
// Potentiels standard de réduction à 25 °C, en volts, par rapport à l'électrode standard à hydrogène :
// CRC Handbook of Chemistry and Physics, « Electrochemical Series » (P. Vanýsek). Seuls des couples vérifiés sont listés.
export const E0 = { agp: 0.7996, cu2p: 0.3419, hp: 0, fe2p: -0.447, zn2p: -0.7618 };   // ion (forme oxydée) → E°(ion/métal ou H⁺/H₂)
export const FARADAY = 96485.33212;   // C/mol, valeur exacte depuis 2019 (F = N_A × e)
// le métal M réagit-il avec l'ion X (oxydant) ? Oui si le couple de l'ion a le potentiel le plus élevé (« règle du gamma »).
export const reacts = (metalIon, oxidantIon) => E0[oxidantIon] > E0[metalIon];
export const emf = (cathodeIon, anodeIon) => E0[cathodeIon] - E0[anodeIon];   // force électromotrice standard d'une pile
export const depositMass = (nE, z, M) => (nE / z) * M;                         // masse de métal déposé par nE moles d'électrons
export const COUPLE = { agp: "Ag⁺/Ag", cu2p: "Cu²⁺/Cu", hp: "H⁺/H₂", fe2p: "Fe²⁺/Fe", zn2p: "Zn²⁺/Zn" };
