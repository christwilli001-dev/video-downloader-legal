# Nova — assistant IA privé dans le navigateur

Nova est une application web statique en français avec un modèle de langage open source exécuté sur votre appareil. **Aucune clé API, aucun compte et aucun serveur d'IA ne sont nécessaires.**

## Démarrer

### GitHub Pages

1. Dans le dépôt, ouvrez **Settings → Pages**.
2. Choisissez **Deploy from a branch**, sélectionnez `main` et le dossier `/ (root)`, puis enregistrez.
3. Ouvrez l'adresse Pages affichée dans les réglages. Le déploiement peut prendre quelques minutes.

### En local

Avec Node.js 20 ou plus récent :

```sh
npm start
```

Puis ouvrez `http://localhost:3000`.

## Utiliser le modèle IA

Cliquez sur **Charger le modèle**. Au premier lancement, l'application télécharge le modèle open source Qwen 2.5 0.5B au format WebLLM (plusieurs centaines de mégaoctets, selon le navigateur et la version), puis l'exécute localement avec WebGPU. Les lancements suivants peuvent réutiliser le cache du navigateur.

- Pas de clé API ni d'inscription.
- Le navigateur et l'appareil doivent prendre en charge WebGPU. Un navigateur récent basé sur Chromium est recommandé ; la disponibilité dépend du système, du GPU et des pilotes. Le modèle peut ne pas fonctionner sur les téléphones ou navigateurs plus anciens.
- Une connexion internet est nécessaire au premier chargement pour obtenir le moteur WebLLM et les fichiers du modèle depuis esm.run et Hugging Face.
- Les messages sont traités localement par le navigateur ; ils ne sont pas envoyés à un service d'IA. Les conversations sont conservées dans le stockage local du navigateur.
- Si WebGPU n'est pas disponible, l'interface reste utilisable en mode rapide, qui fournit des réponses indicatives simples et **n'est pas un modèle d'IA générative**.

Le modèle peut générer des réponses erronées. Ne vous fiez pas uniquement à ses réponses pour des décisions importantes. Évitez de saisir des informations confidentielles sur un appareil partagé.

## Fonctions

- Interface responsive, conversation et historique local.
- Assistant IA local avec génération en continu et arrêt de génération.
- Export de conversation en fichier texte, effacement et suggestions de démarrage.
- Pas de compte, de clé API, de backend ou de collecte applicative de conversations.

## Déploiement statique

`index.html` est autonome : hébergez-le sur GitHub Pages ou tout service de fichiers statiques. `server.js` et `Dockerfile` permettent aussi un hébergement Node/Docker facultatif. Servez l'application en HTTPS pour bénéficier de la meilleure compatibilité navigateur.

## Technologies et attribution

L'interface charge [WebLLM](https://github.com/mlc-ai/web-llm) au démarrage du modèle et utilise le modèle Qwen 2.5 0.5B distribué via Hugging Face. Consultez leurs pages respectives pour les licences et conditions d'utilisation. Nova est une interface indépendante, non affiliée aux auteurs du modèle ou de WebLLM.
