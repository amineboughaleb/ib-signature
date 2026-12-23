/**
 * Les temps de trajet mesurés (lot du 22 décembre 2026) : depuis les quartiers
 * où se trouvent nos appartements vers Casablanca Finance City, Casanearshore
 * et l'aéroport Mohammed V.
 *
 * Des mesures, datées : relevées sur Google Maps, trajet en voiture le plus
 * rapide, un mardi en fin de matinée. Une seule source pour le guide « Voyage
 * d'affaires » et les pages quartier. À refaire tous les trois mois, en
 * changeant `TRAJETS_RELEVE`.
 *
 * Module pur.
 */

export type Langue = 'fr' | 'en';
type Texte = Record<Langue, string>;

export const TRAJETS_RELEVE = '2026-12-22'; // mardi, entre 11 h et 12 h

export type Trajet = { min: number; km: number };
export type LigneTrajets = {
  /** Clé de quartier de `quartiers.ts`. */
  quartier: string;
  libelle: Texte;
  cfc: Trajet;
  casanearshore: Trajet;
  aeroport: Trajet;
};

export const LIGNES_TRAJETS: LigneTrajets[] = [
  { quartier: 'maarif-palmier-princesses', libelle: { fr: 'Maârif', en: 'Maarif' }, cfc: { min: 9, km: 2.8 }, casanearshore: { min: 13, km: 5.5 }, aeroport: { min: 29, km: 28.0 } },
  { quartier: 'maarif-palmier-princesses', libelle: { fr: 'Princesses', en: 'Princesses' }, cfc: { min: 8, km: 2.7 }, casanearshore: { min: 17, km: 7.1 }, aeroport: { min: 34, km: 29.7 } },
  { quartier: 'maarif-palmier-princesses', libelle: { fr: 'Palmier', en: 'Palmier' }, cfc: { min: 14, km: 4.1 }, casanearshore: { min: 18, km: 8.1 }, aeroport: { min: 35, km: 30.7 } },
  { quartier: 'racine', libelle: { fr: 'Racine', en: 'Racine' }, cfc: { min: 15, km: 4.2 }, casanearshore: { min: 20, km: 8.1 }, aeroport: { min: 36, km: 30.6 } },
  { quartier: 'triangle-d-or', libelle: { fr: "Triangle d'Or", en: "Triangle d'Or" }, cfc: { min: 15, km: 5.2 }, casanearshore: { min: 23, km: 9.4 }, aeroport: { min: 40, km: 31.9 } },
  { quartier: 'gauthier-centre', libelle: { fr: 'Gauthier', en: 'Gauthier' }, cfc: { min: 18, km: 5.5 }, casanearshore: { min: 21, km: 8.6 }, aeroport: { min: 38, km: 31.1 } },
];

/** Les quartiers qui ont au moins une ligne. */
export const QUARTIERS_AVEC_TRAJETS = Array.from(new Set(LIGNES_TRAJETS.map((l) => l.quartier)));

/** « 2,8 km » ; « 2.8 km ». Une décimale, toujours. */
export function km(n: number, langue: Langue): string {
  const s = (Math.round(n * 10) / 10).toFixed(1);
  return `${langue === 'fr' ? s.replace('.', ',') : s} km`;
}

/** « 9 min · 2,8 km ». */
export function celluleTrajet(t: Trajet, langue: Langue): string {
  return `${t.min} min · ${km(t.km, langue)}`;
}

/** « 22 décembre 2026 », « 22 December 2026 ». */
export function dateEnLettres(iso: string, langue: Langue): string {
  return new Intl.DateTimeFormat(langue === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`)
  );
}

export function sourceTrajets(langue: Langue): string {
  return langue === 'fr'
    ? `Temps en voiture par l'itinéraire le plus rapide, mesurés sur Google Maps le ${dateEnLettres(TRAJETS_RELEVE, 'fr')} en fin de matinée. Aux heures de pointe, prévoyez davantage.`
    : `Driving times on the fastest route, measured on Google Maps on ${dateEnLettres(TRAJETS_RELEVE, 'en')} in the late morning. Allow more time at rush hour.`;
}

export function colonnesTrajets(langue: Langue): string[] {
  return langue === 'fr'
    ? ['Depuis', 'Casablanca Finance City', 'Casanearshore (Sidi Maârouf)', 'Aéroport Mohammed V']
    : ['From', 'Casablanca Finance City', 'Casanearshore (Sidi Maarouf)', 'Mohammed V Airport'];
}

/** Les lignes du tableau, toutes ou celles de certains quartiers, déjà écrites. */
export function lignesTrajets(langue: Langue, quartiers?: string[]): string[][] {
  return LIGNES_TRAJETS.filter((l) => !quartiers || quartiers.includes(l.quartier)).map((l) => [
    l.libelle[langue],
    celluleTrajet(l.cfc, langue),
    celluleTrajet(l.casanearshore, langue),
    celluleTrajet(l.aeroport, langue),
  ]);
}
