# One Way

An online game for 2 or 4 players: be the first to move your pawn to the opposite side of the board, and use walls to slow your opponents down.

**Status:** in progress. The local game (one screen, 2 or 4 players) is fully playable: moves, jumps, walls, win detection. The server has a skeleton (health check, WebSocket endpoint). Rooms and online play are next.

## Game rules

- Players take turns clockwise: bottom, left, top, right.
- On your turn, move your pawn one step or place a wall.
- A pawn can jump over a neighbour, or step sideways if the jump is blocked.
- Each player has 10 walls in a 2-player game and 5 walls in a 4-player game.
- A wall may not completely cut off a player from their goal.
- A player with no moves and no walls left skips the turn.
- The first pawn to reach the opposite side wins.

## Tech stack

- TypeScript (strict mode), ESM
- pnpm workspaces
- Web: Next.js (App Router), React, Tailwind CSS, SVG game board
- Server: NestJS with the `ws` WebSocket adapter
- Shared: Zod for the message protocol
- Vitest, ESLint, Prettier

## Project structure

```
apps/
  web/      Next.js user interface (port 3000)
  server/   NestJS server: /health and the WebSocket gateway at /ws (port 3001)
packages/
  core/     game rules and message protocol, shared by the server and the client
    board/    board size, positions, goals
    walls/    wall rules and path search
    moves/    legal moves, applying a move, turn order
    game/     creating a game
    protocol/ client and server messages
```

The rules live in `core`. The web app only draws the game, and the server only moves messages between clients and the rules.

## Routes

| Where  | Address                | What                                         |
| ------ | ---------------------- | -------------------------------------------- |
| web    | `/`                    | menu                                         |
| web    | `/local/2`, `/local/4` | local game for 2 or 4 players                |
| server | `GET /health`          | status and number of rooms                   |
| server | `/ws`                  | WebSocket, messages as `{ "event", "data" }` |

## Getting started

Requires Node.js 22.12 or newer and pnpm 10.

```bash
pnpm install
pnpm dev            # core (watch), web on :3000, server on :3001
pnpm lint
pnpm typecheck
pnpm test
pnpm format:check
pnpm build
```

The server port can be changed with the `PORT` environment variable.

## Roadmap

- [x] Local game: moves, jumps, walls, win detection
- [x] Message protocol and shared types
- [x] Server skeleton
- [ ] Rooms and online moves
- [ ] Online game in the web app: lobby, room links
- [ ] Reconnection, ping/pong, room cleanup
- [ ] Deployment

## License

[MIT](LICENSE)
