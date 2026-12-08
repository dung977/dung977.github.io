import React, { useEffect, useMemo, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  Search,
  Play,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  Circle,
  Clock,
  Sparkles,
  RotateCcw,
  Eye,
  EyeOff,
  Table2,
  AlertCircle,
  Database,
  Code2,
  Lightbulb,
} from 'lucide-react';
import type { LeetCodeAIContext, ProblemStatus, ThemeMode } from '@/shared/types';
import { FALLBACK_PROBLEMS, type PracticeProblem } from './data/leetcodeFallback';
import {
  fetchLeetCodeProblemsWithFallback,
  fetchProblemDetailFromAlfa,
} from './utils/leetcodeApi';
import {
  gradeSqlInSandbox,
  runSqlInSandbox,
  type SqlExecutionResult,
  type SqlGradeResult,
} from './utils/sqlSandbox';

interface LeetCodeWorkspaceProps {
  theme: ThemeMode;
  leetcodeStatus: Record<string, ProblemStatus>;
  onUpdateStatus: (problemId: string, status: ProblemStatus) => void;
  leetcodeCode: Record<string, string>;
  onUpdateCode: (problemId: string, code: string) => void;
  onContextChange: (ctx: LeetCodeAIContext) => void;
  onAskAiWithContext: (ctx: LeetCodeAIContext, prompt?: string) => void;
}

export const LeetCodeWorkspace: React.FC<LeetCodeWorkspaceProps> = ({
  theme,
  leetcodeStatus,
  onUpdateStatus,
  leetcodeCode,
  onUpdateCode,
  onContextChange,
  onAskAiWithContext,
}) => {
  const [problems, setProblems] = useState<PracticeProblem[]>(FALLBACK_PROBLEMS);
  const [apiState, setApiState] = useState<{
    loading: boolean;
    source: 'local' | 'live+local' | 'fallback';
    message: string;
  }>({
    loading: false,
    source: 'local',
    message: `Bộ ${FALLBACK_PROBLEMS.length} bài SQL & Python DE tuyển chọn sẵn sàng (chạy SQL trực tiếp trong trình duyệt).`,
  });

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'SQL' | 'Python'>('All');
  const [diffFilter, setDiffFilter] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');
  const [tagFilter, setTagFilter] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string>(FALLBACK_PROBLEMS[0].id);
  const [mobilePane, setMobilePane] = useState<'list' | 'problem' | 'code'>('problem');

  // Active problem state
  const [showSolution, setShowSolution] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [sqlRunning, setSqlRunning] = useState(false);
  const [sqlGrade, setSqlGrade] = useState<SqlGradeResult | null>(null);
  const [outputTab, setOutputTab] = useState<'actual' | 'expected'>('actual');
  const [previewTableResult, setPreviewTableResult] = useState<{
    table: string;
    res: SqlExecutionResult;
  } | null>(null);

  const activeProblem =
    problems.find((p) => p.id === selectedId) ?? problems[0];

  const currentCode = leetcodeCode[activeProblem.id] ?? activeProblem.starterCode;

  const allTags = useMemo(() => {
    const set = new Set<string>();
    problems.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return ['All', ...Array.from(set).sort()];
  }, [problems]);

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (diffFilter !== 'All' && p.difficulty !== diffFilter) return false;
      if (tagFilter !== 'All' && !p.tags.includes(tagFilter)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.frontendId.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [problems, search, categoryFilter, diffFilter, tagFilter]);

  const currentAiContext = useMemo<LeetCodeAIContext>(
    () => ({
      kind: 'leetcode',
      problemId: activeProblem.frontendId,
      title: activeProblem.title,
      category: activeProblem.category,
      difficulty: activeProblem.difficulty,
      statement: activeProblem.statement,
      userCode: currentCode,
    }),
    [activeProblem, currentCode]
  );

  useEffect(() => {
    onContextChange(currentAiContext);
  }, [currentAiContext, onContextChange]);

  // Reset SQL output & solution visibility when switching problems
  useEffect(() => {
    setSqlGrade(null);
    setOutputTab('actual');
    setPreviewTableResult(null);
    setShowSolution(false);
    setShowHints(false);
  }, [activeProblem.id]);

  const handleSyncAlfaApi = async () => {
    setApiState((s) => ({ ...s, loading: true, message: 'Đang kết nối Alfa LeetCode API...' }));
    const res = await fetchLeetCodeProblemsWithFallback();
    setProblems(res.problems);
    setApiState({ loading: false, source: res.source, message: res.message });
  };

  const handleFetchDetail = async () => {
    setDetailLoading(true);
    const text = await fetchProblemDetailFromAlfa(activeProblem.slug);
    setDetailLoading(false);
    if (text) {
      setProblems((prev) =>
        prev.map((p) => (p.id === activeProblem.id ? { ...p, statement: text } : p))
      );
    }
  };

  const handleRunSql = async () => {
    if (!activeProblem.setupSql) return;
    setSqlRunning(true);
    setPreviewTableResult(null);
    setOutputTab('actual');
    const grade = await gradeSqlInSandbox(
      activeProblem.setupSql,
      currentCode,
      activeProblem.referenceSolution,
      Boolean(activeProblem.orderSensitive)
    );
    setSqlGrade(grade);
    setSqlRunning(false);
    if (grade.passed) {
      onUpdateStatus(activeProblem.id, 'solved');
    } else if (grade.userResult.ok && (leetcodeStatus[activeProblem.id] ?? 'todo') === 'todo') {
      onUpdateStatus(activeProblem.id, 'attempted');
    }
  };

  const handlePreviewTable = async (tableName: string) => {
    if (!activeProblem.setupSql) return;
    const res = await runSqlInSandbox(activeProblem.setupSql, `SELECT * FROM ${tableName} LIMIT 20;`);
    setPreviewTableResult({ table: tableName, res });
  };

  const diffBadgeClass = (d: PracticeProblem['difficulty']) => {
    if (d === 'Easy') return 'text-emerald-400 bg-emerald-500/12 border-emerald-500/30';
    if (d === 'Medium') return 'text-amber-400 bg-amber-500/12 border-amber-500/30';
    return 'text-red-400 bg-red-500/12 border-red-500/30';
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-base">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-2 border-b border-subtle bg-surface px-3 md:px-4 py-1.5 md:py-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold text-primary truncate">LeetCode & SQL</span>
          <span
            className={`hidden md:inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] ${
              apiState.source === 'live+local'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                : 'border-subtle bg-elevated text-muted'
            }`}
          >
            {apiState.message}
          </span>
        </div>

        <button
          onClick={handleSyncAlfaApi}
          disabled={apiState.loading}
          className="shrink-0 flex items-center gap-1.5 rounded border border-strong bg-elevated px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-hover disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${apiState.loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Đồng bộ Alfa LeetCode API</span>
          <span className="sm:hidden">Sync API</span>
        </button>
      </header>

      {/* Mobile Tab Switcher: Danh sách / Đề bài / Code & SQL */}
      <div className="grid grid-cols-3 lg:hidden border-b border-subtle bg-elevated shrink-0">
        {[
          { id: 'list' as const, label: `Bài tập (${filteredProblems.length})` },
          { id: 'problem' as const, label: 'Đề bài' },
          { id: 'code' as const, label: activeProblem.category === 'SQL' ? 'Code & SQL' : 'Code' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setMobilePane(t.id)}
            className={`py-2 text-xs font-medium border-b-2 transition-colors ${
              mobilePane === t.id
                ? 'border-[#F59E0B] text-primary bg-surface'
                : 'border-transparent text-secondary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Main Split Grid */}
      <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 overflow-hidden">
        {/* LEFT COLUMN: Problem List + Filters */}
        <aside
          className={`${
            mobilePane === 'list' ? 'flex' : 'hidden'
          } lg:flex flex-1 lg:flex-none lg:col-span-4 xl:col-span-3 lg:border-r border-subtle flex-col min-h-0 bg-surface`}
        >
          <div className="p-3 border-b border-subtle space-y-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm bài tập, số #, tag..."
                className="w-full rounded border border-strong bg-base pl-8 pr-3 py-1.5 text-xs text-primary placeholder:text-muted focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-1">
              {(['All', 'SQL', 'Python'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded py-1 text-[11px] font-medium border ${
                    categoryFilter === cat
                      ? 'border-[#F59E0B]/50 bg-[#F59E0B]/15 text-primary'
                      : 'border-subtle bg-elevated text-secondary hover:text-primary'
                  }`}
                >
                  {cat === 'All' ? 'Tất cả' : cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <select
                value={diffFilter}
                onChange={(e) => setDiffFilter(e.target.value as typeof diffFilter)}
                className="rounded border border-strong bg-base px-2 py-1 text-[11px] text-primary focus:outline-none"
              >
                <option value="All">Mọi độ khó</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
              <select
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
                className="rounded border border-strong bg-base px-2 py-1 text-[11px] text-primary focus:outline-none"
              >
                {allTags.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'Mọi chủ đề' : t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)]">
            {filteredProblems.map((prob) => {
              const st = leetcodeStatus[prob.id] ?? 'todo';
              const active = prob.id === activeProblem.id;
              return (
                <button
                  key={prob.id}
                  onClick={() => {
                    setSelectedId(prob.id);
                    setMobilePane('problem');
                  }}
                  className={`w-full px-3 py-2.5 text-left flex items-start gap-2.5 transition-colors ${
                    active ? 'bg-elevated border-l-2 border-l-[#F59E0B]' : 'hover:bg-hover'
                  }`}
                >
                  {st === 'solved' ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  ) : st === 'attempted' ? (
                    <Clock className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 text-muted shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-medium text-primary truncate">
                        <span className="font-mono-tabular text-muted mr-1">
                          #{prob.frontendId}
                        </span>
                        {prob.title}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-[10px]">
                      <span
                        className={`rounded border px-1.5 py-0.2 font-medium ${diffBadgeClass(
                          prob.difficulty
                        )}`}
                      >
                        {prob.difficulty}
                      </span>
                      <span className="rounded bg-base border border-subtle px-1.5 py-0.2 font-mono-tabular text-secondary flex items-center gap-1">
                        {prob.category === 'SQL' ? (
                          <Database className="h-2.5 w-2.5 text-[#3B82F6]" />
                        ) : (
                          <Code2 className="h-2.5 w-2.5 text-[#F59E0B]" />
                        )}
                        {prob.category}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* RIGHT COLUMN: Problem Statement + Editor + SQL Sandbox */}
        <div
          className={`${
            mobilePane === 'list' ? 'hidden lg:grid' : 'flex lg:grid'
          } flex-1 lg:flex-none lg:col-span-8 xl:col-span-9 min-h-0 flex-col lg:grid-cols-12 overflow-hidden`}
        >
          {/* Problem Description Pane */}
          <div
            className={`${
              mobilePane === 'problem' ? 'block' : 'hidden'
            } lg:block flex-1 lg:flex-none lg:col-span-5 lg:border-r border-subtle overflow-y-auto overflow-x-hidden p-4 space-y-4 bg-surface/50`}
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${diffBadgeClass(
                      activeProblem.difficulty
                    )}`}
                  >
                    {activeProblem.difficulty}
                  </span>
                  <span className="rounded border border-subtle bg-elevated px-2 py-0.5 text-[10px] font-mono-tabular text-secondary">
                    {activeProblem.category}
                  </span>
                </div>

                <a
                  href={`https://leetcode.com/problems/${activeProblem.slug}/`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-[11px] text-[#F59E0B] hover:underline"
                >
                  Nộp bài trên LeetCode
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <h2 className="text-base font-semibold text-primary">
                #{activeProblem.frontendId}. {activeProblem.title}
              </h2>

              <div className="flex flex-wrap gap-1">
                {activeProblem.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-subtle bg-elevated px-2 py-0.5 text-[10px] text-secondary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Status Switcher */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-muted mr-1">Trạng thái:</span>
              {(
                [
                  { id: 'todo', label: 'Chưa làm' },
                  { id: 'attempted', label: 'Đang làm' },
                  { id: 'solved', label: 'Đã giải' },
                ] as const
              ).map((item) => {
                const active = (leetcodeStatus[activeProblem.id] ?? 'todo') === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onUpdateStatus(activeProblem.id, item.id)}
                    className={`rounded border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                      active
                        ? item.id === 'solved'
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                          : item.id === 'attempted'
                          ? 'border-amber-500/40 bg-amber-500/15 text-amber-400'
                          : 'border-strong bg-elevated text-primary'
                        : 'border-subtle bg-surface text-muted hover:text-primary'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* DE Relevance Callout */}
            <div className="rounded border border-[#3B82F6]/30 bg-[#3B82F6]/8 px-3 py-2 text-xs text-primary/90">
              <strong className="text-[#3B82F6]">Liên hệ DE:</strong> {activeProblem.deRelevance}
            </div>

            {/* Problem Statement */}
            <div className="rounded border border-subtle bg-surface p-3.5 text-xs text-primary whitespace-pre-line leading-relaxed">
              {activeProblem.statement}
              {activeProblem.source === 'api' && (
                <div className="mt-3">
                  <button
                    onClick={handleFetchDetail}
                    disabled={detailLoading}
                    className="rounded border border-strong bg-elevated px-2.5 py-1 text-[11px] font-medium text-primary hover:bg-hover disabled:opacity-50"
                  >
                    {detailLoading ? 'Đang tải đề từ Alfa API...' : 'Tải chi tiết đề bài'}
                  </button>
                </div>
              )}
            </div>

            {/* Preview Sample Tables for SQL */}
            {activeProblem.category === 'SQL' && activeProblem.sampleTables && (
              <div className="space-y-2">
                <div className="text-[11px] font-medium text-secondary flex items-center gap-1.5">
                  <Table2 className="h-3.5 w-3.5 text-[#3B82F6]" />
                  Xem dữ liệu mẫu trong SQLite Sandbox:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeProblem.sampleTables.map((tbl) => (
                    <button
                      key={tbl}
                      onClick={() => handlePreviewTable(tbl)}
                      className="rounded border border-strong bg-elevated px-2.5 py-1 text-[11px] font-mono-tabular text-primary hover:bg-hover"
                    >
                      SELECT * FROM {tbl}
                    </button>
                  ))}
                </div>
                {previewTableResult && previewTableResult.res.ok && (
                  <div className="rounded border border-subtle bg-surface overflow-x-auto">
                    <div className="border-b border-subtle bg-elevated px-2.5 py-1 text-[10px] font-mono-tabular text-muted">
                      Bảng: {previewTableResult.table} ({previewTableResult.res.rowCount} dòng)
                    </div>
                    <table className="w-full text-left text-[11px] font-mono-tabular">
                      <thead>
                        <tr className="border-b border-subtle bg-elevated/50 text-secondary">
                          {previewTableResult.res.columns.map((c) => (
                            <th key={c} className="px-2.5 py-1.5 font-semibold">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {previewTableResult.res.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="px-2.5 py-1 text-primary">
                                {cell === null ? <span className="text-muted italic">NULL</span> : String(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Collapsible Progressive Hints */}
            {activeProblem.hints && activeProblem.hints.length > 0 && (
              <div className="rounded border border-amber-500/30 bg-amber-500/8 overflow-hidden">
                <button
                  onClick={() => setShowHints((h) => !h)}
                  className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-amber-400 hover:bg-amber-500/12"
                >
                  <span className="flex items-center gap-1.5">
                    <Lightbulb className="h-3.5 w-3.5" />
                    {showHints
                      ? 'Ẩn gợi ý tư duy'
                      : `Xem gợi ý tư duy (${activeProblem.hints.length})`}
                  </span>
                </button>
                {showHints && (
                  <ul className="border-t border-amber-500/20 px-4 py-2.5 list-disc space-y-1.5 text-xs text-primary/90 leading-relaxed">
                    {activeProblem.hints.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Collapsible Reference Solution */}
            <div className="rounded border border-subtle bg-surface overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2">
                <button
                  onClick={() => setShowSolution((s) => !s)}
                  className="flex items-center gap-1.5 text-xs font-medium text-secondary hover:text-primary"
                >
                  {showSolution ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showSolution ? 'Ẩn lời giải tham khảo' : 'Xem lời giải tham khảo'}
                </button>
                {showSolution && activeProblem.source === 'local' && (
                  <button
                    onClick={() => {
                      onUpdateCode(activeProblem.id, activeProblem.referenceSolution);
                      setMobilePane('code');
                    }}
                    className="text-[11px] font-medium text-[#81B64C] hover:underline"
                  >
                    Nạp vào Editor
                  </button>
                )}
              </div>
              {showSolution && (
                <pre className="border-t border-subtle bg-base p-3 text-[11px] font-mono-tabular text-primary overflow-x-auto leading-relaxed">
                  <code>{activeProblem.referenceSolution}</code>
                </pre>
              )}
            </div>
            {/* Mobile Quick Jump to Code/SQL Editor */}
            <button
              onClick={() => setMobilePane('code')}
              className="lg:hidden w-full flex items-center justify-center gap-1.5 rounded bg-[#81B64C] py-2 text-xs font-semibold text-[#0F1115] hover:bg-[#73A640]"
            >
              <Code2 className="h-3.5 w-3.5" />
              Mở trình viết {activeProblem.category === 'SQL' ? 'SQL & Chạy thử' : 'Code Python'}
            </button>
          </div>

          {/* Code Editor + SQL Sandbox Output Pane */}
          <div
            className={`${
              mobilePane === 'code' ? 'flex' : 'hidden'
            } lg:flex flex-1 lg:flex-none lg:col-span-7 flex-col min-h-0 overflow-hidden`}
          >
            {/* Editor Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-subtle bg-surface px-3 py-2 shrink-0">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono-tabular font-medium text-primary">
                  {activeProblem.category === 'SQL' ? 'solution.sql' : 'solution.py'}
                </span>
                <span className="text-[10px] text-muted">Tự động lưu cục bộ</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onUpdateCode(activeProblem.id, activeProblem.starterCode)}
                  className="flex items-center gap-1 rounded border border-subtle bg-elevated px-2 py-1 text-[11px] text-secondary hover:text-primary"
                  title="Khôi phục code mẫu"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>

                <button
                  onClick={() =>
                    onAskAiWithContext(
                      currentAiContext,
                      activeProblem.category === 'SQL'
                        ? 'Hãy review câu truy vấn SQL tôi đang viết, chỉ ra lỗi logic/edge case (NULL, duplicate) và cách tối ưu Execution Plan.'
                        : 'Hãy review đoạn code Python của tôi, phân tích độ phức tạp Time/Space và gợi ý cách tối ưu nếu có.'
                    )
                  }
                  className="flex items-center gap-1 rounded border border-[#3B82F6]/40 bg-[#3B82F6]/12 px-2.5 py-1 text-[11px] font-medium text-[#3B82F6] hover:bg-[#3B82F6]/20"
                >
                  <Sparkles className="h-3 w-3" />
                  Hỏi AI / Review
                </button>

                {activeProblem.category === 'SQL' && activeProblem.setupSql && (
                  <button
                    onClick={handleRunSql}
                    disabled={sqlRunning}
                    className="flex items-center gap-1 rounded bg-[#81B64C] px-3 py-1 text-[11px] font-semibold text-[#0F1115] hover:bg-[#73A640] disabled:opacity-50"
                  >
                    <Play className="h-3 w-3" />
                    {sqlRunning ? 'Đang chấm...' : 'Chạy & Chấm SQL'}
                  </button>
                )}
              </div>
            </div>

            {/* Monaco Editor */}
            <div className="flex-1 min-h-[260px] bg-base">
              <Editor
                height="100%"
                language={activeProblem.category === 'SQL' ? 'sql' : 'python'}
                theme={theme === 'dark' ? 'vs-dark' : 'light'}
                value={currentCode}
                onChange={(val) => onUpdateCode(activeProblem.id, val ?? '')}
                loading={
                  <div className="h-full p-4">
                    <textarea
                      value={currentCode}
                      onChange={(e) => onUpdateCode(activeProblem.id, e.target.value)}
                      className="h-full w-full rounded border border-strong bg-surface p-3 text-xs font-mono-tabular text-primary focus:outline-none"
                    />
                  </div>
                }
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  fontFamily: "'JetBrains Mono', monospace",
                  lineNumbers: 'on',
                  lineNumbersMinChars: 3,
                  glyphMargin: false,
                  folding: false,
                  wordWrap: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  padding: { top: 12, bottom: 12 },
                }}
              />
            </div>

            {/* Output Console (SQL Sandbox Auto-Grader or Python Scratchpad Note) */}
            <div className="h-56 shrink-0 border-t border-subtle bg-surface flex flex-col overflow-hidden">
              <div className="flex items-center justify-between gap-2 border-b border-subtle bg-elevated px-3 py-1.5 text-[11px]">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-medium text-primary truncate">
                    {activeProblem.category === 'SQL'
                      ? 'SQL Sandbox (Tự chấm điểm)'
                      : 'Scratchpad (Python)'}
                  </span>
                  {sqlGrade && (
                    <span
                      className={`rounded border px-1.5 py-0.2 text-[10px] font-semibold ${
                        sqlGrade.passed
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                          : 'border-red-500/40 bg-red-500/15 text-red-400'
                      }`}
                    >
                      {sqlGrade.passed ? 'PASS' : 'CHƯA KHỚP'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {sqlGrade?.expectedResult && !sqlGrade.passed && (
                    <div className="flex items-center rounded border border-subtle bg-base p-0.5 text-[10px]">
                      <button
                        onClick={() => setOutputTab('actual')}
                        className={`rounded px-1.5 py-0.5 ${
                          outputTab === 'actual'
                            ? 'bg-elevated text-primary font-medium'
                            : 'text-muted'
                        }`}
                      >
                        Của bạn
                      </button>
                      <button
                        onClick={() => setOutputTab('expected')}
                        className={`rounded px-1.5 py-0.5 ${
                          outputTab === 'expected'
                            ? 'bg-elevated text-emerald-400 font-medium'
                            : 'text-muted'
                        }`}
                      >
                        Mong đợi
                      </button>
                    </div>
                  )}
                  {sqlGrade && (
                    <span className="font-mono-tabular text-muted">
                      {sqlGrade.userResult.ok
                        ? `${sqlGrade.userResult.rowCount} dòng · ${sqlGrade.userResult.elapsedMs} ms`
                        : `Lỗi · ${sqlGrade.userResult.elapsedMs} ms`}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-auto p-3 space-y-2">
                {activeProblem.category === 'Python' ? (
                  <div className="text-xs text-secondary leading-relaxed space-y-2">
                    <p>
                      Trình soạn thảo Python lưu nháp tự động vào <code className="font-mono-tabular">localStorage</code>. Sau khi viết xong, bấm <strong>Hỏi AI / Review</strong> để nhận đánh giá độ phức tạp Time/Space, edge cases và chấm điểm chuẩn phỏng vấn DE.
                    </p>
                  </div>
                ) : !activeProblem.setupSql ? (
                  <div className="text-xs text-muted">
                    Bài tập đồng bộ từ API chưa kèm bảng dữ liệu SQLite cục bộ. Bạn có thể viết nháp SQL tại đây và nộp trực tiếp trên LeetCode hoặc nhờ Gemini AI review.
                  </div>
                ) : !sqlGrade ? (
                  <div className="text-xs text-muted">
                    Nhấn <strong>Chạy & Chấm SQL</strong> để thực thi trực tiếp trên SQLite WASM và tự động đối chiếu kết quả với đáp án chuẩn (tự đánh dấu <em>Đã giải</em> khi PASS).
                  </div>
                ) : !sqlGrade.userResult.ok ? (
                  <div className="flex items-start gap-2 rounded border border-red-500/35 bg-red-500/10 p-3 text-xs font-mono-tabular text-red-400">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{sqlGrade.userResult.error}</span>
                  </div>
                ) : (() => {
                  const tableData =
                    outputTab === 'expected' && sqlGrade.expectedResult
                      ? sqlGrade.expectedResult
                      : sqlGrade.userResult;
                  return (
                    <>
                      {sqlGrade.passed ? (
                        <div className="flex items-center gap-1.5 rounded border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span>Chính xác! Kết quả khớp hoàn toàn với đáp án chuẩn (đã đánh dấu Đã giải).</span>
                        </div>
                      ) : (
                        <div className="rounded border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-300">
                          {sqlGrade.diffReason} Chuyển tab <strong>Mong đợi</strong> ở góc phải để đối chiếu bảng kết quả chuẩn.
                        </div>
                      )}

                      {tableData.columns.length === 0 ? (
                        <div className="text-xs text-muted">0 dòng trả về.</div>
                      ) : (
                        <table className="w-full text-left text-xs font-mono-tabular border border-subtle">
                          <thead>
                            <tr className="border-b border-subtle bg-elevated text-secondary">
                              {tableData.columns.map((col) => (
                                <th key={col} className="px-3 py-1.5 font-semibold">
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--border-subtle)]">
                            {tableData.rows.map((row, idx) => (
                              <tr key={idx} className="hover:bg-hover/40">
                                {row.map((val, cIdx) => (
                                  <td key={cIdx} className="px-3 py-1.5 text-primary">
                                    {val === null ? (
                                      <span className="italic text-muted">NULL</span>
                                    ) : (
                                      String(val)
                                    )}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
