import type { FailureReason } from "./onlineGameState";

const FAILURE_MESSAGES: Partial<Record<FailureReason, string>> = {
  "room-not-found": "Room not found. Check the code and try again.",
  "room-full": "This room is already full.",
  "too-many-attempts": "Too many wrong codes. Try again in a few minutes.",
  "invalid-token": "Could not restore your seat in this room.",
  "connection-failed": "Could not connect to the server.",
  "connection-lost": "The connection to the server was lost.",
  "seat-taken": "This game was opened in another tab.",
};

const DEFAULT_FAILURE_MESSAGE = "Something went wrong.";

export function getFailureMessage(reason: FailureReason): string {
  return FAILURE_MESSAGES[reason] ?? DEFAULT_FAILURE_MESSAGE;
}
