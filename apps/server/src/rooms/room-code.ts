import { randomInt } from "node:crypto";

const ROOM_CODE_LENGTH = 6;
const ROOM_CODE_LIMIT = 10 ** ROOM_CODE_LENGTH;
const ROOM_ID_LENGTH = 16;
const ROOM_ID_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

export function generateRoomCode(): string {
  return String(randomInt(ROOM_CODE_LIMIT)).padStart(ROOM_CODE_LENGTH, "0");
}

export function generateRoomId(): string {
  return Array.from(
    { length: ROOM_ID_LENGTH },
    () => ROOM_ID_ALPHABET[randomInt(ROOM_ID_ALPHABET.length)],
  ).join("");
}
