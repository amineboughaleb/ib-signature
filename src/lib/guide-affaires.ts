/**
 * Le guide « Voyage d'affaires à Casablanca : où loger » (lot du 22 décembre
 * 2026), pour le voyageur de quelques nuits à quelques semaines.
 *
 * Les trajets viennent de `trajets.ts`, les prix d'hôtels de
 * `hotels-reference.ts`, les prix des appartements du catalogue en ligne
 * (le plus bas « à partir de » de chaque quartier). Rien n'est écrit en dur.
 * Catalogue en repli, sans prix : toutes les phrases de prix disparaissent,
 * de la page comme de `FAQPage`.
 *
 * Module pur : il reçoit les prix et les chemins.
 */

import { HOTELS, HOTELS_RELEVE } from './hotels-reference';
import { TRAJETS_RELEVE, dateEnLettres, type Langue } from './trajets';
import { jetonPrix } from './devises';

export const CHEMIN_GUIDE_AFFAIRES: Record<Langue, string> = {
  fr: '/guides/voyage-affaires-casablanca',
  en: '/guides/business-trip-casablanca',
};

/** La date de mise en ligne. */
export const GUIDE_AFFAIRES_PUBLIE = '2026-12-22';

/** `dateModified` : la plus récente de la mise en ligne et des deux relevés. */
export function modifieGuideAffaires(): string {
  return [GUIDE_AFFAIRES_PUBLIE, TRAJETS_RELEVE, HOTELS_RELEVE].sort().pop() as string;
}

export type Prix = { prix: number; devise: string };

/** Les prix d'appel par quartier, `null` quand le catalogue n'en donne pas. */
export type PrixAffaires = {
  maarif: Prix | null;
  racine: Prix | null;
  triangle: Prix | null;
  gauthier: Prix | null;
  casablanca: Prix | null;
};

/** Le plus bas de deux prix d'appel (même devise attendue ; à défaut, le premier connu). */
export function plusBas(a: Prix | null, b: Prix | null): Prix | null {
  if (!a) return b;
  if (!b) return a;
  if (a.devise !== b.devise) return a;
  return b.prix < a.prix ? b : a;
}

/** Les chemins des pages quartier publiées (absents quand la page ne l'est pas). */
export type LiensQuartiers = Partial<Record<'maarif-palmier-princesses' | 'racine' | 'triangle-d-or' | 'gauthier-centre', string>>;

export type Morceau = { t: string; href?: string; gras?: boolean };
export type Bloc =
  | { genre: 'p'; texte: string }
  | { genre: 'liste'; items: Morceau[][] }
  | { genre: 'trajets' }
  | { genre: 'hotels'; colonnes: string[]; lignes: string[][] }
  | { genre: 'note'; texte: string };
export type Section = { id: string; titre: string; blocs: Bloc[] };

export function textesGuideAffaires(langue: Langue) {
  return langue === 'fr'
    ? {
        titre: "Voyage d'affaires à Casablanca : où loger près de CFC et du Maârif · IB Signature",
        h1: "Voyage d'affaires à Casablanca : où loger",
        description:
          'Quelques nuits de rendez-vous à Casablanca : quel quartier choisir près de CFC, du Maârif ou de Sidi Maârouf, temps de trajet mesurés, et appartement ou hôtel.',
        fil: ['IB Signature', 'Guides', "Voyage d'affaires"],
        chapeau:
          "Deux nuits de rendez-vous, une semaine de formation, un mois de chantier : à Casablanca, le quartier où vous dormez décide de vos trajets. Voici où loger selon l'endroit où vous travaillez, le temps réel pour y aller, et ce qu'un appartement change par rapport à l'hôtel.",
        sommaire: 'Dans ce guide',
        encadre: {
          titre: 'Un déplacement à Casablanca ?',
          texte: 'Appartements préparés avant votre arrivée, linge et ménage compris, un contact local pendant tout le séjour.',
          bouton: 'Voir les appartements à Casablanca',
        },
      }
    : {
        titre: 'Business trip to Casablanca: where to stay near CFC and Maarif · IB Signature',
        h1: 'Business trip to Casablanca: where to stay',
        description:
          'A few nights of meetings in Casablanca: which neighbourhood to choose near CFC, Maarif or Sidi Maarouf, measured travel times, and apartment or hotel.',
        fil: ['IB Signature', 'Guides', 'Business trip'],
        chapeau:
          'Two nights of meetings, a week of training, a month on a project: in Casablanca, the neighbourhood you sleep in decides your commute. Here is where to stay depending on where you work, the real time it takes to get there, and what an apartment changes compared with a hotel.',
        sommaire: 'In this guide',
        encadre: {
          titre: 'A business trip to Casablanca?',
          texte: 'Apartments prepared before you arrive, linen and cleaning included, a local contact throughout your stay.',
          bouton: 'See apartments in Casablanca',
        },
      };
}

/**
 * Un prix d'appel : marqué d'un jeton pour la page (le navigateur l'écrit dans
 * la devise choisie, 23 décembre 2026), écrit en clair dans sa devise
 * d'origine pour `FAQPage`.
 */
function ecrirePrix(p: Prix, langue: Langue, jetons: boolean): string {
  if (jetons) return jetonPrix(p.prix, p.devise);
  return `${p.prix.toLocaleString(langue === 'fr' ? 'fr-FR' : 'en-GB').replace(/[\u202f\u00a0]/g, ' ')} ${p.devise}`;
}

const nombre = (n: number, langue: Langue) => n.toLocaleString(langue === 'fr' ? 'fr-FR' : 'en-GB');

export function sectionsGuideAffaires(langue: Langue, prix: PrixAffaires, liens: LiensQuartiers, jetons = false): Section[] {
  const fr = langue === 'fr';
  const racineTriangle = plusBas(prix.racine, prix.triangle);
  const dePrix = (p: Prix | null, debutFr: string, debutEn: string) =>
    p ? (fr ? ` ${debutFr} ${ecrirePrix(p, 'fr', jetons)} la nuit.` : ` ${debutEn} ${ecrirePrix(p, 'en', jetons)} a night.`) : '';

  const s1: Bloc[] = fr
    ? [
        { genre: 'p', texte: 'Trois adresses reviennent dans la plupart des déplacements professionnels :' },
        {
          genre: 'liste',
          items: [
            [{ t: 'Casablanca Finance City (CFC)', gras: true }, { t: ", le quartier d'affaires construit sur l'ancien aéroport de Casa-Anfa, avec sa tour, ses sièges d'entreprises et ses banques ;" }],
            [{ t: 'le Maârif et le Twin Center', gras: true }, { t: ', cœur commercial de la ville, avec de nombreux bureaux ;' }],
            [{ t: 'Casanearshore, à Sidi Maârouf', gras: true }, { t: ', au sud, qui réunit des centres de services et des sociétés de technologie.' }],
          ],
        },
        { genre: 'p', texte: 'Le centre-ville et le port complètent la carte pour les administrations et les rendez-vous historiques.' },
      ]
    : [
        { genre: 'p', texte: 'Three addresses come up in most business trips:' },
        {
          genre: 'liste',
          items: [
            [{ t: 'Casablanca Finance City (CFC)', gras: true }, { t: ', the business district built on the former Casa-Anfa airport, with its tower, company headquarters and banks;' }],
            [{ t: 'Maarif and the Twin Center', gras: true }, { t: ", the city's commercial heart, with many offices;" }],
            [{ t: 'Casanearshore, in Sidi Maarouf', gras: true }, { t: ', to the south, home to service centres and technology companies.' }],
          ],
        },
        { genre: 'p', texte: 'The city centre and the port complete the map for government offices and long-established firms.' },
      ];

  const s2: Bloc[] = [
    { genre: 'trajets' },
    {
      genre: 'liste',
      items: fr
        ? [
            [
              { t: 'Pour CFC ou le Maârif', gras: true },
              { t: ' : ' },
              { t: 'le Maârif et les Princesses', href: liens['maarif-palmier-princesses'] },
              { t: `, à moins de 10 minutes de CFC. Tout se fait à pied le soir : restaurants, pharmacies, supermarchés.${dePrix(prix.maarif, 'Appartements IB Signature à partir de', '')}` },
            ],
            [
              { t: 'Pour un séjour plus calme', gras: true },
              { t: ' : ' },
              { t: 'Racine', href: liens['racine'] },
              { t: ' et ' },
              { t: "le Triangle d'Or", href: liens['triangle-d-or'] },
              {
                t: `, à un quart d'heure de CFC, avec de belles tables pour un dîner d'affaires. Se garer dans la rue y est difficile : la fiche de chaque appartement indique s'il a une place.${dePrix(racineTriangle, 'À partir de', '')}`,
              },
            ],
            [
              { t: 'Pour sortir à pied le soir', gras: true },
              { t: ' : ' },
              { t: 'Gauthier et le centre-ville', href: liens['gauthier-centre'] },
              { t: `, à moins de 20 minutes de CFC.${dePrix(prix.gauthier, 'À partir de', '')}` },
            ],
            [
              { t: 'Pour Sidi Maârouf', gras: true },
              { t: ' : ' },
              { t: 'le Maârif', href: liens['maarif-palmier-princesses'] },
              { t: ', à une quinzaine de minutes, est le plus proche de nos quartiers.' },
            ],
          ]
        : [
            [
              { t: 'For CFC or Maarif', gras: true },
              { t: ': ' },
              { t: 'Maarif and Princesses', href: liens['maarif-palmier-princesses'] },
              { t: `, under 10 minutes from CFC. Everything is within walking distance in the evening: restaurants, pharmacies, supermarkets.${dePrix(prix.maarif, '', 'IB Signature apartments from')}` },
            ],
            [
              { t: 'For a quieter stay', gras: true },
              { t: ': ' },
              { t: 'Racine', href: liens['racine'] },
              { t: ' and ' },
              { t: "the Triangle d'Or", href: liens['triangle-d-or'] },
              {
                t: `, a quarter of an hour from CFC, with fine restaurants for a business dinner. Street parking is scarce: each apartment's listing says whether it has a space.${dePrix(racineTriangle, '', 'From')}`,
              },
            ],
            [
              { t: 'To go out on foot in the evening', gras: true },
              { t: ': ' },
              { t: 'Gauthier and the city centre', href: liens['gauthier-centre'] },
              { t: `, under 20 minutes from CFC.${dePrix(prix.gauthier, '', 'From')}` },
            ],
            [
              { t: 'For Sidi Maarouf', gras: true },
              { t: ': ' },
              { t: 'Maarif', href: liens['maarif-palmier-princesses'] },
              { t: ', about fifteen minutes away, is the closest of our neighbourhoods.' },
            ],
          ],
    },
  ];

  const date = dateEnLettres(HOTELS_RELEVE, langue);
  const s3: Bloc[] = [
    {
      genre: 'p',
      texte: fr
        ? `Le ${date}, trois hôtels d'affaires 4 étoiles affichaient, pour une nuit de janvier 2027 :`
        : `On ${date}, three 4-star business hotels showed, for a night in January 2027:`,
    },
    {
      genre: 'hotels',
      colonnes: fr ? ['Hôtel', 'Quartier', 'La nuit'] : ['Hotel', 'Neighbourhood', 'Per night'],
      lignes: HOTELS.map((h) => [h.nom, h.quartier, jetons ? jetonPrix(h.nuit, 'MAD') : fr ? `${nombre(h.nuit, 'fr')} MAD` : `MAD ${nombre(h.nuit, 'en')}`]),
    },
    {
      genre: 'note',
      texte: fr
        ? 'Source : Google Hotels, prix relevés en dirhams. Prix indicatifs, hors taxe de séjour, variables selon la date ; convertis au taux du jour dans la devise choisie.'
        : 'Source: Google Hotels, prices recorded in dirhams. Indicative prices, excluding tourist tax, varying with the date; converted at the daily rate into the chosen currency.',
    },
    {
      genre: 'p',
      texte: fr
        ? `${prix.casablanca ? `Chez IB Signature, les appartements de Casablanca se louent à partir de ${ecrirePrix(prix.casablanca, 'fr', jetons)} la nuit. ` : ''}Pour une ou deux nuits, l'hôtel reste pratique : réception, petit-déjeuner, ménage chaque jour. Dès trois ou quatre nuits, l'appartement prend l'avantage : une chambre séparée du salon pour travailler ou recevoir un appel, une cuisine pour ne pas dîner au restaurant chaque soir, et le linge hôtelier et le ménage professionnel compris.`
        : `${prix.casablanca ? `At IB Signature, apartments in Casablanca start from ${ecrirePrix(prix.casablanca, 'en', jetons)} a night. ` : ''}For one or two nights, a hotel remains convenient: reception, breakfast, daily housekeeping. From three or four nights, the apartment takes the lead: a bedroom separate from the living room to work or take a call, a kitchen so you do not eat out every evening, and hotel-grade linen and professional cleaning included.`,
    },
  ];

  const s4: Bloc[] = [
    {
      genre: 'p',
      texte: fr
        ? "L'aéroport Mohammed V est à 30 à 40 minutes en voiture de nos quartiers en dehors des heures de pointe. Le train relie aussi l'aéroport à la gare de Casa-Voyageurs en une trentaine de minutes, puis quelques minutes de taxi. Pour une arrivée tardive, choisissez un appartement avec arrivée autonome : sa fiche l'indique."
        : 'Mohammed V Airport is 30 to 40 minutes by car from our neighbourhoods outside rush hour. The train also links the airport to Casa-Voyageurs station in about thirty minutes, followed by a few minutes by taxi. For a late arrival, choose an apartment with self check-in: its listing says so.',
    },
  ];

  const s5: Bloc[] = [
    {
      genre: 'liste',
      items: (fr
        ? [
            'calculez vos trajets aux heures de pointe, surtout vers Sidi Maârouf ;',
            "vérifiez sur la fiche la connexion internet et l'espace de travail ;",
            "pour plusieurs collègues, un appartement de deux ou trois chambres coûte souvent moins que plusieurs chambres d'hôtel ;",
            'au-delà de quelques semaines, demandez-nous un tarif pour un séjour long.',
          ]
        : [
            'work out your commute at rush hour, especially to Sidi Maarouf;',
            'check the internet connection and workspace on the listing;',
            'for several colleagues, a two- or three-bedroom apartment often costs less than several hotel rooms;',
            'beyond a few weeks, ask us for a long-stay rate.',
          ]
      ).map((t) => [{ t }]),
    },
  ];

  return fr
    ? [
        { id: 'quartiers-affaires', titre: "Où sont les quartiers d'affaires de Casablanca ?", blocs: s1 },
        { id: 'ou-loger', titre: 'Quel quartier choisir selon votre rendez-vous ?', blocs: s2 },
        { id: 'appartement-ou-hotel', titre: 'Appartement ou hôtel pour quelques nuits ?', blocs: s3 },
        { id: 'aeroport', titre: "Arriver depuis l'aéroport", blocs: s4 },
        { id: 'conseils', titre: "Quelques conseils pour un séjour d'affaires", blocs: s5 },
      ]
    : [
        { id: 'business-districts', titre: "Where are Casablanca's business districts?", blocs: s1 },
        { id: 'where-to-stay', titre: 'Which neighbourhood to choose for your meetings?', blocs: s2 },
        { id: 'apartment-or-hotel', titre: 'Apartment or hotel for a few nights?', blocs: s3 },
        { id: 'airport', titre: 'Arriving from the airport', blocs: s4 },
        { id: 'tips', titre: 'A few tips for a business stay', blocs: s5 },
      ];
}

const aplatir = (m: Morceau[]) => m.map((x) => x.t).join('');

/**
 * La réponse déclarée : paragraphes et listes, mot pour mot ; le tableau des
 * hôtels devient une phrase (nom, quartier, prix) ; ni tableau des trajets, ni
 * note de source.
 */
function reponse(blocs: Bloc[], langue: Langue): string {
  const pv = langue === 'fr' ? ' ; ' : '; ';
  return blocs
    .map((b) =>
      b.genre === 'p'
        ? b.texte
        : b.genre === 'liste'
          ? b.items.map(aplatir).join(' ')
          : b.genre === 'hotels'
            ? b.lignes.map((l) => `${l[0]} (${l[1]}), ${l[2]}`).join(pv) + '.'
            : ''
    )
    .filter(Boolean)
    .join(' ');
}

/** `FAQPage` : sections 1 à 4, sous forme de questions. */
export function faqGuideAffaires(langue: Langue, prix: PrixAffaires): { q: string; r: string }[] {
  const s = sectionsGuideAffaires(langue, prix, {});
  const q =
    langue === 'fr'
      ? [
          "Où sont les quartiers d'affaires de Casablanca ?",
          'Quel quartier choisir pour un rendez-vous à CFC ?',
          "Appartement ou hôtel pour un voyage d'affaires à Casablanca ?",
          "Comment rejoindre le centre de Casablanca depuis l'aéroport ?",
        ]
      : [
          "Where are Casablanca's business districts?",
          'Which neighbourhood to choose for a meeting at CFC?',
          'Apartment or hotel for a business trip to Casablanca?',
          'How do you get from the airport to central Casablanca?',
        ];
  return s.slice(0, 4).map((x, i) => ({ q: q[i], r: reponse(x.blocs, langue) }));
}
