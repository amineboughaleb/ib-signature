import { headers } from 'next/headers';

/**
 * Les robots des formulaires d'audit et de contact (7 décembre 2026).
 *
 * Des dizaines de « demandes d'audit » arrivaient chaque jour avec un lien dans
 * le champ Nom (« Sofia_ruby sent a message: https://share.google/… ») : un
 * robot qui remplit tous les formulaires qu'il trouve, pour faire cliquer sur
 * son lien. Le site les enregistrait et les envoyait par courriel comme de
 * vraies demandes.
 *
 * Quatre filtres, qu'un visiteur ne voit pas :
 * - un champ piège, caché aux humains, que les robots remplissent ;
 * - une durée minimale entre l'ouverture du formulaire et l'envoi, mesurée par
 *   le navigateur (un robot qui poste directement n'en envoie aucune) ;
 * - pas de lien dans les champs courts (nom, téléphone, ville), pas plus de
 *   deux liens dans le message ;
 * - au plus quelques envois par adresse IP et par quart d'heure.
 *
 * Un envoi écarté reçoit le même remerciement qu'un vrai : rien n'est
 * enregistré, aucun courriel ne part, et le robot n'apprend pas ce qui l'a
 * trahi. La raison est notée dans les journaux du serveur, sans les données
 * du formulaire.
 */

export const CHAMP_PIEGE = 'site_web';
export const CHAMP_DUREE = 'duree';

/** Moins de trois secondes entre l'ouverture et l'envoi : ce n'est pas quelqu'un qui tape. */
const DUREE_MIN_MS = 3000;
/** Au plus trois envois par adresse et par formulaire, sur un quart d'heure. */
const ENVOIS_MAX = 3;
const FENETRE_MS = 15 * 60_000;

const LIEN = /(?:https?:\/\/|www\.|share\.google|bit\.ly|t\.me\/|\b[a-z0-9-]+\.(?:com|net|org|info|biz|io|me|ly|xyz|top|site|online|link|click|ru|cn|google)\b)/gi;

export function nombreDeLiens(texte: string): number {
  return (String(texte || '').match(LIEN) || []).length;
}

const envois = new Map<string, number[]>();

function cadenceDepassee(cle: string, maintenant = Date.now()): boolean {
  const recents = (envois.get(cle) || []).filter((t) => maintenant - t < FENETRE_MS);
  recents.push(maintenant);
  envois.set(cle, recents);
  /* Ménage : la table ne garde que les adresses vues récemment. */
  if (envois.size > 5000) {
    for (const [k, v] of envois) if (!v.some((t) => maintenant - t < FENETRE_MS)) envois.delete(k);
  }
  return recents.length > ENVOIS_MAX;
}

async function ipVisiteur(): Promise<string> {
  try {
    const h = await headers();
    return (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || '';
  } catch {
    return '';
  }
}

/**
 * La raison d'écarter cet envoi, ou `null` s'il a tout d'un humain.
 * `courts` : les champs où un lien n'a rien à faire ; `long` : le message.
 */
export async function raisonRobot(
  formulaire: 'audit' | 'contact',
  form: FormData,
  champs: { courts: string[]; long?: string }
): Promise<string | null> {
  let raison: string | null = null;
  if (String(form.get(CHAMP_PIEGE) || '').trim()) raison = 'champ piège rempli';
  else {
    const duree = Number(String(form.get(CHAMP_DUREE) || ''));
    if (!Number.isFinite(duree) || duree < DUREE_MIN_MS) raison = 'envoyé trop vite, ou sans navigateur';
    else if (champs.courts.some((v) => nombreDeLiens(v) > 0)) raison = 'lien dans un champ court';
    else if (nombreDeLiens(champs.long || '') > 2) raison = 'trop de liens dans le message';
  }
  const ip = await ipVisiteur();
  if (!raison && ip && cadenceDepassee(`${formulaire}:${ip}`)) raison = 'trop d’envois depuis la même adresse';
  if (raison) console.warn(`[antispam] ${formulaire} écarté : ${raison}`);
  return raison;
}
