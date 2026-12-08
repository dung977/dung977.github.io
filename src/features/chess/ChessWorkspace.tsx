import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import {
  Swords,
  BookOpen,
  Target,
  History,
  RotateCcw,
  FlipVertical2,
  Lightbulb,
  Undo2,
  Flag,
  FileText,
  Save,
  Sparkles,
  Activity,
  ChevronFirst,
  ChevronLeft,
  ChevronRight,
  ChevronLast,
  Cpu,
  Trash2,
  Copy,
  Check,
  X,
  Upload,
} from 'lucide-react';
import type { ChessAIContext, EngineSettings, SavedChessGame } from '@/shared/types';
import {
  DEFAULT_STOCKFISH_URL,
  ELO_PRESETS,
  formatEvalScore,
  stockfishEngine,
  type EngineEval,
  type EngineStatus,
  type GameReviewResult,
} from './engine/stockfishService';
import {
  CLASSIFICATION_META,
  TIME_CONTROLS,
  computeMaterialFromFen,
  formatClock,
  uciPvToSan,
} from './utils/chessHelpers';
import { playChessSound } from './utils/sound';
import { ChessBoard } from './components/ChessBoard';
import { EvalBar } from './components/EvalBar';
import { AdvantageGraph } from './components/AdvantageGraph';
import { AcademyView } from './components/AcademyView';
import { TacticsAndCoordsView } from './components/TacticsAndCoordsView';

interface MoveRecord {
  ply: number;
  san: string;
  uci: string;
  from: Square;
  to: Square;
  mover: 'w' | 'b';
  fenBefore: string;
  fenAfter: string;
}

interface ChessWorkspaceProps {
  engineSettings: EngineSettings;
  onUpdateEngineSettings: (next: EngineSettings) => void;
  savedGames: SavedChessGame[];
  onSaveGame: (game: SavedChessGame) => void;
  onDeleteGame: (id: string) => void;
  tacticsSolved: Record<string, boolean>;
  onMarkTacticSolved: (id: string) => void;
  coordBestScore: number;
  onUpdateCoordBestScore: (score: number) => void;
  onContextChange: (ctx: ChessAIContext) => void;
  onAskAiWithContext: (ctx: ChessAIContext, suggestedPrompt?: string) => void;
  pendingLoadGame?: SavedChessGame | null;
  onClearPendingLoadGame?: () => void;
}

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const ChessWorkspace: React.FC<ChessWorkspaceProps> = ({
  engineSettings,
  onUpdateEngineSettings,
  savedGames,
  onSaveGame,
  onDeleteGame,
  tacticsSolved,
  onMarkTacticSolved,
  coordBestScore,
  onUpdateCoordBestScore,
  onContextChange,
  onAskAiWithContext,
  pendingLoadGame,
  onClearPendingLoadGame,
}) => {
  const [subTab, setSubTab] = useState<'arena' | 'academy' | 'tactics' | 'history'>('arena');
  const [mobilePanelTab, setMobilePanelTab] = useState<'moves' | 'analysis' | 'controls'>('moves');

  // Game configuration
  const [gameMode, setGameMode] = useState<'ai' | 'local'>('ai');
  const [playerColor, setPlayerColor] = useState<'w' | 'b'>('w');
  const [selectedEloIdx, setSelectedEloIdx] = useState(3); // 1500 Elo default
  const [timeControlId, setTimeControlId] = useState('10+0');
  const [orientation, setOrientation] = useState<'w' | 'b'>('w');

  // Game state
  const [initialFen, setInitialFen] = useState(START_FEN);
  const [practiceLabel, setPracticeLabel] = useState<string | null>(null);
  const [moves, setMoves] = useState<MoveRecord[]>([]);
  const [viewPly, setViewPly] = useState(0); // 0 = initialFen, moves.length = live
  const [gameOverState, setGameOverState] = useState<{
    result: string;
    reason: string;
  } | null>(null);

  // Clocks
  const activeTimeControl =
    TIME_CONTROLS.find((t) => t.id === timeControlId) ?? TIME_CONTROLS[4];
  const [whiteTime, setWhiteTime] = useState(activeTimeControl.initialSec);
  const [blackTime, setBlackTime] = useState(activeTimeControl.initialSec);
  const [clockRunning, setClockRunning] = useState(false);

  // Engine & Analysis state
  const [engineStatus, setEngineStatus] = useState<{
    status: EngineStatus;
    name: string;
    error: string | null;
  }>({ status: 'idle', name: 'Stockfish 17.1 WASM', error: null });
  const [aiThinking, setAiThinking] = useState(false);
  const [liveAnalysisEnabled, setLiveAnalysisEnabled] = useState(true);
  const [currentEval, setCurrentEval] = useState<EngineEval>({
    depth: 0,
    scoreCp: 0,
    scoreMate: null,
    bestMove: null,
    lines: [],
  });
  const [hintMoveUci, setHintMoveUci] = useState<string | null>(null);

  // Post-game review state
  const [reviewLoading, setReviewLoading] = useState<{
    active: boolean;
    current: number;
    total: number;
  }>({ active: false, current: 0, total: 0 });
  const [reviewResult, setReviewResult] = useState<GameReviewResult | null>(null);
  const cancelReviewRef = useRef(false);

  // PGN / FEN Modal
  const [pgnModalOpen, setPgnModalOpen] = useState(false);
  const [pgnInput, setPgnInput] = useState('');
  const [pgnError, setPgnError] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'pgn' | 'fen' | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const selectedPreset = ELO_PRESETS[selectedEloIdx] ?? ELO_PRESETS[3];
  const hintEnabled = engineSettings.showBestMoveArrow;

  // Derived FEN & chess state for viewed ply and live ply
  const liveFen = moves.length > 0 ? moves[moves.length - 1].fenAfter : initialFen;
  const displayedFen = viewPly > 0 && moves[viewPly - 1] ? moves[viewPly - 1].fenAfter : initialFen;
  const isViewingLive = viewPly === moves.length;

  const liveChess = useMemo(() => {
    const c = new Chess();
    try {
      c.load(liveFen);
    } catch {
      // fallback
    }
    return c;
  }, [liveFen]);

  const displayedTurn: 'w' | 'b' = displayedFen.split(' ')[1] === 'b' ? 'b' : 'w';
  const displayedLastMove =
    viewPly > 0 && moves[viewPly - 1]
      ? { from: moves[viewPly - 1].from, to: moves[viewPly - 1].to }
      : null;

  const material = useMemo(() => computeMaterialFromFen(displayedFen), [displayedFen]);

  const pgnString = useMemo(() => {
    const parts: string[] = [];
    for (let i = 0; i < moves.length; i += 2) {
      const moveNum = Math.floor(i / 2) + 1;
      const wSan = moves[i]?.san ?? '';
      const bSan = moves[i + 1]?.san ?? '';
      parts.push(bSan ? `${moveNum}. ${wSan} ${bSan}` : `${moveNum}. ${wSan}`);
    }
    return parts.join(' ');
  }, [moves]);

  // Initialize Stockfish WASM Worker
  useEffect(() => {
    const unsub = stockfishEngine.onStatusChange((status, name, error) => {
      setEngineStatus({ status, name, error });
    });
    stockfishEngine.init(engineSettings.customWorkerUrl || DEFAULT_STOCKFISH_URL).catch(() => {});
    return unsub;
  }, [engineSettings.customWorkerUrl]);

  // Load saved game triggered from Dashboard
  useEffect(() => {
    if (pendingLoadGame) {
      loadPgnText(pendingLoadGame.pgn, pendingLoadGame.fen);
      setSubTab('arena');
      onClearPendingLoadGame?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingLoadGame]);

  // Report current Chess context to AI Tutor automatically
  const buildCurrentAiContext = useCallback((): ChessAIContext => {
    const topLine = currentEval.lines[0];
    const pvSan = topLine ? uciPvToSan(displayedFen, topLine.movesUci, 6) : undefined;
    return {
      kind: 'chess',
      fen: displayedFen,
      pgn: pgnString || '(Chưa có nước đi)',
      turn: displayedTurn,
      lastMoveSan: viewPly > 0 ? moves[viewPly - 1]?.san : undefined,
      evaluationText: formatEvalScore(currentEval.scoreCp, currentEval.scoreMate),
      bestMoveUci: currentEval.bestMove ?? undefined,
      pvLine: pvSan,
      lessonTitle: practiceLabel ?? undefined,
    };
  }, [currentEval, displayedFen, displayedTurn, moves, pgnString, practiceLabel, viewPly]);

  useEffect(() => {
    onContextChange(buildCurrentAiContext());
  }, [buildCurrentAiContext, onContextChange]);

  // Dual Chess Clock ticking
  useEffect(() => {
    if (!clockRunning || gameOverState || activeTimeControl.initialSec === 0) return;
    const turn = liveChess.turn();
    const timer = window.setInterval(() => {
      if (turn === 'w') {
        setWhiteTime((prev) => {
          if (prev <= 0.1) {
            setClockRunning(false);
            setGameOverState({ result: '0-1', reason: 'Trắng hết giờ (Timeout)' });
            playChessSound('gameEnd', engineSettings.soundEnabled);
            return 0;
          }
          return Math.max(0, prev - 0.1);
        });
      } else {
        setBlackTime((prev) => {
          if (prev <= 0.1) {
            setClockRunning(false);
            setGameOverState({ result: '1-0', reason: 'Đen hết giờ (Timeout)' });
            playChessSound('gameEnd', engineSettings.soundEnabled);
            return 0;
          }
          return Math.max(0, prev - 0.1);
        });
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [clockRunning, gameOverState, activeTimeControl.initialSec, liveChess, engineSettings.soundEnabled]);

  // Keyboard navigation for moves
  useEffect(() => {
    if (subTab !== 'arena') return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setViewPly((p) => Math.max(0, p - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setViewPly((p) => Math.min(moves.length, p + 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [subTab, moves.length]);

  const checkTerminalState = useCallback(
    (chessInstance: Chess) => {
      if (!chessInstance.isGameOver()) return null;
      if (chessInstance.isCheckmate()) {
        const winner = chessInstance.turn() === 'w' ? '0-1' : '1-0';
        const winnerLabel = chessInstance.turn() === 'w' ? 'Đen thắng' : 'Trắng thắng';
        return { result: winner, reason: `Chiếu hết (${winnerLabel})` };
      }
      if (chessInstance.isStalemate()) return { result: '½-½', reason: 'Hòa Pat (Stalemate)' };
      if (chessInstance.isThreefoldRepetition()) {
        return { result: '½-½', reason: 'Hòa lặp lại thế cờ 3 lần' };
      }
      if (chessInstance.isInsufficientMaterial()) {
        return { result: '½-½', reason: 'Hòa không đủ lực lượng chiếu hết' };
      }
      return { result: '½-½', reason: 'Hòa (Luật 50 nước)' };
    },
    []
  );

  // Execute a move on the live game
  const applyMove = useCallback(
    (from: Square, to: Square, promotion?: 'q' | 'r' | 'b' | 'n'): boolean => {
      if (gameOverState || !isViewingLive || reviewLoading.active) return false;

      const c = new Chess();
      try {
        c.load(liveFen);
      } catch {
        return false;
      }

      const fenBefore = c.fen();
      const mover = c.turn();
      let moveObj;
      try {
        moveObj = c.move({ from, to, promotion: promotion ?? 'q' });
      } catch {
        return false;
      }
      if (!moveObj) return false;

      const fenAfter = c.fen();
      const uci = `${moveObj.from}${moveObj.to}${moveObj.promotion ?? ''}`;
      const record: MoveRecord = {
        ply: moves.length + 1,
        san: moveObj.san,
        uci,
        from: moveObj.from,
        to: moveObj.to,
        mover,
        fenBefore,
        fenAfter,
      };

      // Sound feedback
      if (c.isGameOver()) {
        playChessSound('gameEnd', engineSettings.soundEnabled);
      } else if (c.inCheck()) {
        playChessSound('check', engineSettings.soundEnabled);
      } else if (moveObj.promotion) {
        playChessSound('promote', engineSettings.soundEnabled);
      } else if (moveObj.flags.includes('k') || moveObj.flags.includes('q')) {
        playChessSound('castle', engineSettings.soundEnabled);
      } else if (moveObj.captured) {
        playChessSound('capture', engineSettings.soundEnabled);
      } else {
        playChessSound('move', engineSettings.soundEnabled);
      }

      // Increment clock for mover
      if (activeTimeControl.initialSec > 0) {
        if (!clockRunning) setClockRunning(true);
        if (activeTimeControl.incrementSec > 0) {
          if (mover === 'w') setWhiteTime((t) => t + activeTimeControl.incrementSec);
          else setBlackTime((t) => t + activeTimeControl.incrementSec);
        }
      }

      const nextMoves = [...moves, record];
      setMoves(nextMoves);
      setViewPly(nextMoves.length);
      setHintMoveUci(null);
      setReviewResult(null);

      if (gameMode === 'local' && engineSettings.autoFlipLocal) {
        setOrientation(c.turn());
      }

      const term = checkTerminalState(c);
      if (term) {
        setClockRunning(false);
        setGameOverState(term);
      }

      return true;
    },
    [
      activeTimeControl,
      checkTerminalState,
      clockRunning,
      engineSettings.autoFlipLocal,
      engineSettings.soundEnabled,
      gameMode,
      gameOverState,
      isViewingLive,
      liveFen,
      moves,
      reviewLoading.active,
    ]
  );

  // Trigger Stockfish AI move when it is AI's turn
  useEffect(() => {
    if (subTab !== 'arena') return;
    if (gameMode !== 'ai') return;
    if (gameOverState || !isViewingLive || reviewLoading.active) return;
    if (engineStatus.status !== 'ready') return;

    const aiColor = playerColor === 'w' ? 'b' : 'w';
    if (liveChess.turn() !== aiColor) return;

    let cancelled = false;
    setAiThinking(true);

    const delay = window.setTimeout(async () => {
      try {
        const res = await stockfishEngine.getAiMove(liveFen, selectedPreset);
        if (cancelled) return;
        setAiThinking(false);
        if (res.evalCp !== null || res.evalMate !== null) {
          setCurrentEval((prev) => ({
            ...prev,
            scoreCp: res.evalCp,
            scoreMate: res.evalMate,
          }));
        }
        if (res.bestMove && res.bestMove.length >= 4) {
          const from = res.bestMove.slice(0, 2) as Square;
          const to = res.bestMove.slice(2, 4) as Square;
          const promo = (res.bestMove[4] as 'q' | 'r' | 'b' | 'n' | undefined) ?? undefined;
          applyMove(from, to, promo);
        }
      } catch {
        if (!cancelled) setAiThinking(false);
      }
    }, 240);

    return () => {
      cancelled = true;
      window.clearTimeout(delay);
      setAiThinking(false);
    };
  }, [
    subTab,
    gameMode,
    playerColor,
    liveFen,
    liveChess,
    gameOverState,
    isViewingLive,
    reviewLoading.active,
    engineStatus.status,
    selectedPreset,
    applyMove,
  ]);

  // Live Stockfish Position Analysis (when Live Analysis or Hint is enabled)
  useEffect(() => {
    setHintMoveUci(null);
    setCurrentEval((prev) => ({ ...prev, bestMove: null }));

    if (subTab !== 'arena') return;
    if ((!liveAnalysisEnabled && !hintEnabled) || aiThinking || reviewLoading.active) return;
    if (engineStatus.status !== 'ready') return;

    // Don't compete with AI move computation
    if (gameMode === 'ai' && isViewingLive && !gameOverState) {
      const aiColor = playerColor === 'w' ? 'b' : 'w';
      if (liveChess.turn() === aiColor) return;
    }

    // If we already have Game Review data for this ply, show it immediately
    if (reviewResult && viewPly > 0 && reviewResult.plies[viewPly - 1]) {
      const analyzed = reviewResult.plies[viewPly - 1];
      setCurrentEval((prev) => ({
        ...prev,
        scoreCp: analyzed.evalAfterCp,
        scoreMate: null,
        bestMove: analyzed.bestMoveUci,
      }));
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      stockfishEngine
        .analyzePosition(
          displayedFen,
          { depth: 13, multiPv: liveAnalysisEnabled ? 2 : 1, movetime: 900 },
          (ev) => {
            if (!cancelled) setCurrentEval(ev);
          }
        )
        .catch(() => {});
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    subTab,
    liveAnalysisEnabled,
    hintEnabled,
    aiThinking,
    reviewLoading.active,
    engineStatus.status,
    displayedFen,
    gameMode,
    playerColor,
    isViewingLive,
    gameOverState,
    liveChess,
    reviewResult,
    viewPly,
  ]);

  const startNewGame = (opts?: {
    fen?: string;
    mode?: 'ai' | 'local';
    side?: 'w' | 'b';
    tcId?: string;
    label?: string | null;
  }) => {
    stockfishEngine.stop();
    cancelReviewRef.current = true;
    const nextMode = opts?.mode ?? gameMode;
    const nextSide = opts?.side ?? playerColor;
    const nextTcId = opts?.tcId ?? timeControlId;
    const tc = TIME_CONTROLS.find((t) => t.id === nextTcId) ?? TIME_CONTROLS[4];

    setGameMode(nextMode);
    setPlayerColor(nextSide);
    setTimeControlId(nextTcId);
    setOrientation(nextMode === 'ai' ? nextSide : 'w');
    setInitialFen(opts?.fen ?? START_FEN);
    setPracticeLabel(opts?.label ?? null);
    setMoves([]);
    setViewPly(0);
    setGameOverState(null);
    setWhiteTime(tc.initialSec);
    setBlackTime(tc.initialSec);
    setClockRunning(false);
    setHintMoveUci(null);
    setReviewResult(null);
    setReviewLoading({ active: false, current: 0, total: 0 });
    setCurrentEval({ depth: 0, scoreCp: 0, scoreMate: null, bestMove: null, lines: [] });
  };

  const handleTakeback = () => {
    if (moves.length === 0 || reviewLoading.active) return;
    stockfishEngine.stop();
    // In AI mode, undo both AI's reply and player's last move so it's player's turn again
    const stepsBack = gameMode === 'ai' && moves.length >= 2 && liveChess.turn() === playerColor ? 2 : 1;
    const nextMoves = moves.slice(0, Math.max(0, moves.length - stepsBack));
    setMoves(nextMoves);
    setViewPly(nextMoves.length);
    setGameOverState(null);
    setReviewResult(null);
    setHintMoveUci(null);
  };

  const handleResign = () => {
    if (gameOverState) return;
    setClockRunning(false);
    const resigningSide = gameMode === 'ai' ? playerColor : liveChess.turn();
    const res = resigningSide === 'w' ? '0-1' : '1-0';
    setGameOverState({
      result: res,
      reason: resigningSide === 'w' ? 'Trắng đầu hàng' : 'Đen đầu hàng',
    });
    playChessSound('gameEnd', engineSettings.soundEnabled);
  };

  const handleToggleHint = async () => {
    const nextEnabled = !hintEnabled;
    onUpdateEngineSettings({ ...engineSettings, showBestMoveArrow: nextEnabled });

    if (!nextEnabled) {
      setHintMoveUci(null);
      return;
    }

    if (gameOverState || aiThinking || reviewLoading.active) return;

    // If Stockfish already evaluated this position, show immediately; otherwise fetch best move once
    if (currentEval.bestMove) {
      setHintMoveUci(currentEval.bestMove);
      return;
    }

    try {
      const ev = await stockfishEngine.analyzePosition(displayedFen, {
        depth: 13,
        multiPv: 1,
        movetime: 700,
      });
      setCurrentEval(ev);
      if (ev.bestMove) {
        setHintMoveUci(ev.bestMove);
      }
    } catch {
      // ignore
    }
  };

  const handleRunGameReview = async () => {
    if (moves.length === 0 || reviewLoading.active) return;
    cancelReviewRef.current = false;
    setReviewLoading({ active: true, current: 0, total: moves.length + 1 });

    try {
      const res = await stockfishEngine.reviewGame(
        moves,
        (current, total) => setReviewLoading({ active: true, current, total }),
        () => cancelReviewRef.current
      );
      if (res && !cancelReviewRef.current) {
        setReviewResult(res);
      }
    } finally {
      setReviewLoading({ active: false, current: 0, total: 0 });
    }
  };

  const handleSaveCurrentGame = () => {
    const game: SavedChessGame = {
      id: `game-${Date.now()}`,
      date: new Date().toISOString(),
      mode: gameMode,
      aiElo: gameMode === 'ai' ? selectedPreset.elo : undefined,
      playerColor,
      timeControl: activeTimeControl.label,
      result: gameOverState?.result ?? '*',
      termination: gameOverState?.reason ?? 'Đang dở dang',
      pgn: pgnString,
      fen: liveFen,
      moveCount: moves.length,
      whiteAccuracy: reviewResult?.whiteAccuracy,
      blackAccuracy: reviewResult?.blackAccuracy,
    };
    onSaveGame(game);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const loadPgnText = (text: string, fallbackFen?: string) => {
    const trimmed = text.trim();
    if (!trimmed && !fallbackFen) return;

    // Check if it looks like a FEN (6 space-separated fields, contains '/')
    if (trimmed && trimmed.includes('/') && trimmed.split(/\s+/).length >= 4 && !trimmed.includes('1.')) {
      const test = new Chess();
      try {
        test.load(trimmed);
        startNewGame({ fen: test.fen(), mode: 'local', label: 'Imported FEN' });
        setPgnModalOpen(false);
        setPgnError(null);
        return;
      } catch {
        setPgnError('Chuỗi FEN không hợp lệ.');
        return;
      }
    }

    const loader = new Chess();
    try {
      if (trimmed) {
        loader.loadPgn(trimmed);
      } else if (fallbackFen) {
        loader.load(fallbackFen);
      }
      const verbose = loader.history({ verbose: true });
      const replay = new Chess();
      const rebuilt: MoveRecord[] = [];
      for (let i = 0; i < verbose.length; i++) {
        const fenBefore = replay.fen();
        const m = replay.move(verbose[i].san);
        if (!m) break;
        rebuilt.push({
          ply: i + 1,
          san: m.san,
          uci: `${m.from}${m.to}${m.promotion ?? ''}`,
          from: m.from,
          to: m.to,
          mover: m.color,
          fenBefore,
          fenAfter: replay.fen(),
        });
      }
      stockfishEngine.stop();
      setInitialFen(START_FEN);
      setPracticeLabel('Imported PGN');
      setGameMode('local');
      setMoves(rebuilt);
      setViewPly(rebuilt.length);
      setGameOverState(checkTerminalState(replay));
      setClockRunning(false);
      setReviewResult(null);
      setPgnModalOpen(false);
      setPgnError(null);
    } catch {
      setPgnError('Không thể đọc PGN hoặc FEN này. Vui lòng kiểm tra lại định dạng.');
    }
  };

  const copyText = (type: 'pgn' | 'fen') => {
    const val = type === 'pgn' ? pgnString : displayedFen;
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedType(type);
    window.setTimeout(() => setCopiedType(null), 1500);
  };

  // Top vs Bottom player labels depending on orientation
  const topColor: 'w' | 'b' = orientation === 'w' ? 'b' : 'w';
  const bottomColor: 'w' | 'b' = orientation === 'w' ? 'w' : 'b';

  const getPlayerMeta = (color: 'w' | 'b') => {
    const isAi = gameMode === 'ai' && color !== playerColor;
    const name = isAi
      ? `Stockfish 17.1 (${selectedPreset.label})`
      : gameMode === 'ai'
      ? `Bạn (${color === 'w' ? 'Trắng' : 'Đen'})`
      : color === 'w'
      ? 'Người chơi Trắng'
      : 'Người chơi Đen';
    const timeSec = color === 'w' ? whiteTime : blackTime;
    const captured = color === 'w' ? material.capturedByWhite : material.capturedByBlack;
    const adv = color === 'w' ? material.whiteAdvantage : -material.whiteAdvantage;
    const isTurn = !gameOverState && liveChess.turn() === color;
    return { name, timeSec, captured, adv, isTurn, isAi };
  };

  const topPlayer = getPlayerMeta(topColor);
  const bottomPlayer = getPlayerMeta(bottomColor);

  const arrowToDisplay = hintEnabled
    ? hintMoveUci ?? currentEval.bestMove
    : null;

  // Pair moves into rows for clean SAN table
  const moveRows = useMemo(() => {
    const rows: Array<{ num: number; w?: MoveRecord; b?: MoveRecord }> = [];
    for (let i = 0; i < moves.length; i += 2) {
      rows.push({ num: Math.floor(i / 2) + 1, w: moves[i], b: moves[i + 1] });
    }
    return rows;
  }, [moves]);

  return (
    <div className="h-full flex flex-col overflow-hidden bg-base">
      {/* Top Chess Segmented Navigation Bar */}
      <header className="flex items-center justify-between gap-2 border-b border-subtle bg-surface px-2.5 md:px-4 py-1.5 md:py-2 shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar whitespace-nowrap min-w-0">
          {[
            { id: 'arena' as const, label: 'Đấu & Phân tích', short: 'Đấu cờ', icon: Swords },
            { id: 'academy' as const, label: 'Học viện (Academy)', short: 'Học viện', icon: BookOpen },
            { id: 'tactics' as const, label: 'Tactics & Tọa độ', short: 'Tactics', icon: Target },
            { id: 'history' as const, label: `Lịch sử (${savedGames.length})`, short: `Lịch sử (${savedGames.length})`, icon: History },
          ].map((item) => {
            const Icon = item.icon;
            const active = subTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSubTab(item.id)}
                className={`shrink-0 flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-elevated text-primary border border-strong'
                    : 'text-secondary hover:bg-hover hover:text-primary border border-transparent'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#81B64C]' : 'text-muted'}`} />
                <span className="md:hidden">{item.short}</span>
                <span className="hidden md:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Engine Status Pill */}
        <div className="flex items-center gap-2 text-[11px] shrink-0">
          <span
            className="flex items-center gap-1.5 rounded border border-subtle bg-elevated px-2 md:px-2.5 py-1 font-mono-tabular text-secondary"
            title={engineStatus.name}
          >
            <Cpu className="h-3 w-3 text-[#81B64C]" />
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                engineStatus.status === 'ready'
                  ? 'bg-emerald-500'
                  : engineStatus.status === 'loading'
                  ? 'bg-amber-400 animate-pulse'
                  : 'bg-red-500'
              }`}
            />
            <span className="hidden sm:inline">
              {engineStatus.status === 'ready'
                ? engineStatus.name
                : engineStatus.status === 'loading'
                ? 'Đang tải Stockfish WASM...'
                : 'Engine Error'}
            </span>
          </span>
        </div>
      </header>

      {/* Main Content */}
      {subTab === 'arena' && (
        <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden p-2 md:p-3 lg:p-4">
          <div className="mx-auto lg:h-full max-w-[1360px] grid grid-cols-1 lg:grid-cols-12 gap-2.5 md:gap-4 items-start lg:items-stretch">
            {/* LEFT + CENTER: Eval Bar + Board + Player Clocks */}
            <div className="lg:col-span-7 xl:col-span-8 flex flex-col items-center lg:justify-center min-h-0">
              <div className="w-[min(calc(100vw-16px),52dvh)] md:w-full md:max-w-[600px] flex flex-col gap-1.5 md:gap-2">
                {practiceLabel && (
                  <div className="flex items-center justify-between rounded border border-[#81B64C]/35 bg-[#81B64C]/10 px-2.5 py-1 text-[11px] md:text-xs text-primary">
                    <span className="truncate">
                      Luyện thế cờ: <strong>{practiceLabel}</strong>
                    </span>
                    <button
                      onClick={() => startNewGame({ fen: START_FEN, label: null })}
                      className="shrink-0 ml-2 text-[11px] text-[#81B64C] hover:underline"
                    >
                      Về ván chuẩn
                    </button>
                  </div>
                )}

                {/* Top Player Strip */}
                <div className="flex items-center justify-between gap-2 rounded border border-subtle bg-surface px-2.5 py-1.5 md:px-3 md:py-2">
                  <div className="flex items-center gap-1.5 md:gap-2 min-w-0">
                    <span
                      className={`h-2.5 w-2.5 rounded-sm border border-strong shrink-0 ${
                        topColor === 'w' ? 'bg-[#F3F4F6]' : 'bg-[#1F2329]'
                      }`}
                    />
                    <span className="text-xs font-semibold text-primary truncate">
                      {topPlayer.name}
                    </span>
                    {topPlayer.isAi && aiThinking && (
                      <span className="text-[10px] font-mono-tabular text-[#81B64C] animate-pulse">
                        đang tính...
                      </span>
                    )}
                    <div className="flex items-center gap-0.5 text-xs text-secondary truncate">
                      <span>{topPlayer.captured.join('')}</span>
                      {topPlayer.adv > 0 && (
                        <span className="ml-1 font-mono-tabular text-[11px] font-semibold text-primary">
                          +{topPlayer.adv}
                        </span>
                      )}
                    </div>
                  </div>
                  {activeTimeControl.initialSec > 0 && (
                    <div
                      className={`rounded px-2 py-0.5 md:px-2.5 md:py-1 text-xs md:text-sm font-bold font-mono-tabular border ${
                        topPlayer.timeSec <= 30 && topPlayer.isTurn
                          ? 'border-red-500/50 bg-red-500/20 text-red-400'
                          : topPlayer.isTurn
                          ? 'border-[#81B64C]/50 bg-[#81B64C]/15 text-primary'
                          : 'border-subtle bg-elevated text-secondary'
                      }`}
                    >
                      {formatClock(topPlayer.timeSec)}
                    </div>
                  )}
                </div>

                {/* Mobile Slim Horizontal Eval Bar */}
                <div className="md:hidden">
                  <EvalBar
                    orientation="horizontal"
                    scoreCp={currentEval.scoreCp}
                    scoreMate={currentEval.scoreMate}
                    flipped={orientation === 'b'}
                    loading={aiThinking}
                  />
                </div>

                {/* Eval Bar (Desktop/Tablet) + Chess Board Row */}
                <div className="flex items-stretch gap-2">
                  <div className="hidden md:flex">
                    <EvalBar
                      orientation="vertical"
                      scoreCp={currentEval.scoreCp}
                      scoreMate={currentEval.scoreMate}
                      flipped={orientation === 'b'}
                      loading={aiThinking}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <ChessBoard
                      fen={displayedFen}
                      orientation={orientation}
                      interactive={!gameOverState && isViewingLive && !aiThinking && !reviewLoading.active}
                      allowedColor={gameMode === 'ai' ? playerColor : 'both'}
                      theme={engineSettings.boardTheme}
                      showCoordinates={engineSettings.showCoordinates}
                      lastMove={displayedLastMove}
                      bestMoveUci={arrowToDisplay}
                      showBestMoveArrow={hintEnabled}
                      onMove={applyMove}
                    />
                  </div>
                </div>

                {/* Bottom Player Strip */}
                <div className="flex items-center justify-between gap-2 rounded border border-subtle bg-surface px-2.5 py-1.5 md:px-3 md:py-2">
                  <div className="flex items-center gap-1.5 md:gap-2 min-w-0">
                    <span
                      className={`h-2.5 w-2.5 rounded-sm border border-strong shrink-0 ${
                        bottomColor === 'w' ? 'bg-[#F3F4F6]' : 'bg-[#1F2329]'
                      }`}
                    />
                    <span className="text-xs font-semibold text-primary truncate">
                      {bottomPlayer.name}
                    </span>
                    <div className="flex items-center gap-0.5 text-xs text-secondary truncate">
                      <span>{bottomPlayer.captured.join('')}</span>
                      {bottomPlayer.adv > 0 && (
                        <span className="ml-1 font-mono-tabular text-[11px] font-semibold text-primary">
                          +{bottomPlayer.adv}
                        </span>
                      )}
                    </div>
                  </div>
                  {activeTimeControl.initialSec > 0 && (
                    <div
                      className={`rounded px-2 py-0.5 md:px-2.5 md:py-1 text-xs md:text-sm font-bold font-mono-tabular border ${
                        bottomPlayer.timeSec <= 30 && bottomPlayer.isTurn
                          ? 'border-red-500/50 bg-red-500/20 text-red-400'
                          : bottomPlayer.isTurn
                          ? 'border-[#81B64C]/50 bg-[#81B64C]/15 text-primary'
                          : 'border-subtle bg-elevated text-secondary'
                      }`}
                    >
                      {formatClock(bottomPlayer.timeSec)}
                    </div>
                  )}
                </div>

                {/* Game Over Banner */}
                {gameOverState && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#81B64C]/40 bg-[#81B64C]/12 px-3.5 py-2.5">
                    <div>
                      <span className="font-mono-tabular text-sm font-bold text-[#81B64C] mr-2">
                        {gameOverState.result}
                      </span>
                      <span className="text-xs font-medium text-primary">
                        {gameOverState.reason}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleRunGameReview}
                        disabled={reviewLoading.active || moves.length === 0}
                        className="flex items-center gap-1 rounded bg-[#81B64C] px-2.5 py-1 text-xs font-semibold text-[#0F1115] hover:bg-[#73A640] disabled:opacity-50"
                      >
                        <Activity className="h-3.5 w-3.5" />
                        Phân tích ván đấu
                      </button>
                      <button
                        onClick={() => startNewGame()}
                        className="rounded border border-strong bg-surface px-2.5 py-1 text-xs font-medium text-primary hover:bg-hover"
                      >
                        Ván mới
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT CONTROL & ANALYSIS PANEL (Switchable tabs on mobile, full stack on md+) */}
            <div className="lg:col-span-5 xl:col-span-4 flex flex-col rounded-md border border-subtle bg-surface overflow-hidden md:min-h-[520px] lg:min-h-0">
              {/* Mobile Compact Tab Switcher */}
              <div className="grid grid-cols-3 md:hidden border-b border-subtle bg-elevated">
                {[
                  { id: 'moves' as const, label: `Nước đi (${moves.length})` },
                  { id: 'analysis' as const, label: 'Phân tích' },
                  { id: 'controls' as const, label: 'Cài đặt ván' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setMobilePanelTab(tab.id)}
                    className={`py-2 text-xs font-medium border-b-2 transition-colors ${
                      mobilePanelTab === tab.id
                        ? 'border-[#81B64C] text-primary bg-surface'
                        : 'border-transparent text-secondary'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Mode, Elo & Time Selector */}
              <div
                className={`${
                  mobilePanelTab === 'controls' ? 'block' : 'hidden'
                } md:block border-b border-subtle p-3 space-y-2.5 bg-elevated/40`}
              >
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => startNewGame({ mode: 'ai' })}
                    className={`rounded py-1.5 text-xs font-medium border transition-colors ${
                      gameMode === 'ai'
                        ? 'border-[#81B64C] bg-[#81B64C]/15 text-primary'
                        : 'border-subtle bg-surface text-secondary hover:text-primary'
                    }`}
                  >
                    1 vs Stockfish AI
                  </button>
                  <button
                    onClick={() => startNewGame({ mode: 'local' })}
                    className={`rounded py-1.5 text-xs font-medium border transition-colors ${
                      gameMode === 'local'
                        ? 'border-[#81B64C] bg-[#81B64C]/15 text-primary'
                        : 'border-subtle bg-surface text-secondary hover:text-primary'
                    }`}
                  >
                    1 vs 1 Local
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-muted mb-1">
                      Thời gian
                    </label>
                    <select
                      value={timeControlId}
                      onChange={(e) => startNewGame({ tcId: e.target.value })}
                      className="w-full rounded border border-strong bg-base px-2 py-1.5 text-xs font-mono-tabular text-primary focus:border-[#81B64C] focus:outline-none"
                    >
                      {TIME_CONTROLS.map((tc) => (
                        <option key={tc.id} value={tc.id}>
                          {tc.label} ({tc.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  {gameMode === 'ai' ? (
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-muted mb-1">
                        Cầm quân
                      </label>
                      <div className="grid grid-cols-2 gap-1">
                        <button
                          onClick={() => startNewGame({ side: 'w' })}
                          className={`rounded py-1.5 text-xs border ${
                            playerColor === 'w'
                              ? 'border-[#81B64C] bg-[#81B64C]/15 text-primary font-medium'
                              : 'border-subtle bg-base text-secondary'
                          }`}
                        >
                          Trắng
                        </button>
                        <button
                          onClick={() => startNewGame({ side: 'b' })}
                          className={`rounded py-1.5 text-xs border ${
                            playerColor === 'b'
                              ? 'border-[#81B64C] bg-[#81B64C]/15 text-primary font-medium'
                              : 'border-subtle bg-base text-secondary'
                          }`}
                        >
                          Đen
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-end">
                      <button
                        onClick={() => startNewGame()}
                        className="w-full flex items-center justify-center gap-1.5 rounded bg-[#81B64C] py-1.5 text-xs font-semibold text-[#0F1115] hover:bg-[#73A640]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Ván mới
                      </button>
                    </div>
                  )}
                </div>

                {/* Elo Brackets */}
                {gameMode === 'ai' && (
                  <div>
                    <div className="flex items-center justify-between text-[10px] mb-1">
                      <span className="uppercase tracking-wider text-muted">Sức mạnh Stockfish</span>
                      <span className="font-mono-tabular text-[#81B64C] font-semibold">
                        {selectedPreset.label} · {selectedPreset.description}
                      </span>
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {ELO_PRESETS.map((preset, idx) => (
                        <button
                          key={preset.label}
                          onClick={() => setSelectedEloIdx(idx)}
                          className={`rounded py-1 text-[10px] font-mono-tabular font-medium border transition-colors ${
                            idx === selectedEloIdx
                              ? 'border-[#81B64C] bg-[#81B64C] text-[#0F1115] font-bold'
                              : 'border-subtle bg-base text-secondary hover:text-primary'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Engine Analysis & PV Lines */}
              <div
                className={`${
                  mobilePanelTab === 'analysis' ? 'block' : 'hidden'
                } md:block border-b border-subtle p-3 space-y-2`}
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-xs font-medium text-primary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={liveAnalysisEnabled}
                      onChange={(e) => setLiveAnalysisEnabled(e.target.checked)}
                      className="accent-[#81B64C]"
                    />
                    Phân tích Stockfish Live
                  </label>
                  <button
                    onClick={handleRunGameReview}
                    disabled={moves.length === 0 || reviewLoading.active}
                    className="flex items-center gap-1 rounded border border-strong bg-elevated px-2 py-1 text-[11px] font-medium text-primary hover:bg-hover disabled:opacity-40"
                  >
                    <Activity className="h-3 w-3 text-[#81B64C]" />
                    {reviewLoading.active
                      ? `Đang duyệt ${reviewLoading.current}/${reviewLoading.total}`
                      : 'Game Review'}
                  </button>
                </div>

                {liveAnalysisEnabled && (
                  <div className="rounded border border-subtle bg-elevated p-2 space-y-1 font-mono-tabular text-[11px]">
                    <div className="flex items-center justify-between text-[10px] text-muted">
                      <span>
                        Depth {currentEval.depth || '—'} ·{' '}
                        {displayedTurn === 'w' ? 'Lượt Trắng' : 'Lượt Đen'}
                      </span>
                      <span className="font-semibold text-primary">
                        Eval: {formatEvalScore(currentEval.scoreCp, currentEval.scoreMate)}
                      </span>
                    </div>
                    {currentEval.lines.length === 0 ? (
                      <div className="text-muted text-[11px]">
                        Đang chờ đánh giá từ Stockfish...
                      </div>
                    ) : (
                      currentEval.lines.slice(0, 2).map((line) => (
                        <div
                          key={line.multipv}
                          className="flex items-baseline gap-2 truncate"
                        >
                          <span className="shrink-0 w-10 text-right font-semibold text-[#81B64C]">
                            {formatEvalScore(line.scoreCp, line.scoreMate)}
                          </span>
                          <span className="text-primary truncate">
                            {uciPvToSan(displayedFen, line.movesUci, 6)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Post-Game Review Summary & Advantage Graph */}
                {reviewResult && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded border border-subtle bg-elevated px-2.5 py-1.5 flex items-center justify-between">
                        <span className="text-[11px] text-secondary">Accuracy Trắng</span>
                        <span className="text-xs font-bold font-mono-tabular text-primary">
                          {reviewResult.whiteAccuracy}%
                        </span>
                      </div>
                      <div className="rounded border border-subtle bg-elevated px-2.5 py-1.5 flex items-center justify-between">
                        <span className="text-[11px] text-secondary">Accuracy Đen</span>
                        <span className="text-xs font-bold font-mono-tabular text-primary">
                          {reviewResult.blackAccuracy}%
                        </span>
                      </div>
                    </div>
                    <AdvantageGraph
                      plies={reviewResult.plies}
                      activePly={viewPly}
                      onSelectPly={(p) => setViewPly(p)}
                    />
                  </div>
                )}
              </div>

              {/* Move History Table */}
              <div
                className={`${
                  mobilePanelTab === 'moves' ? 'flex' : 'hidden'
                } md:flex flex-1 min-h-[140px] md:min-h-0 flex-col`}
              >
                <div className="flex items-center justify-between border-b border-subtle px-3 py-1.5 bg-elevated/30">
                  <span className="text-[11px] font-medium text-secondary">
                    Lịch sử nước đi ({moves.length} ply)
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button
                      onClick={() => setViewPly(0)}
                      disabled={viewPly === 0}
                      className="rounded p-1 text-secondary hover:bg-hover hover:text-primary disabled:opacity-30"
                      title="Nước đầu"
                    >
                      <ChevronFirst className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setViewPly((p) => Math.max(0, p - 1))}
                      disabled={viewPly === 0}
                      className="rounded p-1 text-secondary hover:bg-hover hover:text-primary disabled:opacity-30"
                      title="Lùi 1 nước (←)"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setViewPly((p) => Math.min(moves.length, p + 1))}
                      disabled={viewPly >= moves.length}
                      className="rounded p-1 text-secondary hover:bg-hover hover:text-primary disabled:opacity-30"
                      title="Tiến 1 nước (→)"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setViewPly(moves.length)}
                      disabled={viewPly >= moves.length}
                      className="rounded p-1 text-secondary hover:bg-hover hover:text-primary disabled:opacity-30"
                      title="Hiện tại"
                    >
                      <ChevronLast className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Selected Move Classification Detail */}
                {reviewResult && viewPly > 0 && reviewResult.plies[viewPly - 1] && (
                  <div className="border-b border-subtle bg-elevated px-3 py-1.5 flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular font-semibold text-primary">
                        {reviewResult.plies[viewPly - 1].san}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                          CLASSIFICATION_META[reviewResult.plies[viewPly - 1].classification].badgeClass
                        }`}
                      >
                        {CLASSIFICATION_META[reviewResult.plies[viewPly - 1].classification].label}
                      </span>
                    </div>
                    <span className="font-mono-tabular text-muted">
                      CPL: -{reviewResult.plies[viewPly - 1].cpLoss}
                    </span>
                  </div>
                )}

                <div className="flex-1 overflow-y-auto px-2 py-1.5 font-mono-tabular text-xs">
                  {moveRows.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-center text-xs text-muted px-4">
                      Kéo thả hoặc click quân cờ để bắt đầu ván đấu. Chuột phải kéo trên bàn cờ để vẽ mũi tên tính biến.
                    </div>
                  ) : (
                    <div className="space-y-0.5">
                      {moveRows.map((row) => {
                        const wReview = row.w && reviewResult?.plies[row.w.ply - 1];
                        const bReview = row.b && reviewResult?.plies[row.b.ply - 1];
                        return (
                          <div
                            key={row.num}
                            className="grid grid-cols-12 items-center rounded hover:bg-hover/50"
                          >
                            <span className="col-span-2 text-right pr-2 text-[11px] text-muted">
                              {row.num}.
                            </span>
                            <button
                              onClick={() => row.w && setViewPly(row.w.ply)}
                              className={`col-span-5 flex items-center justify-between rounded px-2 py-1 text-left ${
                                row.w && viewPly === row.w.ply
                                  ? 'bg-[#81B64C]/25 text-primary font-semibold'
                                  : 'text-primary hover:bg-hover'
                              }`}
                            >
                              <span>{row.w?.san ?? ''}</span>
                              {wReview && (
                                <span
                                  className="h-2 w-2 rounded-full shrink-0"
                                  style={{
                                    backgroundColor:
                                      CLASSIFICATION_META[wReview.classification].dotColor,
                                  }}
                                  title={CLASSIFICATION_META[wReview.classification].label}
                                />
                              )}
                            </button>
                            <button
                              onClick={() => row.b && setViewPly(row.b.ply)}
                              disabled={!row.b}
                              className={`col-span-5 flex items-center justify-between rounded px-2 py-1 text-left ${
                                row.b && viewPly === row.b.ply
                                  ? 'bg-[#81B64C]/25 text-primary font-semibold'
                                  : 'text-primary hover:bg-hover disabled:hover:bg-transparent'
                              }`}
                            >
                              <span>{row.b?.san ?? ''}</span>
                              {bReview && (
                                <span
                                  className="h-2 w-2 rounded-full shrink-0"
                                  style={{
                                    backgroundColor:
                                      CLASSIFICATION_META[bReview.classification].dotColor,
                                  }}
                                  title={CLASSIFICATION_META[bReview.classification].label}
                                />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="border-t border-subtle p-2.5 bg-elevated/50 space-y-2">
                <div className="grid grid-cols-5 gap-1">
                  <button
                    onClick={() => startNewGame()}
                    className="flex flex-col items-center justify-center gap-0.5 rounded border border-subtle bg-surface py-1.5 text-[10px] text-secondary hover:bg-hover hover:text-primary"
                    title="Ván mới"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Mới
                  </button>
                  <button
                    onClick={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}
                    className="flex flex-col items-center justify-center gap-0.5 rounded border border-subtle bg-surface py-1.5 text-[10px] text-secondary hover:bg-hover hover:text-primary"
                    title="Xoay bàn cờ"
                  >
                    <FlipVertical2 className="h-3.5 w-3.5" />
                    Xoay
                  </button>
                  <button
                    onClick={handleToggleHint}
                    disabled={Boolean(gameOverState)}
                    aria-pressed={hintEnabled}
                    className={`flex flex-col items-center justify-center gap-0.5 rounded border py-1.5 text-[10px] transition-colors disabled:opacity-40 ${
                      hintEnabled
                        ? 'border-amber-500/50 bg-amber-500/15 text-amber-300 font-semibold'
                        : 'border-subtle bg-surface text-secondary hover:bg-hover hover:text-primary'
                    }`}
                    title={
                      hintEnabled
                        ? 'Đang bật gợi ý nước đi (nhấn để tắt)'
                        : 'Đang tắt gợi ý nước đi (nhấn để bật)'
                    }
                  >
                    <Lightbulb
                      className={`h-3.5 w-3.5 ${
                        hintEnabled ? 'text-amber-400' : 'text-muted'
                      }`}
                    />
                    {hintEnabled ? 'Hint: Bật' : 'Hint: Tắt'}
                  </button>
                  <button
                    onClick={handleTakeback}
                    disabled={moves.length === 0}
                    className="flex flex-col items-center justify-center gap-0.5 rounded border border-subtle bg-surface py-1.5 text-[10px] text-secondary hover:bg-hover hover:text-primary disabled:opacity-40"
                    title="Đi lại (Takeback)"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    Đi lại
                  </button>
                  <button
                    onClick={handleResign}
                    disabled={Boolean(gameOverState) || moves.length === 0}
                    className="flex flex-col items-center justify-center gap-0.5 rounded border border-subtle bg-surface py-1.5 text-[10px] text-red-400 hover:bg-red-500/10 disabled:opacity-40"
                    title="Đầu hàng"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    Hàng
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => {
                      setPgnInput(pgnString);
                      setPgnError(null);
                      setPgnModalOpen(true);
                    }}
                    className="flex items-center justify-center gap-1 rounded border border-strong bg-surface py-1.5 text-[11px] font-medium text-primary hover:bg-hover"
                  >
                    <FileText className="h-3.5 w-3.5 text-muted" />
                    PGN / FEN
                  </button>
                  <button
                    onClick={handleSaveCurrentGame}
                    disabled={moves.length === 0}
                    className="flex items-center justify-center gap-1 rounded border border-strong bg-surface py-1.5 text-[11px] font-medium text-primary hover:bg-hover disabled:opacity-40"
                  >
                    {savedNotice ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Save className="h-3.5 w-3.5 text-muted" />
                    )}
                    {savedNotice ? 'Đã lưu' : 'Lưu ván'}
                  </button>
                  <button
                    onClick={() =>
                      onAskAiWithContext(
                        buildCurrentAiContext(),
                        'Hãy phân tích thế cờ hiện tại, chỉ ra kế hoạch trung cuộc/tàn cuộc tốt nhất và đánh giá nước đi gần nhất của tôi.'
                      )
                    }
                    className="flex items-center justify-center gap-1 rounded bg-[#3B82F6] py-1.5 text-[11px] font-semibold text-white hover:bg-[#2563EB]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Hỏi AI
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'academy' && (
        <div className="flex-1 min-h-0">
          <AcademyView
            boardTheme={engineSettings.boardTheme}
            showCoordinates={engineSettings.showCoordinates}
            onPracticeFen={(fen, side, title) => {
              startNewGame({ fen, mode: 'ai', side, label: title });
              setSubTab('arena');
            }}
            onAskAiLesson={(title, fen, summary) => {
              onAskAiWithContext(
                {
                  kind: 'chess',
                  fen,
                  pgn: '',
                  turn: fen.split(' ')[1] === 'b' ? 'b' : 'w',
                  evaluationText: 'Academy Position',
                  lessonTitle: title,
                  lessonSummary: summary,
                },
                `Giải thích chi tiết chiến lược, các sai lầm thường gặp và kế hoạch xử lý trong bài học "${title}" ở thế cờ này.`
              );
            }}
          />
        </div>
      )}

      {subTab === 'tactics' && (
        <div className="flex-1 min-h-0">
          <TacticsAndCoordsView
            boardTheme={engineSettings.boardTheme}
            showCoordinates={engineSettings.showCoordinates}
            soundEnabled={engineSettings.soundEnabled}
            tacticsSolved={tacticsSolved}
            onMarkTacticSolved={onMarkTacticSolved}
            coordBestScore={coordBestScore}
            onUpdateCoordBestScore={onUpdateCoordBestScore}
          />
        </div>
      )}

      {subTab === 'history' && (
        <div className="flex-1 overflow-y-auto p-5">
          <div className="mx-auto max-w-4xl space-y-4">
            <div className="flex items-center justify-between border-b border-subtle pb-3">
              <div>
                <h2 className="text-sm font-semibold text-primary">Lịch sử ván đấu đã lưu</h2>
                <p className="text-xs text-secondary mt-0.5">
                  Lưu cục bộ trong trình duyệt — mở lại bất cứ lúc nào để chạy Stockfish Game Review hoặc hỏi Gemini AI.
                </p>
              </div>
            </div>

            {savedGames.length === 0 ? (
              <div className="rounded border border-dashed border-subtle bg-surface p-10 text-center text-xs text-muted">
                Chưa có ván đấu nào được lưu. Nhấn nút <strong>Lưu ván</strong> trong bàn cờ để lưu lại.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)] rounded border border-subtle bg-surface">
                {savedGames.map((g) => (
                  <div
                    key={g.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-hover/40"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded border border-strong bg-elevated px-1.5 py-0.5 text-[11px] font-mono-tabular font-semibold text-primary">
                          {g.result}
                        </span>
                        <span className="text-xs font-semibold text-primary">
                          {g.mode === 'ai'
                            ? `vs Stockfish (${g.aiElo ?? 1500} Elo)`
                            : '1 vs 1 Local'}
                        </span>
                        <span className="text-[11px] text-muted">· {g.termination}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-tabular text-muted">
                        <span>{new Date(g.date).toLocaleString('vi-VN')}</span>
                        <span>{g.timeControl}</span>
                        <span>{g.moveCount} ply</span>
                        {g.whiteAccuracy !== undefined && (
                          <span className="text-emerald-400">
                            Acc: W {g.whiteAccuracy}% / B {g.blackAccuracy}%
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          loadPgnText(g.pgn, g.fen);
                          setSubTab('arena');
                        }}
                        className="rounded border border-strong bg-elevated px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-hover"
                      >
                        Mở & Phân tích lại
                      </button>
                      <button
                        onClick={() => onDeleteGame(g.id)}
                        className="rounded p-1.5 text-muted hover:bg-red-500/10 hover:text-red-400"
                        title="Xóa ván này"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PGN / FEN Import & Export Modal */}
      {pgnModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-lg rounded-lg border border-strong bg-surface shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-subtle px-4 py-3">
              <h3 className="text-xs font-semibold text-primary">Nhập / Xuất PGN & FEN</h3>
              <button
                onClick={() => setPgnModalOpen(false)}
                className="rounded p-1 text-muted hover:bg-hover hover:text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 rounded border border-subtle bg-elevated p-2.5">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-muted">FEN hiện tại</div>
                  <div className="text-[11px] font-mono-tabular text-primary truncate">
                    {displayedFen}
                  </div>
                </div>
                <button
                  onClick={() => copyText('fen')}
                  className="shrink-0 flex items-center gap-1 rounded border border-strong bg-surface px-2 py-1 text-[11px] text-primary hover:bg-hover"
                >
                  {copiedType === 'fen' ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  Copy FEN
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-primary">
                    Dán PGN (Chess.com / Lichess) hoặc chuỗi FEN để nạp lên bàn cờ
                  </label>
                  <button
                    onClick={() => copyText('pgn')}
                    className="flex items-center gap-1 text-[11px] text-[#81B64C] hover:underline"
                  >
                    {copiedType === 'pgn' ? 'Đã copy PGN' : 'Copy PGN hiện tại'}
                  </button>
                </div>
                <textarea
                  rows={6}
                  value={pgnInput}
                  onChange={(e) => setPgnInput(e.target.value)}
                  placeholder="1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 ... hoặc dán FEN"
                  className="w-full rounded border border-strong bg-base p-2.5 text-xs font-mono-tabular text-primary placeholder:text-muted focus:border-[#81B64C] focus:outline-none"
                />
              </div>

              {pgnError && (
                <div className="rounded border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                  {pgnError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  onClick={() => setPgnModalOpen(false)}
                  className="rounded border border-strong px-3 py-1.5 text-xs text-secondary hover:bg-hover"
                >
                  Hủy
                </button>
                <button
                  onClick={() => loadPgnText(pgnInput)}
                  className="flex items-center gap-1.5 rounded bg-[#81B64C] px-3.5 py-1.5 text-xs font-semibold text-[#0F1115] hover:bg-[#73A640]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Nạp lên bàn cờ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
