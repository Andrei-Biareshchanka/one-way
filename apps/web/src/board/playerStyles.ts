const PLAYER_STYLES = [
  { name: "Blue", fillClass: "fill-player-1", textClass: "text-player-1" },
  { name: "Red", fillClass: "fill-player-2", textClass: "text-player-2" },
  { name: "Green", fillClass: "fill-player-3", textClass: "text-player-3" },
  { name: "Orange", fillClass: "fill-player-4", textClass: "text-player-4" },
] as const;

export function getPlayerStyle(playerIndex: number) {
  const style = PLAYER_STYLES[playerIndex];
  if (!style) throw new Error(`No style for player ${playerIndex}`);

  return style;
}
