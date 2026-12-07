import type { PlayerCount } from "@one-way/core";

const PLAYER_COUNTS: readonly PlayerCount[] = [2, 4];
const BUTTON_CLASS =
  "cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-medium";

interface GameControlsProps {
  playerCount: PlayerCount;
  onStart: (playerCount: PlayerCount) => void;
}

export function GameControls({ playerCount, onStart }: GameControlsProps) {
  return (
    <div className="flex gap-2">
      {PLAYER_COUNTS.map((count) => (
        <button
          key={count}
          type="button"
          aria-pressed={count === playerCount}
          className={`${BUTTON_CLASS} aria-pressed:bg-slate-700 aria-pressed:text-white`}
          onClick={() => onStart(count)}
        >
          {count} players
        </button>
      ))}
      <button
        type="button"
        className={BUTTON_CLASS}
        onClick={() => onStart(playerCount)}
      >
        New game
      </button>
    </div>
  );
}
