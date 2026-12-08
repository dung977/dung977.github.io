import React from 'react';
import {
  Crown,
  Database,
  Code2,
  ArrowRight,
  CheckCircle2,
  Clock,
  BookOpen,
  Swords,
  Layers,
  TerminalSquare,
} from 'lucide-react';
import type { ProblemStatus, SavedChessGame, TopicStatus, WorkspaceTab } from '../types';
import { DE_ROADMAP_MODULES, VN_JD_SKILLS } from '@/features/data-engineering/data/roadmap';
import { FALLBACK_PROBLEMS } from '@/features/data-engineering/data/leetcodeFallback';
import { CHESS_PUZZLES } from '@/features/chess/data/puzzles';

interface DashboardViewProps {
  onNavigate: (tab: WorkspaceTab) => void;
  onOpenSavedGame: (game: SavedChessGame) => void;
  savedGames: SavedChessGame[];
  tacticsSolved: Record<string, boolean>;
  deTopicStatus: Record<string, TopicStatus>;
  jdSkillsChecked: Record<string, boolean>;
  leetcodeStatus: Record<string, ProblemStatus>;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigate,
  onOpenSavedGame,
  savedGames,
  tacticsSolved,
  deTopicStatus,
  jdSkillsChecked,
  leetcodeStatus,
}) => {
  const allTopics = DE_ROADMAP_MODULES.flatMap((m) =>
    m.topics.map((t) => ({ ...t, moduleTitle: m.title }))
  );
  const masteredTopics = allTopics.filter((t) => deTopicStatus[t.id] === 'mastered').length;
  const learningTopics = allTopics.filter((t) => deTopicStatus[t.id] === 'learning').length;
  const roadmapPct = Math.round(((masteredTopics + learningTopics * 0.4) / allTopics.length) * 100);

  const totalJdWeight = VN_JD_SKILLS.reduce((acc, s) => acc + s.weight, 0);
  const checkedJdWeight = VN_JD_SKILLS.reduce(
    (acc, s) => acc + (jdSkillsChecked[s.id] ? s.weight : 0),
    0
  );
  const jdReadinessPct = Math.round((checkedJdWeight / totalJdWeight) * 100);

  const solvedLeetCode = Object.values(leetcodeStatus).filter((s) => s === 'solved').length;
  const solvedTactics = Object.values(tacticsSolved).filter(Boolean).length;

  const nextTopics = allTopics
    .filter((t) => deTopicStatus[t.id] !== 'mastered')
    .slice(0, 4);

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Compact Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-subtle pb-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-primary">
              Không gian học tập cá nhân
            </h1>
            <p className="text-xs text-secondary mt-0.5">
              Theo dõi tiến độ Cờ vua (Stockfish 17.1 WASM) & Lộ trình Data Engineering Intern Việt Nam 2026
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('chess')}
              className="flex items-center gap-1.5 rounded bg-[#81B64C] px-3 py-1.5 text-xs font-semibold text-[#0F1115] hover:bg-[#73A640] transition-colors"
            >
              <Swords className="h-3.5 w-3.5" />
              Vào bàn cờ
            </button>
            <button
              onClick={() => onNavigate('leetcode')}
              className="flex items-center gap-1.5 rounded border border-strong bg-surface px-3 py-1.5 text-xs font-medium text-primary hover:bg-hover transition-colors"
            >
              <TerminalSquare className="h-3.5 w-3.5 text-[#F59E0B]" />
              SQL & LeetCode
            </button>
          </div>
        </div>

        {/* 4 Metric Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-md border border-subtle bg-surface p-4">
            <div className="flex items-center justify-between text-xs text-secondary">
              <span>Tiến độ Roadmap DE</span>
              <Database className="h-3.5 w-3.5 text-[#3B82F6]" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-semibold font-mono-tabular text-primary">
                {roadmapPct}%
              </span>
              <span className="text-[11px] text-muted">
                {masteredTopics}/{allTopics.length} mastered
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-elevated overflow-hidden">
              <div
                className="h-full bg-[#3B82F6] transition-all"
                style={{ width: `${roadmapPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-md border border-subtle bg-surface p-4">
            <div className="flex items-center justify-between text-xs text-secondary">
              <span>Sẵn sàng JD Intern VN</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-semibold font-mono-tabular text-primary">
                {jdReadinessPct}%
              </span>
              <span className="text-[11px] text-muted">
                {Object.values(jdSkillsChecked).filter(Boolean).length}/{VN_JD_SKILLS.length} kỹ năng
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-elevated overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all"
                style={{ width: `${jdReadinessPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-md border border-subtle bg-surface p-4">
            <div className="flex items-center justify-between text-xs text-secondary">
              <span>LeetCode & SQL đã giải</span>
              <Code2 className="h-3.5 w-3.5 text-[#F59E0B]" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-semibold font-mono-tabular text-primary">
                {solvedLeetCode}
              </span>
              <span className="text-[11px] text-muted">
                / {FALLBACK_PROBLEMS.length} bài tuyển chọn
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-elevated overflow-hidden">
              <div
                className="h-full bg-[#F59E0B] transition-all"
                style={{
                  width: `${Math.min(100, Math.round((solvedLeetCode / FALLBACK_PROBLEMS.length) * 100))}%`,
                }}
              />
            </div>
          </div>

          <div className="rounded-md border border-subtle bg-surface p-4">
            <div className="flex items-center justify-between text-xs text-secondary">
              <span>Cờ vua (Ván & Tactics)</span>
              <Crown className="h-3.5 w-3.5 text-[#81B64C]" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-semibold font-mono-tabular text-primary">
                {savedGames.length}
              </span>
              <span className="text-[11px] text-muted">
                ván lưu · {solvedTactics}/{CHESS_PUZZLES.length} tactics
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-elevated overflow-hidden">
              <div
                className="h-full bg-[#81B64C] transition-all"
                style={{
                  width: `${Math.round((solvedTactics / CHESS_PUZZLES.length) * 100)}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Two Main Domain Workspaces */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Chess Summary Panel */}
          <section className="rounded-md border border-subtle bg-surface flex flex-col">
            <div className="flex items-center justify-between border-b border-subtle px-4 py-3">
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-[#81B64C]" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Phân hệ Cờ vua
                </h2>
              </div>
              <button
                onClick={() => onNavigate('chess')}
                className="flex items-center gap-1 text-xs text-[#81B64C] hover:underline"
              >
                Mở Chess Workspace
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onNavigate('chess')}
                  className="rounded border border-subtle bg-elevated p-3 text-left hover:border-strong transition-colors"
                >
                  <div className="text-xs font-medium text-primary">Đấu Stockfish 17.1</div>
                  <div className="text-[11px] text-muted mt-0.5">Elo 400–Max · Đồng hồ · Eval Bar</div>
                </button>
                <button
                  onClick={() => onNavigate('chess')}
                  className="rounded border border-subtle bg-elevated p-3 text-left hover:border-strong transition-colors"
                >
                  <div className="text-xs font-medium text-primary">Học viện & Tactics</div>
                  <div className="text-[11px] text-muted mt-0.5">ECO Openings · Lucena/Philidor</div>
                </button>
              </div>

              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-muted mb-2">
                  Ván đấu gần đây
                </div>
                {savedGames.length === 0 ? (
                  <div className="rounded border border-dashed border-subtle p-4 text-center text-xs text-muted">
                    Chưa có ván đấu nào được lưu. Hoàn thành hoặc lưu ván cờ để phân tích lại bất cứ lúc nào.
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--border-subtle)] rounded border border-subtle bg-elevated">
                    {savedGames.slice(0, 4).map((g) => (
                      <button
                        key={g.id}
                        onClick={() => onOpenSavedGame(g)}
                        className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-hover transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-primary truncate">
                            {g.mode === 'ai' ? `vs Stockfish (${g.aiElo ?? 1500} Elo)` : '1 vs 1 Local'}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-muted font-mono-tabular">
                            <span>{g.timeControl}</span>
                            <span>·</span>
                            <span>{g.moveCount} nước</span>
                            <span>·</span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-2.5 w-2.5" />
                              {new Date(g.date).toLocaleDateString('vi-VN')}
                            </span>
                          </div>
                        </div>
                        <span className="rounded border border-strong bg-surface px-2 py-0.5 text-[11px] font-mono-tabular font-semibold text-primary">
                          {g.result}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* DE Summary Panel */}
          <section className="rounded-md border border-subtle bg-surface flex flex-col">
            <div className="flex items-center justify-between border-b border-subtle px-4 py-3">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#3B82F6]" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Data Engineering Intern (VN 2026)
                </h2>
              </div>
              <button
                onClick={() => onNavigate('data-engineering')}
                className="flex items-center gap-1 text-xs text-[#3B82F6] hover:underline"
              >
                Mở Lộ trình
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-muted mb-2">
                  Chủ đề ưu tiên tiếp theo
                </div>
                <div className="divide-y divide-[var(--border-subtle)] rounded border border-subtle bg-elevated">
                  {nextTopics.map((topic) => {
                    const st = deTopicStatus[topic.id] ?? 'not_started';
                    return (
                      <button
                        key={topic.id}
                        onClick={() => onNavigate('data-engineering')}
                        className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left hover:bg-hover transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-primary truncate">
                            {topic.title}
                          </div>
                          <div className="text-[11px] text-muted truncate">{topic.moduleTitle}</div>
                        </div>
                        <span
                          className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-medium border ${
                            st === 'learning'
                              ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                              : 'border-subtle bg-surface text-muted'
                          }`}
                        >
                          {st === 'learning' ? 'Đang học' : 'Chưa học'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onNavigate('data-engineering')}
                  className="flex items-center gap-2 rounded border border-subtle bg-elevated px-3 py-2.5 text-left hover:border-strong transition-colors"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#3B82F6] shrink-0" />
                  <div>
                    <div className="text-xs font-medium text-primary">Flashcards & JD Check</div>
                    <div className="text-[10px] text-muted">Ôn phỏng vấn DE VN</div>
                  </div>
                </button>
                <button
                  onClick={() => onNavigate('leetcode')}
                  className="flex items-center gap-2 rounded border border-subtle bg-elevated px-3 py-2.5 text-left hover:border-strong transition-colors"
                >
                  <Code2 className="h-3.5 w-3.5 text-[#F59E0B] shrink-0" />
                  <div>
                    <div className="text-xs font-medium text-primary">Chạy SQL Sandbox</div>
                    <div className="text-[10px] text-muted">SQLite WASM + Monaco</div>
                  </div>
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
