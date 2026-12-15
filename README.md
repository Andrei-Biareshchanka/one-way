# One Way

An online game for 2 players: be the first to move your pawn to the opposite side of the board, and use walls to slow your opponents down.

**Status:** in progress. The local game (one screen) and the online game are playable for 2 players (the rules and server already support 4). Online, players press Play to be matched with a stranger, or create a private room and share a link or a 6-digit code with a friend; see who is online and get their seat back after a reload, a closed tab or a lost connection. Deployment is next.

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
    board/    SVG board, pawns and walls
    game/     game screen shared by the local and online games
    online/   connection, online state, lobby and waiting room
  server/   NestJS server (port 3001)
    rooms/    rooms in memory, turns, cleanup of empty rooms
    realtime/ WebSocket gateway at /ws, seats, ping/pong
    health/   GET /health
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

| Where  | Address        | What                                         |
| ------ | -------------- | -------------------------------------------- |
| web    | `/`            | menu                                         |
| web    | `/local/2`     | local game for 2 players                     |
| web    | `/play`        | search for an opponent                       |
| web    | `/online/2`    | create a private room for 2 players          |
| web    | `/room/<link>` | join a room, or return to your seat          |
| server | `GET /health`  | status and number of rooms                   |
| server | `/ws`          | WebSocket, messages as `{ "event", "data" }` |

## Online play

- The server keeps rooms in memory. A restart of the server removes every room.
- Client messages: `findGame`, `createRoom`, `joinRoom`, `rejoinRoom`, `move`, `placeWall`. The server answers with `searching` (no opponent yet), `roomState` (the game, your seat and every seat status: empty, online or offline) or `error` with a code.
- Matching: `findGame` puts the connection in a queue for its number of players. When the queue is full, the server creates a room with everyone seated and sends each player `roomState`. Closing the connection leaves the queue. The queue is in memory.
- If the opponent in a 2-player game stays offline for 30 seconds, the other player sees "Find a new opponent". It forgets the old seat and starts a new search; the old room is removed 10 minutes after its last player left.
- Every seat has a secret player token. The browser keeps it in `localStorage`, so opening the room link again returns the player to the same seat.
- A room has a long random id (16 letters and digits). It is part of the link and cannot be guessed. A 6-digit code is a short alias for typing: it works only while the room has a free seat. An address that guesses 10 wrong codes in 10 minutes is blocked for the rest of that time.
- When the connection is lost, the client tries to rejoin a few times by itself. If the same seat is opened in another tab, the old tab is closed with code 4001 and does not reconnect.
- The server pings every client every 10 seconds and closes connections that stop answering. A room is removed 10 minutes after its last player left.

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

### Environment variables

| Variable                 | App    | Default                  | What                        |
| ------------------------ | ------ | ------------------------ | --------------------------- |
| `PORT`                   | server | `3001`                   | HTTP and WebSocket port     |
| `NEXT_PUBLIC_SERVER_URL` | web    | `ws://localhost:3001/ws` | WebSocket address of server |

## Roadmap

- [x] Local game: moves, jumps, walls, win detection
- [x] Message protocol and shared types
- [x] Server skeleton
- [x] Rooms and online moves
- [x] Online game in the web app: lobby, room links, who is online
- [x] Reconnection, ping/pong, room cleanup
- [ ] Board rotation: your pawn always at the bottom
- [ ] Deployment

## License

[MIT](LICENSE)
