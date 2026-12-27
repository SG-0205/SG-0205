/*
  Relevé des commits par l'API REST de GitHub, en lecture seule.
  Ce fichier n'écrit rien sur la console et ses erreurs ne portent ni adresse ni nom de dépôt :
  les journaux de l'Action sont publics.
*/
import type { Etiquette, Jour } from './activite.ts';
import { ajouterJours, jourDeParis } from './dates.ts';
import { etiquetteDe, type Table } from './etiquettes.ts';

export type Requete = (url: string, init: { headers: Record<string, string> }) => Promise<Response>;

const API = 'https://api.github.com';

type Depot = { name: string; full_name: string; fork: boolean; pushed_at: string | null };
type Commit = { commit: { author: { date: string } | null }; parents: unknown[] };

/** Adresse de la page suivante, lue dans l'en-tête Link. */
function pageSuivante(reponse: Response): string | null {
  const lien = reponse.headers.get('link') ?? '';
  return /<([^>]+)>;\s*rel="next"/.exec(lien)?.[1] ?? null;
}

/**
 * Commits de « login » dans ses dépôts, par jour de Paris et par étiquette, à partir du jour « depuis ».
 * Ne compte que la branche par défaut de chaque dépôt, hors commits de fusion.
 */
export async function releverGithub(o: {
  jeton: string;
  login: string;
  depuis: string;
  table: Table;
  requete?: Requete;
}): Promise<Jour[]> {
  const requete = o.requete ?? ((url, init) => fetch(url, init));
  const headers = {
    Authorization: `Bearer ${o.jeton}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'releve-profil',
  };

  /** Toutes les pages d'une liste. « vide » : statut qui signifie une liste vide plutôt qu'une erreur. */
  async function toutesLesPages<T>(premiere: string, vide?: number): Promise<T[]> {
    const elements: T[] = [];
    let url: string | null = premiere;
    while (url) {
      const reponse: Response = await requete(url, { headers });
      if (reponse.status === vide) return elements;
      if (!reponse.ok) throw new Error(`GitHub a répondu ${reponse.status}`);
      elements.push(...((await reponse.json()) as T[]));
      url = pageSuivante(reponse);
    }
    return elements;
  }

  // La veille, à minuit UTC : couvre le début du jour « depuis » à Paris, été comme hiver.
  const veille = ajouterJours(o.depuis, -1);
  const depots = await toutesLesPages<Depot>(`${API}/user/repos?affiliation=owner&per_page=100`);

  const parDate = new Map<string, Jour>();
  for (const depot of depots) {
    if (depot.fork) continue;
    const etiquette: Etiquette | null = etiquetteDe(depot.name, o.table);
    if (etiquette === null) continue;
    if (!depot.pushed_at || depot.pushed_at.slice(0, 10) < veille) continue;

    // 409 : dépôt sans aucun commit.
    const commits = await toutesLesPages<Commit>(
      `${API}/repos/${depot.full_name}/commits?author=${encodeURIComponent(o.login)}&since=${veille}T00:00:00Z&per_page=100`,
      409,
    );
    for (const c of commits) {
      if (c.parents.length >= 2 || !c.commit.author) continue;
      const date = jourDeParis(c.commit.author.date);
      if (date < o.depuis) continue;
      const jour = parDate.get(date) ?? { date };
      jour[etiquette] = (jour[etiquette] ?? 0) + 1;
      parDate.set(date, jour);
    }
  }
  return [...parDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}
