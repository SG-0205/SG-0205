# Entretien

Le README de profil se met à jour seul. Cette page dit quoi faire dans les autres cas.

## Comment ça marche

Chaque nuit vers 4 h ou 5 h (3 h 17 UTC), l'Action `Relevé du jour` :

1. lance les tests ;
2. relit les commits de chaque dépôt du compte par l'API GitHub, avec un jeton en lecture seule ;
3. redessine les quatre graphiques de `assets/` et réécrit les cinq zones du README ;
4. commite sous le nom `github-actions[bot]`, seulement si quelque chose a changé.

Les zones sont délimitées par des repères en commentaire, `<!-- releve:NOM -->` et
`<!-- /releve:NOM -->`. Tout le reste du README s'écrit à la main. Ne pas effacer un repère :
le relevé s'arrêterait avec une erreur qui le nomme.

| Fichier | Contenu | Qui l'écrit |
|---|---|---|
| `data/socle.json` | activité jusqu'au 22 décembre 2026, reprise du site | personne, il est figé |
| `data/github.json` | commits GitHub depuis le 23 décembre 2026, par jour et par projet | l'Action |
| `data/moteur.json` | commits du moteur de marché depuis le 23 décembre 2026 | `npm run moteur` |
| `data/releve.json` | date des deux derniers relevés | l'Action et `npm run moteur` |
| `data/projets42.json` | projets et examens validés à 42 | à la main |

Seuls comptent les commits de la branche principale de chaque dépôt, hors commits de fusion.
Une nuit sans changement ne produit aucun commit ; la date du relevé avance quand même au
bout de sept jours.

## Vérifier en local

Il faut Node 24 ou plus récent. Aucune dépendance à installer.

```sh
npm test            # tous les tests
npm run generer     # reproduit graphiques et README à partir de data/, sans réseau
```

## Relever le moteur de marché

Son dépôt ne vit pas sur GitHub : l'Action ne le voit pas.

```sh
npm run moteur -- /chemin/du/depot
git add -A && git commit -m "relevé du moteur" && git push
```

Par défaut, le script compte les commits de l'adresse donnée par `git config user.email` dans
ce dépôt. Si les commits y sont signés de plusieurs noms ou adresses, les passer tous :

```sh
npm run moteur -- /chemin/du/depot --auteur "un nom" --auteur "une adresse"
```

Le script affiche le nombre de commits trouvés : zéro alors qu'il y a eu du travail veut dire
qu'une identité manque.

## Ajouter une note 42

Ajouter l'entrée dans `data/projets42.json`, puis :

```sh
npm run generer && npm test
```

Le graphique, le tableau et la phrase de bilan suivent. Le niveau, lui, est écrit à la main
dans le README, section « Parcours 42 ».

## Ranger un nouveau dépôt privé

Un dépôt inconnu est rangé dans « Outils ». Pour le rattacher à un autre projet, ou pour
l'écarter du relevé, modifier le secret `TABLE_PROJETS` du dépôt de profil. C'est un objet
JSON, nom du dépôt vers étiquette :

```json
{ "nom-du-depot": "scoring", "une-archive": null }
```

Étiquettes possibles : `scoring`, `lootely`, `moteur`, `hypertracker`, `outils`, `42`.
`null` écarte le dépôt. La table reste dans le secret : aucun nom de dépôt privé ne doit
apparaître dans un fichier suivi par git. Pour les essais en local, la même table se range
dans `table-projets.local.json`, que git ignore.

```sh
gh secret set TABLE_PROJETS --repo SG-0205/SG-0205 < table-projets.local.json
```

## Renouveler le jeton

Le secret `JETON_RELEVE` est un jeton à droits fins : tous les dépôts, « Contents » et
« Metadata » en lecture, rien d'autre. Quand il expire, l'Action échoue avec
`GitHub a répondu 401`. En créer un nouveau avec les mêmes droits, puis :

```sh
gh secret set JETON_RELEVE --repo SG-0205/SG-0205
```

## Quand l'Action échoue

GitHub envoie un e-mail. Rien n'est cassé sur le profil : le relevé n'écrit aucun fichier
quand il échoue, les graphiques de la veille restent, et la date affichée dit leur âge.

| Message | Cause | Remède |
|---|---|---|
| `GitHub a répondu 401` | jeton expiré ou révoqué | renouveler le jeton |
| `GitHub a répondu 403` | jeton sans les bons droits, ou quota dépassé | vérifier les droits, relancer plus tard |
| `Relevé GitHub en recul` | le relevé compte moins de commits que le précédent : jeton qui ne voit plus tous les dépôts, dépôt supprimé ou historique réécrit | vérifier le jeton ; si le recul est voulu, lancer en local `node src/generer.ts --github --accepter-recul`, puis commiter |
| `TABLE_PROJETS absente` ou `illisible` | secret manquant ou JSON invalide | reposer le secret |
| `Repère releve:NOM absent ou en double` | un repère du README a été effacé ou copié | le remettre |
| un test échoue | une modification à la main enfreint une règle du README | lire le nom du test |

Les messages ne citent jamais de nom de dépôt : les journaux d'une Action d'un dépôt public
sont publics.

GitHub suspend une Action planifiée après 60 jours sans activité du dépôt. Elle se réactive
depuis l'onglet Actions, ou en la lançant à la main :

```sh
gh workflow run releve.yml --repo SG-0205/SG-0205
```

## Le jour où le site est en ligne

Ajouter son adresse à la main dans le README, à côté des liens « Écrire » et « LinkedIn »,
en haut et dans la section « Me joindre ».
