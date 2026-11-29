# Didier Mixeur — mini studio DJ

Interface de mixage à deux platines dans le navigateur, pensée pour rester légère et fonctionner sur Safari iOS 12, dont l'iPhone 6. Aucun framework, compte ou service externe n'est nécessaire.

## Utilisation

1. Ouvrez la page en HTTPS ou sur un navigateur récent.
2. Ajoutez des fichiers audio depuis **Bibliothèque & playlist**.
3. Touchez **A** ou **B** à côté d'une piste pour la charger sur une platine.
4. Lancez chaque platine séparément. Utilisez le mixeur central pour le crossfader et le volume master.

## Fonctionnalités

- Deux platines indépendantes, lecture simultanée, pause, CUE, recherche dans la piste, saut ±10 s et boucle individuelle.
- Playlist de fichiers locaux, chargement A/B et export de la liste au format M3U (sans les fichiers eux-mêmes).
- Crossfader, gain par platine, volume master et vitesse/pitch.
- Préréglages d'égaliseur, réglage graves/aigus, filtre passe-bas/passe-haut et réverbération.
- Mise en page mobile avec commandes tactiles larges et styles de compatibilité anciens navigateurs.

## Compatibilité iPhone 6

Le site évite les bibliothèques et la syntaxe JavaScript moderne, utilise des éléments audio HTML et conserve une solution de lecture simple si Web Audio n'est pas disponible. iOS 12 doit être mis à jour vers la dernière version offerte par l'appareil. Hébergez sur HTTPS (par exemple GitHub Pages), car les navigateurs mobiles imposent des restrictions aux fonctions audio et aux téléchargements.

Sur l'iPhone, ajoutez une piste, chargez-la sur une platine et touchez Lecture pour autoriser le son. Selon Safari, le format du fichier et la mémoire limitée de l'iPhone 6, certaines fonctions audio avancées peuvent être indisponibles. La lecture en arrière-plan n'est pas garantie. Les fichiers locaux ne quittent pas l'appareil.

## Limites

C'est un mini-mixeur web, pas une station DJ professionnelle : pas de pré-écoute casque séparée, de synchronisation automatique du tempo, de scratch tactile, d'enregistrement du mix final ni d'export des effets. Le contrôle intitulé « Pré-écoute » est un réglage d'interface indicatif et ne remplace pas une sortie casque séparée. Le téléchargement M3U exporte les noms de pistes, pas les fichiers audio. Le téléchargement des fichiers sources dépend des capacités du navigateur.

## Publication

Sur GitHub, activez **Settings → Pages → Deploy from a branch**, puis choisissez `main` et `/ (root)`. En local, `npm start` lance le serveur Node fourni.
