import Link from "next/link";
import { useId, useLayoutEffect, useRef } from "react";

import { BUTTON_CLASS } from "@/shared/buttonClass";

const SMALL_BUTTON_CLASS =
  "cursor-pointer rounded-md px-3 py-1 text-sm font-medium";

export function LeaveGamePopover() {
  const popoverRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();
  const titleId = useId();

  useLayoutEffect(() => {
    const popover = popoverRef.current;

    return () => popover?.hidePopover();
  }, []);

  return (
    <>
      <button
        type="button"
        popoverTarget={popoverId}
        className={`${BUTTON_CLASS} [anchor-name:--leave-game]`}
      >
        ← Menu
      </button>
      <div
        ref={popoverRef}
        id={popoverId}
        popover="auto"
        role="dialog"
        aria-labelledby={titleId}
        className="m-0 mb-2 rounded-lg border border-slate-200 bg-white p-3 shadow-lg [position-anchor:--leave-game] [position-area:top]"
      >
        <p id={titleId} className="mb-2 text-sm whitespace-nowrap">
          Leave this game?
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            popoverTarget={popoverId}
            popoverTargetAction="hide"
            className={`${SMALL_BUTTON_CLASS} border border-slate-300`}
          >
            Stay
          </button>
          <Link
            href="/"
            className={`${SMALL_BUTTON_CLASS} bg-slate-700 text-white`}
          >
            Leave
          </Link>
        </div>
      </div>
    </>
  );
}
