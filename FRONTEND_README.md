# Ludo — Frontend Next.js

Client web pour votre serveur Colyseus (`ludo` room).

## Démarrage

```bash
npm install
cp .env.local.example .env.local   # ajustez l'URL si besoin
npm run dev
```

Par défaut le client se connecte à `ws://localhost:2567` (le port par défaut
de Colyseus). Changez `NEXT_PUBLIC_COLYSEUS_URL` dans `.env.local` pour
pointer vers un autre serveur (ex: `wss://mon-serveur.fly.dev`).

Lancez votre backend Colyseus (`npm start` dans `my-server/`) puis ouvrez
plusieurs onglets sur `http://localhost:3000` pour tester à 3-4 joueurs
(le serveur exige au moins 3 joueurs prêts pour démarrer, voir `LudoGame.ts`).

## Structure

- `lib/board.ts` — géométrie du plateau (52 cases, colonnes privées, cases
  sûres) qui reproduit exactement les constantes de `LudoBoard.ts` côté
  serveur, pour convertir les positions numériques du serveur en cellules
  d'une grille 15×15.
- `lib/colyseus.ts` — client Colyseus (singleton).
- `hooks/useLudoRoom.ts` — connexion à la room `ludo`, écoute des patches
  d'état (`onStateChange`) et des messages (`rollDiceResult`,
  `movePieceResult`), et helpers pour envoyer `ready` / `rollDice` /
  `movePiece` / `restartGame`.
- `components/Board.tsx` — rendu SVG du plateau + pions.
- `components/Lobby.tsx` — écran de connexion + salle d'attente (ready check).
- `components/GameSidebar.tsx` — dé, tour en cours, liste des joueurs.
- `components/GameOverOverlay.tsx` — écran de victoire / classement.
- `app/page.tsx` — assemble le tout selon `state.status`
  (`waiting` / `playing` / `finished`).

## Le serveur reste la seule source de vérité

Le client n'implémente aucune règle du jeu : il affiche `state.players[...].pieces[...].position`
tel qu'envoyé par le serveur, et n'active le clic sur un pion que si son id
apparaît dans `movablePieces` (renvoyé par le message `rollDiceResult`).
Toute tentative de coup invalide est simplement rejetée par le serveur
(`movePieceResult.success === false`), affichée en toast rouge en bas de
l'écran.
