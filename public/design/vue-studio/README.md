# Vue Studio — prototypes HTML (spike)

## En clair

Deux maquettes HTML autonomes pour faire réagir l’équipe (Philippe et autres) sur une
idée de « vue studio » : qui travaille sur quels produits. Ce n’est **pas** encore
l’écran Accueil du widget React — seulement des fichiers à ouvrir dans le navigateur
ou via des liens publics.

| Prototype | Idée |
|-----------|------|
| **Constellation** | Personnes (cercles) reliées aux produits (carrés) par des traits = prestations |
| **Orbites** | Chaque produit = planète ; les personnes gravitent autour (satellites) |

Données fictives. Pas de météo Weekly. Pas de connexion Grist.

## Voir le dessin (un clic)

Liens [raw.githack](https://raw.githack.com/) (rendu HTML, `Content-Type: text/html`) — branche `main` :

- [Constellation](https://raw.githack.com/Dantes-org/pilotage_studios/main/design/vue-studio/prototype-constellation-studio.html)
- [Orbites](https://raw.githack.com/Dantes-org/pilotage_studios/main/design/vue-studio/prototype-orbites-studio.html)

Ne pas utiliser jsDelivr pour les `.html` de ce dépôt : il sert souvent
`text/plain`. Les liens blob GitHub (`…/blob/…`) montrent le **code**, pas le rendu.

## Ouvrir en local

Depuis la racine du dépôt :

```bash
open design/vue-studio/prototype-constellation-studio.html
open design/vue-studio/prototype-orbites-studio.html
```

Ou double-clic dans le Finder. Aucun serveur n’est requis.

Les mêmes fichiers sont aussi sous `public/design/vue-studio/` : Vite les copie dans
`dist/` au build, ce qui les publie sur GitHub Pages après merge sur `main`.

## URLs Pages (après merge)

Base : `https://dantes-org.github.io/pilotage_studios/`

- [Constellation](https://dantes-org.github.io/pilotage_studios/design/vue-studio/prototype-constellation-studio.html)
- [Orbites](https://dantes-org.github.io/pilotage_studios/design/vue-studio/prototype-orbites-studio.html)

## Hors scope

- Implémentation React Accueil / nav / gardes
- Sync kanban Nature=Produit (cette carte Feedback reste hors feuille de route produit)
