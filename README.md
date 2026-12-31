# Samuel Goldenberg

Développeur freelance à Boulogne-Billancourt, à mon compte depuis 2022, formé à 42 Paris. Je prends des missions en entreprise ou ponctuelles sur trois terrains : les applications métier, le C++ et la performance, l’intégration d’IA dans des outils existants.

[Écrire pour une mission](mailto:samgold0205@gmail.com?subject=Mission) · [LinkedIn](https://www.linkedin.com/in/samuelgoldenberg/)

Vous cherchez : [une application métier](#applications-métier) · [du C++ et de la performance](#c-et-performance) · [une intégration IA](#intégration-ia) · [mon parcours à 42](#parcours-42)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/trace-sombre.svg">
  <img src="assets/trace-clair.svg" alt="Tracé d’activité : un trait par jour de code depuis septembre 2024, empilé par projet. Les chiffres sont dans le tableau dépliable qui suit." width="100%">
</picture>

<!-- releve:trace -->
306 jours de code depuis septembre 2024, 2 171 commits. Relevé du 31 décembre 2026. Moteur de marché : relevé du 28 décembre 2026.
<!-- /releve:trace -->

<details>
<summary>Lire le tracé en chiffres</summary>

<!-- releve:chiffres -->
| Projet | Jours | Commits |
|---|---:|---:|
| Outils | 12 | 756 |
| Scoring de crédit | 30 | 630 |
| Moteur de marché | 226 | 494 |
| Lootely | 22 | 150 |
| École 42 | 41 | 94 |
| HyperTracker | 4 | 47 |

Journée la plus chargée : 27 décembre 2026, 384 commits.
Depuis le 23 décembre 2026, le relevé compte les commits de la branche principale de chaque dépôt, hors commits de fusion.
La hauteur d’un trait suit le logarithme du nombre de commits du jour.
<!-- /releve:chiffres -->

</details>

La plupart de mes dépôts sont privés : le code appartient à des clients ou n’est pas encore publié. Le tracé compte tous les commits, privés compris, et cette page donne le détail technique que les dépôts ne montrent pas.

**En ce moment.** <!-- releve:moment -->
26 jours de code sur les 30 derniers. Projets les plus actifs : Outils, Scoring de crédit.
<!-- /releve:moment -->

## Applications métier

Je pars d’un processus tenu à la main ou dans un tableur et j’en fais une application web : modèle de données, règles métier couvertes par des tests, comptes et droits, exports. Je livre aussi la mise en ligne, les sauvegardes et le guide d’utilisation.

<details>
<summary><b>Scoring de crédit</b> : un dossier comparé aux normes de chaque banque, en quelques secondes</summary>

Un cabinet de rachat de crédits vérifiait à la main chaque dossier contre les normes de chaque banque.

- L’application calcule l’endettement et le reste à vivre, puis rend un verdict offre par offre : laquelle passe, et pourquoi les autres échouent.
- Le cabinet modifie lui-même les normes des banques, sans développeur.
- Elle lit les relevés de compte : l’IA propose les lignes de crédit, l’analyste valide.
- Le récapitulatif PDF et la note Word sont produits depuis le dossier.
- Plus de 600 tests automatisés.

React, TypeScript, PocketBase, Mistral. Dépôt privé.

</details>

<details>
<summary><b>Lootely</b> : le commercial repart du rendez-vous avec la proposition déjà prête</summary>

Lootely loue la literie des hôtels. J’ai construit le site public, le simulateur de loyer, l’espace client et le back-office.

- Le commercial choisit l’équipement, le loyer se calcule, la proposition sort en PDF.
- En ligne sur [lootely.com](https://lootely.com).

React, TypeScript, PocketBase, génération PDF. Dépôt privé.

</details>

## C++ et performance

Quand un calcul est trop lent ou trop complexe, je le mesure, je le teste, puis je l’optimise. Le C m’a appris à gérer à la main la mémoire, les processus et les threads : quand un logiciel plante ou ralentit, je sais où chercher.

<details>
<summary><b>Moteur de backtest</b> : un moteur C++ qui relit le marché bougie par bougie</summary>

Un moteur développé à deux. Il rejoue des années de données, repère des structures de prix et simule les trades.

- C++23, SQLite, calcul parallèle.
- Autour du moteur, une interface React avec des graphiques financiers, pour voir chaque décision et comprendre chaque erreur.

Dépôt privé, hébergé hors de GitHub. Il figure dans le tracé grâce à un relevé fait depuis ma machine.

</details>

<details>
<summary><b>Projets 42 en C et C++</b> : réseau, concurrence, calcul</summary>

- [ft_irc](https://github.com/SG-0205/ft_irc) : un serveur de discussion qui parle le protocole IRC et sert plusieurs clients avec une seule boucle. C++.
- ft_linear_regression : prédire un prix par descente de gradient, sans bibliothèque de calcul. C++, noté 121.
- [Philosophers](https://github.com/SG-0205/Philosophers) : threads, verrous et blocages. C.
- [minishell](https://github.com/SG-0205/minishell) : un interpréteur de commandes, avec ses processus reliés par des tubes. C.
- [cub3d](https://github.com/SG-0205/cub3d) : un couloir en 3D dessiné par lancer de rayons à partir d’un plan en 2D. C.

</details>

## Intégration IA

Je relie un modèle aux outils qu’une équipe utilise déjà, par MCP. Le modèle lit les documents et prépare les saisies. Une personne valide avant tout enregistrement.

Dans l’application de scoring, la lecture des relevés de compte suit ce principe : l’IA propose les lignes de crédit, l’analyste valide. Modèle : Mistral.

## Parcours 42

42 est une école sans cours ni professeurs : on apprend en construisant, et chaque projet se défend devant d’autres étudiants qui lisent le code. J’y suis entré en mai 2023, j’ai terminé le tronc commun en avril 2026 et je poursuis en data. Niveau 11,20.

<!-- releve:bilan42 -->
31 projets et examens validés, dont 9 au-dessus de 100.
<!-- /releve:bilan42 -->

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/notes42-sombre.svg">
  <img src="assets/notes42-clair.svg" alt="Notes des projets et examens validés à 42, dans l’ordre des dates. Le détail est dans le tableau dépliable qui suit." width="100%">
</picture>

<details>
<summary>Tous les projets et leurs notes</summary>

<!-- releve:notes42 -->
| Date | Projet | Note sur 125 |
|---|---|---:|
| 20 mai 2023 | [Libft](https://github.com/SG-0205/libft) | 125 |
| 1er août 2023 | [ft_printf](https://github.com/SG-0205/ft_printf) | 100 |
| 3 octobre 2023 | get_next_line | 125 |
| 21 décembre 2023 | Born2beroot | 125 |
| 4 janvier 2024 | [push_swap](https://github.com/SG-0205/push_swap) | 92 |
| 20 mars 2024 | [minitalk](https://github.com/SG-0205/minitalk) | 106 |
| 4 avril 2024 | Exam Rank 02 | 100 |
| 29 avril 2024 | [fract-ol](https://github.com/SG-0205/fractol) | 115 |
| 22 août 2024 | Exam Rank 03 | 100 |
| 25 octobre 2024 | [Philosophers](https://github.com/SG-0205/Philosophers) | 100 |
| 25 octobre 2024 | [minishell](https://github.com/SG-0205/minishell) | 101 |
| 29 janvier 2025 | [cub3d](https://github.com/SG-0205/cub3d) | 105 |
| 1er mai 2025 | [CPP Module 00](https://github.com/SG-0205/CPP-42) | 100 |
| 7 mai 2025 | Exam Rank 04 | 100 |
| 12 mai 2025 | [CPP Module 01](https://github.com/SG-0205/CPP-42) | 100 |
| 13 mai 2025 | [CPP Module 02](https://github.com/SG-0205/CPP-42) | 80 |
| 14 mai 2025 | [CPP Module 03](https://github.com/SG-0205/CPP-42) | 100 |
| 15 mai 2025 | [CPP Module 04](https://github.com/SG-0205/CPP-42) | 100 |
| 20 mai 2025 | NetPractice | 100 |
| 11 septembre 2025 | [CPP Module 05](https://github.com/SG-0205/CPP-42) | 100 |
| 13 octobre 2025 | [CPP Module 06](https://github.com/SG-0205/CPP-42) | 100 |
| 14 octobre 2025 | Exam Rank 05 | 100 |
| 16 octobre 2025 | [CPP Module 07](https://github.com/SG-0205/CPP-42) | 100 |
| 17 octobre 2025 | [CPP Module 08](https://github.com/SG-0205/CPP-42) | 100 |
| 17 octobre 2025 | [CPP Module 09](https://github.com/SG-0205/CPP-42) | 100 |
| 26 novembre 2025 | [Inception](https://github.com/SG-0205/inception_42) | 100 |
| 4 janvier 2026 | [ft_irc](https://github.com/SG-0205/ft_irc) | 100 |
| 27 janvier 2026 | Exam Rank 06 | 100 |
| 15 avril 2026 | ft_resume | 100 |
| 15 avril 2026 | ft_transcendence | 115 |
| 10 décembre 2026 | ft_linear_regression | 121 |
<!-- /releve:notes42 -->

</details>

ft_transcendence s’est fait à quatre : PawCare, un logiciel de gestion pour cliniques vétérinaires, en Python et TypeScript. J’y étais responsable technique, chargé du cœur du serveur : architecture, relecture du code, aide aux autres quand ça bloquait.

## Sur l’établi

- **bettergit** : l’historique d’un dépôt Git dans le navigateur, lancé d’une commande. TypeScript, Node.
- **DockerDraw** : dessiner un environnement Docker Compose sur une toile, le tester, le lancer, puis exporter `compose.yaml`. TypeScript, Go.
- **[GXY](https://github.com/SG-0205/GXY)** : les rapports 13F-HR des grands gestionnaires américains, récupérés sur EDGAR, analysés et servis par une interface web locale. Python, TypeScript.
- **ActivityLogger** : une mesure d’audience sans cookies, à brancher sur n’importe quel site. TypeScript.
- **HyperTracker** : un carnet de musculation Android dont les données restent sur le téléphone. React Native, SQLite.

## Me joindre

[Écrire pour une mission](mailto:samgold0205@gmail.com?subject=Mission) ou passer par [LinkedIn](https://www.linkedin.com/in/samuelgoldenberg/). Donnez-moi le contexte, la stack et la durée : je réponds avec ce que je peux prendre en charge.

Langues : français, anglais (C2), espagnol (B2).

Le tracé et les chiffres de cette page sont produits chaque nuit par le code de ce dépôt (`src/`), sans service tiers.
