import Link from 'next/link';
import DonneesStructurees from './DonneesStructurees';
import { FAQ } from '@/lib/faq';
import { MARQUE } from '@/lib/marque';
import { jsonFaq, jsonFil, metaCommune, origine } from '@/lib/seo';
import { cheminQuartier } from '@/lib/quartiers';
import { etatDesPages } from '@/lib/quartiers-serveur';
import { dateDesChiffres } from '@/lib/chiffres-proprietaires';
import {
  CHEMIN_CONCIERGERIE,
  CHEMIN_GUIDE,
  GUIDE_DU,
  TABLEAU,
  chambres,
  dateLongue,
  faqConciergerie,
  libelleQuartier,
  prixDes,
  textesConciergerie,
  textesGuide,
  trierLignes,
  type Langue,
  type LigneQuartier,
} from '@/lib/proprietaires-casablanca';

/**
 * La page « Conciergerie Airbnb à Casablanca » et le guide du propriétaire
 * (lot du 7 décembre 2026, pages conciergerie par ville). Rendus sur le
 * serveur : tout le texte et le tableau des quartiers sont dans le HTML.
 */

const DESCRIPTION_MAX = 160;

/** Les logements en ligne à Casablanca, rangés par quartier : page quartier quand il y en a une, libellé Lodgify sinon. */
async function lignesCasablanca(langue: Langue): Promise<{ lignes: LigneQuartier[]; total: number }> {
  const etats = await etatDesPages();
  const casa = etats.find((v) => v.ref.cle === 'casablanca');
  if (!casa) return { lignes: [], total: 0 };
  const ranges = new Set<number>();
  const lignes: LigneQuartier[] = [];
  const resumer = (nom: string, biens: typeof casa.biens, lien?: string): LigneQuartier => {
    const ch = biens.map((b) => b.chambres).filter((x): x is number => typeof x === 'number');
    const avecPrix = biens.filter((b) => b.prixDepuis && b.devise);
    const min = avecPrix.reduce<(typeof biens)[number] | null>((a, b) => (!a || (b.prixDepuis as number) < (a.prixDepuis as number) ? b : a), null);
    return {
      nom,
      lien,
      logements: biens.length,
      chambresMin: ch.length ? Math.min(...ch) : undefined,
      chambresMax: ch.length ? Math.max(...ch) : undefined,
      prix: min?.prixDepuis,
      devise: min?.devise,
    };
  };
  for (const q of casa.quartiers) {
    if (!q.biens.length) continue;
    q.biens.forEach((b) => ranges.add(b.id));
    const lien = q.statut[langue] === 'indexable' ? `/${langue}${cheminQuartier(langue, casa.ref.cle, q.ref.cle)}` : undefined;
    lignes.push(resumer(q.ref.nom[langue], q.biens, lien));
  }
  const autres = new Map<string, typeof casa.biens>();
  for (const b of casa.biens) {
    if (ranges.has(b.id)) continue;
    const nom = libelleQuartier(b.quartier) || (langue === 'en' ? 'Other neighbourhoods' : 'Autres quartiers');
    autres.set(nom, [...(autres.get(nom) || []), b]);
  }
  for (const [nom, biens] of autres) lignes.push(resumer(nom, biens));
  return { lignes: trierLignes(lignes), total: casa.biens.length };
}

function Tableau({ langue, lignes }: { langue: Langue; lignes: LigneQuartier[] }) {
  const t = TABLEAU[langue];
  if (!lignes.length) return null;
  const aujourdhui = new Date().toISOString().slice(0, 10);
  return (
    <>
      <div className="tableau-defile">
        <table className="tableau-quartiers">
          <thead>
            <tr>
              <th scope="col">{t.quartier}</th>
              <th scope="col">{t.logements}</th>
              <th scope="col">{t.chambres}</th>
              <th scope="col">{t.prix}</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((l) => (
              <tr key={l.nom}>
                <th scope="row">
                  {l.lien ? (
                    <Link href={l.lien} className="lien">
                      {l.nom}
                    </Link>
                  ) : (
                    l.nom
                  )}
                </th>
                <td>{l.logements}</td>
                <td>{chambres(l, langue)}</td>
                <td>{prixDes(l, langue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small muted" style={{ marginTop: 12 }}>
        {t.note(dateLongue(aujourdhui, langue))}
      </p>
    </>
  );
}

const cheminsDe = (c: Record<Langue, string>) => ({ fr: c.fr, en: c.en });
const versAudit = (langue: Langue) => `/${langue}/proprietaires#audit`;

/* ------------------------------------------------------------------ */
/* Conciergerie Airbnb à Casablanca                                    */
/* ------------------------------------------------------------------ */

export async function metaConciergerie(langue: Langue) {
  const { total } = await lignesCasablanca(langue);
  const t = textesConciergerie(langue, total);
  let description = t.description(true);
  if (description.length > DESCRIPTION_MAX) description = t.description(false);
  return metaCommune(langue, CHEMIN_CONCIERGERIE[langue], t.titre, description, undefined, cheminsDe(CHEMIN_CONCIERGERIE));
}

export async function PageConciergerie({ langue }: { langue: Langue }) {
  const { lignes, total } = await lignesCasablanca(langue);
  const t = textesConciergerie(langue, total);
  const faqProprio = FAQ[langue].questions;
  const occuper = faqProprio.find((x) => /occuper|use my property/i.test(x.q));
  const mandat = faqProprio.find((x) => /mandat|mandate/i.test(x.q));
  const faq = faqConciergerie(langue, { occuper: occuper!, mandat: mandat! }).filter(Boolean);
  const fil = [
    { nom: t.fil[0], chemin: '/proprietaires' },
    { nom: t.fil[1], chemin: CHEMIN_CONCIERGERIE[langue] },
  ];
  const service = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: t.serviceType,
    name: t.h1,
    description: t.intro,
    areaServed: { '@type': 'City', name: 'Casablanca' },
    provider: { '@type': 'Organization', name: MARQUE.nom, url: origine() },
    url: `${origine()}/${langue}${CHEMIN_CONCIERGERIE[langue]}`,
  };
  return (
    <>
      <DonneesStructurees donnees={service} />
      <DonneesStructurees donnees={jsonFaq(faq)} />
      <DonneesStructurees donnees={jsonFil(langue, fil)} />

      <section className="section-tight liste-tete proprio-ville">
        <div className="wrap">
          <nav className="fiche-fil" aria-label={langue === 'en' ? 'Breadcrumb' : "Fil d'Ariane"}>
            <Link href={`/${langue}/proprietaires`} className="lien">
              {t.fil[0]}
            </Link>
            <span aria-hidden="true"> › </span>
            <span aria-current="page">{t.fil[1]}</span>
          </nav>
          <hr className="filet-or" />
          <h1>{t.h1}</h1>
          <p className="lead" style={{ maxWidth: '68ch' }}>
            {t.intro}
          </p>
          <a href={versAudit(langue)} className="btn" style={{ marginTop: 10 }}>
            {t.cta}
          </a>
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap">
          <hr className="filet-or" />
          <h2 style={{ marginTop: 14, marginBottom: 22 }}>{t.ouTitre}</h2>
          <Tableau langue={langue} lignes={lignes} />
          <p className="lead" style={{ fontSize: 17, maxWidth: '68ch', marginTop: 18 }}>
            {t.ouApres}
          </p>
        </div>
      </section>

      <section className="section section-alt">
        <div className="wrap">
          <hr className="filet-or" />
          <h2 style={{ marginTop: 14, marginBottom: 34 }}>{t.servicesTitre}</h2>
          <div className="grid3 piliers">
            {t.services.map((x) => (
              <article key={x.t} className="pilier">
                <h3>{x.t}</h3>
                <p className="muted small">{x.p}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap" style={{ maxWidth: 860 }}>
          <hr className="filet-or" />
          <h2 style={{ marginTop: 14, marginBottom: 18 }}>{t.dureeTitre}</h2>
          <p className="lead" style={{ fontSize: 17 }}>
            {t.duree}
          </p>
          <p className="small muted">{dateDesChiffres(langue)}</p>

          <hr className="filet-or" style={{ marginTop: 40 }} />
          <h2 style={{ marginTop: 14, marginBottom: 18 }}>{t.biensTitre}</h2>
          <p className="lead" style={{ fontSize: 17 }}>
            {t.biens}
          </p>

          <hr className="filet-or" style={{ marginTop: 40 }} />
          <h2 style={{ marginTop: 14, marginBottom: 18 }}>{t.coutTitre}</h2>
          <p className="lead" style={{ fontSize: 17 }}>
            {t.cout}
          </p>
        </div>
      </section>

      <section className="section-tight" id="questions">
        <div className="wrap">
          <hr className="filet-or" />
          <h2 style={{ marginTop: 14, marginBottom: 34 }}>{t.faqTitre}</h2>
          <div className="faq">
            {faq.map((x, i) => (
              <details key={x.q} open={i === 0}>
                <summary>{x.q}</summary>
                <p>{x.r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section-tight" style={{ paddingBottom: 96 }}>
        <div className="wrap">
          <div className="card card-pad proprio">
            <div>
              <hr className="filet-or" />
              <h2 style={{ marginTop: 14 }}>{t.appelTitre}</h2>
            </div>
            <div>
              <a href={versAudit(langue)} className="btn">
                {t.cta}
              </a>
              <p style={{ marginTop: 18 }}>
                <Link href={`/${langue}${CHEMIN_GUIDE[langue]}`} className="lien">
                  {t.lienGuide} <span aria-hidden="true">→</span>
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Le guide                                                            */
/* ------------------------------------------------------------------ */

export function metaGuide(langue: Langue) {
  const t = textesGuide(langue);
  return {
    ...metaCommune(langue, CHEMIN_GUIDE[langue], t.titre, t.description, undefined, cheminsDe(CHEMIN_GUIDE)),
  };
}

export async function PageGuide({ langue }: { langue: Langue }) {
  const t = textesGuide(langue);
  const { lignes } = await lignesCasablanca(langue);
  const fil = [
    { nom: t.fil[0], chemin: '/proprietaires' },
    { nom: t.fil[1], chemin: CHEMIN_GUIDE[langue] },
  ];
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: t.h1,
    description: t.description,
    inLanguage: langue,
    datePublished: GUIDE_DU,
    dateModified: GUIDE_DU,
    author: { '@type': 'Organization', name: MARQUE.nom, url: origine() },
    publisher: { '@type': 'Organization', name: MARQUE.nom, url: origine() },
    mainEntityOfPage: `${origine()}/${langue}${CHEMIN_GUIDE[langue]}`,
  };
  return (
    <>
      <DonneesStructurees donnees={article} />
      <DonneesStructurees donnees={jsonFil(langue, fil)} />
      <article className="section-tight guide-proprietaire" style={{ paddingBottom: 96 }}>
        <div className="wrap" style={{ maxWidth: 820 }}>
          <nav className="fiche-fil" aria-label={langue === 'en' ? 'Breadcrumb' : "Fil d'Ariane"}>
            <Link href={`/${langue}/proprietaires`} className="lien">
              {t.fil[0]}
            </Link>
            <span aria-hidden="true"> › </span>
            <span aria-current="page">{t.fil[1]}</span>
          </nav>
          <hr className="filet-or" />
          <h1>{t.h1}</h1>
          <p className="small muted">{t.parQui(dateLongue(GUIDE_DU, langue))}</p>

          {t.sections.map((s) => (
            <section key={s.id} id={s.id} className="guide-section">
              {s.titre && <h2>{s.titre}</h2>}
              {s.tableau && <Tableau langue={langue} lignes={lignes} />}
              {s.paragraphes?.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
              {s.liste && (
                <ul>
                  {s.liste.map((x) => (
                    <li key={x.slice(0, 40)}>{x}</li>
                  ))}
                </ul>
              )}
              {s.note === 'chiffres' && <p className="small muted">{dateDesChiffres(langue)}</p>}
            </section>
          ))}

          <div className="card card-pad" style={{ marginTop: 40 }}>
            <p className="lead" style={{ fontSize: 17, marginTop: 0 }}>
              {t.appel}
            </p>
            <a href={versAudit(langue)} className="btn">
              {t.cta}
            </a>
            <p style={{ marginTop: 18, marginBottom: 0 }}>
              <Link href={`/${langue}${CHEMIN_CONCIERGERIE[langue]}`} className="lien">
                {t.versConciergerie} <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
        </div>
      </article>
    </>
  );
}
