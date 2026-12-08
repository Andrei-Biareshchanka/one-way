import type { WallError } from "@one-way/core";

const WALL_ERROR_TEXTS: Record<WallError, string> = {
  "game-over": "The game is over",
  outside: "The wall is outside the board",
  "no-walls-left": "No walls left",
  overlap: "Walls cannot overlap or cross",
  "blocks-path": "This wall blocks the only path",
};

interface WallHintProps {
  error: WallError | null;
}

export function WallHint({ error }: WallHintProps) {
  return (
    <p aria-live="polite" className="h-5 text-sm text-red-700">
      {error && WALL_ERROR_TEXTS[error]}
    </p>
  );
}
