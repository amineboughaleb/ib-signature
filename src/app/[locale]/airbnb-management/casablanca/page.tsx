import { notFound, permanentRedirect } from 'next/navigation';
import { PageConciergerie, metaConciergerie } from '@/components/PagesProprietaires';
import { CHEMIN_CONCIERGERIE } from '@/lib/proprietaires-casablanca';

export const dynamic = 'force-dynamic';

/* La page « Airbnb property management in Casablanca », en anglais (lot du 7 décembre 2026). Le chemin dépend de la langue : atteint avec l'autre préfixe, il renvoie
   en 308 vers la même page dans sa langue. */
const LANGUE = 'en' as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== LANGUE) return {};
  return metaConciergerie(LANGUE);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale === 'fr') permanentRedirect(`/fr${CHEMIN_CONCIERGERIE.fr}`);
  if (locale !== LANGUE) notFound();
  return <PageConciergerie langue={LANGUE} />;
}
