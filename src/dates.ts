/*
  Dates du relevé. Un jour s'écrit « AAAA-MM-JJ » et c'est toujours un jour à Paris.
  Les calculs sur ces jours se font en UTC à midi, pour ne jamais glisser d'un jour.
*/

const JOUR_PARIS = new Intl.DateTimeFormat('fr-CA', {
  timeZone: 'Europe/Paris',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const MOIS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
] as const;

/** Le jour qu'il est à Paris à cet instant (« 2026-12-22T23:30:00Z » → « 2026-12-23 »). */
export function jourDeParis(instantIso: string): string {
  return JOUR_PARIS.format(new Date(instantIso));
}

function aMidi(date: string): Date {
  return new Date(`${date}T12:00:00Z`);
}

export function ajouterJours(date: string, n: number): string {
  const d = aMidi(date);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Nombre de jours de « de » à « a » (0 si c'est le même jour). */
export function ecartEnJours(de: string, a: string): number {
  return Math.round((aMidi(a).getTime() - aMidi(de).getTime()) / 86_400_000);
}

/** Jour de la semaine, lundi = 0. */
export function jourDeSemaine(date: string): number {
  return (aMidi(date).getUTCDay() + 6) % 7;
}

/** « 2026-12-01 » → « 1er décembre 2026 ». */
export function enFrancais(date: string): string {
  const [annee, mois, jour] = date.split('-').map(Number);
  return `${jour === 1 ? '1er' : jour} ${MOIS[mois - 1]} ${annee}`;
}

/** 1104 → « 1 104 », avec une espace fine insécable. */
export function nombre(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
}
