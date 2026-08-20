"use client";

import { useEffect, useMemo, useState } from "react";
import { useLudoRoom } from "@/hooks/useLudoRoom";
import { Lobby, WaitingRoom } from "@/components/Lobby";
import { Board, type BoardPieceView } from "@/components/Board";
import { GameSidebar } from "@/components/GameSidebar";
import { GameOverOverlay } from "@/components/GameOverOverlay";
import type { PlayerColor } from "@/lib/board";

const MOVE_ERROR_LABELS: Record<string, string> = {
  GAME_NOT_STARTED: "la partie n'a pas commencé",
  NOT_YOUR_TURN: "ce n'est pas votre tour",
  DICE_NOT_ROLLED: "lancez le dé d'abord",
  MOVE_ALREADY_MADE: "vous avez déjà joué ce tour",
  PLAYER_NOT_FOUND: "joueur introuvable",
  PIECE_NOT_FOUND: "pion introuvable",
  INVALID_MOVE: "ce déplacement n'est pas autorisé",
  INVALID_PIECE_ID: "pion invalide",
};

export default function Home() {
  const {
    state,
    sessionId,
    status,
    error,
    lastRollResult,
    lastMoveError,
    clearMoveError,
    stateVersion,
    join,
    toggleReady,
    rollDice,
    movePiece,
    restartGame,
  } = useLudoRoom();

  const [movablePieceIds, setMovablePieceIds] = useState<string[]>([]);

  useEffect(() => {
    if (lastRollResult?.success) {
      setMovablePieceIds(lastRollResult.movablePieces ?? []);
    }
  }, [lastRollResult]);

  useEffect(() => {
    // once a move is made (or turn passes), clear movable highlight
    if (!state) return;
    if (state.moveMade || !state.diceRolled) {
      setMovablePieceIds([]);
    }
  }, [state?.moveMade, state?.diceRolled]);

  useEffect(() => {
    if (lastMoveError) {
      const t = setTimeout(clearMoveError, 2500);
      return () => clearTimeout(t);
    }
  }, [lastMoveError, clearMoveError]);

  const pieces: BoardPieceView[] = useMemo(() => {
    if (!state || !state.players) return [];
    const isMyTurn = state.currentPlayerId === sessionId;
    const result: BoardPieceView[] = [];
    (state.players as any).forEach((player: any) => {
      if (!player?.pieces) return;
      let slot = 0;
      (player.pieces as any).forEach((piece: any) => {
        const isMine = player.sessionId === sessionId;
        result.push({
          key: `${player.sessionId}-${piece.id}`,
          color: player.color as PlayerColor,
          pieceId: piece.id,
          position: piece.position,
          slotIndex: piece.position === -1 ? slot : 0,
          isMine,
          isMovable: isMine && isMyTurn && movablePieceIds.includes(piece.id),
        });
        if (piece.position === -1) slot++;
      });
    });
    return result;
  }, [state, sessionId, movablePieceIds, stateVersion]);

  // Liste blanche explicite : le plateau ne s'affiche QUE si l'état est
  // confirmé "playing" ou "finished". Toute autre valeur de state.status
  // (y compris undefined/vide pendant la toute première synchronisation
  // Colyseus, avant que le patch initial soit complètement appliqué) retombe
  // sur la salle d'attente / le lobby, ce qui évite le flash du plateau.
  const isPlaying = state?.status === "playing" || state?.status === "finished";

  if (!isPlaying) {
    return state ? (
      <WaitingRoom state={state} sessionId={sessionId} onToggleReady={toggleReady} />
    ) : (
      <Lobby status={status} error={error} onJoin={join} />
    );
  }

  return (
    <div className="min-h-screen bg-[#1B1712] text-[#F4EEDC] flex flex-col items-center gap-6 py-8 px-4">
      <h1 className="text-2xl font-bold" style={{ fontFamily: "Georgia, serif" }}>
        Ludo
      </h1>

      <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6 w-full max-w-4xl justify-center">
        <div className="w-full max-w-[560px] aspect-square rounded-2xl overflow-hidden shadow-2xl shadow-black/40">
          <Board pieces={pieces} onPieceClick={movePiece} />
        </div>

        <GameSidebar state={state} sessionId={sessionId} onRollDice={rollDice} />
      </div>

      {lastMoveError && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#E1483C] text-white text-sm rounded-lg px-4 py-2 shadow-lg">
          Coup impossible : {MOVE_ERROR_LABELS[lastMoveError] ?? lastMoveError}
        </div>
      )}

      {state.status === "finished" && <GameOverOverlay state={state} onRestart={restartGame} />}
    </div>
  );
}