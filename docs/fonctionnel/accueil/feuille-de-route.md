# Feuille de route

[← Accueil](README.md) › **Feuille de route**

> **Route** : `/` (page d’accueil directe du widget) — alias `/feuille-de-route` conservé pour les liens existants (menu compte, « Vos retours »)  
> **Page** : `src/pages/FeuilleDeRoutePage.tsx`  
> **Page liée** : [Tickets traités](tickets-traites.md) — `/tickets-traites`  
> **Tickets** : table Grist `Kanban` (`Nature` = Feedback \| Produit)  
> **Conversation** : table Grist `Kanban_commentaires` + drawer `TicketDrawer`

## Objet

Page **directement affichée à l’ouverture du widget** : la **feuille de route** du kanban partagé, limitée à 3 colonnes — **À traiter · Feedback · En cours** (spec v6, Issue #3). Les tickets livrés (colonne Grist `livre`) ne figurent plus sur cette page : ils vivent sur la page dédiée [Tickets traités](tickets-traites.md), atteinte par le CTA « Voir les tickets traités ».

L’ancien accueil par rôle (recherche, assistant, Vos retours) reste accessible à la route `/accueil`, hors nav — voir [README.md](README.md).

## Comportement

| Élément | Détail |
|---------|--------|
| Accès | **Ouvert à tous** les profils qui voient le widget — **hors `Page_*`** (fixé ouvert) |
| En-tête | `h1` « Feuille de route » + sous-titre ; CTA primaire **« Voir les tickets traités »** en haut à droite, sans compteur — **seul accès** à la page des traités (routeur interne, sans rechargement) |
| Colonnes | **À traiter · Feedback · En cours** — dans cet ordre en desktop, en mobile (empilées) et dans le DOM. Titre `h2` + compteur `fr-badge` (le nombre seul), sans sous-titre |
| Libellé « Backlog » | Renommé **« À traiter »** partout dans l’interface (`KANBAN_COLUMN_LABEL`, libellés d’accessibilité). **Seul le libellé change** : l’identifiant technique `backlog`, les données Grist et le schéma sont inchangés — aucune migration |
| Carte | Composant `KanbanCard` existant : titre, **un seul badge** (Feedback → type Idée / Bug / Question en `purple-glycine` ; Produit → statut À venir `info`, Plus tard sans classe, En cours `new`), thème (masqué si vide), résumé limité à 2 lignes (`.resume-2l`), méta « Auteur · date » (« Léa · 17 déc. 2026 »), « Voir la fiche » non focusable. Un seul bouton par carte |
| Clic carte | Ouvre le tiroir « fiche » (`TicketDrawer` existant, `<dialog>` latéral droit `min(48rem, 94vw)`) : conversation, déplacement de colonne Admin, édition Résumé / Détail Admin |
| États | **Normal** ; **Chargement** (compteurs « … », message « Chargement… » par colonne — une seule région live `role="status"` : « Chargement de la feuille de route… ») ; **Vide** (3 colonnes, compteur 0, « Aucun ticket dans cette colonne. ») ; **Erreur** (colonnes retirées, alerte + « Réessayer » ; en-tête et CTA conservés) |
| Accessibilité | Cibles ≥ 44 px, focus visible, ordre de tabulation À traiter → Feedback → En cours, une seule région `role="status"` sur le chargement, `role="alert"` sur l’erreur |
| Feedback flottant | Bouton « Un retour ? » reste disponible sur cette page |
| Assistant | FAB « Assistant » présent sur cette page (le panneau n’y est pas embarqué) ; masqué sur `/accueil` (panneau déjà embarqué) et sur `/assistant-parc` |
| Nav | `WidgetNav` inchangé (pas de Header / Footer DSFR, pas de Marianne, une seule iframe, `MemoryRouter`) |

### Droits / `Page_*`

| Sujet | Choix | Motif |
|-------|-------|--------|
| Routes `/` et `/feuille-de-route` | **Fixé ouvert** — aucune garde `Page_*` | Feuille de route visible par tous |
| Page `/tickets-traites` | **Fixé ouvert** — aucune garde `Page_*` | Même ouverture que la feuille de route |
| Menu compte | **N/A** | Conteneur ; le lien suit la règle ci-dessus |

## Données Grist

`Kanban` (lecture + create Feedback + update colonne / corps Admin) · `Kanban_commentaires` (create + lecture drawer). Pas de nouvelle table, aucun changement de schéma, aucune migration.

### Édition corps (Admin)

| Champ drawer | Colonne Grist | Qui |
|--------------|---------------|-----|
| Résumé | `Resume` (obligatoire) | Admin (`isAdminRole` / standalone) |
| Détail | `Message` (optionnel) | Admin |

Pas d’édition Titre / guides / commentaires depuis ce chantier. ACL document déjà Owner/Admin `+CRUD` sur `Kanban`.

**Liens et code dans le corps** (Feedback et Produit) : Markdown léger via `MissionProse` — `http(s)://…` (nouvel onglet), **chemins internes** MemoryRouter `[Documentation](/outils/regles-metier)` (navigation dans le widget, sans recharger la page Grist), code inline `` `…` `` et blocs fence ` ``` `. Schémas `javascript:` et URLs `//…` refusés ; le contenu code est affiché en texte échappé (pas d’HTML brut).

## Hors scope

- Drag-and-drop des cartes ; édition commentaires ; édition Titre / guides
- Mini-kanban sur l’ancienne page d’accueil en plus de cette page
- Interrupteur Admin pour couper la page par rôle (V1)
- Sync automatique GitHub ↔ Grist ; notifications mail
- Groupement par mois / pagination / export de la page Tickets traités
