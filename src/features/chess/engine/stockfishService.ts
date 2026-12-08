import type { MoveClassification } from '@/shared/types';

export const DEFAULT_STOCKFISH_URL = '/stockfish/stockfish-17.1-lite-single-03e3232.js';

export type EngineStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface EloPreset {
  label: string;
  elo: number;
  description: string;
  skillLevel: number;
  limitStrength: boolean;
  uciElo: number;
  depth: number;
  movetime: number;
}

export const ELO_PRESETS: EloPreset[] = [
  {
    label: '400',
    elo: 400,
    description: 'Người mới (Beginner)',
    skillLevel: 0,
    limitStrength: true,
    uciElo: 1320,
    depth: 1,
    movetime: 120,
  },
  {
    label: '800',
    elo: 800,
    description: 'Cơ bản (Novice)',
    skillLevel: 2,
    limitStrength: true,
    uciElo: 1320,
    depth: 2,
    movetime: 180,
  },
  {
    label: '1200',
    elo: 1200,
    description: 'Phong trào (Casual)',
    skillLevel: 5,
    limitStrength: true,
    uciElo: 1350,
    depth: 5,
    movetime: 300,
  },
  {
    label: '1500',
    elo: 1500,
    description: 'Câu lạc bộ (Club)',
    skillLevel: 10,
    limitStrength: true,
    uciElo: 1500,
    depth: 8,
    movetime: 450,
  },
  {
    label: '1800',
    elo: 1800,
    description: 'Khá mạnh (Intermediate)',
    skillLevel: 14,
    limitStrength: true,
    uciElo: 1800,
    depth: 11,
    movetime: 650,
  },
  {
    label: '2200',
    elo: 2200,
    description: 'Kiện tướng (Master)',
    skillLevel: 18,
    limitStrength: true,
    uciElo: 2200,
    depth: 14,
    movetime: 900,
  },
  {
    label: 'Max',
    elo: 3000,
    description: 'Stockfish 17.1 Full',
    skillLevel: 20,
    limitStrength: false,
    uciElo: 3190,
    depth: 16,
    movetime: 1200,
  },
];

export interface PVLine {
  multipv: number;
  depth: number;
  scoreCp: number | null; // White's perspective, in centipawns
  scoreMate: number | null; // White's perspective, positive = White mates
  movesUci: string[];
}

export interface EngineEval {
  depth: number;
  scoreCp: number | null; // White's perspective
  scoreMate: number | null; // White's perspective
  bestMove: string | null;
  lines: PVLine[];
}

export interface PlyAnalysis {
  ply: number; // 1-based move index
  san: string;
  fenBefore: string;
  fenAfter: string;
  mover: 'w' | 'b';
  evalBeforeCp: number; // Clamped to [-1000, 1000] from White perspective
  evalAfterCp: number;
  evalDisplay: string;
  bestMoveUci: string | null;
  playedMoveUci: string;
  cpLoss: number;
  classification: MoveClassification;
}

export interface GameReviewResult {
  plies: PlyAnalysis[];
  whiteAccuracy: number;
  blackAccuracy: number;
  counts: {
    w: Record<MoveClassification, number>;
    b: Record<MoveClassification, number>;
  };
}

/**
 * Convert raw centipawn or mate score into a bounded white-perspective cp number for graphs/bars.
 */
export function evalToEffectiveCp(scoreCp: number | null, scoreMate: number | null): number {
  if (scoreMate !== null) {
    return scoreMate > 0 ? 1000 : -1000;
  }
  if (scoreCp === null) return 0;
  return Math.max(-1000, Math.min(1000, scoreCp));
}

/**
 * Convert White-perspective centipawns to win probability [0, 100] (Lichess formula).
 */
export function cpToWinPercent(cp: number): number {
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
}

/**
 * Format evaluation for UI badge / eval bar (always White's perspective).
 */
export function formatEvalScore(scoreCp: number | null, scoreMate: number | null): string {
  if (scoreMate !== null) {
    return `${scoreMate > 0 ? '+' : '-'}M${Math.abs(scoreMate)}`;
  }
  if (scoreCp === null) return '0.0';
  const pawns = scoreCp / 100;
  if (Math.abs(pawns) < 0.05) return '0.0';
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(1)}`;
}

/**
 * Classify move quality based on centipawn loss & whether it matched the engine best move.
 */
export function classifyMove(cpLoss: number, isBestMove: boolean): MoveClassification {
  if (isBestMove || cpLoss <= 15) return 'best';
  if (cpLoss <= 35) return 'excellent';
  if (cpLoss <= 75) return 'good';
  if (cpLoss <= 140) return 'inaccuracy';
  if (cpLoss <= 260) return 'mistake';
  return 'blunder';
}

function getTurnFromFen(fen: string): 'w' | 'b' {
  const parts = fen.trim().split(/\s+/);
  return parts[1] === 'b' ? 'b' : 'w';
}

function parseInfoLine(line: string, turn: 'w' | 'b'): PVLine | null {
  if (!line.startsWith('info ') || !line.includes(' pv ')) return null;
  if (line.includes('upperbound') || line.includes('lowerbound')) return null;

  const depthMatch = line.match(/\bdepth\s+(\d+)/);
  const multipvMatch = line.match(/\bmultipv\s+(\d+)/);
  const scoreMatch = line.match(/\bscore\s+(cp|mate)\s+(-?\d+)/);
  const pvMatch = line.match(/\bpv\s+(.+)$/);

  if (!depthMatch || !scoreMatch || !pvMatch) return null;

  const depth = parseInt(depthMatch[1], 10);
  const multipv = multipvMatch ? parseInt(multipvMatch[1], 10) : 1;
  const rawScore = parseInt(scoreMatch[2], 10);
  const sign = turn === 'w' ? 1 : -1;

  const scoreCp = scoreMatch[1] === 'cp' ? rawScore * sign : null;
  const scoreMate = scoreMatch[1] === 'mate' ? rawScore * sign : null;
  const movesUci = pvMatch[1].trim().split(/\s+/).filter(Boolean);

  return {
    multipv,
    depth,
    scoreCp,
    scoreMate,
    movesUci,
  };
}

export class StockfishController {
  private worker: Worker | null = null;
  private workerUrl: string = DEFAULT_STOCKFISH_URL;
  private status: EngineStatus = 'idle';
  private engineName = 'Stockfish 17.1 WASM';
  private errorMessage: string | null = null;
  private listeners = new Set<(line: string) => void>();
  private statusListeners = new Set<(status: EngineStatus, name: string, error: string | null) => void>();
  private initPromise: Promise<void> | null = null;
  private activeSearchCancel: (() => void) | null = null;

  public getStatus(): { status: EngineStatus; name: string; error: string | null; url: string } {
    return {
      status: this.status,
      name: this.engineName,
      error: this.errorMessage,
      url: this.workerUrl,
    };
  }

  public onStatusChange(cb: (status: EngineStatus, name: string, error: string | null) => void): () => void {
    this.statusListeners.add(cb);
    cb(this.status, this.engineName, this.errorMessage);
    return () => {
      this.statusListeners.delete(cb);
    };
  }

  private emitStatus(status: EngineStatus, error: string | null = null): void {
    this.status = status;
    this.errorMessage = error;
    this.statusListeners.forEach((cb) => cb(this.status, this.engineName, this.errorMessage));
  }

  public async init(customUrl?: string): Promise<void> {
    const targetUrl = customUrl?.trim() || DEFAULT_STOCKFISH_URL;
    if (this.worker && this.workerUrl === targetUrl && this.status === 'ready') {
      return;
    }
    if (this.initPromise && this.workerUrl === targetUrl && this.status === 'loading') {
      return this.initPromise;
    }

    this.terminate();
    this.workerUrl = targetUrl;
    this.emitStatus('loading', null);

    this.initPromise = new Promise<void>((resolve, reject) => {
      let settled = false;
      const timeout = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          const msg = `Timeout khi khởi tạo Stockfish Worker tại "${targetUrl}".`;
          this.emitStatus('error', msg);
          reject(new Error(msg));
        }
      }, 20000);

      try {
        const worker = new Worker(targetUrl);
        this.worker = worker;

        worker.onerror = (ev) => {
          if (!settled) {
            settled = true;
            window.clearTimeout(timeout);
            const msg = ev.message || `Không thể tải Stockfish Worker từ "${targetUrl}".`;
            this.emitStatus('error', msg);
            reject(new Error(msg));
          }
        };

        worker.onmessage = (ev: MessageEvent) => {
          const line = typeof ev.data === 'string' ? ev.data.trim() : String(ev.data ?? '').trim();
          if (!line) return;

          if (line.startsWith('id name ')) {
            this.engineName = line.slice('id name '.length).trim();
          }

          if (line === 'uciok' && !settled) {
            worker.postMessage('isready');
          } else if (line === 'readyok' && !settled) {
            settled = true;
            window.clearTimeout(timeout);
            this.emitStatus('ready', null);
            resolve();
          }

          this.listeners.forEach((fn) => fn(line));
        };

        worker.postMessage('uci');
      } catch (err) {
        settled = true;
        window.clearTimeout(timeout);
        const msg = err instanceof Error ? err.message : 'Lỗi khởi tạo Web Worker.';
        this.emitStatus('error', msg);
        reject(new Error(msg));
      }
    });

    return this.initPromise;
  }

  public send(cmd: string): void {
    if (this.worker) {
      this.worker.postMessage(cmd);
    }
  }

  public stop(): void {
    if (this.activeSearchCancel) {
      this.activeSearchCancel();
      this.activeSearchCancel = null;
    }
    this.send('stop');
  }

  public terminate(): void {
    this.stop();
    if (this.worker) {
      try {
        this.worker.postMessage('quit');
        this.worker.terminate();
      } catch {
        // ignore
      }
      this.worker = null;
    }
    this.listeners.clear();
    this.initPromise = null;
  }

  private waitForReady(): Promise<void> {
    return new Promise((resolve) => {
      if (!this.worker) {
        resolve();
        return;
      }
      const timer = window.setTimeout(() => {
        this.listeners.delete(onLine);
        resolve();
      }, 3000);
      const onLine = (line: string) => {
        if (line === 'readyok') {
          window.clearTimeout(timer);
          this.listeners.delete(onLine);
          resolve();
        }
      };
      this.listeners.add(onLine);
      this.send('isready');
    });
  }

  /**
   * Compute an AI move calibrated to an Elo preset.
   */
  public async getAiMove(
    fen: string,
    preset: EloPreset
  ): Promise<{ bestMove: string | null; evalCp: number | null; evalMate: number | null }> {
    await this.init(this.workerUrl);
    this.stop();
    await this.waitForReady();

    const turn = getTurnFromFen(fen);

    return new Promise((resolve) => {
      let latestCp: number | null = null;
      let latestMate: number | null = null;
      let finished = false;

      const cleanup = () => {
        this.listeners.delete(onLine);
        if (this.activeSearchCancel === cancel) {
          this.activeSearchCancel = null;
        }
      };

      const cancel = () => {
        if (!finished) {
          finished = true;
          cleanup();
          resolve({ bestMove: null, evalCp: latestCp, evalMate: latestMate });
        }
      };

      this.activeSearchCancel = cancel;

      const onLine = (line: string) => {
        const pv = parseInfoLine(line, turn);
        if (pv && pv.multipv === 1) {
          latestCp = pv.scoreCp;
          latestMate = pv.scoreMate;
        }
        if (line.startsWith('bestmove ')) {
          if (finished) return;
          finished = true;
          cleanup();
          const token = line.split(/\s+/)[1];
          const bestMove = token && token !== '(none)' ? token : null;
          resolve({ bestMove, evalCp: latestCp, evalMate: latestMate });
        }
      };

      this.listeners.add(onLine);

      this.send('setoption name MultiPV value 1');
      this.send(`setoption name Skill Level value ${preset.skillLevel}`);
      this.send(`setoption name UCI_LimitStrength value ${preset.limitStrength ? 'true' : 'false'}`);
      if (preset.limitStrength) {
        this.send(`setoption name UCI_Elo value ${preset.uciElo}`);
      }
      this.send(`position fen ${fen}`);
      this.send(`go depth ${preset.depth} movetime ${preset.movetime}`);
    });
  }

  /**
   * Analyze a single position at full strength, streaming MultiPV lines to callback.
   */
  public async analyzePosition(
    fen: string,
    options: { depth?: number; multiPv?: number; movetime?: number } = {},
    onUpdate?: (ev: EngineEval) => void
  ): Promise<EngineEval> {
    await this.init(this.workerUrl);
    this.stop();
    await this.waitForReady();

    const depth = options.depth ?? 14;
    const multiPv = options.multiPv ?? 2;
    const movetime = options.movetime ?? 1800;
    const turn = getTurnFromFen(fen);

    return new Promise((resolve) => {
      const lineMap = new Map<number, PVLine>();
      let bestMove: string | null = null;
      let maxDepth = 0;
      let finished = false;

      const buildSnapshot = (): EngineEval => {
        const lines = Array.from(lineMap.values()).sort((a, b) => a.multipv - b.multipv);
        const top = lines[0];
        return {
          depth: top?.depth ?? maxDepth,
          scoreCp: top?.scoreCp ?? null,
          scoreMate: top?.scoreMate ?? null,
          bestMove: bestMove ?? top?.movesUci[0] ?? null,
          lines,
        };
      };

      const cleanup = () => {
        this.listeners.delete(onLine);
        if (this.activeSearchCancel === cancel) {
          this.activeSearchCancel = null;
        }
      };

      const cancel = () => {
        if (!finished) {
          finished = true;
          cleanup();
          resolve(buildSnapshot());
        }
      };

      this.activeSearchCancel = cancel;

      const onLine = (line: string) => {
        const pv = parseInfoLine(line, turn);
        if (pv) {
          lineMap.set(pv.multipv, pv);
          if (pv.depth > maxDepth) maxDepth = pv.depth;
          onUpdate?.(buildSnapshot());
        }
        if (line.startsWith('bestmove ')) {
          if (finished) return;
          finished = true;
          cleanup();
          const token = line.split(/\s+/)[1];
          bestMove = token && token !== '(none)' ? token : null;
          const snap = buildSnapshot();
          onUpdate?.(snap);
          resolve(snap);
        }
      };

      this.listeners.add(onLine);

      this.send('setoption name UCI_LimitStrength value false');
      this.send('setoption name Skill Level value 20');
      this.send(`setoption name MultiPV value ${multiPv}`);
      this.send(`position fen ${fen}`);
      this.send(`go depth ${depth} movetime ${movetime}`);
    });
  }

  /**
   * Run post-game review across all plies of a game.
   */
  public async reviewGame(
    entries: Array<{
      ply: number;
      san: string;
      uci: string;
      mover: 'w' | 'b';
      fenBefore: string;
      fenAfter: string;
    }>,
    onProgress?: (current: number, total: number) => void,
    shouldCancel?: () => boolean
  ): Promise<GameReviewResult | null> {
    if (entries.length === 0) return null;
    await this.init(this.workerUrl);

    const totalPositions = entries.length + 1;
    const positionEvals: Array<{
      cp: number;
      display: string;
      bestMove: string | null;
    }> = [];

    const allFens = [entries[0].fenBefore, ...entries.map((e) => e.fenAfter)];

    for (let i = 0; i < allFens.length; i++) {
      if (shouldCancel?.()) return null;
      onProgress?.(i + 1, totalPositions);
      const res = await this.analyzePosition(allFens[i], {
        depth: 10,
        multiPv: 1,
        movetime: 260,
      });
      positionEvals.push({
        cp: evalToEffectiveCp(res.scoreCp, res.scoreMate),
        display: formatEvalScore(res.scoreCp, res.scoreMate),
        bestMove: res.bestMove,
      });
    }

    const emptyCounts = (): Record<MoveClassification, number> => ({
      best: 0,
      excellent: 0,
      good: 0,
      inaccuracy: 0,
      mistake: 0,
      blunder: 0,
    });

    const counts = { w: emptyCounts(), b: emptyCounts() };
    const accScores: { w: number[]; b: number[] } = { w: [], b: [] };
    const plies: PlyAnalysis[] = [];

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      const before = positionEvals[i];
      const after = positionEvals[i + 1];

      // Centipawn loss from the mover's perspective
      const rawLoss =
        entry.mover === 'w' ? before.cp - after.cp : after.cp - before.cp;
      const cpLoss = Math.max(0, Math.round(rawLoss));
      const isBest = Boolean(before.bestMove && before.bestMove === entry.uci);
      const classification = classifyMove(cpLoss, isBest);

      counts[entry.mover][classification] += 1;

      // Accuracy per move using win-percent drop (Chess.com / Lichess style)
      const winBefore =
        entry.mover === 'w' ? cpToWinPercent(before.cp) : 100 - cpToWinPercent(before.cp);
      const winAfter =
        entry.mover === 'w' ? cpToWinPercent(after.cp) : 100 - cpToWinPercent(after.cp);
      const winDrop = Math.max(0, winBefore - winAfter);
      const moveAcc = Math.max(
        0,
        Math.min(100, 103.1668 * Math.exp(-0.04354 * winDrop) - 3.1669)
      );
      accScores[entry.mover].push(moveAcc);

      plies.push({
        ply: entry.ply,
        san: entry.san,
        fenBefore: entry.fenBefore,
        fenAfter: entry.fenAfter,
        mover: entry.mover,
        evalBeforeCp: before.cp,
        evalAfterCp: after.cp,
        evalDisplay: after.display,
        bestMoveUci: before.bestMove,
        playedMoveUci: entry.uci,
        cpLoss,
        classification,
      });
    }

    const avg = (arr: number[]) =>
      arr.length ? Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10 : 100;

    return {
      plies,
      whiteAccuracy: avg(accScores.w),
      blackAccuracy: avg(accScores.b),
      counts,
    };
  }
}

export const stockfishEngine = new StockfishController();
