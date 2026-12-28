/* Noyau et radioactivité — calculs purs. */
import { U_MEV, MEV_J } from "./constants.js";

/** Énergie (MeV) → masse (u) : Δm = E / (931,494 MeV/u). */
export const mevToU = (mev) => mev / U_MEV;
/** Masse (u) → énergie (MeV). */
export const uToMev = (u) => u * U_MEV;
/** MeV → joules. */
export const mevToJ = (mev) => mev * MEV_J;
/** Fraction restante après une durée t, pour une demi-vie T (mêmes unités) : N/N0 = 2^(−t/T). */
export const remainingFraction = (t, halfLife) => Math.pow(2, -t / halfLife);
/** Constante radioactive λ = ln 2 / T. */
export const decayConstant = (halfLife) => Math.LN2 / halfLife;
