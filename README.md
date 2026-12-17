# Coach : course et muscu

Une appli de remise en forme pour iPhone. Elle alterne course à pied et musculation à la maison, avec un héros d'aventure qui progresse à chaque séance.

- **Course** : tu choisis le nombre de km et l'appli te propose une **boucle autour de toi**. Pendant la course, elle te guide à la voix (« Dans 50 mètres, tourne à droite ») et enregistre le tracé GPS, les kilomètres, le dénivelé et l'allure. La musique (YouTube Music, Spotify…) baisse le temps de l'annonce. Le guidage se coupe ou se réactive d'un appui sur le bandeau de la carte. Si tu quittes la boucle, elle te prévient et continue d'enregistrer ton vrai parcours. Tu peux aussi partir en course libre, sans boucle.
- **Muscu** : 78 exercices animés adaptés au matériel de la maison (barre, haltères, banc plat, banc bleu avec module jambes, banc à abdos rouge, elliptique). 16 séances prêtes à l'emploi et une **séance surprise** composée selon la zone et le temps que tu as. Un chrono par série, et la charge s'ajuste selon ton ressenti. Tu peux ajouter des séries ou des exercices quand tu veux.
- **Calendrier** : un programme de base que tu modifies comme tu veux (changer, déplacer ou ajouter une séance).
- **Héros** : de l'XP, des niveaux, plus de 80 trophées, des tenues, des décors, des compagnons, des titres et des défis de la semaine.
- **Poids** : tu le notes quand tu veux et tu suis ta courbe dans Stats.

Tes données restent sur ton téléphone. Pense à faire une sauvegarde de temps en temps depuis Stats, puis Sauvegarde.

## Deux façons de l'installer

### 1. Version web (rapide, gratuite)

Ouvre https://remithomas884502-code.github.io/coach-app/ dans **Safari**. Touche Partager, puis « Sur l'écran d'accueil ».

Limite : sur iPhone, une appli web perd le GPS quand l'écran est verrouillé. Pendant la course, l'écran reste donc allumé, avec un cadenas contre les fausses touches.

### 2. Appli iPhone (GPS écran verrouillé)

Cette version continue d'enregistrer la course et de parler **téléphone verrouillé dans la poche**.

Elle est compilée automatiquement sur un Mac de GitHub, il n'en faut pas chez toi. Le fichier `Coach.ipa` se trouve dans la release **« iphone »** du dépôt : https://github.com/remithomas884502-code/coach-app/releases/tag/iphone

Pour l'installer depuis un **PC Windows** avec ton identifiant Apple gratuit :

1. Installe **iTunes** et **iCloud**, de préférence les versions téléchargées sur le site d'Apple plutôt que celles du Microsoft Store.
2. Installe **Sideloadly** depuis sideloadly.io.
3. Branche ton iPhone en USB et accepte « Faire confiance à cet ordinateur ».
4. Ouvre Sideloadly, glisse `Coach.ipa` dans la fenêtre, entre ton identifiant Apple, puis clique sur **Start**.
5. Sur l'iPhone :
   - va dans Réglages, Général, **VPN et gestion de l'appareil**, et fais confiance à ton identifiant ;
   - active **Mode développeur** dans Réglages, Confidentialité et sécurité, puis redémarre.
6. Ouvre Coach et autorise la position, avec « Lorsque l'app est active ».

Avec un identifiant Apple gratuit, l'appli doit être réinstallée **tous les 7 jours**. Il suffit de refaire l'étape 4 : tes données sont conservées. Sideloadly peut aussi la renouveler automatiquement en Wi-Fi quand le PC est allumé.

Avec un compte développeur Apple (99 €/an), l'appli tient un an et peut passer par TestFlight.

## Pour les développeurs

- `www/` : l'appli web (HTML, CSS et JavaScript, sans étape de build).
- `ios/` : le projet iOS Capacitor. Le module natif `RunCoach` (dans `ios/App/App/CapacitorView.swift`) gère le GPS en arrière-plan, la voix et l'écran allumé.
- `.github/workflows/ios.yml` : compile `Coach.ipa` sans signature.
- `.github/workflows/pages.yml` : publie `www/` sur GitHub Pages.

Cartes : © OpenStreetMap. Boucles : service de calcul d'itinéraires piétons routing.openstreetmap.de.
