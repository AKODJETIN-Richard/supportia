# SupportIA

Démo en ligne : https://supportia-three.vercel.app

Assistant IA de service client pour NovaShop, une boutique fictive au Bénin. Il répond aux questions des clients uniquement à partir de la base de connaissances officielle de la boutique, sans hallucination.

## Fonctionnalités

- Base de connaissances structurée en sections : livraison, paiement, retours, garantie, suivi, horaires, annulation, stock
- Recherche RAG par mots-clés : chaque section est notée selon la question, les 3 meilleures sont envoyées à l'IA
- Réponse uniquement à partir des sections trouvées, avec les sources affichées sous chaque réponse
- Transfert à un conseiller humain si l'information n'est pas dans la base, au lieu d'inventer
- Questions suggérées pour guider le client
- Interface de chat avec bulles client et assistant

## Stack

- React, Next.js, TypeScript
- Tailwind CSS
- react-markdown pour l'affichage des réponses
- API Groq, modèle openai/gpt-oss-120b

## Sécurité

- La clé API reste côté serveur dans .env.local
- Elle n'est jamais exposée dans le navigateur
- Les fichiers .env sont ignorés par Git

## Lancer en local

    npm install

Créer un fichier .env.local avec GROQ_API_KEY=ta_cle_groq, puis :

    npm run dev

Ouvrir http://localhost:3000

## Limites connues

- La recherche RAG utilise les mots-clés, pas encore les embeddings
- La base de connaissances est un fichier TypeScript, pas encore une base de données
- Pas encore d'historique de conversation côté serveur
