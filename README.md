# Nova — assistant IA

Nova est une interface web statique en français pour Google Gemini API et GroqCloud. L'application n'inclut ni clé API ni backend d'IA : chaque utilisateur fournit sa propre clé. Les offres gratuites et leurs modèles/quota changent ; vérifiez les tableaux de bord officiels avant usage.

## Démarrer

### GitHub Pages

Dans le dépôt, ouvrez **Settings → Pages**, choisissez **Deploy from a branch**, puis `main` et `/ (root)`. Enregistrez et ouvrez l'adresse Pages affichée.

### En local

Avec Node.js 20 ou plus récent, lancez `npm start`, puis ouvrez `http://localhost:3000`.

## Configuration IA

Dans Nova, cliquez sur **Configurer API**, sélectionnez Gemini ou GroqCloud, indiquez un modèle actuellement disponible et collez votre propre clé. Le nom du modèle par défaut est modifiable dans la boîte de configuration.

- [Google AI Studio — clés](https://aistudio.google.com/apikey) · [documentation Gemini](https://ai.google.dev/gemini-api/docs)
- [GroqCloud — clés](https://console.groq.com/keys) · [modèles pris en charge](https://console.groq.com/docs/models)

Les limites d'usage, la gratuité, les noms de modèles et les conditions varient et peuvent être modifiés par les fournisseurs. Une clé valide ne garantit pas un quota gratuit disponible.

## Fonctionnalités

- Personnalité chaleureuse, claire et honnête, avec styles **Équilibré**, **Créatif** et **Précis**. Le style ne retire pas les limites de sécurité.
- Réponses en streaming et bouton d'arrêt.
- Affichage Markdown sûr (titres, listes, citations, code et liens HTTP/HTTPS) sans interprétation de HTML arbitraire.
- Historique local enrichi : recherche, date, nombre de messages, suppression individuelle, renommage par double-clic, export de la conversation en Markdown et export complet en JSON.
- Limites locales : 100 conversations conservées, 100 messages par conversation et 30 messages récents envoyés comme contexte au modèle. Le fournisseur applique également ses propres limites.
- Gestion des erreurs réseau, clé, accès au modèle, quota, erreurs serveur et interruptions.

## Sécurité et confidentialité

Les appels se font directement depuis le navigateur pour permettre l'hébergement statique. La clé reste en mémoire de l'onglet et n'est pas écrite dans l'historique local, mais comme tout secret utilisé dans un navigateur elle peut être inspectée dans les outils développeur et dans les requêtes réseau. N'utilisez que votre propre clé. Ne publiez pas une instance préconfigurée avec un secret. Pour une application publique multi-utilisateur, utilisez un backend protégé avec authentification, limites de débit et secrets côté serveur.

Les messages sont transmis au fournisseur pour générer les réponses. Les conversations sont stockées dans le navigateur. Évitez les données sensibles et consultez les politiques du fournisseur. Les sorties IA peuvent être inexactes : vérifiez les informations importantes.
