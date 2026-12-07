/**
 * « IB Signature en chiffres », sur la page des propriétaires (lot SEO du
 * 7 décembre 2026). Un seul endroit à mettre à jour : les valeurs et leur date.
 *
 * Valeurs au 30 septembre 2026, à confirmer par Amine.
 */

/** La date des chiffres, au format AAAA-MM-JJ. */
export const CHIFFRES_DU = '2026-09-30';

/** Les valeurs elles-mêmes. Tout le reste (chiffres affichés, durée moyenne, guide) s'en déduit. */
/* Réservations et nuitées : tableau de bord d'Amine (7 décembre 2026). Nationalités
   et part des longs séjours : relevé du 30 septembre 2026. */
export const VALEURS = { reservations: 933, nuitees: 6219, nationalites: 62, pctLong: 30 } as const;

const nombre = (n: number, l: 'fr' | 'en') => new Intl.NumberFormat(l === 'en' ? 'en-GB' : 'fr-FR').format(n).replace(/[\u202f\u00a0]/g, ' ');

/** La durée moyenne d'un séjour, nuitées / réservations, à une décimale : « 6,7 » / "6.7". */
export function dureeMoyenne(l: 'fr' | 'en'): string {
  return new Intl.NumberFormat(l === 'en' ? 'en-GB' : 'fr-FR', { maximumFractionDigits: 1 }).format(VALEURS.nuitees / VALEURS.reservations);
}

/** Le nombre de nuitées, écrit : « 6 219 » / "6,219". */
export function nuitees(l: 'fr' | 'en'): string {
  return nombre(VALEURS.nuitees, l);
}

/** « 30 % » / "30%". */
export function pourcentLong(l: 'fr' | 'en'): string {
  return l === 'en' ? `${VALEURS.pctLong}%` : `${VALEURS.pctLong} %`;
}

export type Chiffre = { valeur: { fr: string; en: string }; fr: string; en: string };

export const CHIFFRES: Chiffre[] = [
  { valeur: { fr: nombre(VALEURS.reservations, 'fr'), en: nombre(VALEURS.reservations, 'en') }, fr: 'réservations gérées', en: 'bookings managed' },
  { valeur: { fr: nombre(VALEURS.nuitees, 'fr'), en: nombre(VALEURS.nuitees, 'en') }, fr: 'nuitées', en: 'nights' },
  { valeur: { fr: nombre(VALEURS.nationalites, 'fr'), en: nombre(VALEURS.nationalites, 'en') }, fr: 'nationalités de voyageurs', en: 'guest nationalities' },
  { valeur: { fr: pourcentLong('fr'), en: pourcentLong('en') }, fr: 'des nuitées en séjours de 28 nuits et plus', en: 'of nights from stays of 28 nights or more' },
];

/** « Chiffres au 30 septembre 2026. » / "Figures as of 30 September 2026." */
export function dateDesChiffres(langue: 'fr' | 'en'): string {
  const d = new Date(`${CHIFFRES_DU}T12:00:00Z`);
  const jour = new Intl.DateTimeFormat(langue === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(d)
    .replace(/^1 /, langue === 'en' ? '1 ' : '1er ');
  return langue === 'en' ? `Figures as of ${jour}.` : `Chiffres au ${jour}.`;
}
