/**
 * Les textes du référencement (lot du 7 décembre 2026) : l'ordre et le nom des
 * villes, les titres et descriptions de l'accueil, et ceux des fiches,
 * générés à partir des champs du logement.
 *
 * Module sans dépendance : il se teste seul (dans `scripts/verifier.mjs`),
 * et la fiche comme l'accueil en tirent leurs balises.
 */

export type Langue = 'fr' | 'en';

/* ------------------------------------------------------------------ */
/* Les villes                                                          */
/* ------------------------------------------------------------------ */

/** Le nom d'une ville tel qu'on l'écrit dans la langue de la page. */
const EN_FRANCAIS: Record<string, string> = { Marrakesh: 'Marrakech', Tangier: 'Tanger', Fez: 'Fès' };

export function nomVille(ville: string, langue: Langue | string): string {
  const v = String(ville || '').trim();
  return langue === 'en' ? v : EN_FRANCAIS[v] || v;
}

/** L'ordre du filtre des villes : Casablanca, Marrakech, Bouznika, Tamaris, puis les autres par ordre alphabétique. */
const ORDRE = ['casablanca', 'marrakesh', 'marrakech', 'bouznika', 'tamaris'];

export function ordreVilles(villes: string[]): string[] {
  const rang = (v: string) => {
    const i = ORDRE.indexOf(v.trim().toLowerCase());
    return i < 0 ? ORDRE.length : i;
  };
  return [...new Set(villes.filter(Boolean))].sort((a, b) => rang(a) - rang(b) || a.localeCompare(b, 'fr'));
}

/* ------------------------------------------------------------------ */
/* L'accueil                                                           */
/* ------------------------------------------------------------------ */

export function titreAccueil(langue: Langue): string {
  return langue === 'en'
    ? 'IB Signature · Apartments for rent and property management in Casablanca'
    : 'IB Signature · Appartements à louer et conciergerie à Casablanca';
}

export function descriptionAccueil(langue: Langue, n: number): string {
  return langue === 'en'
    ? `${n} quality apartments in Casablanca, Marrakech and on the coast, run by our own team: self check-in, hotel-grade linen, professional cleaning.`
    : `${n} appartements de standing à Casablanca, Marrakech et sur la côte, tenus par nos équipes : arrivée autonome, linge hôtelier, ménage professionnel.`;
}

/* ------------------------------------------------------------------ */
/* Les fiches                                                          */
/* ------------------------------------------------------------------ */

export type FicheSeo = {
  nom: string;
  ville: string;
  quartier?: string;
  chambres?: number;
  voyageurs?: number;
  surface?: number;
  prixDepuis?: number;
  devise?: string;
  equipements?: string[];
};

/**
 * Le nom du logement, sans ce que l'annonce y a ajouté pour les plateformes :
 * « Number One Racine • 2BR • Terrace + parking » devient « Number One Racine »,
 * « The 37 Gauthier - Large 1BR flat - wifi & parking » devient « The 37 Gauthier ».
 */
export function nomCourt(nom: string): string {
  const n = String(nom || '').replace(/\s+/g, ' ').trim();
  const coupe = n.split(/\s+(?:•|·|\||-|–)\s+/)[0].trim();
  return coupe || n;
}

type Genre = 'studio' | 'appartement' | 'villa' | 'maison';

function genre(f: FicheSeo): Genre {
  const n = String(f.nom || '').toLowerCase();
  if (/\bvilla\b/.test(n)) return 'villa';
  if (/\b(house|home|maison)\b/.test(n)) return 'maison';
  if (/\bstudio\b/.test(n) || f.chambres === 0) return 'studio';
  return 'appartement';
}

/** « appartement 2 chambres », « studio », « villa 5 chambres » ; en anglais « 2-bedroom apartment ». */
export function typeDeLogement(f: FicheSeo, langue: Langue): string {
  const g = genre(f);
  const n = Number(f.chambres) || 0;
  if (langue === 'en') {
    if (g === 'studio') return 'studio';
    const nom = g === 'villa' ? 'villa' : g === 'maison' ? 'house' : 'apartment';
    return n ? `${n}-bedroom ${nom}` : nom;
  }
  if (g === 'studio') return 'studio';
  if (!n) return g;
  return `${g} ${n} chambre${n > 1 ? 's' : ''}`;
}

const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const norme = (s: string) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/**
 * « au Triangle d'Or », « à Racine » ; en anglais « in Racine ». Le libellé du
 * quartier tel que la fiche le porte, avec l'article que le français demande.
 */
const QUARTIERS: Record<string, { fr: string; en: string }> = {
  'triangle d or': { fr: "au Triangle d'Or", en: "in Triangle d'Or" },
  maarif: { fr: 'au Maârif', en: 'in Maarif' },
  princesses: { fr: 'aux Princesses', en: 'in Les Princesses' },
  'les princesses': { fr: 'aux Princesses', en: 'in Les Princesses' },
  'art deco': { fr: 'dans le quartier Art déco', en: 'in the Art Deco district' },
  'c i l': { fr: 'au CIL', en: 'in CIL' },
  cil: { fr: 'au CIL', en: 'in CIL' },
  cfc: { fr: 'à Casablanca Finance City', en: 'in Casablanca Finance City' },
  'atlas golf': { fr: "à l'Atlas Golf", en: 'at Atlas Golf' },
  'centre ville': { fr: 'au centre-ville', en: 'in the city centre' },
};

/** La distance d'édition entre deux mots courts (une faute de frappe vaut 1). */
function distance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 1) return 2;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

function dansLeQuartier(quartier: string, ville: string, langue: Langue): string {
  const q = String(quartier || '').trim();
  if (!q) return '';
  const k = norme(q);
  /* Un quartier qui répète la ville (« Tamiris » pour Tamaris) n'apporte rien. */
  const kv = norme(ville);
  if (!k || distance(k, kv) <= 1) return '';
  const connu = QUARTIERS[k];
  if (connu) return connu[langue];
  return langue === 'en' ? `in ${q}` : `à ${q}`;
}

/** Les atouts, dans cet ordre, au plus deux. */
const ATOUTS: { cle: string; fr: string; en: string }[] = [
  { cle: 'piscine', fr: 'piscine', en: 'pool' },
  { cle: 'terrasse', fr: 'terrasse', en: 'terrace' },
  { cle: 'parking', fr: 'parking', en: 'parking' },
  { cle: 'vue_mer', fr: 'vue mer', en: 'sea view' },
];

function atouts(f: FicheSeo, langue: Langue): string {
  const eq = new Set(f.equipements || []);
  const l = ATOUTS.filter((a) => eq.has(a.cle))
    .slice(0, 2)
    .map((a) => a[langue]);
  if (!l.length) return '';
  return langue === 'en' ? `, with ${l.join(' and ')}` : `, avec ${l.join(' et ')}`;
}

function prix(f: FicheSeo, langue: Langue): string {
  if (!f.prixDepuis || !f.devise) return '';
  const p = Math.round(f.prixDepuis).toLocaleString(langue === 'en' ? 'en-GB' : 'fr-FR').replace(/[  ]/g, ' ');
  const d = f.devise.toUpperCase();
  if (langue === 'en') return d === 'EUR' ? ` From €${p} a night.` : ` From ${d} ${p} a night.`;
  return d === 'EUR' ? ` Dès ${p} € la nuit.` : ` Dès ${p} ${d} la nuit.`;
}

/** Le `title` d'une fiche : « The 28 Triangle d'Or, appartement 2 chambres à Casablanca · IB Signature ». */
export function titreFiche(f: FicheSeo, langue: Langue): string {
  const type = typeDeLogement(f, langue);
  const ville = nomVille(f.ville, langue);
  return langue === 'en'
    ? `${nomCourt(f.nom)}, ${type} in ${ville} · IB Signature`
    : `${nomCourt(f.nom)}, ${type} à ${ville} · IB Signature`;
}

export const DESCRIPTION_MAX = 160;

/**
 * La `description` d'une fiche, 160 caractères au plus. Au-delà, les atouts
 * partent d'abord, puis l'arrivée autonome, puis le prix ; en dernier recours,
 * on coupe sur un mot, jamais au milieu.
 */
export function descriptionFiche(f: FicheSeo, langue: Langue): string {
  const type = majuscule(typeDeLogement(f, langue));
  const ville = nomVille(f.ville, langue);
  const quartier = dansLeQuartier(f.quartier || '', f.ville, langue);
  const surface = f.surface ? (langue === 'en' ? ` of ${f.surface} m²` : ` de ${f.surface} m²`) : '';
  const lieu = quartier ? (langue === 'en' ? ` ${quartier}, ${ville}` : ` ${quartier}, ${ville}`) : langue === 'en' ? ` in ${ville}` : ` à ${ville}`;
  const capacite = f.voyageurs ? (langue === 'en' ? `, sleeps ${f.voyageurs}` : `, jusqu'à ${f.voyageurs} personnes`) : '';
  const fin = (autonome: boolean) =>
    langue === 'en'
      ? ` Linen and cleaning included${autonome ? ', self check-in' : ''}.`
      : ` Linge et ménage compris${autonome ? ', arrivée autonome' : ''}.`;
  const composer = (avecAtouts: boolean, autonome: boolean, avecPrix = true) =>
    `${type}${surface}${lieu}${capacite}${avecAtouts ? atouts(f, langue) : ''}.${fin(autonome)}${avecPrix ? prix(f, langue) : ''}`;
  for (const [a, b, c] of [
    [true, true, true],
    [false, true, true],
    [false, false, true],
    [false, false, false],
  ] as const) {
    const t = composer(a, b, c);
    if (t.length <= DESCRIPTION_MAX) return t;
  }
  const t = composer(false, false, false).slice(0, DESCRIPTION_MAX - 1);
  return t.slice(0, t.lastIndexOf(' ')).replace(/[\s,.;:]+$/, '') + '…';
}
