import React, { useEffect, useMemo, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import {
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Target,
  Crosshair,
  Play,
  Trophy,
  ChevronRight,
} from 'lucide-react';
import { CHESS_PUZZLES } from '../data/puzzles';
import { ChessBoard, type BoardThemeKey } from './ChessBoard';
import { playChessSound } from '../utils/sound';

interface TacticsAndCoordsViewProps {
  boardTheme: BoardThemeKey;
  showCoordinates: boolean;
  soundEnabled: boolean;
  tacticsSolved: Record<string, boolean>;
  onMarkTacticSolved: (puzzleId: string) => void;
  coordBestScore: number;
  onUpdateCoordBestScore: (score: number) => void;
}

const ALL_SQUARES: Square[] = [];
for (const f of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
  for (const r of ['1', '2', '3', '4', '5', '6', '7', '8']) {
    ALL_SQUARES.push(`${f}${r}` as Square);
  }
}

export const TacticsAndCoordsView: React.FC<TacticsAndCoordsViewProps> = ({
  boardTheme,
  showCoordinates,
  soundEnabled,
  tacticsSolved,
  onMarkTacticSolved,
  coordBestScore,
  onUpdateCoordBestScore,
}) => {
  const [mode, setMode] = useState<'tactics' | 'coordinates'>('tactics');

  // Tactics state
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const puzzle = CHESS_PUZZLES[puzzleIdx];
  const [fen, setFen] = useState(puzzle.fen);
  const [stepIdx, setStepIdx] = useState(0);
  const [status, setStatus] = useState<'playing' | 'wrong' | 'solved'>('playing');
  const [showHint, setShowHint] = useState(false);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);

  const loadPuzzle = (idx: number) => {
    const p = CHESS_PUZZLES[idx];
    setPuzzleIdx(idx);
    setFen(p.fen);
    setStepIdx(0);
    setStatus('playing');
    setShowHint(false);
    setLastMove(null);
  };

  const hintSquare = useMemo<Square | null>(() => {
    if (!showHint || status === 'solved') return null;
    const expected = puzzle.solutionUci[stepIdx];
    return expected ? (expected.slice(0, 2) as Square) : null;
  }, [showHint, status, puzzle, stepIdx]);

  const handleTacticMove = (from: Square, to: Square, promotion?: 'q' | 'r' | 'b' | 'n') => {
    if (status === 'solved') return false;
    const expected = puzzle.solutionUci[stepIdx];
    const played = `${from}${to}${promotion ?? ''}`;
    if (!expected) return false;

    const chess = new Chess(fen);
    const moveObj = chess.move({ from, to, promotion: promotion ?? 'q' });
    if (!moveObj) return false;

    if (played.startsWith(expected.slice(0, 4))) {
      playChessSound('tacticRight', soundEnabled);
      setLastMove({ from, to });
      setShowHint(false);

      const nextStep = stepIdx + 1;
      if (nextStep >= puzzle.solutionUci.length) {
        setFen(chess.fen());
        setStepIdx(nextStep);
        setStatus('solved');
        onMarkTacticSolved(puzzle.id);
      } else {
        setFen(chess.fen());
        setStatus('playing');
        // Play opponent reply automatically after short delay
        const replyUci = puzzle.solutionUci[nextStep];
        window.setTimeout(() => {
          const c2 = new Chess(chess.fen());
          const rep = c2.move({
            from: replyUci.slice(0, 2) as Square,
            to: replyUci.slice(2, 4) as Square,
            promotion: (replyUci[4] as 'q' | 'r' | 'b' | 'n' | undefined) ?? 'q',
          });
          if (rep) {
            setFen(c2.fen());
            setLastMove({ from: rep.from, to: rep.to });
            setStepIdx(nextStep + 1);
            playChessSound('move', soundEnabled);
          }
        }, 320);
      }
      return true;
    } else {
      playChessSound('tacticWrong', soundEnabled);
      setStatus('wrong');
      return false;
    }
  };

  // Coordinate Trainer state
  const [coordRunning, setCoordRunning] = useState(false);
  const [coordTimeLeft, setCoordTimeLeft] = useState(30);
  const [coordScore, setCoordScore] = useState(0);
  const [coordMisses, setCoordMisses] = useState(0);
  const [coordOrientation, setCoordOrientation] = useState<'w' | 'b'>('w');
  const [targetSq, setTargetSq] = useState<Square>('e4');
  const [lastClickFeedback, setLastClickFeedback] = useState<{
    sq: Square;
    ok: boolean;
  } | null>(null);

  const pickRandomSquare = () => {
    const idx = Math.floor(Math.random() * ALL_SQUARES.length);
    return ALL_SQUARES[idx];
  };

  useEffect(() => {
    if (!coordRunning) return;
    const timer = window.setInterval(() => {
      setCoordTimeLeft((prev) => {
        if (prev <= 1) {
          setCoordRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [coordRunning]);

  useEffect(() => {
    if (!coordRunning && coordTimeLeft === 0 && coordScore > coordBestScore) {
      onUpdateCoordBestScore(coordScore);
    }
  }, [coordRunning, coordTimeLeft, coordScore, coordBestScore, onUpdateCoordBestScore]);

  const startCoordDrill = () => {
    setCoordScore(0);
    setCoordMisses(0);
    setCoordTimeLeft(30);
    setTargetSq(pickRandomSquare());
    setLastClickFeedback(null);
    setCoordRunning(true);
  };

  const handleCoordClick = (sq: Square) => {
    if (!coordRunning) return;
    if (sq === targetSq) {
      playChessSound('tacticRight', soundEnabled);
      setCoordScore((s) => s + 1);
      setLastClickFeedback({ sq, ok: true });
      setTargetSq(pickRandomSquare());
    } else {
      playChessSound('tacticWrong', soundEnabled);
      setCoordMisses((m) => m + 1);
      setLastClickFeedback({ sq, ok: false });
    }
  };

  const files = coordOrientation === 'b' ? ['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a'] : ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = coordOrientation === 'b' ? ['1', '2', '3', '4', '5', '6', '7', '8'] : ['8', '7', '6', '5', '4', '3', '2', '1'];

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-subtle bg-surface px-4 py-2.5">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setMode('tactics')}
            className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === 'tactics'
                ? 'bg-[#81B64C]/15 text-[#81B64C] border border-[#81B64C]/35'
                : 'text-secondary hover:bg-hover hover:text-primary border border-transparent'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            Tactics Trainer ({Object.values(tacticsSolved).filter(Boolean).length}/{CHESS_PUZZLES.length})
          </button>
          <button
            onClick={() => setMode('coordinates')}
            className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === 'coordinates'
                ? 'bg-[#81B64C]/15 text-[#81B64C] border border-[#81B64C]/35'
                : 'text-secondary hover:bg-hover hover:text-primary border border-transparent'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" />
            Luyện nhớ Tọa độ (30s)
          </button>
        </div>
      </div>

      {mode === 'tactics' ? (
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto lg:overflow-hidden">
          {/* Puzzle List */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-subtle overflow-y-auto bg-surface divide-y divide-[var(--border-subtle)]">
            {CHESS_PUZZLES.map((p, idx) => {
              const solved = Boolean(tacticsSolved[p.id]);
              const active = idx === puzzleIdx;
              return (
                <button
                  key={p.id}
                  onClick={() => loadPuzzle(idx)}
                  className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 transition-colors ${
                    active ? 'bg-elevated border-l-2 border-l-[#81B64C]' : 'hover:bg-hover'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-primary truncate">{p.title}</div>
                    <div className="text-[11px] text-muted font-mono-tabular mt-0.5">
                      {p.theme} · ~{p.rating}
                    </div>
                  </div>
                  {solved && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Interactive Board */}
          <div className="lg:col-span-8 overflow-y-auto p-4 lg:p-6">
            <div className="max-w-3xl grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              <div className="md:col-span-7">
                <ChessBoard
                  fen={fen}
                  orientation={puzzle.fen.split(' ')[1] === 'b' ? 'b' : 'w'}
                  interactive={status !== 'solved'}
                  theme={boardTheme}
                  showCoordinates={showCoordinates}
                  lastMove={lastMove}
                  hintSquare={hintSquare}
                  onMove={handleTacticMove}
                />
              </div>

              <div className="md:col-span-5 space-y-3">
                <div className="rounded border border-subtle bg-surface p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-elevated border border-subtle px-2 py-0.5 text-[10px] font-mono-tabular text-[#81B64C]">
                      {puzzle.theme}
                    </span>
                    <span className="text-[11px] font-mono-tabular text-muted">
                      Rating ~{puzzle.rating}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-primary">{puzzle.title}</h3>
                  <p className="text-xs text-secondary">
                    Lượt {puzzle.fen.split(' ')[1] === 'b' ? 'Đen' : 'Trắng'} đi — tìm nước chiến thuật tối ưu nhất.
                  </p>
                </div>

                {status === 'wrong' && (
                  <div className="rounded border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
                    Chưa chính xác! Hãy thử lại hoặc bấm Gợi ý.
                  </div>
                )}

                {status === 'solved' && (
                  <div className="rounded border border-emerald-500/35 bg-emerald-500/10 p-3 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      Chính xác! Đã giải xong thế cờ
                    </div>
                    <p className="text-xs text-primary leading-relaxed">{puzzle.explanation}</p>
                  </div>
                )}

                {showHint && status !== 'solved' && (
                  <div className="rounded border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300 leading-relaxed">
                    <strong>Gợi ý:</strong> {puzzle.hint}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setShowHint((prev) => !prev)}
                    disabled={status === 'solved'}
                    aria-pressed={showHint}
                    className={`flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium disabled:opacity-40 transition-colors ${
                      showHint
                        ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                        : 'border-strong bg-surface text-primary hover:bg-hover'
                    }`}
                  >
                    <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                    {showHint ? 'Ẩn gợi ý' : 'Hiện gợi ý'}
                  </button>
                  <button
                    onClick={() => loadPuzzle(puzzleIdx)}
                    className="flex items-center gap-1.5 rounded border border-strong bg-surface px-3 py-1.5 text-xs font-medium text-primary hover:bg-hover"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Thử lại
                  </button>
                  <button
                    onClick={() => loadPuzzle((puzzleIdx + 1) % CHESS_PUZZLES.length)}
                    className="flex items-center gap-1 rounded bg-[#81B64C] px-3 py-1.5 text-xs font-semibold text-[#0F1115] hover:bg-[#73A640]"
                  >
                    Bài tiếp
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Coordinate Trainer */
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-3xl grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-7">
              <div className="relative aspect-square w-full overflow-hidden rounded-sm border border-strong select-none">
                <div className="grid grid-cols-8 grid-rows-8 h-full w-full">
                  {ranks.map((r) =>
                    files.map((f) => {
                      const sq = `${f}${r}` as Square;
                      const isLight = (f.charCodeAt(0) - 97 + (parseInt(r, 10) - 1)) % 2 === 1;
                      const fb = lastClickFeedback?.sq === sq ? lastClickFeedback : null;
                      return (
                        <button
                          key={sq}
                          type="button"
                          onClick={() => handleCoordClick(sq)}
                          style={{
                            backgroundColor: isLight ? '#EEEED2' : '#769656',
                          }}
                          className="relative flex items-center justify-center hover:brightness-105 transition-[filter]"
                        >
                          {fb && (
                            <div
                              className={`absolute inset-0 ${
                                fb.ok ? 'bg-emerald-500/45' : 'bg-red-500/55'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Big Target Square Overlay */}
                {coordRunning && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="rounded bg-[#0F1115]/80 border border-white/15 px-5 py-2 text-3xl font-bold font-mono-tabular text-white shadow-lg">
                      {targetSq}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-5 space-y-4">
              <div className="rounded border border-subtle bg-surface p-4 space-y-3">
                <h3 className="text-sm font-semibold text-primary">Luyện phản xạ Tọa độ ô cờ</h3>
                <p className="text-xs text-secondary leading-relaxed">
                  Click đúng ô hiển thị giữa bàn cờ (tọa độ bị ẩn để rèn trí nhớ không gian khi đọc sách cờ và tính toán biến).
                </p>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded border border-subtle bg-elevated p-2">
                    <div className="text-[10px] text-muted">Thời gian</div>
                    <div className="text-lg font-bold font-mono-tabular text-primary">
                      {coordTimeLeft}s
                    </div>
                  </div>
                  <div className="rounded border border-subtle bg-elevated p-2">
                    <div className="text-[10px] text-muted">Đúng</div>
                    <div className="text-lg font-bold font-mono-tabular text-emerald-400">
                      {coordScore}
                    </div>
                  </div>
                  <div className="rounded border border-subtle bg-elevated p-2">
                    <div className="text-[10px] text-muted">Sai</div>
                    <div className="text-lg font-bold font-mono-tabular text-red-400">
                      {coordMisses}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs border-t border-subtle pt-2.5">
                  <span className="flex items-center gap-1.5 text-secondary">
                    <Trophy className="h-3.5 w-3.5 text-amber-400" />
                    Kỷ lục cá nhân
                  </span>
                  <span className="font-mono-tabular font-semibold text-primary">
                    {Math.max(coordBestScore, coordScore)} điểm
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCoordOrientation('w')}
                    className={`flex-1 rounded py-1.5 text-xs font-medium border ${
                      coordOrientation === 'w'
                        ? 'border-[#81B64C] bg-[#81B64C]/15 text-primary'
                        : 'border-subtle bg-elevated text-secondary'
                    }`}
                  >
                    Góc nhìn Trắng
                  </button>
                  <button
                    onClick={() => setCoordOrientation('b')}
                    className={`flex-1 rounded py-1.5 text-xs font-medium border ${
                      coordOrientation === 'b'
                        ? 'border-[#81B64C] bg-[#81B64C]/15 text-primary'
                        : 'border-subtle bg-elevated text-secondary'
                    }`}
                  >
                    Góc nhìn Đen
                  </button>
                </div>

                <button
                  onClick={startCoordDrill}
                  className="w-full flex items-center justify-center gap-2 rounded bg-[#81B64C] py-2 text-xs font-semibold text-[#0F1115] hover:bg-[#73A640]"
                >
                  <Play className="h-3.5 w-3.5" />
                  {coordRunning ? 'Bắt đầu lại (30s)' : 'Bắt đầu bài tập (30s)'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
