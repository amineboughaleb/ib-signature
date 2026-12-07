import { notFound, permanentRedirect } from 'next/navigation';
import { PageGuide, metaGuide } from '@/components/PagesProprietaires';
import { CHEMIN_GUIDE } from '@/lib/proprietaires-casablanca';

export const dynamic = 'force-dynamic';

/* Le guide du propriétaire, en anglais (lot du 7 décembre 2026). Le chemin dépend de la langue : atteint avec l'autre préfixe, il renvoie
   en 308 vers la même page dans sa langue. */
const LANGUE = 'en' as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== LANGUE) return {};
  return metaGuide(LANGUE);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale === 'fr') permanentRedirect(`/fr${CHEMIN_GUIDE.fr}`);
  if (locale !== LANGUE) notFound();
  return <PageGuide langue={LANGUE} />;
}
