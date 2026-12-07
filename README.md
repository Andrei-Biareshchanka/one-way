# One Way

An online game for 2 or 4 players: be the first to move your pawn to the opposite side of the board, and use walls to slow your opponents down.

**Status:** in progress. The scaffold and an empty web app are ready; the board comes next.

## Tech stack

In use now:

- TypeScript (strict mode), ESM
- pnpm workspaces
- Next.js (App Router), Tailwind CSS
- Vitest, ESLint, Prettier

Planned:

- SVG game board
- NestJS with a plain `ws` WebSocket gateway

## Project structure

```
apps/
  web/    Next.js user interface
packages/
  core/   game rules shared by the server and the client
```

## Getting started

Requires Node.js 22.12 or newer and pnpm 10.

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## License

[MIT](LICENSE)
