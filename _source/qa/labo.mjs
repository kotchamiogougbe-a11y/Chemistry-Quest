// Ouvrir un laboratoire d'Expérimenter, quelle que soit la largeur d'écran (A1, version 0.99.54) :
// - téléphone : bouton « Laboratoires », puis le laboratoire dans le volet ;
// - grand écran : famille, puis (pour la chimie) groupe et laboratoire, comme avant.
export const CHEM = {
  struct: ["mv", "lw", "vs", "po", "fm", "cb", "iso"],
  rx: ["eq", "el", "sr", "th", "kin", "eqb", "ester", "redox"],
  sol: ["sep", "chr", "sol", "tit", "cond"],
  bio: ["aa", "pr3", "enz", "met", "na", "lp", "gl", "ma"],
  nat: ["cy", "geo", "mat"],
  app: ["apl", "det"],
};
export const TOP = ["path", "atom", "nuc", "inv", "table", "trend", "cmp", "spec", "zoom", "hist", "chem", "phase"];
export const ALL = ["path", "atom", "nuc", "inv", "table", "trend", "cmp", "spec", "zoom", "hist", ...Object.values(CHEM).flat().map((k) => "chem:" + k), "phase"];
export const phone = (p) => p.locator(".cq-lb-change").isVisible();

export async function pickLab(p, id) {
  if (id === "chem") id = "chem:" + CHEM.struct[0];
  if (await phone(p)) {
    await p.click(".cq-lb-change"); await p.waitForSelector(".cq-lc-card");
    await p.click(`.cq-lc-card [data-lab="${id}"]`); await p.waitForSelector(".cq-lc-card", { state: "detached" });
  } else if (id.startsWith("chem:")) {
    const k = id.slice(5), g = Object.keys(CHEM).find((x) => CHEM[x].includes(k));
    await p.click('.cq-lab-fams [data-lab="chem"]'); await p.waitForSelector(".cq-chem-grp");
    await p.click(`.cq-chem-g[data-grp="${g}"]`); await p.click(`.cq-chem-labs [data-lab="${id}"]`);
  } else await p.click(`.cq-lab-fams [data-lab="${id}"]`);
  await p.waitForFunction((id) => document.querySelector("[data-lb-cur]")?.dataset.lbCur === id, id);
}
