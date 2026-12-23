# 71 JOURS

Jeu Android en français pour la Terminale Bac Pro CR : étudier, organiser et construire une villa.
Étape 1 : le chapitre 5, « Étude de fondation superficielle ».

- **Installer** : ouvrir la page *Releases*, télécharger `71-JOURS.apk` sur le téléphone, l'ouvrir. Android 7 ou plus récent, sans internet.
- **Vérifier le contenu** : `A_VERIFIER.md`. Les textes, prix et tolérances sont dans `game/content/*.json`.
- **Cahier des charges** : `docs/PROMPT.md`.

Méthodes simplifiées pour apprendre : un vrai bâtiment demande un ingénieur qualifié et une étude de sol.

## Pour les développeurs

`cd game && npm ci && npm test && npm run build`, puis `cd android && ./gradlew assembleDebug`.
`npm run play -- --mode soin` joue le chapitre tout seul (`soin`, `negligent` ou `faux`).
Chaque envoi fait les tests, joue le chapitre sur un émulateur, puis publie l'APK.
