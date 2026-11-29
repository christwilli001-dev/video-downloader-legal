# Didier Mixeur — mini studio DJ

Mini-mixeur web à deux platines avec soundboard, conçu pour rester léger et fonctionner avec Safari iOS 12 (iPhone 6). Pas de framework ni de compte. Les fichiers audio sont lus depuis l'appareil.

## Utilisation

1. Ouvrez le site en HTTPS.
2. Ajoutez vos fichiers audio dans **Bibliothèque & playlist**.
3. Touchez **A** ou **B** pour charger chaque morceau sur une platine.
4. Touchez Lecture sur chaque platine pour autoriser l'audio. Réglez ensuite le crossfader, gain, pitch et effets.
5. Les quatre boutons **CUE 1–4** mémorisent la position courante au premier toucher ; les touchers suivants reviennent à ce point.

## Fonctionnalités

- Deux platines indépendantes, lecture simultanée, recherche dans le morceau, pause, CUE, saut ±10 s et répétition de piste.
- Playlist de fichiers locaux, chargement A/B, suppression et export M3U de la liste (pas des fichiers).
- Mixeur central avec crossfader, gain par platine et master.
- Pitch/vitesse, boutons hot-cue, tempo manuel, tap tempo, métronome.
- Égaliseur graves/aigus et préréglages, filtre passe-bas/passe-haut, réverbération.
- Pads d'effets sonores synthétisés localement : kick, snare, hi-hat, clap, riser, impact, sweep et horn.

## Compatibilité iPhone 6

- Interface à une colonne sur petit écran, contrôles tactiles, fichiers locaux et JavaScript sans dépendances modernes.
- iPhone 6 doit utiliser la dernière version d'iOS disponible pour lui (iOS 12.5.7). Hébergez sur HTTPS (GitHub Pages convient).
- L'audio doit être déclenché par un toucher utilisateur. Safari peut suspendre le son lorsque l'onglet est en arrière-plan.
- Web Audio et les effets avancés dépendent du navigateur, du format du son et de la mémoire disponible. Si Web Audio n'est pas disponible, la lecture HTML audio basique reste possible, mais les effets synthétisés ne fonctionneront pas.
- Les performances avec deux pistes et les effets simultanés peuvent varier sur l'ancien matériel. Gardez les morceaux courts/légers et fermez les autres onglets.

## Limites honnêtes

Ce n'est pas une copie complète d'un logiciel DJ Windows. La pré-écoute casque indépendante, le scratch vinyle, l'analyse automatique BPM/forme d'onde, la synchronisation musicale intelligente et l'enregistrement/export du mix final ne sont pas inclus. Le bouton SYNC règle le pitch par rapport à la référence 120 BPM ; il ne détecte pas le vrai tempo d'un morceau. Le réglage Pré-écoute est indicatif, sans sortie casque séparée. Le téléchargement M3U contient les noms de pistes, pas les fichiers. Les pads FX sont des sons générés par Web Audio et non des samples enregistrés.

## Publication

Sur GitHub, activez **Settings → Pages → Deploy from a branch**, puis choisissez `main` et `/ (root)`. En local, `npm start` lance le serveur fourni.
