"use client";

import { useState } from "react";
import { COLOR_HEX, PlayerColor } from "@/lib/board";
import type { LudoRoomState } from "@/lib/types";

export function Lobby({
  status,
  error,
  onJoin,
}: {
  status: "idle" | "connecting" | "connected" | "error";
  error: string | null;
  onJoin: (name: string) => void;
}) {
  const [name, setName] = useState("");

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-6 px-4 bg-[#1B1712] text-[#F4EEDC]">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight" style={{ fontFamily: "Georgia, serif" }}>
          Ludo
        </h1>
        <p className="text-[#C9BFA0] mt-1">Partie multijoueur en temps réel</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) onJoin(name.trim());
        }}
        className="flex flex-col gap-3 w-full max-w-xs"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Votre nom"
          maxLength={20}
          className="rounded-lg px-4 py-2.5 bg-[#2A2419] border border-[#4A4030] text-[#F4EEDC] placeholder:text-[#8A7F63] focus:outline-none focus:border-[#C9A227]"
          disabled={status === "connecting"}
        />
        <button
          type="submit"
          disabled={status === "connecting" || !name.trim()}
          className="rounded-lg px-4 py-2.5 bg-[#C9A227] text-[#1B1712] font-semibold disabled:opacity-50 hover:bg-[#DAB53A] transition-colors"
        >
          {status === "connecting" ? "Connexion..." : "Rejoindre une partie"}
        </button>
        {error && <p className="text-sm text-[#E1483C] text-center">{error}</p>}
      </form>
    </div>
  );
}

export function WaitingRoom({
  state,
  sessionId,
  onToggleReady,
}: {
  state: LudoRoomState;
  sessionId: string | null;
  onToggleReady: () => void;
}) {
  const players = state.players ? (Array.from((state.players as any).values()) as any[]) : [];
  const me = players.find((p) => p.sessionId === sessionId);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-6 px-4 bg-[#1B1712] text-[#F4EEDC]">
      <h2 className="text-2xl font-semibold" style={{ fontFamily: "Georgia, serif" }}>
        Salle d'attente
      </h2>
      <p className="text-[#C9BFA0] -mt-4">
        {players.length} / 4 joueurs {players.length < 3 && "— il faut au moins 3 joueurs"}
      </p>

      <div className="flex flex-col gap-2 w-full max-w-xs">
        {players.map((p) => (
          <div
            key={p.sessionId}
            className="flex items-center justify-between rounded-lg px-4 py-2.5 bg-[#2A2419] border border-[#4A4030]"
          >
            <div className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full"
                style={{ background: COLOR_HEX[p.color as PlayerColor] }}
              />
              <span>{p.name}</span>
              {p.sessionId === sessionId && <span className="text-xs text-[#8A7F63]">(vous)</span>}
            </div>
            <span className={p.ready ? "text-[#2FA84F] text-sm" : "text-[#8A7F63] text-sm"}>
              {p.ready ? "Prêt" : "En attente"}
            </span>
          </div>
        ))}
      </div>

      {me && (
        <button
          onClick={onToggleReady}
          className="rounded-lg px-6 py-2.5 font-semibold transition-colors"
          style={{
            background: me.ready ? "#4A4030" : "#C9A227",
            color: me.ready ? "#F4EEDC" : "#1B1712",
          }}
        >
          {me.ready ? "Annuler" : "Je suis prêt"}
        </button>
      )}
    </div>
  );
}
