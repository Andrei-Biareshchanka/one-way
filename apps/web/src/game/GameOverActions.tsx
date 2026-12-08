import Link from "next/link";

import { BUTTON_CLASS } from "@/shared/buttonClass";

interface GameOverActionsProps {
  onPlayAgain: () => void;
}

export function GameOverActions({ onPlayAgain }: GameOverActionsProps) {
  return (
    <div className="flex gap-2">
      <button type="button" className={BUTTON_CLASS} onClick={onPlayAgain}>
        Play again
      </button>
      <Link href="/" className={BUTTON_CLASS}>
        Menu
      </Link>
    </div>
  );
}
