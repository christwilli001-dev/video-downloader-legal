# Didier Mixeur

Studio audio léger qui fonctionne directement dans le navigateur. Les pistes restent sur l'appareil : aucun envoi vers un serveur.

## Fonctionnalités

- Playlist : ajout de plusieurs fichiers, sélection, piste suivante/précédente, retrait d'une piste et vider la liste.
- Lecture/pause, retour et avance de 10 secondes, barre de recherche audio, lecture aléatoire et répétition.
- Réglage du volume, balance stéréo, vitesse de lecture, égaliseur trois bandes et préréglages (neutre, basses, voix, brillant), réverbération et réinitialisation.
- Téléchargement de la piste source sélectionnée. Les effets ne sont pas exportés dans un nouveau fichier.
- Interface responsive et contrôles tactiles.

## Compatibilité iPhone 6

La page utilise JavaScript compatible avec Safari iOS 12 et ne dépend d'aucune bibliothèque ni de WebGPU. Pour iPhone 6, mettez iOS à jour vers la dernière version proposée pour l'appareil (iOS 12.5.7), ouvrez le site avec une connexion sécurisée HTTPS, puis ajoutez-le à l'écran d'accueil si souhaité. Le navigateur doit rester au premier plan pendant l'écoute.

La lecture dépend des formats audio décodés par Safari. Les effets avancés reposent sur Web Audio et peuvent être indisponibles ou limiter les formats pris en charge sur un ancien appareil ; dans ce cas, la lecture de base reste proposée. iOS peut autoriser un seul fichier à la fois dans le sélecteur. Les téléchargements depuis une page web peuvent également être limités par Safari.

## Déploiement

Ouvrez `index.html` directement ou hébergez le dépôt sur GitHub Pages : **Settings → Pages → Deploy from a branch → `main` → `/ (root)`**.

En local, avec Node.js, lancez `npm start` et ouvrez `http://localhost:3000`.

## Limites importantes

L'application joue les pistes une par une ; elle ne superpose pas plusieurs pistes. L'égaliseur, la balance et la réverbération modifient l'écoute en temps réel, mais le bouton de téléchargement conserve uniquement le fichier audio original. Aucun export de mixage avec effets n'est généré.
