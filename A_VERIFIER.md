# À vérifier par l'enseignant : chapitre 5

Ce fichier liste chaque valeur, règle et formule utilisée dans le chapitre 5 du jeu, avec sa source.
Cochez ce qui est juste. Pour changer un nombre, le fichier à modifier est indiqué.

**Sources**
- **Descente** : Cours « Descente de charge »
- **P1-01** : Principes et conventions. **P1-02** : Terrassements et fondations. **P1-03** : Béton armé
- **Cahier** : votre document de commande du jeu (`docs/PROMPT.md`). La valeur n'est pas dans une leçon.
- **À valider** : valeur que j'ai choisie, faute de source. À regarder en premier.

## 1. À regarder en premier : valeurs que j'ai choisies

| ☐ | Valeur | Où elle sert | Fichier |
|---|---|---|---|
| ☐ | Attentes : 4 HA12, L = 0,90 m, retour l = 0,25 m, donc coupe 1,12 m | TP 4 | `dossier-a.json` |
| ☐ | Fond de fouille à 1,10 m ; béton de propreté 5 cm, débord 10 cm | Maquette | `maquette.js`, `dossier-a.json` |
| ☐ | Le plan a 2 semelles isolées au centre et des semelles filantes autour | Plan de fondation | `ch05.js` |
| ☐ | Semelle filante : 125 kN par mètre de mur | Calcul de la largeur | `dossier-a.json` |
| ☐ | Hauteur gardée à 0,35 m (la règle demande 0,325 m) | Étude | `dossier-a.json` |
| ☐ | Eau : 1 L de trop par sac = +1,5 cm d'affaissement et −1,5 MPa | Gâchée | `tolerances.json` |
| ☐ | Cisaille : main à 20 cm au moins de la lame | TP 4 | `tolerances.json` |
| ☐ | Retour élastique de l'acier : 5,5 % de l'angle | Pliage | `tolerances.json` |
| ☐ | Écart entre deux barres : 25 cm au plus | Choix des aciers | `tolerances.json` |
| ☐ | Vibreur : rayon d'action 30 cm, environ 2 s par point (temps raccourci pour le jeu) | TP 7 | `tolerances.json` |
| ☐ | Cône d'Abrams : 5 coups par couche dans le jeu (25 au laboratoire, écrit à l'écran) | Gâchée | `gestes-beton.js` |
| ☐ | Béton versé à moins de 1 m de haut, en couches de 20 cm | TP 7 | `tolerances.json` |
| ☐ | Prix, amendes et provision de 600 000 DJF | Jauge de budget | `prix.json` |
| ☐ | Aciers placés en haut : la semelle ne garde que 30 % de sa résistance en flexion | Banc d'essai | `calc.js` |

## 2. Formules

| ☐ | Règle | Exemple de la villa | Source |
|---|---|---|---|
| ☐ | Nser = G + Q | 346,74 kN | Descente |
| ☐ | Nu = 1,35 G + 1,5 Q | 475,60 kN | Descente |
| ☐ | Surface S = N / q adm | 346,74 / 250 = 1,387 m² ; / 200 = 1,734 m² | Descente |
| ☐ | Côté a = √S, arrondi aux 5 cm supérieurs | 1,20 m, puis 1,35 m | Descente |
| ☐ | Vérification σ = N / (a × a) ≤ q adm | 190,3 ≤ 200 kN/m² | Cahier (voir partie 5) |
| ☐ | Semelle filante : largeur = N / q adm | 0,50 m, puis 0,65 m | Descente, Cahier |
| ☐ | Hauteur h ≥ (a − b) / 4 + 0,05 | 0,325 m, on retient 0,35 m | Cahier |
| ☐ | Acier As = Nu (a − b) / (8 d fsu) | 5,01 cm² par sens, donc 7 HA10 (5,50 cm²) | Cahier |
| ☐ | fsu = 500 / 1,15 | 43,48 kN/cm² | Cahier |
| ☐ | Volume V = a × a × h | 0,638 m³ par semelle | P1-02 |
| ☐ | Ciment = V × 350 / 50, arrondi au sac supérieur | 1,28 m³, donc 9 sacs | P1-02, P1-01 |
| ☐ | Barre à deux crochets : longueur projetée + 16 Ø | 1,25 + 0,16 = 1,41 m | Cahier |
| ☐ | Coude à 90° : (L + l) − 2,5 Ø | 0,90 + 0,25 − 0,03 = 1,12 m | Cahier |
| ☐ | Masse d'une barre = 0,006165 × Ø² | HA10 : 0,617 kg/m | P1-03 |

## 3. Valeurs techniques

| ☐ | Valeur | Source |
|---|---|---|
| ☐ | Charges : terrasse G 6,90 et Q 1,0 ; étage G 6,04 et Q 1,5 kN/m² | Descente |
| ☐ | Trame 4,00 × 5,00 m, poutres 20 × 45, poteau 25 × 25 | Cahier |
| ☐ | q adm : 250 kN/m² au rapport, 200 kN/m² mesuré | Cahier |
| ☐ | Béton 350 kg/m³ : 7 sacs, 400 L de sable, 800 L de gravier, 175 L d'eau par m³ | P1-03 |
| ☐ | Gâchée d'un sac : 57 L de sable, 114 L de gravier, 25 L d'eau (soit 3 et 6 caisses de 20 L) | P1-03, calcul |
| ☐ | Enrobage de la semelle : 5 cm | Cahier |
| ☐ | Recouvrement des attentes : 60 cm au-dessus de la semelle | Cahier |
| ☐ | Affaissement : S1 1 à 4 cm, S2 5 à 9, S3 10 à 15, S4 16 et plus. Demandé : S3 | S3 : Cahier ; les autres : norme NF EN 206 |
| ☐ | Cure : 7 jours | P1-03 |

## 4. Tolérances des gestes (`game/content/tolerances.json`)

| ☐ | Geste | Bon jusqu'à | Zéro à partir de |
|---|---|---|---|
| ☐ | Longueur coupée | 1 cm | 3 cm |
| ☐ | Angle plié | 2° | 6° |
| ☐ | Écartement des barres | 1,5 cm | 4 cm |
| ☐ | Axe des attentes | 1,5 cm | 4 cm |
| ☐ | Niveau de l'arase | 1,5 cm | 4 cm |
| ☐ | Réponse d'un calcul | 1 % | |

## 5. Différences entre vos leçons et le cahier (j'ai suivi le cahier)

1. **Contrainte sous la semelle.** La leçon ajoute le poids propre de la semelle, le cahier non. Avec le poids propre : 199,0 kN/m² au lieu de 190,3. Les deux méthodes donnent 1,35 m.
2. **La villa.** L'exemple de la leçon a des travées de 4,50 m, des poutres 20 × 40, 310,12 kN et une semelle de 1,30 m. Le jeu a 5,00 m, 20 × 45, 346,74 kN et 1,35 m.
3. **Enrobage.** La leçon P1-03 dit 2,5 à 4 cm, « plus en zone saline ». Le jeu utilise 5 cm pour la semelle.

## 6. Limites du modèle

Le banc d'essai est simplifié pour apprendre : il compare le sol, le poinçonnement (règle des bielles) et la flexion.
Le jeu le dit aux élèves : un vrai bâtiment demande un ingénieur qualifié et une étude de sol.
