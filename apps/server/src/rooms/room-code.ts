import { randomInt } from "node:crypto";

const ROOM_CODE_LENGTH = 6;
const ROOM_CODE_LIMIT = 10 ** ROOM_CODE_LENGTH;

export function generateRoomCode(): string {
  return String(randomInt(ROOM_CODE_LIMIT)).padStart(ROOM_CODE_LENGTH, "0");
}
