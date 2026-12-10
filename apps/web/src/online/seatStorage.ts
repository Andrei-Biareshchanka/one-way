export type SeatStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const KEY_PREFIX = "one-way:seat:";

function seatKey(roomId: string): string {
  return `${KEY_PREFIX}${roomId}`;
}

export function saveSeatToken(
  store: SeatStore,
  roomId: string,
  playerToken: string,
): void {
  store.setItem(seatKey(roomId), playerToken);
}

export function findSeatToken(store: SeatStore, roomId: string): string | null {
  return store.getItem(seatKey(roomId));
}

export function forgetSeatToken(store: SeatStore, roomId: string): void {
  store.removeItem(seatKey(roomId));
}
