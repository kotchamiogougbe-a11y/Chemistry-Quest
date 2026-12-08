/* Raies fortes de l'hélium ionisé une fois (He II = He⁺, un seul électron). Source : NIST, Handbook of Basic Atomic
   Spectroscopic Data, « Strong Lines of Helium », https://physics.nist.gov/PhysRefData/Handbook/Tables/heliumtable2.htm,
   lignes « He II », consulté le 8 décembre 2026. Format : [longueur d'onde en Å, intensité relative, référence].
   GM65 = J. D. Garcia et J. E. Mack, J. Opt. Soc. Am. 55, 654 (1965) ; MK00b = P. Mohr et S. Kotochigova (2000, calculs).
   Note du NIST : plusieurs composantes fines plus faibles du multiplet à 4685 Å ont été omises. */
export const HE2_STRONG = {
  vac: [[231.4541, 15, "GM65"], [232.5842, 20, "GM65"], [234.3472, 30, "GM65"], [237.3307, 50, "GM65"], [243.0266, 100, "GM65"],
        [256.3166, 300, "MK00b"], [256.3177, 150, "MK00b"], [303.7804, 1000, "MK00b"], [303.7858, 500, "MK00b"],
        [958.70, 5, "GM65"], [972.11, 6, "GM65"], [992.36, 8, "GM65"], [1025.27, 15, "GM65"], [1084.94, 30, "GM65"],
        [1215.09, 35, "GM65"], [1215.17, 50, "GM65"], [1640.3321, 120, "MK00b"], [1640.3447, 50, "MK00b"], [1640.3750, 7, "MK00b"],
        [1640.3914, 25, "MK00b"], [1640.4742, 180, "MK00b"], [1640.4897, 25, "MK00b"], [1640.5326, 15, "MK00b"]],
  air: [[2385.40, 7, "GM65"], [2511.20, 9, "GM65"], [2733.30, 12, "GM65"], [3203.10, 15, "GM65"], [4685.3769, 4, "MK00b"],
        [4685.4072, 3, "MK00b"], [4685.7038, 15, "MK00b"], [4685.7044, 15, "MK00b"], [4685.8041, 12, "MK00b"], [5411.52, 5, "GM65"],
        [6560.10, 8, "GM65"], [10123.6, 15, "GM65"], [11626.4, 4, "GM65"], [18636.8, 6, "GM65"], [30908.5, 3, "GM65"]],
};
