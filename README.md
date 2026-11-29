# Nova — assistant IA avec API à quota gratuit

Nova est une interface web statique en français permettant d'utiliser des modèles hébergés par Google Gemini API ou GroqCloud. Il n'y a pas de serveur d'IA ni de clé préinstallée : l'utilisateur choisit un fournisseur, crée sa propre clé et la saisit dans l'interface.

## Démarrer

### GitHub Pages

Dans le dépôt, ouvrez **Settings → Pages**, sélectionnez **Deploy from a branch**, choisissez `main` et `/ (root)`, puis enregistrez. Ouvrez ensuite l'adresse Pages affichée dans les réglages.

### En local

Avec Node.js 20 ou plus récent :

```sh
npm start
```

Puis ouvrez `http://localhost:3000`.

## Configurer une API

Dans Nova, cliquez sur **Configurer API**, choisissez Google Gemini ou GroqCloud, entrez l'identifiant du modèle et collez votre clé personnelle. La clé reste en mémoire dans l'onglet courant et n'est pas conservée dans localStorage ou l'historique ; rechargez/fermez l'onglet pour l'effacer.

- **Google Gemini API** : créez et gérez une clé dans [Google AI Studio](https://aistudio.google.com/apikey). Le modèle par défaut est `gemini-2.5-flash` ; vérifiez la liste actuelle des modèles et quotas dans la [documentation officielle](https://ai.google.dev/gemini-api/docs).
- **GroqCloud** : créez une clé dans [la console Groq](https://console.groq.com/keys). Le modèle par défaut est `openai/gpt-oss-20b` ; vérifiez les noms disponibles dans la [documentation des modèles](https://console.groq.com/docs/models).

Les quotas gratuits, noms de modèles, conditions d'accès et limites changent selon le fournisseur, le compte, la région et le moment. « Gratuit » n'est pas une garantie de disponibilité illimitée ou permanente. Consultez les tableaux de bord avant usage.

## Sécurité et confidentialité

Cette version appelle les API directement depuis le navigateur afin de rester hébergeable sur GitHub Pages sans backend. Une clé utilisée dans un navigateur peut être inspectée dans les outils développeur et les requêtes réseau. Utilisez uniquement votre propre clé, ne partagez pas un onglet configuré et **ne publiez jamais votre clé dans le code source ou une instance publique**. Pour un déploiement destiné à d'autres utilisateurs, ajoutez un backend sécurisé qui garde les secrets côté serveur, applique authentification et limites de débit, ou laissez chaque utilisateur saisir sa propre clé.

Les messages sont transmis au fournisseur sélectionné pour générer une réponse. Consultez sa politique de confidentialité. L'historique des conversations est stocké localement dans le navigateur. Les réponses peuvent être incorrectes ; vérifiez les informations importantes.

## Fonctions

- Choix entre Gemini API et GroqCloud, identifiant de modèle configurable.
- Clé uniquement en mémoire dans l'onglet ; effacement manuel disponible.
- Historique local, conversations récentes, suggestions, export texte et effacement.
- Application statique compatible avec GitHub Pages ; serveur Node/Docker facultatif.
