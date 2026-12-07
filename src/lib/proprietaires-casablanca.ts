/**
 * La page « Conciergerie Airbnb à Casablanca » et le guide « Louer son
 * appartement en courte durée à Casablanca » (lot du 7 décembre 2026,
 * pages conciergerie par ville). Les textes, les adresses et ce qui s'en
 * calcule, sans dépendance au serveur.
 *
 * Rien d'inventé : les chiffres viennent de `chiffres-proprietaires.ts`, les
 * quartiers et les prix du catalogue, au rendu. La page Marrakech n'est pas
 * créée : Amine ne l'a pas validée.
 */

import { dureeMoyenne, nuitees, pourcentLong, VALEURS } from './chiffres-proprietaires';

export type Langue = 'fr' | 'en';

/* ------------------------------------------------------------------ */
/* Les adresses                                                        */
/* ------------------------------------------------------------------ */

export const CHEMIN_CONCIERGERIE: Record<Langue, string> = {
  fr: '/conciergerie-airbnb/casablanca',
  en: '/airbnb-management/casablanca',
};

export const CHEMIN_GUIDE: Record<Langue, string> = {
  fr: '/guides/location-courte-duree-casablanca',
  en: '/guides/short-term-rental-casablanca',
};

/** La date du texte du guide, pour « mis à jour le » et les données structurées. */
export const GUIDE_DU = '2026-12-07';
export const PAGE_DU = '2026-12-07';

export function dateLongue(iso: string, l: Langue): string {
  const d = new Date(`${iso}T12:00:00Z`);
  const t = new Intl.DateTimeFormat(l === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
  return l === 'fr' ? t.replace(/^1 /, '1er ') : t;
}

/* ------------------------------------------------------------------ */
/* Le tableau des quartiers                                            */
/* ------------------------------------------------------------------ */

export type LigneQuartier = {
  nom: string;
  /** Le chemin de la page quartier, si elle est indexable dans cette langue. */
  lien?: string;
  logements: number;
  chambresMin?: number;
  chambresMax?: number;
  prix?: number;
  devise?: string;
};

/** Un libellé de quartier tel que Lodgify le porte, rendu lisible (« C.I.L » → « CIL »). */
export function libelleQuartier(brut: string): string {
  const q = String(brut || '').replace(/\s+/g, ' ').trim();
  if (/^c\.?\s*i\.?\s*l\.?$/i.test(q)) return 'CIL';
  if (/^art[\s-]?d[ée]co$/i.test(q)) return 'Art déco';
  return q;
}

/** Les lignes, triées par nombre de logements décroissant, puis par nom. */
export function trierLignes(lignes: LigneQuartier[]): LigneQuartier[] {
  return [...lignes].sort((a, b) => b.logements - a.logements || a.nom.localeCompare(b.nom, 'fr'));
}

export function chambres(l: LigneQuartier, langue: Langue): string {
  if (l.chambresMin == null) return '-';
  if (l.chambresMin === l.chambresMax) return String(l.chambresMin);
  return langue === 'en' ? `${l.chambresMin} to ${l.chambresMax}` : `${l.chambresMin} à ${l.chambresMax}`;
}

export function prixDes(l: LigneQuartier, langue: Langue): string {
  if (!l.prix || !l.devise) return '-';
  const n = new Intl.NumberFormat(langue === 'en' ? 'en-GB' : 'fr-FR').format(Math.round(l.prix)).replace(/[  ]/g, ' ');
  const d = l.devise.toUpperCase();
  if (langue === 'en') return d === 'EUR' ? `from €${n}` : `from ${d} ${n}`;
  return d === 'EUR' ? `dès ${n} €` : `dès ${n} ${d}`;
}

export const TABLEAU: Record<Langue, { quartier: string; logements: string; chambres: string; prix: string; note: (date: string) => string }> = {
  fr: {
    quartier: 'Quartier',
    logements: 'Appartements',
    chambres: 'Chambres',
    prix: 'Prix de la nuit',
    note: (date) => `Prix relevés dans notre catalogue le ${date}. Ils varient chaque jour selon la demande.`,
  },
  en: {
    quartier: 'Neighbourhood',
    logements: 'Apartments',
    chambres: 'Bedrooms',
    prix: 'Nightly rate',
    note: (date) => `Rates from our catalogue on ${date}. They change daily with demand.`,
  },
};

/* ------------------------------------------------------------------ */
/* La page « Conciergerie Airbnb à Casablanca »                        */
/* ------------------------------------------------------------------ */

export type Question = { q: string; r: string };

export function textesConciergerie(l: Langue, n: number) {
  const fr = l === 'fr';
  return {
    titre: fr ? 'Conciergerie Airbnb à Casablanca · IB Signature' : 'Airbnb property management in Casablanca · IB Signature',
    description: (avecMaarif: boolean) =>
      fr
        ? `Conciergerie Airbnb à Casablanca : ${n} appartements gérés au Triangle d'Or, à Racine, à Gauthier${avecMaarif ? ' et au Maârif' : ''}. Prix dynamiques, ménage hôtelier, audit gratuit.`
        : `Airbnb management in Casablanca: ${n} apartments managed in Triangle d'Or, Racine, Gauthier${avecMaarif ? ' and Maarif' : ''}. Dynamic pricing, hotel-grade cleaning, free audit.`,
    h1: fr ? 'Conciergerie Airbnb à Casablanca' : 'Airbnb property management in Casablanca',
    intro: fr
      ? 'IB Signature gère des appartements en location courte et moyenne durée à Casablanca, avec ses propres équipes : prix de la nuit ajusté chaque jour, ménage et linge hôteliers, accueil des voyageurs, entretien et reporting mensuel. Vous restez propriétaire de votre bien et de votre calendrier ; nous nous occupons du reste.'
      : 'IB Signature manages apartments for short and mid-term rental in Casablanca, with its own team: nightly rates adjusted every day, hotel-grade cleaning and linen, guest welcome, maintenance and monthly reporting. You keep your property and your calendar; we take care of the rest.',
    cta: fr ? 'Demander mon audit gratuit' : 'Request my free audit',
    ouTitre: fr ? 'Où nous gérons à Casablanca' : 'Where we operate in Casablanca',
    ouApres: fr
      ? "Ce sont les quartiers où séjournent les voyageurs d'affaires, les familles et les Marocains de retour pour quelques semaines : proches des bureaux, des restaurants et de la corniche."
      : 'These are the neighbourhoods where business travellers, families and Moroccans back home for a few weeks choose to stay: close to offices, restaurants and the Corniche.',
    servicesTitre: fr ? 'Ce que nous faisons pour vous' : 'What we do for you',
    services: fr
      ? [
          { t: 'Prix de la nuit', p: 'Tarifs ajustés chaque jour avec PriceLabs, selon la demande, la saison et les événements à Casablanca.' },
          { t: 'Annonces et réservations', p: 'Airbnb, Booking.com, Vrbo, Expedia et notre site, calendriers synchronisés.' },
          { t: 'Accueil', p: 'Arrivée autonome, présentation du logement, recommandations locales.' },
          { t: 'Ménage et linge', p: 'Ménage professionnel et linge hôtelier entre chaque séjour, contrôle qualité.' },
          { t: 'Entretien', p: 'Petites réparations et coordination des artisans.' },
          { t: 'Reporting', p: 'Rapport mensuel le 1er, versement avant le 5, calendrier consultable en temps réel.' },
        ]
      : [
          { t: 'Nightly rates', p: 'Adjusted daily with PriceLabs, based on demand, season and events in Casablanca.' },
          { t: 'Listings and bookings', p: 'Airbnb, Booking.com, Vrbo, Expedia and our own website, with synchronised calendars.' },
          { t: 'Welcome', p: 'Self check-in, apartment guide, local recommendations.' },
          { t: 'Cleaning and linen', p: 'Professional cleaning and hotel-grade linen between stays, quality control.' },
          { t: 'Maintenance', p: 'Minor repairs and coordination of tradespeople.' },
          { t: 'Reporting', p: 'Monthly report on the 1st, payment before the 5th, calendar available in real time.' },
        ],
    dureeTitre: fr ? 'Courte et moyenne durée, selon la saison' : 'Short and mid-term stays, depending on the season',
    duree: fr
      ? `Casablanca est d'abord une ville d'affaires : missions, formations, mutations, retours au pays. Une partie des voyageurs reste plusieurs semaines. Chez IB Signature, ${pourcentLong('fr')} des nuitées viennent de séjours d'au moins 28 nuits, et un séjour dure en moyenne ${dureeMoyenne('fr')} nuits. Nous combinons les deux pour protéger le prix de la nuit en haute saison et remplir les périodes creuses.`
      : `Casablanca is first of all a business city: assignments, training, relocations, Moroccans returning home. Some guests stay several weeks. At IB Signature, ${pourcentLong('en')} of nights come from stays of 28 nights or more, and a stay lasts ${dureeMoyenne('en')} nights on average. We combine both to protect the nightly rate in high season and fill the quieter periods.`,
    biensTitre: fr ? 'Les biens que nous gérons' : 'The properties we manage',
    biens: fr
      ? 'Des appartements meublés, du studio au quatre chambres, dans les quartiers centraux de Casablanca et sur la côte (Tamaris, Bouznika). Le bien doit être prêt à accueillir des voyageurs exigeants ; si quelques travaux ou un ameublement complémentaire sont nécessaires, nous vous le disons à l’audit.'
      : 'Furnished apartments, from studios to four bedrooms, in central Casablanca and on the coast (Tamaris, Bouznika). The property must be ready to welcome demanding guests; if some work or additional furniture is needed, we tell you at the audit.',
    coutTitre: fr ? 'Ce que cela coûte' : 'What it costs',
    cout: fr
      ? 'Une commission unique, en pourcentage du revenu généré, sans frais cachés. Le taux dépend du type de bien et vous est communiqué dès l’audit, gratuit et sans engagement.'
      : 'A single commission, as a percentage of the revenue generated, with no hidden fees. The rate depends on the type of property and is given to you at the audit, which is free and with no obligation.',
    faqTitre: fr ? 'Questions fréquentes' : 'Frequently asked questions',
    appelTitre: fr ? 'Recevez votre audit gratuit' : 'Get your free audit',
    lienGuide: fr ? 'Lire notre guide : louer son appartement en courte durée à Casablanca' : 'Read our guide: renting out your apartment short-term in Casablanca',
    fil: fr ? ['Propriétaires', 'Casablanca'] : ['Owners', 'Casablanca'],
    serviceType: fr ? 'Conciergerie de location courte durée' : 'Short-term rental management',
  };
}

/**
 * La FAQ de la page : deux réponses propres à Casablanca, deux reprises mot
 * pour mot de la FAQ des propriétaires (`faq.ts`), passées en paramètre pour
 * qu'il n'y ait qu'une source.
 */
export function faqConciergerie(l: Langue, reprises: { occuper: Question; mandat: Question }): Question[] {
  const fr = l === 'fr';
  return [
    fr
      ? {
          q: 'Faut-il habiter à Casablanca pour confier son bien ?',
          r: "Non. Nous assurons sur place l'accueil, le ménage et l'entretien. Vous suivez votre calendrier en temps réel et recevez un rapport chaque mois, où que vous soyez.",
        }
      : {
          q: 'Do I need to live in Casablanca?',
          r: 'No. We handle the welcome, cleaning and maintenance on site. You follow your calendar in real time and receive a report every month, wherever you are.',
        },
    fr
      ? {
          q: 'En combien de temps mon appartement est-il en ligne ?',
          r: 'En général, la première réservation arrive dans les 21 jours qui suivent la signature du mandat et la mise en ligne.',
        }
      : {
          q: 'How soon is my apartment online?',
          r: 'The first booking usually comes within 21 days of signing the mandate and going live.',
        },
    reprises.occuper,
    reprises.mandat,
  ];
}

/* ------------------------------------------------------------------ */
/* Le guide                                                            */
/* ------------------------------------------------------------------ */

export type Section = { id: string; titre: string; paragraphes?: string[]; liste?: string[]; tableau?: true; note?: string };

export function textesGuide(l: Langue) {
  const fr = l === 'fr';
  const sections: Section[] = fr
    ? [
        {
          id: 'introduction',
          titre: '',
          paragraphes: [
            "Casablanca n'est pas Marrakech. Ses voyageurs viennent moins pour les vacances que pour travailler, suivre une formation, préparer une installation ou revoir leur famille. Ils cherchent un appartement bien situé, propre, équipé pour travailler, et ils restent souvent plus longtemps qu'ailleurs. Ce guide rassemble ce que nous observons chaque jour en gérant des appartements dans la ville.",
          ],
        },
        {
          id: 'qui-loue',
          titre: 'Qui loue à Casablanca',
          paragraphes: [
            `Chez IB Signature, nous avons accueilli des voyageurs de ${VALEURS.nationalites} nationalités, pour ${nuitees('fr')} nuitées. Un séjour dure en moyenne ${dureeMoyenne('fr')} nuits, et ${pourcentLong('fr')} des nuitées viennent de séjours d'au moins 28 nuits : missions de plusieurs semaines, mutations, Marocains de retour pour l'été ou les fêtes. Cette demande de moyenne durée est une particularité de Casablanca : elle remplit les mois où les touristes sont rares.`,
          ],
          note: 'chiffres',
        },
        {
          id: 'quartiers',
          titre: 'Les quartiers et le prix de la nuit',
          tableau: true,
          paragraphes: [
            'Les quartiers centraux (Triangle d’Or, Racine, Gauthier, Maârif) concentrent la demande des voyageurs d’affaires : bureaux, restaurants et gare à quelques minutes. Les Princesses, Palmier et le CIL, plus résidentiels, conviennent aux familles et aux séjours longs. Sur la côte, à Tamaris et Bouznika, la demande se concentre sur l’été.',
          ],
        },
        {
          id: 'difference',
          titre: 'Ce qui fait la différence',
          liste: [
            'Les photos : la première impression se joue sur la première photo. Des photos professionnelles, prises à la lumière du jour, font partie de toute mise en ligne sérieuse.',
            'Le prix de la nuit : un prix fixe toute l’année laisse de l’argent sur la table en haute saison et vide le calendrier en basse saison. Un outil de tarification dynamique ajuste le prix chaque jour.',
            'Le linge et le ménage : c’est ce que les voyageurs commentent le plus dans leurs avis.',
            'L’arrivée autonome : boîte à clés ou serrure à code, pour accueillir un voyageur qui atterrit à minuit.',
            'Un vrai espace de travail et une connexion fiable : indispensables pour la clientèle d’affaires de Casablanca.',
            'La réactivité : répondre vite aux demandes améliore la place de l’annonce sur les plateformes.',
          ],
        },
        {
          id: 'equiper',
          titre: 'Équiper son appartement',
          paragraphes: [
            'Literie de qualité hôtelière, deux jeux de linge par lit, cuisine équipée (plaques, four ou micro-ondes, réfrigérateur, cafetière, vaisselle pour le nombre de couchages), lave-linge, climatisation, bureau et chaise, rideaux occultants, sèche-cheveux, fer à repasser. Les petits détails (cintres, prises près du lit, produits d’accueil) se retrouvent dans les avis.',
          ],
        },
        {
          id: 'regles',
          titre: 'Les règles à vérifier avant de louer',
          paragraphes: [
            'La location de courte durée au Maroc relève de la loi 80-14 sur les établissements d’hébergement touristique et de ses textes d’application, dont certaines modalités évoluent encore pour les particuliers. Avant de louer, vérifiez le règlement de copropriété de votre immeuble, qui peut encadrer la location meublée, et déclarez vos revenus locatifs. Nous faisons le point avec chaque propriétaire au moment de l’audit.',
          ],
        },
        {
          id: 'conciergerie',
          titre: 'Gérer soi-même ou confier à une conciergerie',
          paragraphes: [
            'Gérer soi-même, c’est répondre aux messages à toute heure, organiser chaque ménage, gérer les arrivées tardives et ajuster les prix. Une conciergerie s’en charge contre une commission sur le revenu. Pour choisir, posez quatre questions : qui fait le ménage (une équipe salariée ou des intervenants occasionnels) ? Comment le prix de la nuit est-il fixé ? Que contient le rapport mensuel, et quand êtes-vous payé ? Quelle est la durée du mandat, et comment en sortir ?',
          ],
        },
      ]
    : [
        {
          id: 'introduction',
          titre: '',
          paragraphes: [
            'Casablanca is not Marrakech. Its guests come less for holidays than to work, attend training, prepare a move or see their family. They look for a well-located, clean apartment that is set up for work, and they often stay longer than elsewhere. This guide brings together what we see every day managing apartments in the city.',
          ],
        },
        {
          id: 'who-rents',
          titre: 'Who rents in Casablanca',
          paragraphes: [
            `At IB Signature, we have welcomed guests of ${VALEURS.nationalites} nationalities, over ${nuitees('en')} nights. A stay lasts ${dureeMoyenne('en')} nights on average, and ${pourcentLong('en')} of nights come from stays of 28 nights or more: assignments of several weeks, relocations, Moroccans home for the summer or the holidays. This mid-term demand is a feature of Casablanca: it fills the months when tourists are scarce.`,
          ],
          note: 'chiffres',
        },
        {
          id: 'neighbourhoods',
          titre: 'Neighbourhoods and nightly rates',
          tableau: true,
          paragraphes: [
            'The central neighbourhoods (Triangle d’Or, Racine, Gauthier, Maarif) attract most of the business travellers: offices, restaurants and the station are minutes away. Les Princesses, Palmier and CIL, more residential, suit families and longer stays. On the coast, in Tamaris and Bouznika, demand peaks in summer.',
          ],
        },
        {
          id: 'difference',
          titre: 'What makes the difference',
          liste: [
            'Photos: the first impression is made by the first photo. Professional photos taken in daylight are part of any serious listing.',
            'The nightly rate: a fixed price all year leaves money on the table in high season and empties the calendar in low season. A dynamic pricing tool adjusts the rate every day.',
            'Linen and cleaning: this is what guests comment on most in their reviews.',
            'Self check-in: a key box or code lock, to welcome a guest who lands at midnight.',
            'A real workspace and a reliable connection: essential for Casablanca’s business travellers.',
            'Responsiveness: replying quickly to enquiries improves the listing’s ranking on the platforms.',
          ],
        },
        {
          id: 'furnishing',
          titre: 'Furnishing your apartment',
          paragraphes: [
            'Hotel-quality bedding, two sets of linen per bed, an equipped kitchen (hob, oven or microwave, fridge, coffee maker, tableware for the number of guests), washing machine, air conditioning, desk and chair, blackout curtains, hairdryer, iron. Small details (hangers, sockets by the bed, welcome products) show up in reviews.',
          ],
        },
        {
          id: 'rules',
          titre: 'Rules to check before renting',
          paragraphes: [
            'Short-term rental in Morocco falls under Law 80-14 on tourist accommodation and its implementing texts, some of which are still evolving for private owners. Before renting, check your building’s co-ownership rules, which may restrict furnished rentals, and declare your rental income. We go over this with every owner at the audit.',
          ],
        },
        {
          id: 'manager',
          titre: 'Managing it yourself or hiring a property manager',
          paragraphes: [
            'Managing it yourself means answering messages at any hour, organising every cleaning, handling late arrivals and adjusting prices. A property manager takes care of this for a commission on revenue. To choose one, ask four questions: who does the cleaning (a salaried team or occasional freelancers)? How is the nightly rate set? What does the monthly report contain, and when are you paid? How long is the mandate, and how do you get out of it?',
          ],
        },
      ];
  return {
    titre: fr
      ? 'Louer son appartement en courte durée à Casablanca : le guide 2027 · IB Signature'
      : 'Renting out your apartment short-term in Casablanca: the 2027 guide · IB Signature',
    description: fr
      ? 'Quartiers, voyageurs, prix de la nuit, saisons, équipement, conciergerie : ce qu’il faut savoir avant de louer son appartement en courte durée à Casablanca.'
      : 'Neighbourhoods, guests, nightly rates, seasons, furnishing, management: what to know before renting out your apartment short-term in Casablanca.',
    h1: fr ? 'Louer son appartement en courte durée à Casablanca' : 'Renting out your apartment short-term in Casablanca',
    parQui: (date: string) => (fr ? `Par IB Signature · mis à jour le ${date}` : `By IB Signature · updated ${date}`),
    sections,
    appel: fr
      ? 'Vous avez un appartement à Casablanca ? Recevez un audit gratuit, avec une estimation fondée sur votre bien, sous 48 heures.'
      : 'Own an apartment in Casablanca? Get a free audit, with an estimate based on your property, within 48 hours.',
    cta: fr ? 'Demander mon audit gratuit' : 'Request my free audit',
    versConciergerie: fr ? 'Notre conciergerie Airbnb à Casablanca' : 'Our Airbnb management in Casablanca',
    fil: fr ? ['Propriétaires', 'Guide : louer en courte durée à Casablanca'] : ['Owners', 'Guide: short-term renting in Casablanca'],
  };
}

/**
 * La ligne en bas des pages quartier, côté voyageurs. Sans le nom du quartier :
 * « au Triangle d'Or », « à Racine », « aux Princesses » demanderaient chacun
 * leur article, et une phrase fausse coûte plus qu'une phrase neutre.
 */
export function phraseProprietaireQuartier(l: Langue): string {
  return l === 'en' ? 'Own an apartment in this neighbourhood? Let us manage it.' : 'Vous possédez un appartement dans ce quartier ? Confiez-le-nous.';
}
