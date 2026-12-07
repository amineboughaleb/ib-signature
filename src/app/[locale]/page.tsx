import { CHEMIN_GUIDE } from '@/lib/proprietaires-casablanca';
import { getT } from '@/lib/i18n';
import { photosAccroche, vitrine, type Bien } from '@/lib/biens';
import Link from 'next/link';
import CarteBien from '@/components/CarteBien';
import { QuartiersAccueil } from '@/components/PagesQuartier';
import { notesParBien } from '@/lib/notes';
import { descriptionAccueil, ordreVilles, titreAccueil } from '@/lib/textes-seo';
import { avis } from '@/lib/avis';
import Recherche from '@/components/Recherche';
import Diaporama from '@/components/Diaporama';
import Avis from '@/components/Avis';
import { metaCommune } from '@/lib/seo';

export const dynamic = 'force-dynamic';

/**
 * L'accueil se présente enfin.
 *
 * Toutes les autres pages du site déclaraient leur adresse canonique et leurs
 * équivalents linguistiques ; celle-ci, non. L'oubli ne se voyait pas à
 * l'écran, et c'est ce qui l'a fait durer : rien ne manquait au visiteur.
 *
 * Il se voyait dans Search Console. Sans canonique, `/fr` et `/en` arrivent
 * chez Google comme deux pages proches dont aucune ne dit laquelle fait foi -
 * et Google tranche à notre place, parfois pour l'anglaise là où la clientèle
 * cherche en français. Sans `hreflang`, il n'a même pas de quoi comprendre
 * qu'elles sont deux versions d'une même page.
 *
 * Les villes ne sont pas écrites ici. Elles se lisent dans le catalogue, parce
 * qu'une ville en dur dans un titre ne se contredit pas bruyamment le jour où
 * le catalogue change : elle devient simplement fausse, et c'est Google qui
 * l'affiche pendant des mois.
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  /* Le nom de marque en tête, puis ce qu'on cherche (lot SEO du 7 décembre
     2026) : le site n'était que deuxième sur son propre nom. La description
     compte les logements en ligne, lus dans le catalogue. */
  const langue = locale === 'en' ? 'en' : 'fr';
  const n = (await vitrine()).length;
  return metaCommune(locale, '', titreAccueil(langue), descriptionAccueil(langue, n));
}

/**
 * Six logements pour l'accueil : les mieux notés par les voyageurs, complétés
 * par les derniers mis en ligne (l'identifiant Lodgify le plus récent).
 */
function choisirSix(tous: Bien[]): Bien[] {
  const notes = notesParBien();
  const notes6 = tous
    .filter((b) => notes.get(b.slug))
    .sort((a, b) => {
      const x = notes.get(a.slug)!;
      const y = notes.get(b.slug)!;
      return y.moyenne - x.moyenne || y.nombre - x.nombre;
    });
  const recents = [...tous].sort((a, b) => b.id - a.id);
  const choix: Bien[] = [];
  for (const b of [...notes6, ...recents]) {
    if (choix.length >= 6) break;
    if (!choix.some((x) => x.slug === b.slug)) choix.push(b);
  }
  return choix;
}

/**
 * L'accueil, destiné au voyageur.
 *
 * Il suit l'ordre du moteur de réservation, que vos voyageurs connaissent déjà :
 *
 *   1. la photographie, en grand, sans texte par-dessus ;
 *   2. la barre de recherche, à cheval entre l'image et la suite ;
 *   3. le titre et la présentation, avec une photographie de séjour ;
 *   4. les trois services : à quelle heure j'entre, dans quel état je trouve
 *      les lieux, et le linge ;
 *   5. les avis.
 *
 * Et rien après. La vitrine de logements et la porte des propriétaires ont
 * leurs pages : les empiler ici allongeait la page sans rien décider de plus,
 * et l'accueil d'un site de réservation se juge à ce qu'on peut faire dessus,
 * pas à ce qu'on peut y lire.
 */
export default async function Accueil({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = getT(locale);
  const tous = await vitrine();
  const photos = await photosAccroche();
  const lesAvis = await avis(locale, 6);
  /* Casablanca d'abord, puis Marrakech, Bouznika et Tamaris (lot SEO du 7 décembre 2026). */
  const villes = ordreVilles(tous.map((b) => b.ville));
  const langue = locale === 'en' ? 'en' : 'fr';
  const six = choisirSix(tous);

  const services = [
    { t: t('svc_1_t'), p: t('svc_1_p'), i: 'clef' },
    { t: t('svc_2_t'), p: t('svc_2_p'), i: 'menage' },
    { t: t('svc_3_t'), p: t('svc_3_p'), i: 'linge' },
    { t: t('svc_4_t'), p: t('svc_4_p'), i: 'assistance' },
  ];

  return (
    <>
      {/* ---------- l'accroche ----------
          L'image seule. Aucun texte par-dessus : la promesse est dite juste en
          dessous, en pleine lumière, où elle se lit mieux que sur une
          photographie qui change toutes les six secondes.

          Sans photographie - Lodgify injoignable, ou clé absente - l'accroche
          se rétracte au lieu de laisser une bande vide de six cents points :
          la barre de recherche remonte alors sous l'en-tête, ce qui reste une
          page d'accueil valable. */}
      <section className={`accroche accroche-nue${photos.length ? '' : ' accroche-vide'}`}>
        <div className="accroche-fond" aria-hidden="true" />
        <Diaporama photos={photos} alt={t('diaporama_alt')} />
        <div className="wrap accroche-barre">
          <Recherche locale={locale} villes={villes} />
        </div>
      </section>

      {/* ---------- la présentation ----------
          Vos mots, à côté d'une photographie de séjour. Deux colonnes plutôt
          qu'un bloc centré : le texte garde une longueur de ligne lisible, et
          l'image a la place de montrer un intérieur. */}
      <section className="section" id="maison">
        <div className="wrap presentation">
          <div className="presentation-image">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/accueil-sejour.jpg"
              srcSet="/accueil-sejour-800.jpg 800w, /accueil-sejour.jpg 1600w"
              sizes="(max-width: 900px) 100vw, 52vw"
              alt={t('presentation_photo_alt')}
              width={1600}
              height={1067}
            />
          </div>
          <div className="presentation-texte">
            <hr className="filet-or" />
            <h1>{t('presentation_titre')}</h1>
            <p className="accroche-ligne">{t('presentation_accroche')}</p>
            <p className="lead">{t('presentation_1')}</p>
            <p className="lead">{t('presentation_2')}</p>
          </div>
        </div>
      </section>

      {/* ---------- les services ----------
          Des icônes tracées à la main, à l'encre. Elles ne décorent pas :
          elles nomment ce qu'un voyageur vérifie avant de préférer un logement
          à une chambre d'hôtel. La quatrième - l'assistance - répond à la
          crainte propre à la location : personne à qui parler si quelque chose
          cloche à vingt-deux heures. */}
      <section className="section-tight services">
        <div className="wrap">
          <hr className="filet-or" />
          <div className="eyebrow" style={{ marginBottom: 40 }}>
            {t('svc_sur')}
          </div>
          <div className="grid4 services-grille">
            {services.map((s) => (
              <article key={s.i} className="service">
                <Icone nom={s.i} />
                <h3>{s.t}</h3>
                <p className="muted small">{s.p}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- trois sections rendues sur le serveur (lot SEO du 7 décembre 2026) ----------
          Les quartiers, quelques appartements, et la porte des propriétaires :
          dans le HTML que lit un moteur, sans attendre le moindre script. */}
      <QuartiersAccueil langue={langue} titre={t('acc_quartiers_titre')} tous={t('acc_quartiers_tous')} />

      {six.length > 0 && (
        <section className="section accueil-biens">
          <div className="wrap">
            <hr className="filet-or" />
            <h2 style={{ marginBottom: 32 }}>{t('acc_biens_titre')}</h2>
            <div className="grid3 biens-grille">
              {six.map((b) => (
                <CarteBien key={b.slug} b={b} locale={locale} />
              ))}
            </div>
            <p className="accueil-lien-suite">
              <Link href={`/${locale}/logements`} className="lien">
                {t('acc_biens_tous', { n: tous.length })} <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
        </section>
      )}

      <section className="section-tight accueil-proprio">
        <div className="wrap">
          <div className="card card-pad proprio">
            <div>
              <hr className="filet-or" />
              <h2 style={{ marginTop: 14 }}>{t('acc_proprio_titre')}</h2>
            </div>
            <div>
              <p className="lead" style={{ fontSize: 17 }}>
                {t('acc_proprio_p')}
              </p>
              <Link href={`/${locale}/proprietaires`} className="btn" style={{ marginTop: 10 }}>
                {t('acc_proprio_cta')}
              </Link>
              {/* Le guide du propriétaire (pages conciergerie par ville, 7 décembre 2026). */}
              <p className="small" style={{ marginTop: 16, marginBottom: 0 }}>
                <Link href={`/${locale}${CHEMIN_GUIDE[langue]}`} className="lien">
                  {langue === 'en' ? 'Read our guide: renting out your apartment short-term in Casablanca' : 'Lire notre guide : louer son appartement en courte durée à Casablanca'}{' '}
                  <span aria-hidden="true">→</span>
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- les avis ---------- */}
      <Avis liste={lesAvis} locale={locale} />
    </>
  );
}

/**
 * Les pictogrammes, tracés en SVG plutôt qu'en émoji ou en police d'icônes :
 * un trait d'encre d'un point et demi, du même dessin que les filets de la
 * charte, et rien à télécharger.
 */
function Icone({ nom }: { nom: string }) {
  const commun = {
    width: 34,
    height: 34,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    className: 'service-icone',
  };
  if (nom === 'clef')
    return (
      /* Une clef : l'arrivée autonome, sans réception ni horaire. */
      <svg {...commun}>
        <circle cx="8" cy="8" r="4" />
        <path d="M11 11l9 9" />
        <path d="M17 17l2-2" />
        <path d="M20 20l1.5-1.5" />
      </svg>
    );
  if (nom === 'menage')
    return (
      /* Un flacon et son éclat : le ménage professionnel entre deux séjours. */
      <svg {...commun}>
        <path d="M9 3h4v3H9z" />
        <path d="M8 6h6l1.5 4v10a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1V10z" />
        <path d="M7.5 13h7.5" />
        <path d="M19 4l.7 1.8L21.5 6.5 19.7 7.2 19 9l-.7-1.8L16.5 6.5l1.8-.7z" />
      </svg>
    );
  if (nom === 'linge')
    return (
      /* Du linge plié : le standard hôtelier, draps et serviettes. */
      <svg {...commun}>
        <rect x="3" y="6" width="18" height="5" rx="1" />
        <rect x="3" y="13" width="18" height="5" rx="1" />
        <path d="M8 6v5M8 13v5" />
        <path d="M16 6v5M16 13v5" />
      </svg>
    );
  return (
    /* Une bulle et ses trois points : quelqu'un répond. Un combiné aurait dit
       « appelez-nous », ce qui n'est pas la promesse - on écrit plus souvent
       qu'on n'appelle, et à toute heure. */
    <svg {...commun}>
      <path d="M20 4H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3v4l5-4h8a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1z" />
      <path d="M8.5 10h.01" />
      <path d="M12 10h.01" />
      <path d="M15.5 10h.01" />
    </svg>
  );
}
