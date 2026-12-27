/*
  À quel projet rattacher un dépôt. La table des dépôts privés vit dans le secret TABLE_PROJETS :
  aucun nom de dépôt privé n'est écrit ici, ni dans un message d'erreur (les journaux de l'Action sont publics).
*/
import { ETIQUETTES, type Etiquette } from './activite.ts';

/** Nom du dépôt → étiquette, ou null pour l'écarter du relevé. */
export type Table = Record<string, Etiquette | null>;

/** Dépôts publics uniquement. */
export const TABLE_PUBLIQUE: Table = {
  libft: '42',
  ft_printf: '42',
  push_swap: '42',
  minitalk: '42',
  pipex: '42',
  fractol: '42',
  Philosophers: '42',
  minishell: '42',
  cub3d: '42',
  'CPP-42': '42',
  inception_42: '42',
  ft_irc: '42',
  bsq42: '42',
  gameOfLife42: '42',
  // Le dépôt de profil lui-même : ses commits ne sont pas du travail à compter.
  'SG-0205': null,
};

export function lireTable(json: string | undefined): Table {
  if (!json?.trim()) throw new Error('TABLE_PROJETS absente');
  let lue: unknown;
  try {
    lue = JSON.parse(json);
  } catch {
    throw new Error('TABLE_PROJETS illisible');
  }
  if (typeof lue !== 'object' || lue === null || Array.isArray(lue)) throw new Error('TABLE_PROJETS illisible');
  for (const valeur of Object.values(lue)) {
    if (valeur !== null && !(ETIQUETTES as readonly unknown[]).includes(valeur)) {
      throw new Error('TABLE_PROJETS : étiquette inconnue');
    }
  }
  return lue as Table;
}

/** La table secrète l'emporte sur la publique ; un dépôt inconnu des deux est rangé dans « outils ». */
export function etiquetteDe(depot: string, table: Table): Etiquette | null {
  if (Object.hasOwn(table, depot)) return table[depot];
  if (Object.hasOwn(TABLE_PUBLIQUE, depot)) return TABLE_PUBLIQUE[depot];
  return 'outils';
}
