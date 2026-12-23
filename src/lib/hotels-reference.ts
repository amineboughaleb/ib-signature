/**
 * Des prix d'hôtels d'affaires, pour comparer (lot du 22 décembre 2026).
 *
 * Source : Google Hotels, hôtels 4 étoiles, prix affiché pour la nuit du
 * vendredi 22 au samedi 23 janvier 2027, relevé le 22 décembre 2026. À refaire
 * tous les trois mois, en changeant `HOTELS_RELEVE`.
 */

export const HOTELS_RELEVE = '2026-12-22';

export const HOTELS: { nom: string; quartier: string; nuit: number }[] = [
  { nom: 'Pestana Casablanca', quartier: 'Casablanca Finance City', nuit: 944 },
  { nom: 'Eurostars Casa Anfa', quartier: 'Casablanca Finance City', nuit: 885 },
  { nom: 'Radisson Hotel Casablanca Gauthier La Citadelle', quartier: 'Gauthier', nuit: 1180 },
];
