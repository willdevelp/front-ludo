"use client";

import { COLOR_HEX, PlayerColor } from "@/lib/board";
import type { LudoRoomState } from "@/lib/types";

const DICE_FACES = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

export function GameSidebar({
  state,
  sessionId,
  onRollDice,
}: {
  state: LudoRoomState;
  sessionId: string | null;
  onRollDice: () => void;
}) {
  const players = state.players ? (Array.from((state.players as any).values()) as any[]) : [];
  const isMyTurn = state.currentPlayerId === sessionId;
  const canRoll = isMyTurn && !state.diceRolled && state.status === "playing";

  return (
    <div className="flex flex-col gap-4 w-full max-w-xs">
      <div className="flex flex-col gap-2">
        {players.map((p) => {
          const isTurn = p.sessionId === state.currentPlayerId;
          const finished = p.pieces
            ? (Array.from(p.pieces.values() as any[]).filter((pc: any) => pc.position === 58).length)
            : 0;
          return (
            <div
              key={p.sessionId}
              className="flex items-center justify-between rounded-lg px-3 py-2 border transition-colors"
              style={{
                background: isTurn ? "#2A2419" : "transparent",
                borderColor: isTurn ? COLOR_HEX[p.color as PlayerColor] : "#3A3226",
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: COLOR_HEX[p.color as PlayerColor] }}
                />
                <span className="text-sm">
                  {p.name}
                  {p.sessionId === sessionId ? " (vous)" : ""}
                </span>
              </div>
              <span className="text-xs text-[#8A7F63]">{finished}/4 arrivés</span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-3 rounded-xl border border-[#3A3226] py-5">
        <div className="text-sm text-[#C9BFA0]">
          {state.status === "playing"
            ? isMyTurn
              ? "C'est votre tour"
              : `Tour de ${players.find((p) => p.sessionId === state.currentPlayerId)?.name ?? "..."}`
            : "En attente"}
        </div>
        <div className="text-5xl leading-none">
          {state.diceValue > 0 ? DICE_FACES[state.diceValue] : "🎲"}
        </div>
        <button
          onClick={onRollDice}
          disabled={!canRoll}
          className="rounded-lg px-5 py-2 font-semibold disabled:opacity-40 transition-colors"
          style={{ background: "#C9A227", color: "#1B1712" }}
        >
          Lancer le dé
        </button>
        {isMyTurn && state.diceRolled && !state.moveMade && (
          <p className="text-xs text-[#C9BFA0]">Choisissez un pion à déplacer</p>
        )}
      </div>
    </div>
  );
}
