import type { RoomState } from "@one-way/core";
import { useRouter } from "next/navigation";

import { BUTTON_CLASS } from "@/shared/buttonClass";

import { getNewSearchPath } from "./onlineGameState";
import { forgetSeatToken } from "./seatStorage";
import { useOpponentAbsence } from "./useOpponentAbsence";

interface OpponentLeftNoticeProps {
  room: RoomState;
  isReconnecting: boolean;
}

export function OpponentLeftNotice({
  room,
  isReconnecting,
}: OpponentLeftNoticeProps) {
  const router = useRouter();
  const hasOpponentLeft = useOpponentAbsence(room, isReconnecting);

  if (!hasOpponentLeft) {
    return null;
  }

  const findNewOpponent = () => {
    forgetSeatToken(window.localStorage, room.roomId);
    router.push(getNewSearchPath());
  };

  return (
    <div role="status" className="flex flex-col items-center gap-2">
      <p className="font-medium text-slate-600">Your opponent left.</p>
      <button type="button" className={BUTTON_CLASS} onClick={findNewOpponent}>
        Find a new opponent
      </button>
    </div>
  );
}
