# One Way

An online game for 2 or 4 players: be the first to move your pawn to the opposite side of the board, and use walls to slow your opponents down.

**Status:** in progress. The project scaffold is ready; the game rules come next.

## Tech stack

In use now:

- TypeScript (strict mode), ESM
- pnpm workspaces
- Vitest, Prettier

Planned:

- Next.js with an SVG board
- NestJS with a plain `ws` WebSocket gateway

## Project structure

```
packages/
  core/   game rules shared by the server and the client
```

## Getting started

Requires Node.js 22.12 or newer and pnpm 10.

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm build
```

## License

[MIT](LICENSE)
