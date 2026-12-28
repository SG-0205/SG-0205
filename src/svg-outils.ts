/*
  Ce que les deux graphiques partagent : arrondi, échappement, papier millimétré, police.
  Un SVG affiché par <img> ne charge rien d'externe : ni lien, ni police, ni script.
*/
import type { Couleurs } from './palette.ts';

export const POLICE = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";

/** Deux décimales au plus, sans zéros inutiles : la sortie reste identique d'une production à l'autre. */
export function r(n: number): string {
  return String(Number(n.toFixed(2)));
}

export function echapper(texte: string): string {
  return texte.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Fond plein cadre, et trame millimétrée (8 px à 12 %, 40 px à 26 %) sur la zone donnée. */
export function papierMillimetre(
  c: Couleurs,
  cadre: { largeur: number; hauteur: number },
  zone: { x: number; y: number; largeur: number; hauteur: number },
): string {
  const motif = (id: string, pas: number, opacite: string) =>
    `<pattern id="${id}" x="${zone.x}" y="${zone.y}" width="${pas}" height="${pas}" patternUnits="userSpaceOnUse">` +
    `<path d="M${pas} 0V${pas}H0" fill="none" stroke="${c.trame}" stroke-opacity="${opacite}"/></pattern>`;
  return [
    `<defs>${motif('trame-8', 8, '.12')}${motif('trame-40', 40, '.26')}</defs>`,
    `<rect width="${cadre.largeur}" height="${cadre.hauteur}" fill="${c.papier}"/>`,
    `<rect x="${zone.x}" y="${zone.y}" width="${zone.largeur}" height="${zone.hauteur}" fill="url(#trame-8)"/>`,
    `<rect x="${zone.x}" y="${zone.y}" width="${zone.largeur}" height="${zone.hauteur}" fill="url(#trame-40)"/>`,
  ].join('\n');
}
