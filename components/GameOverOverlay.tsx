"use client";

import { COLOR_HEX, PlayerColor } from "@/lib/board";
import type { LudoRoomState } from "@/lib/types";

export function GameOverOverlay({
  state,
  onRestart,
}: {
  state: LudoRoomState;
  onRestart: () => void;
}) {
  const players = state.players ? (Array.from((state.players as any).values()) as any[]) : [];
  const winner = players.find((p) => p.sessionId === state.winnerId);
  const rankings = (state.rankings.length ? state.rankings : [state.winnerId])
    .map((id) => players.find((p) => p.sessionId === id))
    .filter(Boolean);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
      <div className="bg-[#211C15] border border-[#4A4030] rounded-2xl px-8 py-7 w-full max-w-sm text-center text-[#F4EEDC]">
        <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: "Georgia, serif" }}>
          🏆 {winner?.name ?? "Un joueur"} a gagné !
        </h2>
        <p className="text-[#C9BFA0] mb-5 text-sm">Partie terminée</p>

        <div className="flex flex-col gap-2 mb-6">
          {rankings.map((p, i) => (
            <div
              key={p.sessionId}
              className="flex items-center justify-between rounded-lg px-3 py-2 bg-[#2A2419]"
            >
              <span className="text-sm text-[#8A7F63]">#{i + 1}</span>
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: COLOR_HEX[p.color as PlayerColor] }}
                />
                <span>{p.name}</span>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={onRestart}
          className="rounded-lg px-6 py-2.5 font-semibold w-full"
          style={{ background: "#C9A227", color: "#1B1712" }}
        >
          Rejouer
        </button>
      </div>
    </div>
  );
}
