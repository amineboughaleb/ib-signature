import { ecrireReglages, reglages } from './db';
import { envoyer } from './mail';
import { MARQUE } from './marque';
import type { Taux } from './devises';

/**
 * Les taux de change d'affichage (lot du 23 décembre 2026), relevés une fois
 * par jour par le serveur. Le navigateur du visiteur n'appelle aucun service.
 *
 * Source : l'accès libre d'ExchangeRate-API (sans clé, une publication par
 * jour). Ses conditions demandent un lien d'attribution sur les pages qui
 * montrent des montants convertis : il est dans le pied de page.
 *
 * Trois règles, reprises telles quelles du site de location au mois :
 *
 * 1. **Un service tombé ne fait jamais disparaître un prix.** En cas d'échec,
 *    rien n'est écrit : le dernier taux connu reste en place, et l'échec se lit
 *    dans l'administration (page Paiement).
 * 2. **Un saut de plus de 5 % en une journée est refusé.** Une telle variation
 *    du dirham ou du dollar face à l'euro dit une donnée fausse plutôt qu'un
 *    marché. La maison reçoit un courriel.
 * 3. **La conversion reste un affichage.** Le devis et le paiement sont en
 *    euros, quel que soit le taux.
 *
 * Qui déclenche : l'ouverture d'une page publique, sans attendre la réponse.
 * Les délais ci-dessous font qu'un seul appel part par jour.
 */

const SOURCE = 'https://open.er-api.com/v6/latest/EUR';
export const SOURCE_CHANGE_NOM = 'ExchangeRate-API';
export const SOURCE_CHANGE_LIEN = 'https://www.exchangerate-api.com';

/** Une réussite vaut pour 20 heures : la source ne publie qu'une fois par jour. */
const VALIDITE_MS = 20 * 3600 * 1000;
/** Après un échec, on retente au plus une fois par heure. */
const REESSAI_MS = 3600 * 1000;
const ECART_MAX = 0.05;
/** Bornes de vraisemblance, en unités pour un euro. */
const BORNES: Record<'MAD' | 'USD', [number, number]> = { MAD: [8, 15], USD: [0.7, 1.6] };

export type ResultatChange =
  | { statut: 'recent' }
  | { statut: 'mis-a-jour'; mad: number; usd: number }
  | { statut: 'ecart'; detail: string }
  | { statut: 'erreur'; detail: string };

/** Les taux en place, en unités pour un euro ; 0 quand un taux n'a jamais été relevé. */
export function tauxEnPlace(r: Record<string, string> = reglages()): Taux {
  return { EUR: 1, MAD: Number(r.change_mad) || 0, USD: Number(r.change_usd) || 0 };
}

let enCours: Promise<ResultatChange> | null = null;

export function rafraichirChange(): Promise<ResultatChange> {
  if (enCours) return enCours;
  enCours = executer().finally(() => {
    enCours = null;
  });
  return enCours;
}

/** Pour le rendu d'une page publique : sans attendre, sans jamais lever. */
export function declencherChange(): void {
  if (process.env.NEXT_PHASE === 'phase-production-build') return;
  try {
    if (!aFaire(reglages())) return;
    rafraichirChange().catch(() => {});
  } catch {
    /* Une base injoignable n'a pas à coûter la page. */
  }
}

function aFaire(r: Record<string, string>): boolean {
  const maintenant = Date.now();
  if (maintenant - (Date.parse(r.change_maj_le || '') || 0) < VALIDITE_MS) return false;
  if (maintenant - (Date.parse(r.change_essai_le || '') || 0) < REESSAI_MS) return false;
  return true;
}

const arrondi = (n: number) => Math.round(n * 10000) / 10000;

async function executer(): Promise<ResultatChange> {
  const r = reglages();
  if (!aFaire(r)) return { statut: 'recent' };
  ecrireReglages({ change_essai_le: new Date().toISOString() });

  let json: any;
  try {
    const rep = await fetch(process.env.CHANGE_URL || SOURCE, {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
      headers: { Accept: 'application/json' },
    });
    if (!rep.ok) throw new Error(`réponse HTTP ${rep.status}`);
    json = await rep.json();
  } catch (e: any) {
    return echec(`source injoignable (${String(e?.message || e).slice(0, 120)})`);
  }
  if (json?.result !== 'success' || !json?.rates) return echec('réponse inattendue de la source');

  const nouveaux = { MAD: 0, USD: 0 };
  for (const d of ['MAD', 'USD'] as const) {
    const v = arrondi(Number(json.rates[d]));
    if (!(v > 0)) return echec(`taux ${d} absent de la réponse`);
    const [min, max] = BORNES[d];
    if (v < min || v > max) return echec(`taux ${d} invraisemblable (1 EUR = ${v} ${d})`);
    nouveaux[d] = v;
  }

  const actuels = { MAD: Number(r.change_mad) || 0, USD: Number(r.change_usd) || 0 };
  const sauts = (['MAD', 'USD'] as const)
    .filter((d) => actuels[d] > 0 && Math.abs(nouveaux[d] / actuels[d] - 1) > ECART_MAX)
    .map((d) => `1 EUR passerait de ${actuels[d]} à ${nouveaux[d]} ${d}`);
  if (sauts.length) {
    const detail = `écart de plus de 5 % refusé : ${sauts.join(', ')}`;
    ecrireReglages({ change_erreur: detail });
    await alerter(r, detail);
    return { statut: 'ecart', detail };
  }

  ecrireReglages({
    change_mad: String(nouveaux.MAD),
    change_usd: String(nouveaux.USD),
    change_maj_le: new Date().toISOString(),
    change_erreur: '',
  });
  return { statut: 'mis-a-jour', mad: nouveaux.MAD, usd: nouveaux.USD };
}

function echec(detail: string): ResultatChange {
  ecrireReglages({ change_erreur: detail });
  return { statut: 'erreur', detail };
}

/** Un courriel par jour au plus : le refus se répète à chaque essai. */
async function alerter(r: Record<string, string>, detail: string) {
  const jour = new Date().toISOString().slice(0, 10);
  if (r.change_alerte_le === jour) return;
  ecrireReglages({ change_alerte_le: jour });
  try {
    await envoyer({
      to: process.env.AUDIT_TO || MARQUE.courriel,
      subject: '[IB Signature] Taux de change : mise à jour refusée',
      html: `<p>La mise à jour automatique des taux de change d'affichage a été refusée : ${detail}.</p><p>Les taux en place restent affichés. Les prix, le devis et le paiement en euros ne changent pas.</p>`,
    });
  } catch {
    /* L'échec du courriel ne change rien aux taux. */
  }
}
