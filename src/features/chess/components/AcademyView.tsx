import React, { useMemo, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Swords,
  BookOpen,
  CheckSquare,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { CHESS_OPENINGS, type OpeningCategory } from '../data/openings';
import { CHESS_LESSONS } from '../data/lessons';
import { ChessBoard, type BoardThemeKey } from './ChessBoard';

interface AcademyViewProps {
  boardTheme: BoardThemeKey;
  showCoordinates: boolean;
  onPracticeFen: (fen: string, side: 'w' | 'b', title: string) => void;
  onAskAiLesson: (title: string, fen: string, summary: string) => void;
}

const CATEGORIES: Array<{ id: 'All' | OpeningCategory; label: string }> = [
  { id: 'All', label: 'Tất cả' },
  { id: 'Open', label: 'Open (1.e4 e5)' },
  { id: 'Semi-Open', label: 'Semi-Open' },
  { id: 'Closed', label: 'Closed (1.d4 d5)' },
  { id: 'Indian', label: 'Indian Systems' },
  { id: 'Flank', label: 'Flank' },
];

export const AcademyView: React.FC<AcademyViewProps> = ({
  boardTheme,
  showCoordinates,
  onPracticeFen,
  onAskAiLesson,
}) => {
  const [section, setSection] = useState<'openings' | 'middlegame' | 'endgame'>('openings');

  // Openings state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | OpeningCategory>('All');
  const [selectedOpeningId, setSelectedOpeningId] = useState(CHESS_OPENINGS[0].id);
  const [openingStep, setOpeningStep] = useState(0);

  // Lessons state
  const [selectedLessonId, setSelectedLessonId] = useState(CHESS_LESSONS[0].id);
  const [lessonStep, setLessonStep] = useState(0);

  const filteredOpenings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CHESS_OPENINGS.filter((o) => {
      if (category !== 'All' && o.category !== category) return false;
      if (!q) return true;
      return (
        o.name.toLowerCase().includes(q) ||
        o.eco.toLowerCase().includes(q) ||
        o.viSubtitle.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  const activeOpening =
    CHESS_OPENINGS.find((o) => o.id === selectedOpeningId) ?? CHESS_OPENINGS[0];

  const openingBoardState = useMemo(() => {
    const c = new Chess();
    let lastMove: { from: Square; to: Square } | null = null;
    const clampedStep = Math.min(openingStep, activeOpening.moves.length);
    for (let i = 0; i < clampedStep; i++) {
      const m = c.move(activeOpening.moves[i].san);
      if (m) {
        lastMove = { from: m.from, to: m.to };
      }
    }
    return {
      fen: c.fen(),
      lastMove,
      stepNote:
        clampedStep > 0
          ? activeOpening.moves[clampedStep - 1].note
          : 'Nhấn Tiến (→) hoặc chọn trực tiếp nước đi bên dưới để xem diễn biến khai cuộc.',
    };
  }, [activeOpening, openingStep]);

  const filteredLessons = useMemo(
    () => CHESS_LESSONS.filter((l) => l.section === (section === 'endgame' ? 'endgame' : 'middlegame')),
    [section]
  );

  const activeLesson =
    filteredLessons.find((l) => l.id === selectedLessonId) ?? filteredLessons[0];

  const lessonBoardState = useMemo(() => {
    const c = new Chess();
    try {
      c.load(activeLesson.fen);
    } catch {
      // ignore
    }
    let lastMove: { from: Square; to: Square } | null = null;
    const clamped = Math.min(lessonStep, activeLesson.demoMoves.length);
    for (let i = 0; i < clamped; i++) {
      const m = c.move(activeLesson.demoMoves[i].san);
      if (m) {
        lastMove = { from: m.from, to: m.to };
      }
    }
    return {
      fen: c.fen(),
      lastMove,
      note:
        clamped > 0
          ? activeLesson.demoMoves[clamped - 1].note
          : activeLesson.summary,
    };
  }, [activeLesson, lessonStep]);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-subtle bg-surface px-4 py-2.5">
        <div className="flex items-center gap-1">
          {[
            { id: 'openings' as const, label: 'Kho Khai cuộc (ECO Explorer)' },
            { id: 'middlegame' as const, label: 'Trung cuộc & Kiểm soát bàn cờ' },
            { id: 'endgame' as const, label: 'Tàn cuộc Cốt lõi (Endgame)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setSection(tab.id);
                if (tab.id === 'middlegame') {
                  const first = CHESS_LESSONS.find((l) => l.section === 'middlegame');
                  if (first) setSelectedLessonId(first.id);
                  setLessonStep(0);
                } else if (tab.id === 'endgame') {
                  const first = CHESS_LESSONS.find((l) => l.section === 'endgame');
                  if (first) setSelectedLessonId(first.id);
                  setLessonStep(0);
                }
              }}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                section === tab.id
                  ? 'bg-[#81B64C]/15 text-[#81B64C] border border-[#81B64C]/35'
                  : 'text-secondary hover:bg-hover hover:text-primary border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {section === 'openings' ? (
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto lg:overflow-hidden">
          {/* Left catalog */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-subtle flex flex-col min-h-0 bg-surface">
            <div className="p-3 border-b border-subtle space-y-2">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm theo tên khai cuộc hoặc mã ECO (C50, B90...)"
                  className="w-full rounded border border-strong bg-base pl-8 pr-3 py-1.5 text-xs text-primary placeholder:text-muted focus:border-[#81B64C] focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                      category === cat.id
                        ? 'bg-elevated text-primary border border-strong'
                        : 'text-muted hover:text-primary border border-transparent'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)]">
              {filteredOpenings.map((opening) => {
                const active = opening.id === activeOpening.id;
                return (
                  <button
                    key={opening.id}
                    onClick={() => {
                      setSelectedOpeningId(opening.id);
                      setOpeningStep(opening.moves.length);
                    }}
                    className={`w-full px-3.5 py-2.5 text-left transition-colors ${
                      active ? 'bg-elevated border-l-2 border-l-[#81B64C]' : 'hover:bg-hover'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-primary truncate">
                        {opening.name}
                      </span>
                      <span className="shrink-0 rounded bg-base border border-subtle px-1.5 py-0.5 text-[10px] font-mono-tabular text-secondary">
                        {opening.eco}
                      </span>
                    </div>
                    <div className="text-[11px] text-muted mt-0.5 line-clamp-1">
                      {opening.viSubtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right interactive board & notes */}
          <div className="lg:col-span-8 overflow-y-auto p-4 lg:p-5">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 max-w-5xl">
              {/* Board column */}
              <div className="xl:col-span-6 space-y-3">
                <div className="max-w-[420px] mx-auto">
                  <ChessBoard
                    fen={openingBoardState.fen}
                    orientation={activeOpening.side === 'Black' ? 'b' : 'w'}
                    interactive={false}
                    theme={boardTheme}
                    showCoordinates={showCoordinates}
                    lastMove={openingBoardState.lastMove}
                  />
                </div>

                {/* Walkthrough Controls */}
                <div className="max-w-[420px] mx-auto flex items-center justify-between gap-2 rounded border border-subtle bg-surface p-2">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setOpeningStep(0)}
                      className="rounded p-1.5 text-secondary hover:bg-hover hover:text-primary"
                      title="Về đầu"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setOpeningStep((s) => Math.max(0, s - 1))}
                      disabled={openingStep === 0}
                      className="rounded p-1.5 text-secondary hover:bg-hover hover:text-primary disabled:opacity-35"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="px-2 text-xs font-mono-tabular text-primary">
                      {openingStep}/{activeOpening.moves.length}
                    </span>
                    <button
                      onClick={() =>
                        setOpeningStep((s) => Math.min(activeOpening.moves.length, s + 1))
                      }
                      disabled={openingStep >= activeOpening.moves.length}
                      className="rounded p-1.5 text-secondary hover:bg-hover hover:text-primary disabled:opacity-35"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    onClick={() =>
                      onPracticeFen(
                        openingBoardState.fen,
                        activeOpening.side === 'Black' ? 'b' : 'w',
                        activeOpening.name
                      )
                    }
                    className="flex items-center gap-1.5 rounded bg-[#81B64C] px-2.5 py-1.5 text-xs font-semibold text-[#0F1115] hover:bg-[#73A640]"
                  >
                    <Swords className="h-3.5 w-3.5" />
                    Đấu thế này vs Stockfish
                  </button>
                </div>

                {/* Current move note */}
                <div className="max-w-[420px] mx-auto rounded border border-subtle bg-elevated p-3 text-xs text-primary leading-relaxed">
                  {openingStep > 0 && (
                    <span className="mr-1.5 inline-block rounded bg-[#81B64C]/20 px-1.5 py-0.5 font-mono-tabular font-semibold text-[#81B64C]">
                      {Math.ceil(openingStep / 2)}
                      {openingStep % 2 === 1 ? '.' : '...'}
                      {activeOpening.moves[openingStep - 1].san}
                    </span>
                  )}
                  {openingBoardState.stepNote}
                </div>
              </div>

              {/* Details column */}
              <div className="xl:col-span-6 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-elevated border border-strong px-1.5 py-0.5 text-[11px] font-mono-tabular text-[#81B64C]">
                        {activeOpening.eco}
                      </span>
                      <span className="text-[11px] text-muted">
                        {activeOpening.category} · {activeOpening.difficulty}
                      </span>
                    </div>
                    <h2 className="mt-1 text-base font-semibold text-primary">
                      {activeOpening.name}
                    </h2>
                    <p className="text-xs text-secondary mt-0.5">{activeOpening.viSubtitle}</p>
                  </div>
                  <button
                    onClick={() =>
                      onAskAiLesson(
                        activeOpening.name,
                        openingBoardState.fen,
                        `${activeOpening.viSubtitle}. Ý tưởng chính: ${activeOpening.mainIdeas.join(' ')}`
                      )
                    }
                    className="shrink-0 flex items-center gap-1 rounded border border-strong bg-surface px-2.5 py-1.5 text-[11px] font-medium text-primary hover:bg-hover"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#3B82F6]" />
                    Hỏi AI
                  </button>
                </div>

                {/* Clickable Main Line Chips */}
                <div className="rounded border border-subtle bg-surface p-3">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-muted mb-2">
                    Biến chính (Main Line)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeOpening.moves.map((mv, idx) => {
                      const ply = idx + 1;
                      const isActive = openingStep === ply;
                      return (
                        <button
                          key={ply}
                          onClick={() => setOpeningStep(ply)}
                          className={`rounded px-2 py-0.5 text-xs font-mono-tabular transition-colors border ${
                            isActive
                              ? 'border-[#81B64C] bg-[#81B64C]/20 text-primary font-semibold'
                              : 'border-subtle bg-elevated text-secondary hover:text-primary'
                          }`}
                        >
                          {ply % 2 === 1 ? `${Math.ceil(ply / 2)}. ` : ''}
                          {mv.san}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Main Strategic Ideas */}
                <div className="rounded border border-subtle bg-surface p-3 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                    <BookOpen className="h-3.5 w-3.5 text-[#81B64C]" />
                    Ý tưởng chiến lược cốt lõi
                  </div>
                  <ul className="space-y-1.5 text-xs text-secondary list-disc pl-4 leading-relaxed">
                    {activeOpening.mainIdeas.map((idea, idx) => (
                      <li key={idx}>{idea}</li>
                    ))}
                  </ul>
                </div>

                {/* Pawn Structure & Trap */}
                <div className="rounded border border-subtle bg-surface p-3 space-y-2.5 text-xs">
                  <div>
                    <div className="font-semibold text-primary mb-0.5">Cấu trúc Tốt đặc trưng</div>
                    <p className="text-secondary leading-relaxed">{activeOpening.pawnStructure}</p>
                  </div>
                  <div className="border-t border-subtle pt-2.5">
                    <div className="flex items-center gap-1.5 font-semibold text-amber-400 mb-0.5">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Bẫy khai cuộc cần lưu ý
                    </div>
                    <p className="text-secondary leading-relaxed">{activeOpening.commonTrap}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Middlegame & Endgame Lessons */
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto lg:overflow-hidden">
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-subtle overflow-y-auto bg-surface divide-y divide-[var(--border-subtle)]">
            {filteredLessons.map((lesson) => {
              const active = lesson.id === activeLesson.id;
              return (
                <button
                  key={lesson.id}
                  onClick={() => {
                    setSelectedLessonId(lesson.id);
                    setLessonStep(0);
                  }}
                  className={`w-full px-4 py-3 text-left transition-colors ${
                    active ? 'bg-elevated border-l-2 border-l-[#81B64C]' : 'hover:bg-hover'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono-tabular uppercase text-[#81B64C]">
                      {lesson.englishTag}
                    </span>
                    <span className="text-[10px] text-muted">{lesson.difficulty}</span>
                  </div>
                  <div className="text-xs font-semibold text-primary mt-0.5">{lesson.title}</div>
                  <div className="text-[11px] text-muted mt-1 line-clamp-2">{lesson.summary}</div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 overflow-y-auto p-4 lg:p-5">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 max-w-5xl">
              <div className="xl:col-span-6 space-y-3">
                <div className="max-w-[420px] mx-auto">
                  <ChessBoard
                    fen={lessonBoardState.fen}
                    orientation={activeLesson.practiceSide}
                    interactive={false}
                    theme={boardTheme}
                    showCoordinates={showCoordinates}
                    lastMove={lessonBoardState.lastMove}
                  />
                </div>

                <div className="max-w-[420px] mx-auto flex items-center justify-between gap-2 rounded border border-subtle bg-surface p-2">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setLessonStep(0)}
                      className="rounded p-1.5 text-secondary hover:bg-hover hover:text-primary"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setLessonStep((s) => Math.max(0, s - 1))}
                      disabled={lessonStep === 0}
                      className="rounded p-1.5 text-secondary hover:bg-hover hover:text-primary disabled:opacity-35"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="px-2 text-xs font-mono-tabular text-primary">
                      {lessonStep}/{activeLesson.demoMoves.length}
                    </span>
                    <button
                      onClick={() =>
                        setLessonStep((s) => Math.min(activeLesson.demoMoves.length, s + 1))
                      }
                      disabled={lessonStep >= activeLesson.demoMoves.length}
                      className="rounded p-1.5 text-secondary hover:bg-hover hover:text-primary disabled:opacity-35"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    onClick={() =>
                      onPracticeFen(
                        activeLesson.fen,
                        activeLesson.practiceSide,
                        activeLesson.title
                      )
                    }
                    className="flex items-center gap-1.5 rounded bg-[#81B64C] px-2.5 py-1.5 text-xs font-semibold text-[#0F1115] hover:bg-[#73A640]"
                  >
                    <Swords className="h-3.5 w-3.5" />
                    Thực hành vs Stockfish
                  </button>
                </div>

                <div className="max-w-[420px] mx-auto rounded border border-subtle bg-elevated p-3 text-xs text-primary leading-relaxed">
                  {lessonStep > 0 && (
                    <span className="mr-1.5 inline-block rounded bg-[#81B64C]/20 px-1.5 py-0.5 font-mono-tabular font-semibold text-[#81B64C]">
                      {activeLesson.demoMoves[lessonStep - 1].san}
                    </span>
                  )}
                  {lessonBoardState.note}
                </div>
              </div>

              <div className="xl:col-span-6 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono-tabular text-[#81B64C]">
                      {activeLesson.englishTag} · {activeLesson.difficulty}
                    </div>
                    <h2 className="text-base font-semibold text-primary mt-0.5">
                      {activeLesson.title}
                    </h2>
                  </div>
                  <button
                    onClick={() =>
                      onAskAiLesson(
                        activeLesson.title,
                        lessonBoardState.fen,
                        activeLesson.summary
                      )
                    }
                    className="shrink-0 flex items-center gap-1 rounded border border-strong bg-surface px-2.5 py-1.5 text-[11px] font-medium text-primary hover:bg-hover"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#3B82F6]" />
                    Hỏi AI
                  </button>
                </div>

                <div className="rounded border border-subtle bg-surface p-3 space-y-2">
                  <div className="text-xs font-semibold text-primary">Nguyên lý trọng tâm</div>
                  <ul className="space-y-1.5 text-xs text-secondary list-disc pl-4 leading-relaxed">
                    {activeLesson.keyIdeas.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded border border-subtle bg-surface p-3 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                    <CheckSquare className="h-3.5 w-3.5 text-[#81B64C]" />
                    Checklist kiểm tra khi thi đấu
                  </div>
                  <ul className="space-y-1.5 text-xs text-secondary leading-relaxed">
                    {activeLesson.checklist.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#81B64C] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
