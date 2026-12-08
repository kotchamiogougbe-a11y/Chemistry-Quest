/* Raies fortes de l'hydrogène (H I), toutes séries. Source : NIST, Handbook of Basic Atomic Spectroscopic Data
   (J. E. Sansonetti, W. C. Martin), tableau « Strong Lines of Hydrogen », https://physics.nist.gov/PhysRefData/Handbook/Tables/hydrogentable2.htm,
   consulté le 8 décembre 2026. Format : [longueur d'onde en Å, intensité relative, référence citée par le NIST].
   Section « vide » : ultraviolet (série de Lyman). Section « air » : au-dessus de 200 nm.
   Références du NIST : MK00a = P. Mohr et S. Kotochigova (2000, calculs) ; RCWM80 = Reader, Corliss, Wiese, Martin (1980).
   Les composantes fines de Lyman α, Balmer α et Balmer β sont données séparément ; les autres raies sont des multiplets non résolus. */
export const H_STRONG = {
  vac: [[926.2256, 15, "MK00a"], [930.7482, 20, "MK00a"], [937.8034, 30, "MK00a"], [949.7430, 50, "MK00a"], [972.5367, 100, "MK00a"],
        [1025.7222, 300, "MK00a"], [1215.66824, 1000, "MK00a"], [1215.67364, 500, "MK00a"]],
  air: [[3835.384, 5, "RCWM80"], [3889.049, 6, "RCWM80"], [3970.072, 8, "RCWM80"], [4101.74, 15, "RCWM80"], [4340.462, 30, "MK00a"],
        [4861.2786, 30, "MK00a"], [4861.2870, 10, "MK00a"], [4861.3615, 60, "MK00a"], [6562.7110, 90, "MK00a"], [6562.7248, 30, "MK00a"],
        [6562.8518, 180, "MK00a"], [9545.97, 5, "RCWM80"], [10049.4, 7, "RCWM80"], [10938.1, 12, "RCWM80"], [12818.07, 20, "MK00a"],
        [18751.01, 40, "MK00a"], [21655.3, 5, "RCWM80"], [26251.5, 8, "RCWM80"], [40511.6, 15, "RCWM80"], [46525.1, 4, "RCWM80"],
        [74578, 6, "RCWM80"], [123685, 3, "RCWM80"]],
};
