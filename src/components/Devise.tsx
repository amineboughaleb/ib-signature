'use client';

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import {
  DEVISES,
  DEVISE_DEFAUT,
  TEMOIN_DEVISE,
  convertir,
  ecrireJetons,
  jetonsConvertis,
  prixEcrit,
  type Devise,
  type Taux,
} from '@/lib/devises';

/**
 * La devise d'affichage (lot du 23 décembre 2026).
 *
 * Le serveur lit la préférence dans le témoin et rend la page directement dans
 * la bonne devise ; le sélecteur la change sur place, sans recharger, et
 * l'enregistre pour les pages suivantes. Le témoin ne contient que la devise :
 * il n'identifie personne et ne relève pas du consentement.
 */

type Etat = { devise: Devise; taux: Taux; choisir: (d: Devise) => void };

const Contexte = createContext<Etat>({ devise: DEVISE_DEFAUT, taux: { EUR: 1 }, choisir: () => {} });

export function FournisseurDevise({ initiale, taux, children }: { initiale: Devise; taux: Taux; children: ReactNode }) {
  const [devise, setDevise] = useState<Devise>(initiale);
  const choisir = useCallback((d: Devise) => {
    setDevise(d);
    try {
      document.cookie = `${TEMOIN_DEVISE}=${d}; path=/; max-age=${365 * 24 * 3600}; samesite=lax`;
    } catch {
      /* Sans témoin, le choix vaut pour la page ouverte. */
    }
  }, []);
  return <Contexte.Provider value={{ devise, taux, choisir }}>{children}</Contexte.Provider>;
}

export function useDevise(): Etat {
  return useContext(Contexte);
}

/** Un montant, écrit dans la devise choisie : « 530 MAD ». */
export function Prix({ montant, devise, langue }: { montant: number; devise?: string; langue: string }) {
  const { devise: vers, taux } = useDevise();
  return <>{prixEcrit(montant, devise || 'EUR', vers, taux, langue)}</>;
}

/** Un texte écrit par le serveur, dont les prix marqués s'écrivent dans la devise choisie. */
export function TexteDevise({ texte, langue }: { texte: string; langue: string }) {
  const { devise, taux } = useDevise();
  return <>{ecrireJetons(texte, devise, taux, langue)}</>;
}

/**
 * La mention « à titre indicatif », seulement quand un montant affiché est
 * converti : en euros, rien ne s'affiche. `source` est la devise d'origine
 * des montants de la zone ; `textes` permet de la déduire de prix marqués.
 */
export function NoteDevise({
  langue,
  source = 'EUR',
  textes,
  className = 'small muted note-devise',
}: {
  langue: string;
  source?: string;
  textes?: string[];
  className?: string;
}) {
  const { devise, taux } = useDevise();
  const converti = textes ? textes.some((t) => jetonsConvertis(t, devise, taux)) : convertir(100, source, devise, taux).converti;
  if (!converti) return null;
  return (
    <span className={className}>
      {langue === 'en'
        ? 'Converted for information only; the quote and payment are in euros.'
        : 'Montant converti à titre indicatif ; le devis et le paiement sont en euros.'}
    </span>
  );
}

/**
 * Sur l'étape de paiement, les montants restent en euros : quand le visiteur
 * a choisi une autre devise, une ligne le lui dit, pour qu'il ne cherche pas
 * l'écart avec le prix qu'il a vu en dirhams ou en dollars.
 */
export function NotePaiementEuros({ langue, devisePaiement = 'EUR' }: { langue: string; devisePaiement?: string }) {
  const { devise } = useDevise();
  if (devise === devisePaiement) return null;
  return (
    <p className="hint note-devise">
      {langue === 'en'
        ? `Amounts on this page are in ${devisePaiement === 'EUR' ? 'euros' : devisePaiement}, the currency of the quote.`
        : `Les montants de cette page sont en ${devisePaiement === 'EUR' ? 'euros' : devisePaiement}, la devise du devis.`}
    </p>
  );
}

/** Le sélecteur EUR · MAD · USD, à côté de celui de la langue. */
export function SelecteurDevise({ langue, apres }: { langue: string; apres?: () => void }) {
  const { devise, taux, choisir } = useDevise();
  return (
    <span className="switch switch-devise" role="group" aria-label={langue === 'en' ? 'Currency' : 'Devise'}>
      {DEVISES.map((d) => {
        const disponible = d === 'EUR' || Number(taux[d]) > 0;
        return (
          <button
            key={d}
            type="button"
            className={devise === d ? 'on' : ''}
            aria-pressed={devise === d}
            disabled={!disponible}
            title={disponible ? undefined : langue === 'en' ? 'Rate not available yet' : 'Taux pas encore disponible'}
            onClick={() => {
              choisir(d);
              apres?.();
            }}
          >
            {d}
          </button>
        );
      })}
    </span>
  );
}
