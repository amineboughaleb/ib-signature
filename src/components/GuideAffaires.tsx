import Link from 'next/link';
import DonneesStructurees from './DonneesStructurees';
import TableTrajets from './TableTrajets';
import { TexteDevise } from './Devise';
import { MARQUE } from '@/lib/marque';
import { jsonFaq, jsonFil, metaCommune, origine } from '@/lib/seo';
import { cheminQuartier, cheminVille } from '@/lib/quartiers';
import { etatDesPages, prixMinimum } from '@/lib/quartiers-serveur';
import {
  CHEMIN_GUIDE_AFFAIRES,
  GUIDE_AFFAIRES_PUBLIE,
  faqGuideAffaires,
  modifieGuideAffaires,
  sectionsGuideAffaires,
  textesGuideAffaires,
  type Bloc,
  type LiensQuartiers,
  type PrixAffaires,
} from '@/lib/guide-affaires';
import type { Langue } from '@/lib/trajets';

/**
 * Le guide « Voyage d'affaires à Casablanca : où loger » (lot du 22 décembre
 * 2026). Rendu sur le serveur : tout le texte et les deux tableaux sont dans le
 * HTML. Les prix sont les « à partir de » du catalogue, quartier par quartier.
 */

async function donnees(langue: Langue): Promise<{ prix: PrixAffaires; liens: LiensQuartiers }> {
  const etats = await etatDesPages();
  const casa = etats.find((v) => v.ref.cle === 'casablanca');
  const q = (cle: string) => casa?.quartiers.find((x) => x.ref.cle === cle);
  const p = (cle: string) => {
    const e = q(cle);
    return e ? prixMinimum(e.biens) : null;
  };
  const liens: LiensQuartiers = {};
  for (const cle of ['maarif-palmier-princesses', 'racine', 'triangle-d-or', 'gauthier-centre'] as const) {
    const e = q(cle);
    if (casa && e && e.statut[langue] === 'indexable') liens[cle] = `/${langue}${cheminQuartier(langue, casa.ref.cle, cle)}`;
  }
  return {
    prix: {
      maarif: p('maarif-palmier-princesses'),
      racine: p('racine'),
      triangle: p('triangle-d-or'),
      gauthier: p('gauthier-centre'),
      casablanca: casa ? prixMinimum(casa.biens) : null,
    },
    liens,
  };
}

export function metaGuideAffaires(langue: Langue) {
  const t = textesGuideAffaires(langue);
  return metaCommune(langue, CHEMIN_GUIDE_AFFAIRES[langue], t.titre, t.description, undefined, {
    fr: CHEMIN_GUIDE_AFFAIRES.fr,
    en: CHEMIN_GUIDE_AFFAIRES.en,
  });
}

function Blocs({ blocs, langue }: { blocs: Bloc[]; langue: Langue }) {
  return (
    <>
      {blocs.map((b, i) => {
        switch (b.genre) {
          case 'p':
            return (
              <p key={i}>
                <TexteDevise langue={langue} texte={b.texte} />
              </p>
            );
          case 'note':
            return (
              <p key={i} className="small muted">
                {b.texte}
              </p>
            );
          case 'trajets':
            return <TableTrajets key={i} langue={langue} />;
          case 'hotels':
            return (
              <div key={i} className="tableau-defile">
                <table className="tableau-quartiers">
                  <thead>
                    <tr>
                      {b.colonnes.map((c) => (
                        <th key={c} scope="col">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.lignes.map((l) => (
                      <tr key={l[0]}>
                        <th scope="row">{l[0]}</th>
                        {l.slice(1).map((c, k) => (
                          <td key={k}>
                            <TexteDevise langue={langue} texte={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'liste':
            return (
              <ul key={i}>
                {b.items.map((morceaux, k) => (
                  <li key={k}>
                    {morceaux.map((m, j) => {
                      const corps = m.gras ? <strong>{m.t}</strong> : <TexteDevise langue={langue} texte={m.t} />;
                      return m.href ? (
                        <Link key={j} href={m.href} className="lien">
                          {corps}
                        </Link>
                      ) : (
                        <span key={j}>{corps}</span>
                      );
                    })}
                  </li>
                ))}
              </ul>
            );
        }
      })}
    </>
  );
}

export async function PageGuideAffaires({ langue }: { langue: Langue }) {
  const t = textesGuideAffaires(langue);
  const { prix, liens } = await donnees(langue);
  const sections = sectionsGuideAffaires(langue, prix, liens, true);
  const faq = faqGuideAffaires(langue, prix);
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: t.h1,
    description: t.description,
    inLanguage: langue,
    datePublished: GUIDE_AFFAIRES_PUBLIE,
    dateModified: modifieGuideAffaires(),
    author: { '@type': 'Organization', name: MARQUE.nom, url: origine() },
    publisher: { '@type': 'Organization', name: MARQUE.nom, url: origine() },
    mainEntityOfPage: `${origine()}/${langue}${CHEMIN_GUIDE_AFFAIRES[langue]}`,
  };
  /* Le fil balisé : l'accueil, puis le guide (« Guides » n'a pas de page). */
  const fil = [
    { nom: t.fil[0], chemin: '' },
    { nom: t.fil[2], chemin: CHEMIN_GUIDE_AFFAIRES[langue] },
  ];
  return (
    <>
      <DonneesStructurees donnees={article} />
      <DonneesStructurees donnees={jsonFil(langue, fil)} />
      <DonneesStructurees donnees={jsonFaq(faq)} />
      <article className="section-tight guide-proprietaire guide-affaires" style={{ paddingBottom: 96 }}>
        <div className="wrap" style={{ maxWidth: 820 }}>
          <nav className="fiche-fil" aria-label={langue === 'en' ? 'Breadcrumb' : "Fil d'Ariane"}>
            <Link href={`/${langue}`} className="lien">
              {t.fil[0]}
            </Link>
            <span aria-hidden="true"> › </span>
            <span>{t.fil[1]}</span>
            <span aria-hidden="true"> › </span>
            <span aria-current="page">{t.fil[2]}</span>
          </nav>
          <hr className="filet-or" />
          <h1>{t.h1}</h1>
          <p className="lead">{t.chapeau}</p>

          <nav className="guide-sommaire-affaires" aria-label={t.sommaire}>
            <p className="surtitre">{t.sommaire}</p>
            <ol>
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="lien">
                    {s.titre}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {sections.map((s) => (
            <section key={s.id} id={s.id} className="guide-section">
              <h2>{s.titre}</h2>
              <Blocs blocs={s.blocs} langue={langue} />
            </section>
          ))}

          <div className="card card-pad" style={{ marginTop: 40 }}>
            <h2 style={{ marginTop: 0 }}>{t.encadre.titre}</h2>
            <p className="lead" style={{ fontSize: 17 }}>
              {t.encadre.texte}
            </p>
            <Link href={`/${langue}${cheminVille(langue, 'casablanca')}`} className="btn">
              {t.encadre.bouton}
            </Link>
          </div>
        </div>
      </article>
    </>
  );
}
