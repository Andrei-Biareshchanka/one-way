import type { SeatStatus } from "@one-way/core";

const PRESENCE_LABELS: Record<SeatStatus, string> = {
  online: "online",
  offline: "offline",
  empty: "empty seat",
};

const PRESENCE_CLASSES: Record<SeatStatus, string> = {
  online: "border-green-600 bg-green-600",
  offline: "border-slate-400",
  empty: "border-slate-400",
};

interface PresenceDotProps {
  status: SeatStatus;
}

export function PresenceDot({ status }: PresenceDotProps) {
  return (
    <span
      role="img"
      aria-label={PRESENCE_LABELS[status]}
      className={`inline-block h-2 w-2 rounded-full border ${PRESENCE_CLASSES[status]}`}
    />
  );
}
