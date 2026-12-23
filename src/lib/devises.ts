/**
 * Les devises d'affichage (lot du 23 décembre 2026).
 *
 * Le visiteur choisit la devise dans laquelle il LIT les prix : euro (par
 * défaut), dirham ou dollar. Une préférence d'affichage, rien de plus : les
 * prix viennent de Lodgify en euros, le devis et le paiement restent en euros,
 * et les pages qui montrent un montant converti le disent.
 *
 * Les taux sont exprimés en unités pour un euro (EUR = 1). Un taux absent ne
 * fait jamais afficher un montant faux : le prix reste dans sa devise
 * d'origine.
 *
 * Module pur, lu par le serveur et par le navigateur.
 */

export const DEVISES = ['EUR', 'MAD', 'USD'] as const;
export type Devise = (typeof DEVISES)[number];
export const DEVISE_DEFAUT: Devise = 'EUR';
/** Le témoin de préférence : il ne contient que la devise, et n'identifie personne. */
export const TEMOIN_DEVISE = 'ibs_devise';

export type Taux = Record<string, number>;

export function estDevise(x: unknown): x is Devise {
  return typeof x === 'string' && (DEVISES as readonly string[]).includes(x);
}

/** La conversion, et ce qui a été réellement fait. */
export function convertir(
  montant: number,
  de: string,
  vers: string,
  taux: Taux
): { valeur: number; devise: string; converti: boolean } {
  const source = String(de || '').toUpperCase();
  if (!montant || !source || source === vers) return { valeur: montant, devise: source || vers, converti: false };
  const a = Number(taux[source]) || 0;
  const b = Number(taux[vers]) || 0;
  if (!a || !b) return { valeur: montant, devise: source, converti: false };
  return { valeur: Math.round((montant / a) * b), devise: vers, converti: true };
}

/** « 1 234 », « 1,234 » : sans décimale, l'espace fine remplacée par une espace simple. */
export function nombre(n: number, langue: string): string {
  return Math.round(n)
    .toLocaleString(langue === 'fr' ? 'fr-FR' : 'en-GB')
    .replace(/[\u202f\u00a0]/g, ' ');
}

/** « 530 MAD » : la forme des cartes et des fiches, dans les deux langues. */
export function prixEcrit(montant: number, de: string, vers: string, taux: Taux, langue: string): string {
  const c = convertir(montant, de, vers, taux);
  return `${nombre(c.valeur, langue)} ${c.devise}`;
}

/* ------------------------------------------------------------------ */
/* Les jetons : un prix dans une phrase écrite par le serveur          */
/* ------------------------------------------------------------------ */

const OUVRE = '⟦prix:';
const FERME = '⟧';

/** Un prix marqué dans un texte, que le navigateur écrira dans la devise choisie. */
export function jetonPrix(montant: number, devise: string): string {
  return `${OUVRE}${Math.round(Number(montant) || 0)}:${String(devise || '').toUpperCase()}${FERME}`;
}

export function aDesJetons(texte: string): boolean {
  return String(texte || '').includes(OUVRE);
}

/** Le texte avec ses prix écrits (« 530 MAD »). */
export function ecrireJetons(texte: string, vers: string, taux: Taux, langue: string): string {
  return String(texte || '').replace(/⟦prix:(\d+):([A-Z]{3})⟧/g, (_m, n, d) => prixEcrit(Number(n), d, vers, taux, langue));
}

/** Les montants d'un texte sont-ils convertis dans la devise choisie ? (pour la note « à titre indicatif ») */
export function jetonsConvertis(texte: string, vers: string, taux: Taux): boolean {
  return Array.from(String(texte || '').matchAll(/⟦prix:(\d+):([A-Z]{3})⟧/g)).some(
    (m) => convertir(Number(m[1]), m[2], vers, taux).converti
  );
}
