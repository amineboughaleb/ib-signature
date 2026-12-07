/**
 * « IB Signature en chiffres », sur la page des propriétaires (lot SEO du
 * 7 décembre 2026). Un seul endroit à mettre à jour : les valeurs et leur date.
 *
 * Valeurs au 30 septembre 2026, à confirmer par Amine.
 */

/** La date des chiffres, au format AAAA-MM-JJ. */
export const CHIFFRES_DU = '2026-09-30';

export type Chiffre = { valeur: { fr: string; en: string }; fr: string; en: string };

export const CHIFFRES: Chiffre[] = [
  { valeur: { fr: '797', en: '797' }, fr: 'réservations gérées', en: 'bookings managed' },
  { valeur: { fr: '5 879', en: '5,879' }, fr: 'nuitées', en: 'nights' },
  { valeur: { fr: '62', en: '62' }, fr: 'nationalités de voyageurs', en: 'guest nationalities' },
  { valeur: { fr: '30 %', en: '30%' }, fr: 'des nuitées en séjours de 28 nuits et plus', en: 'of nights from stays of 28 nights or more' },
];

/** « Chiffres au 30 septembre 2026. » / "Figures as of 30 September 2026." */
export function dateDesChiffres(langue: 'fr' | 'en'): string {
  const d = new Date(`${CHIFFRES_DU}T12:00:00Z`);
  const jour = new Intl.DateTimeFormat(langue === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(d)
    .replace(/^1 /, langue === 'en' ? '1 ' : '1er ');
  return langue === 'en' ? `Figures as of ${jour}.` : `Chiffres au ${jour}.`;
}
