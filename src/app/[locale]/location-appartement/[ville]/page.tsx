import { notFound, permanentRedirect } from 'next/navigation';
import { PageVille, cibleLangueCroisee, metaVille } from '@/components/PagesQuartier';

export const dynamic = 'force-dynamic';

/* La page ville, en français. L'autre langue a son propre segment d'adresse. */
const LANGUE = 'fr' as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string; ville: string }> }) {
  const { locale, ville } = await params;
  if (locale !== LANGUE) return {};
  return metaVille(LANGUE, ville);
}

export default async function Ville({ params }: { params: Promise<{ locale: string; ville: string }> }) {
  const { locale, ville } = await params;
  /* La langue croisée part, en 308, vers la même page dans sa langue (lot SEO du 7 décembre 2026). */
  if (locale === 'en') permanentRedirect(await cibleLangueCroisee('en', ville));
  if (locale !== LANGUE) notFound();
  return <PageVille langue={LANGUE} villeCle={ville} />;
}
