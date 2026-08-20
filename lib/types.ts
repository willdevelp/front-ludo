import type { PlayerColor } from "./board";

export interface LudoPieceState {
  id: string;
  position: number;
  status: "home" | "active" | "finished" | string;
}

export interface LudoPlayerState {
  sessionId: string;
  name: string;
  color: PlayerColor;
  ready: boolean;
  pieces: Map<string, LudoPieceState> | { forEach: (cb: (p: LudoPieceState, id: string) => void) => void };
}

export interface LudoRoomState {
  status: "waiting" | "playing" | "finished" | string;
  currentPlayerId: string;
  winnerId: string;
  rankings: string[];
  diceValue: number;
  turnNumber: number;
  diceRolled: boolean;
  moveMade: boolean;
  players: Map<string, LudoPlayerState> | { forEach: (cb: (p: LudoPlayerState, id: string) => void) => void };
}

export interface RollDiceResult {
  success: boolean;
  reason?: string;
  value?: number;
  movablePieces?: string[];
  turnPassed?: boolean;
}

export interface MovePieceResult {
  success: boolean;
  reason?: string;
  pieceId?: string;
  position?: number;
  winner?: boolean;
}
