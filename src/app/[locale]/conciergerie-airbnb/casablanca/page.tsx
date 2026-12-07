import { notFound, permanentRedirect } from 'next/navigation';
import { PageConciergerie, metaConciergerie } from '@/components/PagesProprietaires';
import { CHEMIN_CONCIERGERIE } from '@/lib/proprietaires-casablanca';

export const dynamic = 'force-dynamic';

/* La page « Conciergerie Airbnb à Casablanca », en français (lot du 7 décembre 2026). Le chemin dépend de la langue : atteint avec l'autre préfixe, il renvoie
   en 308 vers la même page dans sa langue. */
const LANGUE = 'fr' as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== LANGUE) return {};
  return metaConciergerie(LANGUE);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale === 'en') permanentRedirect(`/en${CHEMIN_CONCIERGERIE.en}`);
  if (locale !== LANGUE) notFound();
  return <PageConciergerie langue={LANGUE} />;
}
