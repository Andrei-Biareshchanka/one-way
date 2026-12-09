const PLAYER_STYLES = [
  {
    name: "Blue",
    fillClass: "fill-player-1",
    textClass: "text-player-1",
    strokeClass: "stroke-player-1",
  },
  {
    name: "Red",
    fillClass: "fill-player-2",
    textClass: "text-player-2",
    strokeClass: "stroke-player-2",
  },
  {
    name: "Purple",
    fillClass: "fill-player-3",
    textClass: "text-player-3",
    strokeClass: "stroke-player-3",
  },
  {
    name: "Orange",
    fillClass: "fill-player-4",
    textClass: "text-player-4",
    strokeClass: "stroke-player-4",
  },
] as const;

export function getPlayerStyle(playerIndex: number) {
  const style = PLAYER_STYLES[playerIndex];
  if (!style) throw new Error(`No style for player ${playerIndex}`);

  return style;
}
