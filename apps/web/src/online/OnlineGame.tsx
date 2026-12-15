"use client";

import Link from "next/link";

import { getSeatRotation } from "@/board/boardRotation";
import { getPlayerStyle } from "@/board/playerStyles";
import { GameScreen } from "@/game/GameScreen";
import { LeaveGamePopover } from "@/game/LeaveGamePopover";
import { BUTTON_CLASS } from "@/shared/buttonClass";

import { getFailureMessage } from "./failureMessage";
import {
  type EntryMessage,
  isMyTurn,
  isWaitingForPlayers,
  toPlayerCount,
} from "./onlineGameState";
import { OpponentLeftNotice } from "./OpponentLeftNotice";
import { SearchingScreen } from "./SearchingScreen";
import { useOnlineGame } from "./useOnlineGame";
import { WaitingRoom } from "./WaitingRoom";

interface OnlineGameProps {
  entryMessage: EntryMessage;
}

export function OnlineGame({ entryMessage }: OnlineGameProps) {
  const { state, move, buildWall } = useOnlineGame(entryMessage);

  if (state.status === "connecting") {
    return <p aria-live="polite">Connecting…</p>;
  }
  if (state.status === "searching") {
    return <SearchingScreen />;
  }
  if (state.status === "failed") {
    return (
      <>
        <p role="alert">{getFailureMessage(state.reason)}</p>
        <Link href="/" className={BUTTON_CLASS}>
          ← Menu
        </Link>
      </>
    );
  }

  const { room } = state;
  const isReconnecting = state.status === "reconnecting";
  const reconnectingNotice = isReconnecting && (
    <p role="status" className="font-medium text-slate-600">
      Connection lost. Reconnecting…
    </p>
  );
  if (isWaitingForPlayers(room)) {
    return (
      <>
        {reconnectingNotice}
        <WaitingRoom room={room} />
      </>
    );
  }
  const myStyle = getPlayerStyle(room.seat);

  return (
    <>
      {reconnectingNotice}
      <p className={`font-semibold ${myStyle.textClass}`}>
        You are {myStyle.name}
      </p>
      <GameScreen
        game={room.game}
        playerCount={toPlayerCount(room.game.players.length)}
        seatStatuses={room.seats}
        rotation={getSeatRotation(room.game.players, room.seat)}
        canAct={!isReconnecting && isMyTurn(room)}
        onMove={move}
        onBuildWall={buildWall}
        footer={
          room.game.winner === null ? (
            <>
              <OpponentLeftNotice room={room} isReconnecting={isReconnecting} />
              <LeaveGamePopover />
            </>
          ) : (
            <Link href="/" className={BUTTON_CLASS}>
              Menu
            </Link>
          )
        }
      />
    </>
  );
}
