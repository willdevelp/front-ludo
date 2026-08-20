"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Room } from "@colyseus/sdk";
import { getColyseusClient } from "@/lib/colyseus";
import type { LudoRoomState, MovePieceResult, RollDiceResult } from "@/lib/types";

type ConnectionStatus = "idle" | "connecting" | "connected" | "error";

export function useLudoRoom() {
  const roomRef = useRef<Room<any, LudoRoomState> | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [lastRollResult, setLastRollResult] = useState<RollDiceResult | null>(null);
  const [lastMoveError, setLastMoveError] = useState<string | null>(null);
  // Bumping this integer forces a re-render whenever the Colyseus room state
  // patches in, since the underlying Schema instance mutates in place.
  const [stateVersion, setStateVersion] = useState(0);

  const join = useCallback(async (name: string) => {
    setStatus("connecting");
    setError(null);
    try {
      const client = getColyseusClient();
      const room = await client.joinOrCreate<LudoRoomState>("ludo", { name });
      roomRef.current = room;

      room.onStateChange(() => setStateVersion((v) => v + 1));

      room.onMessage("rollDiceResult", (payload: RollDiceResult) => {
        setLastRollResult(payload);
      });

      room.onMessage("movePieceResult", (payload: MovePieceResult) => {
        if (!payload.success) {
          setLastMoveError(payload.reason ?? "MOVE_FAILED");
        }
      });

      room.onLeave(() => {
        setStatus("idle");
        roomRef.current = null;
      });

      room.onError((code, message) => {
        setError(message ?? `Connection error (${code})`);
      });

      setStatus("connected");
    } catch (err: any) {
      setStatus("error");
      setError(err?.message ?? "Failed to connect to the server.");
    }
  }, []);

  const leave = useCallback(() => {
    roomRef.current?.leave();
    roomRef.current = null;
    setStatus("idle");
  }, []);

  const toggleReady = useCallback(() => {
    roomRef.current?.send("ready");
  }, []);

  const rollDice = useCallback(() => {
    roomRef.current?.send("rollDice");
  }, []);

  const movePiece = useCallback((pieceId: string) => {
    roomRef.current?.send("movePiece", { pieceId });
  }, []);

  const restartGame = useCallback(() => {
    roomRef.current?.send("restartGame");
  }, []);

  useEffect(() => {
    return () => {
      roomRef.current?.leave();
    };
  }, []);

  return {
    room: roomRef.current,
    state: roomRef.current?.state ?? null,
    sessionId: roomRef.current?.sessionId ?? null,
    status,
    error,
    lastRollResult,
    lastMoveError,
    clearMoveError: () => setLastMoveError(null),
    stateVersion, // <-- exposé pour forcer les mises à jour
    join,
    leave,
    toggleReady,
    rollDice,
    movePiece,
    restartGame,
  };
}