# AGENTS.md — ChessVerse

## 1. Project Overview

ChessVerse is a premium Christmas-themed chess web application.

The initial release focuses exclusively on single-player chess against a beginner-level AI opponent.

The long-term vision includes:
- Multiple AI difficulty levels.
- Stockfish integration.
- Player accounts and profiles.
- Game history and ratings.
- Private multiplayer rooms.
- Real-time online matchmaking.

Build incrementally. Do not implement future features unless explicitly requested.

## 2. Development Philosophy

- Prioritize correctness, maintainability, security, and performance.
- Write production-minded code without unnecessary complexity.
- Avoid overengineering.
- Prefer small, focused implementations.
- Keep components reusable and responsibilities separated.
- Do not introduce unnecessary dependencies.
- Never generate the entire application in one implementation step.
- Inspect the existing codebase before making changes.
- Preserve working functionality when adding features.
- Explain architectural decisions when they affect future development.

## 3. Technology Stack

### Frontend
- Next.js with App Router.
- React.
- TypeScript with strict mode.
- Tailwind CSS.
- shadcn/ui.
- Radix UI primitives through shadcn/ui.
- Lucide React icons.

### Chess Logic
- chess.js for legal moves and chess rules.
- Custom React chessboard interface.
- Custom beginner-level bot for the initial release.
- Stockfish WASM integration is reserved for a future milestone.

### Testing
- Vitest for unit and integration tests.
- React Testing Library for component tests.
- Playwright for end-to-end testing.

### Future Backend
- NestJS.
- Socket.IO.
- PostgreSQL.
- Prisma ORM.
- Redis when required for multiplayer scaling.

Do not install or initialize the future backend or database during the initial single-player release.

## 4. Architecture Principles

Separate application responsibilities into clear layers:

- Presentation: UI components and visual rendering.
- Game Controller: game state and player interactions.
- Chess Adapter: chess.js integration.
- Bot Engine: AI move selection.
- Shared Types: reusable TypeScript definitions.

Important rules:

- chess.js is the source of truth for chess legality.
- Never implement chess rules independently in UI components.
- Never trust arbitrary moves from the UI.
- The bot must only select legal moves.
- The board must reflect the authoritative game state.
- Keep bot logic independent from the UI.
- Avoid placing all application logic in a single component.
- Keep state transitions predictable.

Future multiplayer must use a server-authoritative game model.

## 5. Initial Release Scope

The first release must support:

1. Standard chess starting position.
2. Legal piece movement.
3. Click-to-move interaction.
4. Drag-and-drop interaction.
5. Legal move highlighting.
6. Selected square highlighting.
7. Last move highlighting.
8. Piece captures.
9. Turn management.
10. Check detection.
11. Checkmate detection.
12. Stalemate detection.
13. Castling.
14. En passant.
15. Pawn promotion.
16. Basic move history.
17. Beginner AI opponent.
18. Bot thinking indicator.
19. New game and restart.
20. Resignation and game result screen.

Do not claim an exact 150 Elo rating without proper benchmarking.

The beginner bot should be intentionally weak, with randomized legal moves and basic capture preferences.

## 6. Design System

### Visual Identity

ChessVerse uses a premium Christmas-themed visual identity.

Primary colors:
- Christmas green.
- Snow white.
- Candy-cane red.
- Warm gold.
- Deep winter charcoal.

Design characteristics:
- Cozy Christmas atmosphere.
- Premium illustrated chess characters.
- Consistent visual language.
- Clean layouts.
- Subtle animations.
- Carefully controlled decorative elements.

### Asset Guidelines

The project includes user-provided Christmas artwork.

Use existing assets from the public assets directory.

Expected organization:

public/
  assets/
    board/
    pieces/
    avatars/
    icons/
    branding/
    ui/

Important:
- Inspect available assets before implementation.
- Do not replace provided artwork with generic emoji.
- Do not generate replacement artwork without authorization.
- Preserve transparency.
- Maintain consistent piece proportions.
- Ensure pieces render correctly at different board sizes.
- Do not stretch artwork.
- Keep board rendering responsive.

### UI Guidelines

- Use shadcn/ui for appropriate interface components.
- Use Tailwind for styling.
- Use Lucide React for icons.
- Avoid excessive gradients, shadows, glows, and unnecessary animations.
- Avoid generic AI-generated dashboard designs.
- Prioritize chessboard visibility and usability.
- Support desktop and mobile layouts.

## 7. Security Guidelines

Even though the initial release has no backend:

- Never expose secrets in frontend code.
- Never commit environment secrets.
- Validate user-controlled inputs.
- Avoid unsafe HTML rendering.
- Avoid unnecessary browser storage of sensitive information.
- Keep dependencies updated responsibly.
- Never introduce authentication shortcuts that would become dangerous later.

For future backend development:

- Use secure password hashing such as Argon2id.
- Validate all API inputs.
- Implement rate limiting.
- Use secure session handling.
- Enforce server-side chess move validation.
- Verify room membership and player permissions.
- Never trust client-submitted board states.

## 8. Performance Guidelines

- Avoid unnecessary React re-renders.
- Keep bot calculations separate from UI rendering.
- Use Web Workers for computationally intensive future chess engines.
- Avoid unnecessary client-side JavaScript.
- Optimize chess piece assets.
- Avoid oversized images.
- Use appropriate image formats.
- Keep mobile performance in mind.

## 9. Testing Requirements

Test chess logic thoroughly.

Important scenarios:
- Legal and illegal moves.
- Piece captures.
- Turn switching.
- Check and checkmate.
- Stalemate.
- Castling.
- En passant.
- Pawn promotion.
- Bot move selection.
- Bot response timing.
- Restart during bot calculation.
- Resignation.
- Preventing moves after game completion.

Run linting, type checking, tests, and production builds before declaring a milestone complete.

Never claim tests passed without actually running them.

## 10. Git Workflow

Use small, meaningful commits.

Examples:

- chore: initialize project
- feat: implement chessboard
- feat: add legal chess movement
- feat: implement beginner bot
- feat: add game controls
- test: add chess rule coverage
- fix: resolve bot state synchronization

Do not make meaningless commits just to increase GitHub activity.

Do not rewrite Git history or force-push without explicit permission.

Never commit generated secrets, temporary files, or unnecessary build artifacts.

## 11. Implementation Workflow

For every requested development task:

1. Inspect the existing project.
2. Understand current architecture.
3. Identify the requested milestone.
4. Break work into small implementation steps.
5. Identify necessary dependencies.
6. Implement only the requested scope.
7. Run relevant tests.
8. Run linting and type checks.
9. Run production build when appropriate.
10. Report changed files, completed work, test results, and remaining issues.

Do not silently expand the scope.

If a major architectural decision is required, explain the options before implementing it.

## 12. Deployment

Initial deployment:
- Vercel.
- Public GitHub repository.
- Environment variables managed through hosting settings.

Future multiplayer deployment:
- Next.js frontend on Vercel.
- NestJS backend on a persistent hosting platform.
- PostgreSQL database.
- Redis when necessary.

## 13. Communication Rules

- Explain important implementation decisions.
- Be honest about limitations.
- Never claim incomplete features are finished.
- Never hide failing tests.
- Ask before introducing major dependencies or architectural changes.
- Do not create large unrelated features.
- Follow the current milestone instead of jumping ahead.

## Final Principle

Build ChessVerse as a real, maintainable software project.

Correct chess behavior comes before visual polish. Visual consistency comes before unnecessary decoration. Incremental progress comes before rushed feature development.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
