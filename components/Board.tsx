"use client";

import { useMemo } from "react";
import {
  COLOR_HEX,
  COLOR_HEX_DARK,
  GRID_SIZE,
  HOME_COLUMN_CELLS,
  PLAYER_ORDER,
  PlayerColor,
  TRACK_CELLS,
  YARD_BOUNDS,
  YARD_SLOT_CELLS,
  resolvePieceCell,
  trackCellInfo,
} from "@/lib/board";
import { usePieceAnimation } from "@/hooks/usePieceAnimation";

const CELL = 40;
const BOARD_PX = GRID_SIZE * CELL;

export interface BoardPieceView {
  key: string;
  color: PlayerColor;
  pieceId: string;
  position: number;
  slotIndex: number;
  isMine: boolean;
  isMovable: boolean;
}

export function Board({
  pieces,
  onPieceClick,
}: {
  pieces: BoardPieceView[];
  onPieceClick: (pieceId: string) => void;
}) {
  const cx = (col: number) => col * CELL + CELL / 2;
  const cy = (row: number) => row * CELL + CELL / 2;

  const targets = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of pieces) map[p.key] = p.position;
    return map;
  }, [pieces]);

  const anim = usePieceAnimation(targets);

  // Resolve each piece's currently-displayed cell (may lag behind the real
  // server position while mid-hop), then group pieces that land on the same
  // cell so we can arrange them side by side instead of overlapping.
  const resolved = pieces.map((p) => {
    const a = anim[p.key];
    const displayPosition = a?.position ?? p.position;
    const cell = resolvePieceCell(p.color, displayPosition, p.slotIndex);
    return { piece: p, cell, mode: a?.mode ?? "idle", hopTick: a?.hopTick ?? 0 };
  });

  const grouped = new Map<string, typeof resolved>();
  for (const r of resolved) {
    // Pieces mid-hop are rendered solo (no stack offset) so the flight path
    // doesn't jitter as it passes through occupied cells.
    const groupKey =
      r.mode === "hopping"
        ? `flight-${r.piece.key}`
        : `${r.cell.zone}-${r.cell.row}-${r.cell.col}`;
    if (!grouped.has(groupKey)) grouped.set(groupKey, []);
    grouped.get(groupKey)!.push(r);
  }

  return (
    <svg
      viewBox={`0 0 ${BOARD_PX} ${BOARD_PX}`}
      className="w-full h-full select-none"
      role="img"
      aria-label="Ludo board"
    >
      <defs>
        {PLAYER_ORDER.map((color) => (
          <radialGradient key={color} id={`piece-grad-${color}`} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={0.55} />
            <stop offset="35%" stopColor={COLOR_HEX[color]} stopOpacity={1} />
            <stop offset="100%" stopColor={COLOR_HEX_DARK[color]} stopOpacity={1} />
          </radialGradient>
        ))}
        <radialGradient id="piece-shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#000000" stopOpacity={0} />
        </radialGradient>
      </defs>

      <rect x={0} y={0} width={BOARD_PX} height={BOARD_PX} rx={16} fill="#F4EEDC" />

      {/* Yards */}
      {PLAYER_ORDER.map((color) => {
        const { row, col } = YARD_BOUNDS[color];
        const x = col * CELL;
        const y = row * CELL;
        const size = 6 * CELL;
        return (
          <g key={`yard-${color}`}>
            <rect x={x + 3} y={y + 3} width={size - 6} height={size - 6} rx={14} fill={COLOR_HEX[color]} />
            <rect
              x={x + size * 0.18}
              y={y + size * 0.18}
              width={size * 0.64}
              height={size * 0.64}
              rx={12}
              fill="#FBF8EF"
            />
            {YARD_SLOT_CELLS[color].map(([r, c], i) => (
              <circle
                key={i}
                cx={cx(c)}
                cy={cy(r)}
                r={CELL * 0.32}
                fill="none"
                stroke={COLOR_HEX[color]}
                strokeWidth={2}
                strokeDasharray="3 3"
                opacity={0.5}
              />
            ))}
          </g>
        );
      })}

      {/* Track cells */}
      {TRACK_CELLS.map(([row, col], index) => {
        const { isSafe, startColor } = trackCellInfo(index);
        const x = col * CELL;
        const y = row * CELL;
        return (
          <g key={`track-${index}`}>
            <rect
              x={x + 1}
              y={y + 1}
              width={CELL - 2}
              height={CELL - 2}
              fill={startColor ? COLOR_HEX[startColor] : "#FBF8EF"}
              fillOpacity={startColor ? 0.35 : 1}
              stroke="#D8CBA8"
              strokeWidth={1}
            />
            {isSafe && (
              <text x={cx(col)} y={cy(row) + 5} textAnchor="middle" fontSize={16} fill="#8A7A4E" opacity={0.7}>
                ★
              </text>
            )}
          </g>
        );
      })}

      {/* Home columns */}
      {PLAYER_ORDER.map((color) =>
        HOME_COLUMN_CELLS[color].map(([row, col], i) => (
          <rect
            key={`home-${color}-${i}`}
            x={col * CELL + 1}
            y={row * CELL + 1}
            width={CELL - 2}
            height={CELL - 2}
            fill={COLOR_HEX[color]}
            fillOpacity={0.55}
            stroke="#D8CBA8"
            strokeWidth={1}
          />
        ))
      )}

      {/* Center pinwheel */}
      {(() => {
        const nw: [number, number] = [6 * CELL, 6 * CELL];
        const ne: [number, number] = [9 * CELL, 6 * CELL];
        const se: [number, number] = [9 * CELL, 9 * CELL];
        const sw: [number, number] = [6 * CELL, 9 * CELL];
        const center: [number, number] = [7.5 * CELL, 7.5 * CELL];
        const tri = (a: [number, number], b: [number, number]) =>
          `${a[0]},${a[1]} ${b[0]},${b[1]} ${center[0]},${center[1]}`;
        return (
          <g>
            <polygon points={tri(nw, sw)} fill={COLOR_HEX.red} />
            <polygon points={tri(nw, ne)} fill={COLOR_HEX.blue} />
            <polygon points={tri(ne, se)} fill={COLOR_HEX.green} />
            <polygon points={tri(sw, se)} fill={COLOR_HEX.yellow} />
          </g>
        );
      })()}

      {/* Pieces */}
      {Array.from(grouped.entries()).map(([groupKey, group]) => {
        const { cell } = group[0];
        const baseX = cx(cell.col);
        const baseY = cy(cell.row);
        const isYard = cell.zone === "yard";
        const r = isYard ? CELL * 0.3 : group.length > 1 ? CELL * 0.24 : CELL * 0.32;
        const offsets = isYard ? [[0, 0] as [number, number]] : offsetsForGroupSize(group.length, CELL);

        return group.map((entry, i) => {
          const { piece: p, mode, hopTick } = entry;
          const [dx, dy] = isYard ? [0, 0] : offsets[i];
          const px = baseX + dx;
          const py = baseY + dy;
          const animClass =
            mode === "hopping" ? "ludo-hop-anim" : mode === "popping" ? "ludo-pop-anim" : "";

          return (
            <g
              key={p.key}
              onClick={() => p.isMovable && onPieceClick(p.pieceId)}
              style={{
                cursor: p.isMovable ? "pointer" : "default",
                transition: "transform 170ms ease-out",
                transform: `translate(${px}px, ${py}px)`,
              }}
            >
              {/* soft contact shadow, present under every piece for depth */}
              <ellipse cx={0} cy={r * 0.55} rx={r * 0.85} ry={r * 0.32} fill="url(#piece-shadow)" />

              <g key={hopTick} className={animClass}>
                {p.isMovable && (
                  <circle r={r + 6} fill="none" stroke={COLOR_HEX[p.color]} strokeWidth={2.5} className="animate-pulse" />
                )}
                <circle r={r} fill={`url(#piece-grad-${p.color})`} stroke={COLOR_HEX_DARK[p.color]} strokeWidth={1.5} />
                <circle cx={-r * 0.28} cy={-r * 0.32} r={r * 0.28} fill="#ffffff" opacity={0.55} />
              </g>
            </g>
          );
        });
      })}
    </svg>
  );
}

/**
 * Fixed layout offsets (in px, relative to cell center) for pieces sharing a
 * single board cell — e.g. several colors coexisting on a safe square, or
 * several of a player's own pieces forming a "block". Keeps pieces visibly
 * side-by-side instead of overlapping, regardless of color.
 */
function offsetsForGroupSize(size: number, cellPx: number): [number, number][] {
  const d = cellPx * 0.22;
  switch (size) {
    case 1:
      return [[0, 0]];
    case 2:
      return [
        [-d, 0],
        [d, 0],
      ];
    case 3:
      return [
        [0, -d],
        [-d, d * 0.7],
        [d, d * 0.7],
      ];
    default:
      return Array.from({ length: size }, (_, i) => {
        const slots: [number, number][] = [
          [-d, -d],
          [d, -d],
          [-d, d],
          [d, d],
        ];
        return slots[Math.min(i, 3)];
      });
  }
}
