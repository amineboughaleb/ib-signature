import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import '../globals.css';
import { estLocale } from '@/lib/i18n';
import { Entete, Pied } from '@/components/Chrome';
import { jsonMaison, metaCommune } from '@/lib/seo';
import DonneesStructurees from '@/components/DonneesStructurees';
import { cookies } from 'next/headers';
import { FournisseurDevise } from '@/components/Devise';
import { DEVISE_DEFAUT, TEMOIN_DEVISE, estDevise } from '@/lib/devises';
import { declencherChange, tauxEnPlace } from '@/lib/change';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return metaCommune(
    locale,
    '',
    /* Le titre était en français quel que soit le visiteur : un anglophone
       arrivait sur « Conciergerie premium », mot qui ne lui dit rien et qui
       s'affiche tel quel dans sa page de résultats Google. */
    locale === 'en'
      ? 'IB Signature - Serviced apartments · Casablanca & Marrakech'
      : 'IB Signature - Conciergerie premium · Casablanca & Marrakech',
    locale === 'en'
      ? 'Serviced apartments run like a five-star hotel, in Casablanca and Marrakech.'
      : 'Des appartements tenus comme un hôtel cinq étoiles, à Casablanca et Marrakech.'
  );
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!estLocale(locale)) notFound();
  /* La devise d'affichage (23 décembre 2026) : celle du témoin, l'euro sinon.
     Le relevé du jour part au passage s'il n'a pas encore été fait, sans que
     la page l'attende. */
  const choisie = (await cookies()).get(TEMOIN_DEVISE)?.value;
  declencherChange();
  const taux = tauxEnPlace();
  return (
    <html lang={locale}>
      <head>
        {/* La favicon reprend le logo blanc sur le nuit de la charte : dans une
            barre d'onglets, c'est la seule chose qui identifie le site. */}
        <link rel="icon" href="/favicon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        {/* La maison décrite une seconde fois, dans une forme qui ne se prête
            pas au malentendu : c'est ce qui permet à un moteur - et à un
            assistant - de répondre « IB Signature loue à Casablanca et
            Marrakech » plutôt que de paraphraser un paragraphe. */}
        <DonneesStructurees donnees={jsonMaison(locale)} />
      </head>
      <body>
        <FournisseurDevise initiale={estDevise(choisie) ? choisie : DEVISE_DEFAUT} taux={taux}>
          <Entete locale={locale} />
          <main>{children}</main>
          <Pied locale={locale} />
        </FournisseurDevise>
      </body>
    </html>
  );
}
