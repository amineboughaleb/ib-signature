import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { hote, redirectionCanonique, redirectionDeChemin, redirectionDeHote } from '@/lib/redirections';

/**
 * Le filtre des actions de serveur.
 *
 * Quelques heures après la mise en ligne, le journal du serveur s'est rempli
 * de la même erreur, des milliers de fois :
 *
 *     The Server Reference ID did not match the expected format.
 *     Received "x" / "0" / "1" / "action"
 *
 * Ce ne sont pas des visiteurs. C'est un robot qui balaie le web à la
 * recherche de sites en Next.js, et qui envoie au hasard un en-tête
 * `Next-Action` contenant « x », « 0 », « 1 », « action » - la même série,
 * en boucle. Il cherche une faille connue dans la façon dont Next résout les
 * actions de serveur. Il n'y en a pas ici : la requête échoue, rien n'est
 * exécuté, rien n'est écrit.
 *
 * Mais échouer coûte. Chaque tentative traverse le routeur, atteint la page,
 * lève une exception et laisse une trace. À raison de plusieurs par seconde,
 * cela suffit à saturer la mémoire d'un petit conteneur - et l'hébergeur
 * finit par le redémarrer, ce qui est très exactement le symptôme observé :
 * des courriels « Deploy Crashed » en série, sur un site qui n'a pourtant
 * aucun défaut.
 *
 * On arrête donc ces requêtes avant qu'elles n'entrent. Un identifiant
 * d'action légitime est une empreinte : quarante-deux caractères
 * hexadécimaux, générés à la construction. Tout ce qui n'a pas cette forme
 * n'a pas pu être fabriqué par ce site, et se voit refusé en une ligne, sans
 * exception, sans trace, sans coût.
 *
 * Le contrôle est volontairement grossier - une longueur et un alphabet. Il
 * n'a pas à savoir quelles actions existent : cela, Next le vérifie ensuite,
 * et mieux que nous. Il n'écarte que ce qui ne ressemble à rien.
 */

/* Les identifiants produits par la construction font quarante-deux caractères
   hexadécimaux. La fourchette est large à dessein : une version de Next qui
   changerait la longueur de son empreinte ne doit pas mettre le site à terre
   du jour au lendemain. */
const EMPREINTE = /^[0-9a-f]{20,128}$/i;

export function middleware(requete: NextRequest) {
  /* Les anciennes adresses d'abord, avant toute autre considération.
   *
   * L'ancien sous-domaine de la conciergerie ne sert plus aucun contenu : tout
   * ce qui l'atteint doit repartir, quelle que soit la requête. Ce contrôle
   * passe donc avant le filtre des actions de serveur - non par préséance, mais
   * parce que celui-ci laisse filer les navigations ordinaires dès la première
   * ligne, et qu'un visiteur venu de l'ancien lien n'aurait jamais été vu.
   *
   * 308, redirection permanente : c'est le code que les moteurs lisent comme
   * « cette page a déménagé pour de bon », celui qui transfère ce que
   * l'ancienne adresse avait accumulé. Il se met aussi en cache très
   * durablement chez le visiteur : c'est le prix d'un déménagement définitif,
   * et il l'est. (301 jusqu'au 4 octobre ; 308 dit la même chose et aligne
   * cette règle sur sa voisine.) */
  const ailleurs = redirectionDeHote(hote(requete.headers));
  if (ailleurs) return NextResponse.redirect(ailleurs, 308);

  /* Puis le `www`, vers le domaine nu.
   *
   * Après la table ci-dessus, et l'ordre n'est pas indifférent :
   * `www.conciergerie.ibsignature.com` commence lui aussi par `www.`, et la
   * règle canonique seule l'enverrait sur `conciergerie.ibsignature.com`, qui
   * repartirait aussitôt. Deux sauts là où la table en fait un - et une chaîne
   * de redirections est précisément ce qu'un moteur compte contre vous.
   *
   * 308 et non 301, contrairement à ses deux voisines. Les deux disent
   * « définitif » et transfèrent autant l'une que l'autre ; la différence est
   * que 308 préserve la méthode. Un formulaire de réservation posté sur le
   * `www` - parce que le visiteur y est arrivé par un lien ancien - traverse la
   * redirection au lieu d'être vidé de son contenu en chemin. Les deux autres
   * peuvent rester en 301 : elles mènent à une page fixe, où il n'y a jamais
   * rien à poster.
   */
  const canonique = redirectionCanonique(
    hote(requete.headers),
    requete.nextUrl.pathname,
    requete.nextUrl.search,
    requete.headers.get('x-forwarded-proto') || ''
  );
  if (canonique) return NextResponse.redirect(canonique, 308);

  /* Puis les fiches qui ont changé d'adresse.
   *
   * Après l'hôte, parce qu'un visiteur venu de l'ancien sous-domaine sur une
   * fiche renommée doit d'abord arriver sur le bon site ; et avant le filtre
   * des actions de serveur, pour la raison déjà dite - celui-ci laisse filer
   * les navigations ordinaires dès sa première ligne.
   *
   * La chaîne de requête est reportée telle quelle : un lien partagé porte
   * souvent des dates, et les perdre en chemin rendrait au voyageur une fiche
   * vide là où il attendait un prix. */
  const nouveauChemin = redirectionDeChemin(requete.nextUrl.pathname);
  if (nouveauChemin) {
    const cible = new URL(nouveauChemin, requete.url);
    cible.search = requete.nextUrl.search;
    return NextResponse.redirect(cible, 308);
  }

  const action = requete.headers.get('next-action');
  /* Absence d'en-tête : une navigation ordinaire, on ne s'en mêle pas. */
  if (action === null) return NextResponse.next();
  if (EMPREINTE.test(action.trim())) return NextResponse.next();
  /* 400 et rien d'autre : pas de page d'erreur à composer, pas de corps à
     écrire. Un robot n'a pas besoin d'explication, et lui en donner une
     coûterait précisément ce qu'on cherche à économiser. */
  return new NextResponse(null, { status: 400 });
}

/* Inutile de filtrer ce qui ne peut pas porter d'action de serveur : les
   fichiers statiques, les photographies, les images déposées.
 *
 * Et `admin/api/` en est exclu pour une raison plus sérieuse, apprise à mes
 * dépens. Dès qu'un intergiciel existe, Next met le corps de chaque requête
 * qu'il traite en mémoire tampon, pour qu'il puisse être lu deux fois - une
 * fois ici, une fois dans la route. Ce tampon est plafonné à dix mégaoctets,
 * et au-delà le corps est tronqué SANS erreur : la route reçoit un formulaire
 * incomplet, échoue à le lire, et rend un 500 qui ne dit rien.
 *
 * C'est exactement ce qui est arrivé au dépôt de photographies : quatre
 * images de trois mégaoctets font douze, et l'envoi a cessé de fonctionner du
 * jour où j'ai ajouté ce fichier. Le filtre n'a rien à faire sur cette route -
 * elle ne porte pas d'action de serveur - et l'en écarter lui rend son corps
 * entier. Le plafond est relevé dans next.config par précaution, pour les
 * autres routes qui pourraient un jour recevoir un fichier. */
export const config = {
  matcher: ['/((?!_next/static|_next/image|admin/api/|photos/|media/|favicon.ico|robots.txt|sitemap.xml).*)'],
};
