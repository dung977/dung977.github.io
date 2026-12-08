import React, { useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { ChessPieceSVG, type PieceCode } from './ChessPieces';

export type BoardThemeKey = 'tournament' | 'walnut' | 'slate';

const BOARD_THEMES: Record<BoardThemeKey, { light: string; dark: string; lastLight: string; lastDark: string }> = {
  tournament: {
    light: '#EEEED2',
    dark: '#769656',
    lastLight: '#F6F669',
    lastDark: '#BACA2B',
  },
  walnut: {
    light: '#F0D9B5',
    dark: '#B58863',
    lastLight: '#F6E27F',
    lastDark: '#CDA44A',
  },
  slate: {
    light: '#DEE3E6',
    dark: '#6E7F91',
    lastLight: '#C5D8E8',
    lastDark: '#5A7894',
  },
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

export interface BoardArrow {
  from: Square;
  to: Square;
  color: string;
}

interface ChessBoardProps {
  fen: string;
  orientation?: 'w' | 'b';
  interactive?: boolean;
  allowedColor?: 'w' | 'b' | 'both';
  theme?: BoardThemeKey;
  showCoordinates?: boolean;
  lastMove?: { from: Square; to: Square } | null;
  bestMoveUci?: string | null;
  showBestMoveArrow?: boolean;
  hintSquare?: Square | null;
  onMove?: (from: Square, to: Square, promotion?: 'q' | 'r' | 'b' | 'n') => boolean;
}

function squareToCoords(sq: Square, flipped: boolean): { x: number; y: number } {
  const fileIdx = sq.charCodeAt(0) - 97; // 0..7
  const rankIdx = 8 - parseInt(sq[1], 10); // 0..7 (8->0, 1->7)
  const col = flipped ? 7 - fileIdx : fileIdx;
  const row = flipped ? 7 - rankIdx : rankIdx;
  return { x: col * 12.5 + 6.25, y: row * 12.5 + 6.25 };
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  orientation = 'w',
  interactive = true,
  allowedColor = 'both',
  theme = 'tournament',
  showCoordinates = true,
  lastMove = null,
  bestMoveUci = null,
  showBestMoveArrow = true,
  hintSquare = null,
  onMove,
}) => {
  const flipped = orientation === 'b';
  const colors = BOARD_THEMES[theme];
  const boardRef = useRef<HTMLDivElement | null>(null);

  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: Square;
    to: Square;
    color: 'w' | 'b';
  } | null>(null);

  // User right-click arrows & square highlights
  const [userArrows, setUserArrows] = useState<BoardArrow[]>([]);
  const [highlightedSquares, setHighlightedSquares] = useState<Record<string, boolean>>({});
  const rightDragStart = useRef<Square | null>(null);

  // Pointer drag state for left-click / touch drag-and-drop with tap-to-move threshold
  const [dragging, setDragging] = useState<{
    from: Square;
    piece: PieceCode;
    startX: number;
    startY: number;
    x: number;
    y: number;
    hasMoved: boolean;
    wasAlreadySelected: boolean;
  } | null>(null);

  const chess = useMemo(() => {
    const c = new Chess();
    try {
      c.load(fen);
    } catch {
      // Fallback to default starting position if invalid
    }
    return c;
  }, [fen]);

  const legalTargets = useMemo(() => {
    const map = new Map<Square, boolean>(); // square -> isCapture
    if (!selectedSquare) return map;
    const moves = chess.moves({ square: selectedSquare, verbose: true });
    for (const m of moves) {
      map.set(m.to, Boolean(m.captured));
    }
    return map;
  }, [chess, selectedSquare]);

  const checkKingSquare = useMemo<Square | null>(() => {
    if (!chess.inCheck()) return null;
    const turn = chess.turn();
    const board = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const cell = board[r][c];
        if (cell && cell.type === 'k' && cell.color === turn) {
          return cell.square;
        }
      }
    }
    return null;
  }, [chess]);

  const canMovePiece = (sq: Square): boolean => {
    if (!interactive) return false;
    const piece = chess.get(sq);
    if (!piece) return false;
    if (piece.color !== chess.turn()) return false;
    if (allowedColor !== 'both' && piece.color !== allowedColor) return false;
    return true;
  };

  const attemptMove = (from: Square, to: Square) => {
    if (!onMove || !interactive) return false;
    const moves = chess.moves({ square: from, verbose: true });
    const matching = moves.filter((m) => m.to === to);
    if (matching.length === 0) return false;

    const needsPromo = matching.some((m) => m.promotion);
    if (needsPromo) {
      const piece = chess.get(from);
      setPendingPromotion({ from, to, color: piece?.color ?? 'w' });
      setSelectedSquare(null);
      return true;
    }

    const ok = onMove(from, to);
    if (ok) {
      setSelectedSquare(null);
      setUserArrows([]);
      setHighlightedSquares({});
    }
    return ok;
  };

  const getSquareFromClientPoint = (clientX: number, clientY: number): Square | null => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const relX = clientX - rect.left;
    const relY = clientY - rect.top;
    if (relX < 0 || relY < 0 || relX > rect.width || relY > rect.height) return null;
    const col = Math.min(7, Math.max(0, Math.floor((relX / rect.width) * 8)));
    const row = Math.min(7, Math.max(0, Math.floor((relY / rect.height) * 8)));
    const file = flipped ? FILES[7 - col] : FILES[col];
    const rank = flipped ? RANKS[7 - row] : RANKS[row];
    return `${file}${rank}` as Square;
  };

  const handleSquarePointerDown = (sq: Square, e: React.PointerEvent) => {
    // Right click: start arrow or square highlight
    if (e.button === 2) {
      rightDragStart.current = sq;
      return;
    }
    if (e.button !== 0) return;

    // Clear right-click drawings on left click
    if (userArrows.length > 0 || Object.keys(highlightedSquares).length > 0) {
      setUserArrows([]);
      setHighlightedSquares({});
    }

    if (!interactive) return;

    // Clicking a valid target while a piece is selected executes move immediately
    if (selectedSquare && legalTargets.has(sq)) {
      attemptMove(selectedSquare, sq);
      return;
    }

    if (canMovePiece(sq)) {
      const p = chess.get(sq)!;
      const code = `${p.color}${p.type.toUpperCase()}` as PieceCode;
      const wasAlreadySelected = selectedSquare === sq;
      setSelectedSquare(sq);
      setDragging({
        from: sq,
        piece: code,
        startX: e.clientX,
        startY: e.clientY,
        x: e.clientX,
        y: e.clientY,
        hasMoved: false,
        wasAlreadySelected,
      });
      try {
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      } catch {
        // Ignore on synthetic events
      }
    } else {
      setSelectedSquare(null);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    const dist = Math.hypot(e.clientX - dragging.startX, e.clientY - dragging.startY);
    const hasMoved = dragging.hasMoved || dist > 6;
    setDragging((prev) =>
      prev ? { ...prev, x: e.clientX, y: e.clientY, hasMoved } : null
    );
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (e.button === 2 && rightDragStart.current) {
      const targetSq = getSquareFromClientPoint(e.clientX, e.clientY);
      const startSq = rightDragStart.current;
      rightDragStart.current = null;
      if (!targetSq) return;

      if (targetSq === startSq) {
        setHighlightedSquares((prev) => ({ ...prev, [targetSq]: !prev[targetSq] }));
      } else {
        setUserArrows((prev) => {
          const exists = prev.some((a) => a.from === startSq && a.to === targetSq);
          if (exists) {
            return prev.filter((a) => !(a.from === startSq && a.to === targetSq));
          }
          return [...prev, { from: startSq, to: targetSq, color: 'rgba(245, 158, 11, 0.85)' }];
        });
      }
      return;
    }

    if (!dragging) return;
    const dropSq = getSquareFromClientPoint(e.clientX, e.clientY);
    const { from: fromSq, hasMoved, wasAlreadySelected } = dragging;
    setDragging(null);

    if (dropSq && dropSq !== fromSq) {
      attemptMove(fromSq, dropSq);
    } else if (!hasMoved && wasAlreadySelected) {
      // Second tap on same selected piece deselects it
      setSelectedSquare(null);
    }
  };

  const arrowsToRender = useMemo<BoardArrow[]>(() => {
    const arr: BoardArrow[] = [];
    if (showBestMoveArrow && bestMoveUci && bestMoveUci.length >= 4) {
      const from = bestMoveUci.slice(0, 2) as Square;
      const to = bestMoveUci.slice(2, 4) as Square;
      if (/^[a-h][1-8]$/.test(from) && /^[a-h][1-8]$/.test(to)) {
        arr.push({ from, to, color: 'rgba(34, 197, 94, 0.82)' });
      }
    }
    return [...arr, ...userArrows];
  }, [showBestMoveArrow, bestMoveUci, userArrows]);

  const displayedRanks = flipped ? [...RANKS].reverse() : RANKS;
  const displayedFiles = flipped ? [...FILES].reverse() : FILES;

  return (
    <div
      ref={boardRef}
      style={{ touchAction: 'none' }}
      onContextMenu={(e) => e.preventDefault()}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => setDragging(null)}
      className="chess-board-noselect relative aspect-square w-full overflow-hidden rounded-sm border border-strong shadow-sm"
    >
      {/* 8x8 Grid */}
      <div className="grid grid-cols-8 grid-rows-8 h-full w-full">
        {displayedRanks.map((rank, rIdx) =>
          displayedFiles.map((file, cIdx) => {
            const sq = `${file}${rank}` as Square;
            const fileNum = file.charCodeAt(0) - 97;
            const rankNum = parseInt(rank, 10) - 1;
            const isLight = (fileNum + rankNum) % 2 === 1;

            const isLastMove = lastMove?.from === sq || lastMove?.to === sq;
            const isSelected = selectedSquare === sq;
            const isHint = hintSquare === sq;
            const isRightHighlighted = Boolean(highlightedSquares[sq]);
            const isLegalTarget = legalTargets.has(sq);
            const isLegalCapture = legalTargets.get(sq) === true;
            const isKingCheck = checkKingSquare === sq;

            const piece = chess.get(sq);
            const pieceCode = piece ? (`${piece.color}${piece.type.toUpperCase()}` as PieceCode) : null;
            const isBeingDragged = Boolean(dragging?.hasMoved && dragging.from === sq);

            let bg = isLight ? colors.light : colors.dark;
            if (isLastMove) {
              bg = isLight ? colors.lastLight : colors.lastDark;
            }

            return (
              <div
                key={sq}
                onPointerDown={(e) => handleSquarePointerDown(sq, e)}
                style={{ backgroundColor: bg }}
                className="relative flex items-center justify-center cursor-pointer"
              >
                {/* Selection / Hint / Right-click Highlight / Check overlays */}
                {isSelected && (
                  <div className="pointer-events-none absolute inset-0 bg-[#3B82F6]/35" />
                )}
                {isHint && (
                  <div className="pointer-events-none absolute inset-0 ring-inset ring-4 ring-emerald-400/90 bg-emerald-400/20" />
                )}
                {isRightHighlighted && (
                  <div className="pointer-events-none absolute inset-0 bg-red-500/45" />
                )}
                {isKingCheck && (
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(239,68,68,0.85) 0%, rgba(239,68,68,0.45) 55%, rgba(239,68,68,0) 80%)',
                    }}
                  />
                )}

                {/* Coordinates */}
                {showCoordinates && cIdx === 0 && (
                  <span
                    className="pointer-events-none absolute left-1 top-0.5 text-[10px] font-bold leading-none font-mono-tabular"
                    style={{ color: isLight ? colors.dark : colors.light }}
                  >
                    {rank}
                  </span>
                )}
                {showCoordinates && rIdx === 7 && (
                  <span
                    className="pointer-events-none absolute bottom-0.5 right-1 text-[10px] font-bold leading-none font-mono-tabular"
                    style={{ color: isLight ? colors.dark : colors.light }}
                  >
                    {file}
                  </span>
                )}

                {/* Piece */}
                {pieceCode && (
                  <div
                    className={`pointer-events-none h-[88%] w-[88%] transition-transform ${
                      isBeingDragged ? 'opacity-25 scale-95' : 'opacity-100'
                    }`}
                  >
                    <ChessPieceSVG piece={pieceCode} />
                  </div>
                )}

                {/* Legal Move Indicators */}
                {isLegalTarget && !isLegalCapture && (
                  <div className="pointer-events-none absolute h-[28%] w-[28%] rounded-full bg-black/25" />
                )}
                {isLegalTarget && isLegalCapture && (
                  <div className="pointer-events-none absolute inset-[6%] rounded-full border-[5px] border-black/25" />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* SVG Arrow Layer (Best Move + User Right-Click Arrows) */}
      {arrowsToRender.length > 0 && (
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {arrowsToRender.map((arrow, i) => {
            const start = squareToCoords(arrow.from, flipped);
            const end = squareToCoords(arrow.to, flipped);
            const dx = end.x - start.x;
            const dy = end.y - start.y;
            const len = Math.hypot(dx, dy);
            if (len < 1) return null;
            const ux = dx / len;
            const uy = dy / len;
            // Shorten line so arrowhead stops neatly at square center
            const headLen = 3.8;
            const headWidth = 2.8;
            const lineEndX = end.x - ux * headLen;
            const lineEndY = end.y - uy * headLen;
            const lineStartX = start.x + ux * 2.2;
            const lineStartY = start.y + uy * 2.2;

            const p1x = end.x;
            const p1y = end.y;
            const p2x = lineEndX - uy * headWidth;
            const p2y = lineEndY + ux * headWidth;
            const p3x = lineEndX + uy * headWidth;
            const p3y = lineEndY - ux * headWidth;

            return (
              <g key={`${arrow.from}-${arrow.to}-${i}`}>
                <line
                  x1={lineStartX}
                  y1={lineStartY}
                  x2={lineEndX}
                  y2={lineEndY}
                  stroke={arrow.color}
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                <polygon
                  points={`${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y}`}
                  fill={arrow.color}
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* Floating Dragged Piece */}
      {dragging?.hasMoved && (
        <div
          className="pointer-events-none fixed z-50 h-14 w-14 -translate-x-1/2 -translate-y-1/2 drop-shadow-lg"
          style={{ left: dragging.x, top: dragging.y }}
        >
          <ChessPieceSVG piece={dragging.piece} />
        </div>
      )}

      {/* Pawn Promotion Picker Modal */}
      {pendingPromotion && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55">
          <div className="rounded-md border border-strong bg-surface p-3 shadow-xl">
            <div className="text-center text-xs font-medium text-primary mb-2">
              Chọn quân phong cấp
            </div>
            <div className="flex items-center gap-2">
              {(['q', 'r', 'b', 'n'] as const).map((promo) => {
                const code = `${pendingPromotion.color}${promo.toUpperCase()}` as PieceCode;
                return (
                  <button
                    key={promo}
                    onClick={() => {
                      onMove?.(pendingPromotion.from, pendingPromotion.to, promo);
                      setPendingPromotion(null);
                    }}
                    className="h-12 w-12 rounded border border-subtle bg-elevated p-1.5 hover:border-[#81B64C] hover:bg-hover transition-colors"
                  >
                    <ChessPieceSVG piece={code} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
