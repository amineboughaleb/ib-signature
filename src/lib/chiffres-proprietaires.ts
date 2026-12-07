/**
 * Les proportions citées dans la page conciergerie Casablanca et le guide
 * (lots du 7 décembre 2026). La section « IB Signature en chiffres » de la
 * page propriétaires est retirée : aucun chiffre d'activité sur le site.
 *
 * Seulement des proportions, jamais de volumes : ni nombre de réservations ni
 * nombre de nuitées (décision d'Amine, 7 décembre 2026). Ce fichier est dans
 * un dépôt public : les volumes n'y sont pas non plus.
 */

/** La date des chiffres, au format AAAA-MM-JJ. */
export const CHIFFRES_DU = '2026-09-30';

/** Les proportions publiées. */
export const VALEURS = { nationalites: 62, pctLong: 30, dureeMoyenne: 6.7 } as const;

/** La durée moyenne d'un séjour : « 6,7 » / "6.7". */
export function dureeMoyenne(l: 'fr' | 'en'): string {
  return new Intl.NumberFormat(l === 'en' ? 'en-GB' : 'fr-FR', { maximumFractionDigits: 1 }).format(VALEURS.dureeMoyenne);
}

/** « 30 % » / "30%". */
export function pourcentLong(l: 'fr' | 'en'): string {
  return l === 'en' ? `${VALEURS.pctLong}%` : `${VALEURS.pctLong} %`;
}

/** « Chiffres au 30 septembre 2026. » / "Figures as of 30 September 2026." */
export function dateDesChiffres(langue: 'fr' | 'en'): string {
  const d = new Date(`${CHIFFRES_DU}T12:00:00Z`);
  const jour = new Intl.DateTimeFormat(langue === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(d)
    .replace(/^1 /, langue === 'en' ? '1 ' : '1er ');
  return langue === 'en' ? `Figures as of ${jour}.` : `Chiffres au ${jour}.`;
}
