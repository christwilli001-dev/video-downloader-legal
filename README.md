# Nova — assistant IA

Nova est une interface web statique en français pour Google Gemini API et GroqCloud. Elle est conçue pour rester légère et fonctionner sur Safari d'iOS 12 (iPhone 6) avec une présentation responsive et une saisie adaptée au clavier mobile.

## Démarrer

### GitHub Pages

Dans le dépôt, ouvrez **Settings → Pages**, choisissez **Deploy from a branch**, puis `main` et `/ (root)`. Enregistrez et ouvrez l'adresse Pages affichée.

### En local

Avec Node.js 20 ou plus récent, lancez `npm start`, puis ouvrez `http://localhost:3000`.

## Compatibilité iPhone 6

- Interface simple sans dépendance de framework ni syntaxe JavaScript moderne non prise en charge par Safari iOS 12.
- Mode API non-streaming lorsque le navigateur ne prend pas en charge les flux fetch, et streaming sur les navigateurs récents compatibles.
- Historique et paramètres de conversations locaux, recherche, export Markdown, suppression et renommage par double toucher.
- Le fournisseur IA nécessite internet et une clé personnelle. La compatibilité CORS et la disponibilité des modèles dépendent du fournisseur. Si un modèle n'est plus proposé, utilisez son identifiant actuel depuis la console.
- Sur iPhone, utilisez iOS 12.5 ou version disponible la plus récente pour votre appareil et ouvrez l'application avec HTTPS (GitHub Pages le fournit). Le matériel et les versions récentes de navigateur peuvent ne pas être pris en charge par l'iPhone 6.

## Configurer une API

Dans Nova, appuyez sur **Configurer API**, sélectionnez Gemini ou GroqCloud, entrez un identifiant de modèle pris en charge et votre clé personnelle.

- [Google AI Studio — clés](https://aistudio.google.com/apikey) · [documentation Gemini](https://ai.google.dev/gemini-api/docs)
- [GroqCloud — clés](https://console.groq.com/keys) · [modèles pris en charge](https://console.groq.com/docs/models)

Les noms de modèle, l'accès gratuit et les quotas peuvent changer selon le compte et le moment. Vérifiez le tableau de bord officiel.

## Fonctionnalités

- Personnalité chaleureuse et modes **Équilibré**, **Créatif**, **Précis** ; le style ne désactive pas les limites de sécurité.
- Réponses en streaming quand le navigateur le permet, sinon réponse complète classique ; arrêt de génération lorsque pris en charge.
- Markdown sûr pour titres, listes, citations, code et liens HTTP/HTTPS, sans insertion de HTML fourni par le modèle.
- Historique local, recherche, renommage, export d'une conversation et suppression.
- Limites locales : 60 conversations, 60 messages conservés par discussion et 20 messages récents utilisés comme contexte.
- Messages d'erreur compréhensibles pour clé, modèle, quota, serveur et connexion.

## Confidentialité

Les appels API sont directs depuis le navigateur, sans clé préinstallée. Toute clé utilisée dans un navigateur peut être inspectée dans les outils développeur et dans les requêtes réseau : utilisez uniquement votre clé et ne publiez pas une application préconfigurée avec un secret. Les messages sont transmis au fournisseur et l'historique est enregistré dans le navigateur. Évitez les informations sensibles. Les réponses peuvent être incorrectes.
