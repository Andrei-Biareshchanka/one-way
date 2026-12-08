import type { getPlayerStyle } from "@/board/playerStyles";

interface PlayerCardProps {
  style: ReturnType<typeof getPlayerStyle>;
  wallsLeft: number;
  wallsTotal: number;
  isActive: boolean;
  isWinner: boolean;
}

export function PlayerCard({
  style,
  wallsLeft,
  wallsTotal,
  isActive,
  isWinner,
}: PlayerCardProps) {
  const borderClass = isActive ? "border-current" : "border-transparent";

  return (
    <li
      className={`flex items-center gap-2 rounded-lg border-2 px-3 py-1 ${borderClass} ${style.textClass}`}
    >
      <span className="font-semibold">{style.name}</span>
      <span aria-hidden="true" className="flex gap-1">
        {Array.from({ length: wallsTotal }, (_, wall) => (
          <span
            key={wall}
            className={`h-4 w-1 rounded-sm bg-current ${wall < wallsLeft ? "" : "opacity-20"}`}
          />
        ))}
      </span>
      <span className="text-sm font-semibold">{wallsLeft}</span>
      {isWinner && <span className="font-semibold">wins!</span>}
    </li>
  );
}
