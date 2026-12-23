import { notFound, permanentRedirect } from 'next/navigation';
import { PageGuideAffaires, metaGuideAffaires } from '@/components/GuideAffaires';
import { CHEMIN_GUIDE_AFFAIRES } from '@/lib/guide-affaires';

export const dynamic = 'force-dynamic';

/* Le guide « Voyage d'affaires à Casablanca » (lot du 22 décembre 2026). Le chemin dépend de la langue : atteint avec l'autre préfixe, il
   renvoie en 308 vers la même page dans sa langue. */
const LANGUE = 'fr' as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== LANGUE) return {};
  return metaGuideAffaires(LANGUE);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale === 'en') permanentRedirect(`/en${CHEMIN_GUIDE_AFFAIRES.en}`);
  if (locale !== LANGUE) notFound();
  return <PageGuideAffaires langue={LANGUE} />;
}
