export { BOARD_SIZE, isInsideBoard } from "./board.js";
export type { Position } from "./board.js";
export { createGame, WALLS_PER_PLAYER } from "./game.js";
export type { GameState, Player, PlayerCount, Side } from "./game.js";
export { getLegalMoves } from "./moves.js";
export { applyMove } from "./applyMove.js";
export { getWallError, placeWall } from "./placeWall.js";
export type { WallError } from "./placeWall.js";
export type { PlacedWall, Wall, WallDirection } from "./walls.js";
export { parseClientMessage } from "./protocol.js";
export type {
  ClientMessage,
  RoomState,
  ServerErrorCode,
  ServerMessage,
} from "./protocol.js";
