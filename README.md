# Chess-Verse

A single-player Christmas chess game built with Next.js, TypeScript, Tailwind CSS, and chess.js.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000. White is controlled by the player; Black is a deliberately simple bot that favors captures and otherwise chooses a random legal move. All move legality and game-ending conditions come from chess.js.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```

Artwork is kept in `public/assets/`. The shadcn/ui configuration is in `components.json`; reusable UI components live in `src/components/ui/`.
