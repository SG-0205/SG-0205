/*
  L'activité : un jour, des commits par projet. Trois sources fusionnées :
  le socle repris du site (figé au 22 décembre 2026), le relevé GitHub et le relevé local du moteur.
*/
import { ajouterJours, jourDeSemaine } from './dates.ts';

export const ETIQUETTES = ['scoring', 'lootely', 'moteur', 'hypertracker', 'outils', '42'] as const;
export type Etiquette = (typeof ETIQUETTES)[number];
export type Jour = { date: string } & Partial<Record<Etiquette, number>>;

/** Premier jour du tracé. */
export const DEBUT = '2024-09-02';
/** Dernier jour du socle. Les relevés ne comptent qu'après. */
export const FIN_SOCLE = '2026-12-22';

export type Bilan = {
  jours: number;
  commits: number;
  parProjet: Record<Etiquette, { jours: number; commits: number }>;
  record: { date: string; commits: number };
};

/** Commits d'un jour, tous projets confondus. */
export function total(jour: Jour): number {
  let somme = 0;
  for (const e of ETIQUETTES) somme += jour[e] ?? 0;
  return somme;
}

/** Additionne des jours par clé (la clé d'un jour est donnée par « cle »), triés par date. */
function regrouper(jours: Jour[], cle: (date: string) => string): Jour[] {
  const parDate = new Map<string, Jour>();
  for (const jour of jours) {
    const date = cle(jour.date);
    const cumul = parDate.get(date) ?? { date };
    for (const e of ETIQUETTES) {
      const n = jour[e] ?? 0;
      if (n > 0) cumul[e] = (cumul[e] ?? 0) + n;
    }
    parDate.set(date, cumul);
  }
  return [...parDate.values()].filter((j) => total(j) > 0).sort((a, b) => a.date.localeCompare(b.date));
}

/** Le socle fait foi jusqu'à FIN_SOCLE ; les relevés ne comptent qu'ensuite. */
export function fusionner(socle: Jour[], github: Jour[], moteur: Jour[]): Jour[] {
  const apres = (j: Jour) => j.date > FIN_SOCLE;
  return regrouper(
    [...socle.filter((j) => !apres(j)), ...github.filter(apres), ...moteur.filter(apres)],
    (date) => date,
  );
}

export function bilan(jours: Jour[]): Bilan {
  const parProjet = Object.fromEntries(ETIQUETTES.map((e) => [e, { jours: 0, commits: 0 }])) as Bilan['parProjet'];
  let nbJours = 0;
  let commits = 0;
  let record = { date: '', commits: 0 };
  for (const jour of jours) {
    const n = total(jour);
    if (n === 0) continue;
    nbJours += 1;
    commits += n;
    if (n > record.commits) record = { date: jour.date, commits: n };
    for (const e of ETIQUETTES) {
      const c = jour[e] ?? 0;
      if (c > 0) {
        parProjet[e].jours += 1;
        parProjet[e].commits += c;
      }
    }
  }
  return { jours: nbJours, commits, parProjet, record };
}

/** Les « nbJours » derniers jours, « jusquAu » compris : jours codés et projets par commits décroissants. */
export function recents(jours: Jour[], jusquAu: string, nbJours = 30): { jours: number; projets: Etiquette[] } {
  const depuis = ajouterJours(jusquAu, -(nbJours - 1));
  const b = bilan(jours.filter((j) => j.date >= depuis && j.date <= jusquAu));
  const projets = ETIQUETTES.filter((e) => b.parProjet[e].commits > 0).sort(
    (x, y) => b.parProjet[y].commits - b.parProjet[x].commits,
  );
  return { jours: b.jours, projets };
}

/** Une entrée par semaine codée, datée de son lundi. */
export function parSemaine(jours: Jour[]): Jour[] {
  return regrouper(jours, (date) => ajouterJours(date, -jourDeSemaine(date)));
}
