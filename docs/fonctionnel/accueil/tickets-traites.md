# Tickets traités

[← Accueil](README.md) › **Tickets traités**

> **Route** : `/tickets-traites`  
> **Page** : `src/pages/TicketsTraitesPage.tsx`  
> **Accès** : uniquement par le CTA « Voir les tickets traités » de la [feuille de route](feuille-de-route.md)  
> **Données** : table Grist `Kanban` — colonne `Colonne_kanban` = `livre` (lecture seule ici)

## Objet

Liste tous les tickets **livrés** (Feedback et Produit) de la colonne Grist `livre`, sortis de la feuille de route pour ne plus l’écraser. « Ouvrir » affiche le même tiroir que la feuille de route (`TicketDrawer`), sans recharger l’iframe.

## Comportement

| Élément | Détail |
|---------|--------|
| En-tête | `h1` « Tickets traités » + sous-titre ; à droite, bouton secondaire « Retour à la feuille de route » (routeur interne → `/feuille-de-route`) |
| Recherche | `fr-search-bar`, libellé « Rechercher un ticket traité » ; filtre **titre, résumé (ou message de repli d’un Feedback sans résumé), type (libellé affiché), thème, auteur**, insensible à la casse et aux accents, à la saisie et sur validation ; champ vide → tous les tickets |
| Compteur | `role="status"` `aria-live="polite"` : « 12 tickets affichés » ; « 3 tickets affichés sur 12 » uniquement quand la recherche masque des tickets (`shown < total` ; une recherche qui ramène tout affiche « 12 tickets affichés ») ; « 1 ticket affiché » ; « 0 ticket affiché » |
| Tableau (desktop) | `Titre · Nature · Type · Auteur · Date · Ouvrir` ; trié **du plus récent au plus ancien** par défaut ; seule **Date** est triable (bouton ≥ 44 px, `aria-sort` `descending` puis `ascending`) ; date « 17 déc. 2026 » ; fin de ligne : bouton « Ouvrir » (`aria-label` « Ouvrir le ticket <titre> », ≥ 44 px) ; une date absente reste en fin de tri dans les deux sens |
| Mobile | Le tableau devient une liste de cartes empilées : titre, Nature · Type, auteur · date, bouton « Ouvrir » ≥ 44 px ; pas de défilement horizontal |
| Détail | `TicketDrawer` existant : « Fermer », Échap, clic sur le voile ; le focus revient au bouton « Ouvrir » ; non-Admin = lecture seule, aucun champ d’édition |
| États | **Normal** ; **Chargement** (compteur « … », message « Chargement… », 3 lignes squelettes) ; **Vide** (compteur « 0 ticket affiché », message « Aucun ticket traité ne correspond à cette recherche. Modifiez les termes recherchés ou revenez à la feuille de route. », tableau absent) ; **Erreur** (alerte « Impossible de charger les tickets traités. Vérifiez votre connexion, puis réessayez. » + « Réessayer », tableau absent ; en-tête et retour conservés) |

### Droits / `Page_*`

| Sujet | Choix | Motif |
|-------|-------|--------|
| Route `/tickets-traites` | **Fixé ouvert** — aucune garde `Page_*` | Même ouverture que la feuille de route |

Aucune écriture Grist propre à cette page : le tiroir conserve les règles de la feuille de route (déplacement de colonne et édition Résumé / Détail réservés aux Admin).

## Données Grist

Lecture de la table `Kanban` via `fetchAllowlistedTable` (allowlist existante) ; aucune nouvelle table, aucun changement de schéma.

## Hors scope

- Groupement par mois, pagination, export
- Nouvelle table ou colonne Grist
