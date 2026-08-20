"use client";

import { useEffect, useRef, useState } from "react";
import { HOME_POSITION, MAIN_TRACK_LENGTH, FINISH_POSITION } from "@/lib/board";

export type PieceAnimMode = "idle" | "hopping" | "popping";

export interface PieceAnimState {
  /** The position currently being displayed (may lag behind the server's real position mid-hop). */
  position: number;
  /** Bumped on every hop step so we can restart the bounce keyframe each time. */
  hopTick: number;
  mode: PieceAnimMode;
}

const HOP_STEP_MS = 190;
const POP_MS = 320;

/**
 * Given the latest {key -> serverPosition} for every piece on the board,
 * returns a {key -> PieceAnimState} that animates smoothly toward it:
 *  - a normal forward move (dice roll, including main-track -> home column ->
 *    finish, since those are contiguous in the server's numbering) is played
 *    back one cell at a time, like a physical piece hopping down the track.
 *  - anything else (captured back to yard, or the initial mount) snaps
 *    instantly but gets a quick "pop" so it doesn't feel like a glitch.
 */
export function usePieceAnimation(
  targets: Record<string, number>
): Record<string, PieceAnimState> {
  const [display, setDisplay] = useState<Record<string, PieceAnimState>>(() => {
    const initial: Record<string, PieceAnimState> = {};
    for (const key of Object.keys(targets)) {
      initial[key] = { position: targets[key], hopTick: 0, mode: "idle" };
    }
    return initial;
  });

  const timers = useRef<Record<string, ReturnType<typeof setTimeout>[]>>({});
  const knownKeys = useRef<Set<string>>(new Set(Object.keys(targets)));

  useEffect(() => {
    setDisplay((prev) => {
      const next = { ...prev };

      for (const [key, target] of Object.entries(targets)) {
        const isNewPiece = !knownKeys.current.has(key);
        knownKeys.current.add(key);
        const current = prev[key];

        if (isNewPiece || !current) {
          next[key] = { position: target, hopTick: 0, mode: "idle" };
          continue;
        }

        if (current.position === target) {
          continue;
        }

        // Clear any in-flight animation for this piece before starting a new one.
        (timers.current[key] ?? []).forEach(clearTimeout);
        timers.current[key] = [];

        const from = current.position;
        const isNormalForwardHop =
          from !== HOME_POSITION &&
          target > from &&
          (target - from <= 6 ||
           // autoriser le hop jusqu'à la position d'arrivée (58) si le pion est déjà dans le couloir final
           (target === FINISH_POSITION && from >= MAIN_TRACK_LENGTH && from < FINISH_POSITION));
        const isLeavingHome = from === HOME_POSITION && target === 0;

        if (isLeavingHome) {
          // Keep the piece at its current (yard) position for this batch;
          // the actual step to 0 is scheduled async below.
          next[key] = current;
          timers.current[key].push(
            setTimeout(() => {
              setDisplay((d) => ({ ...d, [key]: { position: 0, hopTick: (d[key]?.hopTick ?? 0) + 1, mode: "hopping" } }));
              timers.current[key].push(
                setTimeout(() => {
                  setDisplay((d) => ({ ...d, [key]: { ...d[key], mode: "idle" } }));
                }, HOP_STEP_MS)
              );
            }, 10)
          );
        } else if (isNormalForwardHop) {
          // Keep the piece at its current position for this batch; each step
          // of the hop is scheduled async below.
          next[key] = current;
          for (let step = from + 1; step <= target; step++) {
            const delay = (step - from) * HOP_STEP_MS;
            timers.current[key].push(
              setTimeout(() => {
                setDisplay((d) => ({
                  ...d,
                  [key]: { position: step, hopTick: (d[key]?.hopTick ?? 0) + 1, mode: "hopping" },
                }));
              }, delay)
            );
          }
          timers.current[key].push(
            setTimeout(() => {
              setDisplay((d) => ({ ...d, [key]: { ...d[key], mode: "idle" } }));
            }, (target - from) * HOP_STEP_MS + 120)
          );
        } else {
          // Captured back to the yard, or any non-contiguous jump: snap + pop
          // immediately, written directly into `next` so it lands in this
          // same batch instead of depending on a nested setState call
          // (which could be dropped or reordered when several pieces are
          // captured in the same update).
          next[key] = {
            position: target,
            hopTick: (current.hopTick ?? 0) + 1,
            mode: "popping",
          };
          timers.current[key].push(
            setTimeout(() => {
              setDisplay((d) => ({ ...d, [key]: { ...d[key], mode: "idle" } }));
            }, POP_MS)
          );
        }
      }

      // Drop pieces that no longer exist (shouldn't normally happen mid-game).
      for (const key of Object.keys(next)) {
        if (!(key in targets)) delete next[key];
      }

      return next;
    });
  }, [targets]);

  useEffect(() => {
    return () => {
      Object.values(timers.current).forEach((arr) => arr.forEach(clearTimeout));
    };
  }, []);

  return display;
}