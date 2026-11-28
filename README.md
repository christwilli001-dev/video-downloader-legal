# WhatsApp Lite pour iPhone 6 (iOS 12)

Interface web ultra-légère pour lire et envoyer des messages WhatsApp depuis Safari sur un iPhone 6.
Tout se fait dans la page web : **aucun terminal n'est nécessaire pour l'utiliser**.

## Utilisation (depuis le téléphone)

1. Ouvrez l'adresse du serveur dans Safari.
2. **Première visite** : choisissez votre code d'accès (6 caractères minimum). Il est mémorisé sur l'iPhone.
3. **Lier WhatsApp** : saisissez le numéro du téléphone où WhatsApp est installé (ex : `22890123456`),
   appuyez sur « Obtenir le code », puis sur ce téléphone :
   *WhatsApp > Réglages > Appareils connectés > Connecter un appareil > Associer avec le numéro de téléphone à la place*
   et tapez le code à 8 caractères. La liste de vos discussions apparaît toute seule.
4. Safari > Partager > « Sur l'écran d'accueil » pour l'utiliser comme une app.

> Faites d'abord la création du code d'accès vous-même : tant qu'aucun code n'existe, le premier visiteur peut le définir.
> Sur un hébergeur, définissez plutôt la variable `ACCESS_TOKEN` (voir plus bas).

## Où faire tourner le serveur ?
Le serveur (Node.js 20+) doit tourner en permanence quelque part : l'iPhone 6 ne peut pas l'héberger.

**Option A : hébergeur en ligne (sans terminal).** Un hébergeur qui accepte un `Dockerfile` (Render, Railway, Fly.io, un VPS…) :
- déployez ce dossier (le `Dockerfile` est fourni) ;
- ajoutez un **disque persistant** monté sur `/data` (sinon la liaison WhatsApp est perdue à chaque redéploiement) ;
- définissez la variable `ACCESS_TOKEN` avec votre code ;
- ouvrez l'adresse HTTPS fournie sur l'iPhone.

**Option B : un PC/Raspberry Pi à la maison.** `npm install` puis `npm start` ; ouvrez `http://IP_DU_PC:3000` (même Wi-Fi).

## Variables d'environnement (facultatives)
| Variable | Rôle |
|---|---|
| `ACCESS_TOKEN` | Code d'accès imposé (sinon créé depuis la page) |
| `DATA_DIR` | Dossier de la session WhatsApp, de l'historique et du code (disque persistant) |
| `PORT` | Port (3000 par défaut) |
| `TRUST_PROXY=1` | Derrière un hébergeur : lit l'IP réelle pour le blocage anti-brute-force |

## Fonctions
- Liste des discussions (dernier message, heure, non-lus), recherche, noms des groupes.
- Conversation avec séparateurs de jours, envoi de texte.
- Médias signalés par un libellé (`[Photo]`, `[Message vocal]`…), non téléchargés pour rester léger.
- Reconnexion automatique, y compris au retour sur Safari après mise en veille.
- Historique (50 derniers messages par discussion) conservé dans `data.json`.

## Limites
- iOS 12 ne gère pas les notifications push web : le compteur n'apparaît que dans la page ouverte.
- Pas d'images/vidéos, pas de réponses/citations.
- En ligne, utilisez impérativement HTTPS (fourni par les hébergeurs). Sur le Wi-Fi maison, HTTP suffit.
- `data.json` et `auth_info/` contiennent vos messages et votre session WhatsApp : protégez-les.

## Dépannage
- **Pas de code de jumelage / erreur 405** : WhatsApp change son protocole. Mettez à jour :
  `npm install @whiskeysockets/baileys@latest` (ou redéployez après avoir changé la version dans `package.json`).
- **« Session terminée »** : l'appareil a été retiré depuis le téléphone ; refaites la liaison.
- **Page inaccessible** : même Wi-Fi, pare-feu (port 3000), ou adresse de l'hébergeur.
