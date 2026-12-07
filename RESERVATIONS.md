# Pages publiques et serveur de réservation

Ce dépôt contient le menu et la page `/reservation/` (avec sa page de confidentialité). Il ne contient pas l’administration du restaurant ni les identifiants de la base.

La page utilise l’API HTTPS du VPS :
- `GET https://51-255-37-57.nip.io/api/reservations/settings` : réglages publics.
- `POST https://51-255-37-57.nip.io/api/reservations` : nouvelle demande, en attente de confirmation.

Les horaires, limites et réservations sont gérés par le superadmin de Beef House dans `https://beefhousepointage.vercel.app/`. Le VPS conserve toutes les données dans sa base de réservation dédiée. Le navigateur n’a aucun accès direct à la base ou à ses identifiants.

## Publication

Exécuter `npm ci`, puis `npm run build`. Vercel publie `dist` à partir de ce dépôt. Le menu reste à la racine ; la réservation est à `/reservation/`.

Pour utiliser également `reservation.beefhouse-marseille.fr`, rattacher ce domaine au même projet Vercel puis reprendre la valeur DNS indiquée par Vercel. La règle par nom d’hôte dans `vercel.json` affiche la page de réservation à la racine de ce sous-domaine sans remplacer le menu. Le code seul ne modifie pas le DNS.

L’API autorise les origines de production `menu.beefhouse-marseille.fr`, `reservation.beefhouse-marseille.fr` et `menubeefhouse.vercel.app`. D’autres origines exactes peuvent être configurées uniquement sur le serveur avec `RESERVATIONS_PUBLIC_ORIGINS` ; aucune autorisation générale pour les domaines de prévisualisation.

Les réservations en ligne restent fermées jusqu’à leur activation dans les réglages du pointage. L’envoi automatique d’e-mails n’est pas configuré ; l’équipe doit contacter les clients pour confirmer leur demande.

## Séparation des domaines

Le menu conserve son affichage précédent, sans lien de réservation. Les URL /reservation/ sur les autres hôtes redirigent vers https://reservation.beefhouse-marseille.fr/. Les fichiers restent dans ce dépôt, mais les réservations sont destinées uniquement au sous-domaine dédié. Le DNS de ce sous-domaine doit pointer sur le projet Vercel.
