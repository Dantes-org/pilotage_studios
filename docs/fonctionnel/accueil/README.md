# Accueil (welcome)

[← Documentation](../../README.md) › **Accueil**

> **Route** : `/` → **Feuille de route** (page d’accueil directe, Issue #3) ; `/accueil` → ancienne page d’accueil par rôle, hors nav  
> **Studio** : Tech  
> **Pages** : `src/pages/FeuilleDeRoutePage.tsx` (`/`), `src/pages/TicketsTraitesPage.tsx` (`/tickets-traites`), `src/pages/WelcomePage.tsx` (`/accueil`)  
> **Contenu rôle** : `src/utils/welcomeHomeByRole.ts` + `WelcomeRoleHome`  
> **Feuille de route** : [`feuille-de-route.md`](feuille-de-route.md) — `/` (alias `/feuille-de-route`)  
> **Tickets traités** : [`tickets-traites.md`](tickets-traites.md) — `/tickets-traites`

## Objet

**Page affichée à l’ouverture du Custom Widget dans Grist (`/`)** : la **feuille de route** — 3 colonnes **À traiter · Feedback · En cours** et CTA « Voir les tickets traités » (spec v6, Issue #3 ; voir [`feuille-de-route.md`](feuille-de-route.md)). Les tickets livrés vivent sur [`tickets-traites.md`](tickets-traites.md).

L’**ancien accueil par rôle** (Freelance, Responsable de département, Admin, Invité) reste disponible à la route **`/accueil`**, hors nav : un accueil léger selon le rôle avec barre de recherche (sauf Invité), **Assistant Pilotage** (chat lecture seule) et bloc **« Vos retours »**. Composition : bandeau recherche pleine largeur ; sur grand écran **assistant | Vos retours** ; sur mobile empilement (retours puis assistant). Les écrans métier restent dans la **nav** et le **menu compte**.

## Comportement

| Élément | Détail |
|---------|--------|
| Entrée | `MemoryRouter` démarre sur `/` (`initialEntries`) → `FeuilleDeRoutePage` |
| Feuille de route (`/`) | 3 colonnes v6, CTA « Voir les tickets traités », tiroir `TicketDrawer` — voir [`feuille-de-route.md`](feuille-de-route.md) |
| Tickets traités (`/tickets-traites`) | Colonne Livré, recherche, compteur, tableau trié par date, liste mobile — voir [`tickets-traites.md`](tickets-traites.md) |
| Accueil rôle (`/accueil`) | Salutation + (selon rôle) libellé / message court ; **pas** de colonne de raccourcis CTA (remplacée par l’assistant) |
| Freelance | Titre **« Bonjour [Prénom] »** ; bandeau recherche ; « À savoir » = rappel déclarer les jours ; écrans via nav / menu compte |
| Responsable | Titre **« Bonjour [Prénom] »** ; bandeau recherche ; écrans via nav / menu compte |
| Admin | Titre **« Bonjour [Prénom] »** ; bandeau recherche ; écrans via nav / menu compte |
| Invité | « Pilotage studios » + « Bonjour » + libellé rôle ; **pas** de barre de recherche ; **oui** Vos retours si e-mail OK ; assistant visible |
| Profil vide / erreur | Message explicite ; **pas** de barre de recherche ; **pas** de Vos retours |
| **Assistant** | Panneau intégré (`AssistantChatPanel` embedded) : questions par **nom** de mission ; faits CRA côté widget ; config URL/jeton en session ; **N/A `Page_*`**. Hors `/accueil` : FAB + tiroir |
| Recherche d’accueil | Bandeau pleine largeur ; suggestions → fiches produit / mission / personne ; cibles filtrées par `Page_*` ; pas Invité |
| **Vos retours** | Cartes Feedback de l’auteur session ; Actifs / Archivés ; lien feuille de route ; drawer ticket |
| Kanban complet | **Présent sur `/`** (feuille de route) et `/tickets-traites` ; absent de l’ancienne page `/accueil` |
| Nav | `WidgetNav` : chrome **Page précédente** · Accueil · modules · **menu compte** |
| Layout | Panneau large ; split desktop assistant \| retours |
| Fallback | Route `*` → redirection vers `/` (feuille de route) |

### Droits / `Page_*`

| Sujet | Choix | Motif |
|-------|-------|--------|
| Route `/` (Feuille de route) | **Fixé ouvert** — aucune garde `Page_*` | Page d’accueil directe ouverte à tous (voir [`feuille-de-route.md`](feuille-de-route.md)) |
| Route `/tickets-traites` | **Fixé ouvert** — aucune garde `Page_*` | Même ouverture que la feuille de route |
| Route `/accueil` | Ancienne page d’accueil par rôle, hors nav ; pas de nouvelle colonne (`Page_accueil` inchangée dans `Acl_profil` / `Droits_pages`) | Pas de nouvelle colonne |
| Assistant sur `/accueil` (+ FAB ailleurs) | **N/A `Page_*`** — comme le feedback flottant | Essai lecture seule ; restreindre plus tard (#145) |
| Anciens CTA par rôle | **Non rendus** — catalogue encore calculé dans `welcomeHomeByRole` (tests) ; écrans via nav / menu compte | Simplification accueil (#140) |
| Barre de recherche sur `/accueil` | **N/A `Page_*`** — variante selon `Role` ; cibles filtrées par `Page_produits` / `Page_missions` / `Page_equipe` | Pas de route `/recherche` |
| Bloc « Vos retours » | **N/A `Page_*`** — variante sur `/accueil` ; Invité inclus si e-mail OK | Pas de route `/mes-retours` |
| Feuille de route et Tickets traités | **Fixé ouvert** sans `Page_*` | Voir [`feuille-de-route.md`](feuille-de-route.md) et [`tickets-traites.md`](tickets-traites.md) |

## Données Grist

- Profil session : `Acl_profil` (rôle + `Page_*`) via `useAclProfil` — déjà chargé pour la nav.
- Prénom accueil Freelance / Admin / Resp. : `Equipe.Prenom_Nom` résolu avec l’e-mail de session (`displayName` dans `useAclProfil`, déjà utilisé pour le menu compte) — **pas** de clé API ni d’appel REST dédié.
- **« Voir en tant que »** : chacun ne lit que sa fiche `Acl_profil` (règle Owner UI 2026-11-23 : seul le propriétaire du document voit toutes les fiches). Le widget prend cette fiche pour le prénom et « Vos retours ». Une formule `user.Email` dans une colonne ne fournit pas la personne.
- Recherche d’accueil (lazy, lecture) : `Tableau_de_pilotage_SDPC_Produits_SDPC`, `Missions`, `Equipe` via `fetchAllowlistedTable` — tables déjà allowlistées ; **pas** de nouvelle table ni d’écriture.
- Vos retours (lazy, lecture) : `Kanban` + `Kanban_commentaires` via `fetchAllowlistedTable` — déjà allowlistées ; filtre UX par e-mail session ; **pas** d’écriture pour le marqueur « lu » (localStorage).
- Kanban complet / commentaires drawer : sur `/` (feuille de route) et `/tickets-traites` ; le bloc « Vos retours » de `/accueil` lit les mêmes tables.
- Pas d’écriture pour l’accueil rôle (hors FAB feedback global).

## Hors scope

- Contenu marketing / branding Marianne / hero image
- Tuiles recopiant **toute** la nav
- Tableaux de bord chiffrés (reste BDC, jours CRA, alertes)
- Mini-kanban sur l’ancienne page d’accueil
- Colonne Grist lu/non-lu ; route `/mes-retours` ; sync multi-appareils du marqueur « lu »
- Redirection auto Freelance → `/cra/declarer`
- Personnalisation éditable dans Grist (CMS d’accueil)
- Drag-and-drop des cartes ; édition commentaires (corps Résumé/Détail Admin = feuille de route)
- Sync automatique GitHub ↔ Grist ; notifications mail
- Analyse page `/analyse` (l’assistant essai est sur `/accueil` / FAB — hors scope marketing)
- Recherche Invité ; cibles BDC / PA / CRA / kanban ; route `/recherche` ; recherche dans `WidgetNav`
