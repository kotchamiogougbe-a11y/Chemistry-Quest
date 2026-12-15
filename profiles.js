/* Profils d'expérience et récompenses facultatives (Consolidation 003, option D) : calcul pur, sans affichage ni stockage.
   Les profils partagent le même socle scientifique : ils ne changent que la présentation et les éléments ludiques.
   Règles éthiques : les gemmes viennent seulement des paliers d'exploits (compréhension, exploration, défis réussis),
   jamais du temps passé, des clics ou des connexions ; aucune pénalité d'absence ; aucun classement ; rien n'est achetable. */

export const PROFILES = [
  { id: "science", rewards: false, gems: false, available: true },
  { id: "pedago", rewards: true, gems: false, available: true },
  { id: "quest", rewards: true, gems: true, available: true },
  { id: "teacher", rewards: false, gems: false, available: true },
  { id: "immersive", rewards: true, gems: true, available: false },   // application à part (Chemistry Quest Immersive), en préparation
];
export const PROFILE_DEFAULT = "pedago";
const byId = new Map(PROFILES.map((p) => [p.id, p]));
// profil enregistré, ou le profil par défaut si la valeur est absente, inconnue ou pas encore disponible
export const profileOf = (stored) => { const p = byId.get(stored); return p && p.available ? p.id : PROFILE_DEFAULT; };
// récompenses actives : choix explicite de l'utilisateur ("on" / "off"), sinon la valeur par défaut du profil
export const rewardsOn = (profile, stored) => (stored === "on" ? true : stored === "off" ? false : byId.get(profileOf(profile)).rewards);
export const gemsOn = (profile, stored) => rewardsOn(profile, stored) && byId.get(profileOf(profile)).gems;
// gemmes de savoir : une par palier d'exploit atteint (list = computeExploits(...)), plus une par mission terminée (mode Quest)
export const gemsFrom = (list, missions = 0) => (Array.isArray(list) ? list.reduce((s, e) => s + (e.known === false ? 0 : Math.max(0, e.level | 0)), 0) : 0) + Math.max(0, missions | 0);
// mesures interdites comme source de récompense
export const FORBIDDEN_METRICS = ["time", "seconds", "minutes", "clicks", "taps", "sessions", "logins", "streak", "days"];
