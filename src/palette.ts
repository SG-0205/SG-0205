/*
  Couleurs des graphiques, reprises du site (src/styles/tokens.css pour le clair,
  identité « marchés » de identites.css pour le sombre).
*/
import type { Etiquette } from './activite.ts';

export type Theme = 'clair' | 'sombre';

export const NOMS: Record<Etiquette, string> = {
  scoring: 'Scoring de crédit',
  lootely: 'Lootely',
  moteur: 'Moteur de marché',
  hypertracker: 'HyperTracker',
  outils: 'Outils',
  '42': 'École 42',
};

export type Couleurs = {
  papier: string;
  encre: string;
  encre2: string;
  filet: string;
  trame: string;
  trait: string;
  projets: Record<Etiquette, string>;
};

export const PALETTE: Record<Theme, Couleurs> = {
  clair: {
    papier: '#F7F9FC',
    encre: '#17216B',
    encre2: '#4A5490',
    filet: '#CBD1E6',
    trame: '#F26B3A',
    trait: '#F0481E',
    projets: {
      scoring: '#2B8A3E',
      lootely: '#C48A14',
      moteur: '#17216B',
      hypertracker: '#F0481E',
      outils: '#0A8794',
      '42': '#8E97BF',
    },
  },
  sombre: {
    papier: '#0B101C',
    encre: '#E8ECF6',
    encre2: '#9AA5BF',
    filet: '#2A3448',
    trame: '#FF8A1F',
    trait: '#FF8A1F',
    projets: {
      scoring: '#5CC97A',
      lootely: '#E6B04A',
      moteur: '#8FB3FF',
      hypertracker: '#FF8A64',
      outils: '#3FC6D1',
      '42': '#A9B1DA',
    },
  },
};
