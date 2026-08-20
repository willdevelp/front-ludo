/**
 * Board geometry for the Ludo client.
 *
 * These constants mirror `src/game/ludo/LudoBoard.ts` on the server exactly.
 * The server is authoritative for all game logic — this file only maps the
 * server's abstract position numbers onto (row, col) cells on a 15x15 grid
 * so we can render them.
 */

export type PlayerColor = "red" | "blue" | "green" | "yellow";

export const MAIN_TRACK_LENGTH = 52;
export const FINAL_PATH_LENGTH = 5;
export const HOME_POSITION = -1;
export const FINISH_POSITION = MAIN_TRACK_LENGTH + FINAL_PATH_LENGTH; // 57

export const PLAYER_START_POSITIONS: Record<PlayerColor, number> = {
  red: 0,
  blue: 13,
  green: 26,
  yellow: 39,
};

export const SAFE_POSITIONS = new Set<number>([0, 8, 13, 21, 26, 34, 39, 47]);

export const PLAYER_ORDER: PlayerColor[] = ["red", "blue", "green", "yellow"];

export const COLOR_HEX: Record<PlayerColor, string> = {
  red: "#E1483C",
  blue: "#2F6FED",
  green: "#2FA84F",
  yellow: "#F2B705",
};

export const COLOR_HEX_DARK: Record<PlayerColor, string> = {
  red: "#A8271D",
  blue: "#1C46A8",
  green: "#1C7635",
  yellow: "#B8860A",
};

/**
 * The 52 shared-track cells, in absolute-position order (0..51), matching
 * PLAYER_START_POSITIONS above (red starts at index 0, blue at 13, etc).
 * Grid is 15x15, 0-indexed. This is the classic Ludo cross layout:
 * red = top-left yard, blue = top-right, green = bottom-right, yellow = bottom-left.
 */
export const TRACK_CELLS: [number, number][] = [
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  [0, 7],
  [0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  [7, 14],
  [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
  [14, 7],
  [14, 6], [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  [7, 0],
  [6, 0],
];

/** Private 6-cell home column per color, index 0 = just off the shared track, 5 = next to center. */
export const HOME_COLUMN_CELLS: Record<PlayerColor, [number, number][]> = {
  red: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6]],
  blue: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7]],
  green: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8]],
  yellow: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7]],
};

/** 4 resting slots inside each color's yard, for pieces with position === HOME_POSITION. */
export const YARD_SLOT_CELLS: Record<PlayerColor, [number, number][]> = {
  red: [[1, 1], [1, 4], [4, 1], [4, 4]],
  blue: [[1, 10], [1, 13], [4, 10], [4, 13]],
  green: [[10, 10], [10, 13], [13, 10], [13, 13]],
  yellow: [[10, 1], [10, 4], [13, 1], [13, 4]],
};

/** The bounding box (top-left cell, size) of each color's 6x6 yard square, for background painting. */
export const YARD_BOUNDS: Record<PlayerColor, { row: number; col: number }> = {
  red: { row: 0, col: 0 },
  blue: { row: 0, col: 9 },
  green: { row: 9, col: 9 },
  yellow: { row: 9, col: 0 },
};

/** Center apex of the board, in fractional cell coordinates. */
const CENTER_CELL: [number, number] = [7, 7];

export const FINISH_CELLS: Record<
  PlayerColor,
  [number, number]
> = {
  red: [7, 6],
  blue: [6, 7],
  green: [7, 8],
  yellow: [8, 7],
};

/**
 * Where each color's pieces come to rest once FINISHED — inside their own
 * pinwheel triangle wedge, just past the last home-column cell, instead of
 * the single shared apex point where all 4 triangles meet. Values are
 * intentionally fractional (e.g. 7.5): they're only ever used to compute
 * pixel coordinates (row/col * CELL), never as array indices.
 */
export const FINISH_SLOT_CELLS: Record<PlayerColor, [number, number]> = PLAYER_ORDER.reduce(
  (acc, color) => {
    const [r, c] = HOME_COLUMN_CELLS[color][FINAL_PATH_LENGTH - 1];
    acc[color] = [(r + CENTER_CELL[0]) / 2, (c + CENTER_CELL[1]) / 2];
    return acc;
  },
  {} as Record<PlayerColor, [number, number]>
);

export function getGlobalTrackIndex(color: PlayerColor, relativePosition: number): number {
  return (PLAYER_START_POSITIONS[color] + relativePosition) % MAIN_TRACK_LENGTH;
}

/**
 * Resolve a piece's server-side `position` value (as stored in LudoPiece schema)
 * into a grid cell for rendering.
 *   -1        -> yard (use slotIndex to pick one of 4 resting spots)
 *   0..51     -> shared track (offset by the player's start position)
 *   52..57    -> that color's private home column
 *   58        -> finished, resting inside that color's own triangle wedge
 */
export function resolvePieceCell(
  color: PlayerColor,
  position: number,
  slotIndex: number
): { row: number; col: number; zone: "yard" | "track" | "home" | "finished" } {
  if (position === HOME_POSITION) {
    const [row, col] = YARD_SLOT_CELLS[color][slotIndex % 4];
    return { row, col, zone: "yard" };
  }

  if (position === FINISH_POSITION) {
    const [row, col] = FINISH_CELLS[color];

    return {
      row,
      col,
      zone: "finished",
    };
  }

  if (position >= MAIN_TRACK_LENGTH) {
    const homeIndex = position - MAIN_TRACK_LENGTH;
    const [row, col] = HOME_COLUMN_CELLS[color][Math.min(homeIndex, 5)];
    return { row, col, zone: "home" };
  }

  const globalIndex = getGlobalTrackIndex(color, position);
  const [row, col] = TRACK_CELLS[globalIndex];
  return { row, col, zone: "track" };
}

export function isSafeTrackPosition(color: PlayerColor, relativePosition: number): boolean {
  if (relativePosition < 0 || relativePosition >= MAIN_TRACK_LENGTH) return false;
  return SAFE_POSITIONS.has(getGlobalTrackIndex(color, relativePosition));
}

/** Cell -> is it a colored "start" star square, for drawing on the static board. */
export function trackCellInfo(index: number): { isSafe: boolean; startColor: PlayerColor | null } {
  const [row, col] = TRACK_CELLS[index];
  const startColor =
    (Object.keys(PLAYER_START_POSITIONS) as PlayerColor[]).find(
      (c) => PLAYER_START_POSITIONS[c] === index
    ) ?? null;
  return { isSafe: SAFE_POSITIONS.has(index), startColor };
}

export const GRID_SIZE = 15;