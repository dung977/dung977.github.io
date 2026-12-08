import { Chess, type Square } from 'chess.js';
import type { MoveClassification } from '@/shared/types';

export interface TimeControlPreset {
  id: string;
  label: string;
  category: 'Bullet' | 'Blitz' | 'Rapid' | 'Classical' | 'Unlimited';
  initialSec: number; // 0 means unlimited
  incrementSec: number;
}

export const TIME_CONTROLS: TimeControlPreset[] = [
  { id: '1+0', label: '1+0', category: 'Bullet', initialSec: 60, incrementSec: 0 },
  { id: '3+0', label: '3+0', category: 'Blitz', initialSec: 180, incrementSec: 0 },
  { id: '3+2', label: '3+2', category: 'Blitz', initialSec: 180, incrementSec: 2 },
  { id: '5+0', label: '5+0', category: 'Blitz', initialSec: 300, incrementSec: 0 },
  { id: '10+0', label: '10+0', category: 'Rapid', initialSec: 600, incrementSec: 0 },
  { id: '15+10', label: '15+10', category: 'Rapid', initialSec: 900, incrementSec: 10 },
  { id: '30+0', label: '30+0', category: 'Classical', initialSec: 1800, incrementSec: 0 },
  { id: 'unlimited', label: 'Unlimited', category: 'Unlimited', initialSec: 0, incrementSec: 0 },
];

export function formatClock(seconds: number): string {
  if (seconds <= 0) return '00:00';
  const total = Math.ceil(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const PIECE_VALUES: Record<'p' | 'n' | 'b' | 'r' | 'q', number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
};

const START_COUNTS: Record<'p' | 'n' | 'b' | 'r' | 'q', number> = {
  q: 1,
  r: 2,
  b: 2,
  n: 2,
  p: 8,
};

const UNICODE_WHITE: Record<'p' | 'n' | 'b' | 'r' | 'q', string> = {
  q: '♕',
  r: '♖',
  b: '♗',
  n: '♘',
  p: '♙',
};

const UNICODE_BLACK: Record<'p' | 'n' | 'b' | 'r' | 'q', string> = {
  q: '♛',
  r: '♜',
  b: '♝',
  n: '♞',
  p: '♟',
};

export interface MaterialSummary {
  capturedByWhite: string[]; // Black pieces captured by White
  capturedByBlack: string[]; // White pieces captured by Black
  whiteAdvantage: number; // >0 means White ahead, <0 means Black ahead
}

export function computeMaterialFromFen(fen: string): MaterialSummary {
  const c = new Chess();
  try {
    c.load(fen);
  } catch {
    return { capturedByWhite: [], capturedByBlack: [], whiteAdvantage: 0 };
  }

  const currentW = { q: 0, r: 0, b: 0, n: 0, p: 0 };
  const currentB = { q: 0, r: 0, b: 0, n: 0, p: 0 };

  for (const row of c.board()) {
    for (const sq of row) {
      if (!sq || sq.type === 'k') continue;
      if (sq.color === 'w') currentW[sq.type] += 1;
      else currentB[sq.type] += 1;
    }
  }

  const order: Array<'q' | 'r' | 'b' | 'n' | 'p'> = ['q', 'r', 'b', 'n', 'p'];
  const capturedByWhite: string[] = [];
  const capturedByBlack: string[] = [];

  let whiteMat = 0;
  let blackMat = 0;

  for (const t of order) {
    whiteMat += currentW[t] * PIECE_VALUES[t];
    blackMat += currentB[t] * PIECE_VALUES[t];

    const missingB = Math.max(0, START_COUNTS[t] - currentB[t]);
    for (let i = 0; i < missingB; i++) capturedByWhite.push(UNICODE_BLACK[t]);

    const missingW = Math.max(0, START_COUNTS[t] - currentW[t]);
    for (let i = 0; i < missingW; i++) capturedByBlack.push(UNICODE_WHITE[t]);
  }

  return {
    capturedByWhite,
    capturedByBlack,
    whiteAdvantage: whiteMat - blackMat,
  };
}

/**
 * Convert a sequence of UCI moves from a FEN into readable SAN notation (up to maxMoves).
 */
export function uciPvToSan(fen: string, uciMoves: string[], maxMoves = 6): string {
  const c = new Chess();
  try {
    c.load(fen);
  } catch {
    return uciMoves.slice(0, maxMoves).join(' ');
  }

  const tokens: string[] = [];
  for (let i = 0; i < Math.min(uciMoves.length, maxMoves); i++) {
    const uci = uciMoves[i];
    if (uci.length < 4) break;
    const from = uci.slice(0, 2) as Square;
    const to = uci.slice(2, 4) as Square;
    const promotion = (uci[4] as 'q' | 'r' | 'b' | 'n' | undefined) ?? undefined;
    try {
      const mv = c.move({ from, to, promotion });
      if (!mv) break;
      tokens.push(mv.san);
    } catch {
      break;
    }
  }
  return tokens.join(' ');
}

export const CLASSIFICATION_META: Record<
  MoveClassification,
  { label: string; badgeClass: string; dotColor: string }
> = {
  best: {
    label: 'Best',
    badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    dotColor: '#22C55E',
  },
  excellent: {
    label: 'Excellent',
    badgeClass: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    dotColor: '#38BDF8',
  },
  good: {
    label: 'Good',
    badgeClass: 'bg-lime-500/15 text-lime-400 border-lime-500/30',
    dotColor: '#84CC16',
  },
  inaccuracy: {
    label: 'Inaccuracy',
    badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    dotColor: '#F59E0B',
  },
  mistake: {
    label: 'Mistake',
    badgeClass: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
    dotColor: '#F97316',
  },
  blunder: {
    label: 'Blunder',
    badgeClass: 'bg-red-500/15 text-red-400 border-red-500/30',
    dotColor: '#EF4444',
  },
};
