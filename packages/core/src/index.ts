export { BOARD_SIZE, isInsideBoard } from "./board/board.js";
export type { Position } from "./board/board.js";
export { createGame, WALLS_PER_PLAYER } from "./game/game.js";
export type { GameState, Player, PlayerCount, Side } from "./game/game.js";
export { getLegalMoves } from "./moves/moves.js";
export { applyMove } from "./moves/applyMove.js";
export { getWallError, placeWall } from "./walls/placeWall.js";
export type { WallError } from "./walls/placeWall.js";
export type { PlacedWall, Wall, WallDirection } from "./walls/walls.js";
export {
  parseClientMessage,
  ROOM_CODE_PATTERN,
  ROOM_ID_PATTERN,
  ROOM_REFERENCE_PATTERN,
  SEAT_TAKEN_CLOSE_CODE,
} from "./protocol/protocol.js";
export type {
  ClientMessage,
  RoomState,
  SeatStatus,
  ServerErrorCode,
  ServerMessage,
} from "./protocol/protocol.js";
