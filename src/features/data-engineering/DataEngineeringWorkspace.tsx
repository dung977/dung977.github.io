import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Layers,
  ListChecks,
  Sparkles,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  Check,
  Briefcase,
  MessageSquare,
  FileCode2,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { DataEngineeringAIContext, TopicStatus } from '@/shared/types';
import {
  DE_FLASHCARDS,
  DE_ROADMAP_MODULES,
  VN_JD_SKILLS,
} from './data/roadmap';
import {
  DE_CASE_STUDIES,
  EXTRA_DEEP_QUIZZES,
} from './data/interviewDrills';

interface DataEngineeringWorkspaceProps {
  deTopicStatus: Record<string, TopicStatus>;
  onUpdateTopicStatus: (topicId: string, status: TopicStatus) => void;
  deTopicNotes: Record<string, string>;
  onUpdateTopicNote: (topicId: string, note: string) => void;
  jdSkillsChecked: Record<string, boolean>;
  onToggleJdSkill: (skillId: string) => void;
  flashcardMastered: Record<string, boolean>;
  onToggleFlashcardMastered: (cardId: string) => void;
  onContextChange: (ctx: DataEngineeringAIContext) => void;
  onAskAiWithContext: (ctx: DataEngineeringAIContext, prompt?: string) => void;
}

const STATUS_META: Record<TopicStatus, { label: string; badge: string }> = {
  not_started: {
    label: 'Chưa học',
    badge: 'border-subtle bg-elevated text-muted',
  },
  learning: {
    label: 'Đang học',
    badge: 'border-amber-500/35 bg-amber-500/12 text-amber-400',
  },
  mastered: {
    label: 'Đã nắm vững',
    badge: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-400',
  },
};

export const DataEngineeringWorkspace: React.FC<DataEngineeringWorkspaceProps> = ({
  deTopicStatus,
  onUpdateTopicStatus,
  deTopicNotes,
  onUpdateTopicNote,
  jdSkillsChecked,
  onToggleJdSkill,
  flashcardMastered,
  onToggleFlashcardMastered,
  onContextChange,
  onAskAiWithContext,
}) => {
  const [subTab, setSubTab] = useState<'roadmap' | 'cases' | 'jd-tracker' | 'flashcards'>('roadmap');
  const [selectedCaseId, setSelectedCaseId] = useState(DE_CASE_STUDIES[0].id);
  const [revealedCases, setRevealedCases] = useState<Record<string, boolean>>({});
  const [caseUserDrafts, setCaseUserDrafts] = useState<Record<string, string>>({});

  // Roadmap active topic
  const [selectedTopicId, setSelectedTopicId] = useState(DE_ROADMAP_MODULES[0].topics[0].id);
  const [mobileRoadmapPane, setMobileRoadmapPane] = useState<'lesson' | 'outline'>('lesson');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  // Flashcards & Quick Quiz state
  const [cardMode, setCardMode] = useState<'cards' | 'quiz'>('cards');
  const [cardCategory, setCardCategory] = useState<string>('All');
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [quickQuizAnswers, setQuickQuizAnswers] = useState<Record<string, number>>({});

  const activeSelection = useMemo(() => {
    for (const mod of DE_ROADMAP_MODULES) {
      const topic = mod.topics.find((t) => t.id === selectedTopicId);
      if (topic) return { mod, topic };
    }
    return { mod: DE_ROADMAP_MODULES[0], topic: DE_ROADMAP_MODULES[0].topics[0] };
  }, [selectedTopicId]);

  const currentContext: DataEngineeringAIContext = useMemo(
    () => ({
      kind: 'data-engineering',
      moduleTitle: activeSelection.mod.title,
      topicTitle: activeSelection.topic.title,
      topicSummary: activeSelection.topic.summary,
      userNotes: deTopicNotes[activeSelection.topic.id] || '',
    }),
    [activeSelection, deTopicNotes]
  );

  useEffect(() => {
    onContextChange(currentContext);
  }, [currentContext, onContextChange]);

  // JD Tracker computations
  const jdStats = useMemo(() => {
    const totalWeight = VN_JD_SKILLS.reduce((s, i) => s + i.weight, 0);
    const earnedWeight = VN_JD_SKILLS.reduce(
      (s, i) => s + (jdSkillsChecked[i.id] ? i.weight : 0),
      0
    );
    const pct = Math.round((earnedWeight / totalWeight) * 100);
    const categories = ['SQL', 'Python', 'Modeling & DWH', 'Pipeline & Big Data', 'Cloud & DevOps'] as const;
    const byCategory = categories.map((cat) => {
      const items = VN_JD_SKILLS.filter((s) => s.category === cat);
      const checked = items.filter((s) => jdSkillsChecked[s.id]).length;
      return { cat, items, checked, total: items.length };
    });
    return { pct, byCategory };
  }, [jdSkillsChecked]);

  // Flashcards filtering
  const filteredCards = useMemo(() => {
    if (cardCategory === 'All') return DE_FLASHCARDS;
    if (cardCategory === 'Unmastered') {
      return DE_FLASHCARDS.filter((c) => !flashcardMastered[c.id]);
    }
    return DE_FLASHCARDS.filter((c) => c.category === cardCategory);
  }, [cardCategory, flashcardMastered]);

  const safeCardIdx = filteredCards.length > 0 ? Math.min(cardIdx, filteredCards.length - 1) : 0;
  const activeCard = filteredCards[safeCardIdx];

  // Aggregate all quiz questions across all modules + deep interview drills for Quick Quiz mode
  const allQuizzes = useMemo(
    () => [
      ...DE_ROADMAP_MODULES.flatMap((m) =>
        m.topics.flatMap((t) =>
          t.quiz.map((q) => ({ ...q, topicTitle: t.title, moduleOrder: m.order }))
        )
      ),
      ...EXTRA_DEEP_QUIZZES,
    ],
    []
  );

  const quickQuizScore = useMemo(() => {
    let correct = 0;
    let answered = 0;
    for (const q of allQuizzes) {
      if (quickQuizAnswers[q.id] !== undefined) {
        answered += 1;
        if (quickQuizAnswers[q.id] === q.correctIndex) correct += 1;
      }
    }
    return { correct, answered, total: allQuizzes.length };
  }, [allQuizzes, quickQuizAnswers]);

  return (
    <div className="h-full flex flex-col overflow-hidden bg-base">
      {/* Top Sub-nav */}
      <header className="flex items-center justify-between gap-2 border-b border-subtle bg-surface px-2.5 md:px-4 py-1.5 md:py-2 shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar whitespace-nowrap min-w-0">
          {[
            { id: 'roadmap' as const, label: 'Lộ trình & Ghi chú (2026)', short: 'Lộ trình', icon: BookOpen },
            { id: 'cases' as const, label: `Case Study (${DE_CASE_STUDIES.length})`, short: `Cases (${DE_CASE_STUDIES.length})`, icon: FileCode2 },
            { id: 'jd-tracker' as const, label: `JD Tracker VN (${jdStats.pct}%)`, short: `JD (${jdStats.pct}%)`, icon: ListChecks },
            {
              id: 'flashcards' as const,
              label: `Flashcards & Quiz (${Object.values(flashcardMastered).filter(Boolean).length}/${DE_FLASHCARDS.length})`,
              short: 'Flashcards',
              icon: Layers,
            },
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
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#3B82F6]' : 'text-muted'}`} />
                <span className="md:hidden">{item.short}</span>
                <span className="hidden md:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() =>
            onAskAiWithContext(
              currentContext,
              'Hãy đóng vai Senior Data Engineer tại một công ty fintech Việt Nam và bắt đầu một buổi phỏng vấn thử (Mock Interview) xoay quanh chủ đề tôi đang học. Hỏi từng câu một và chấm điểm chi tiết sau khi tôi trả lời.'
            )
          }
          className="shrink-0 flex items-center gap-1.5 rounded border border-[#3B82F6]/40 bg-[#3B82F6]/12 px-2.5 py-1.5 text-xs font-medium text-[#3B82F6] hover:bg-[#3B82F6]/20 transition-colors"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Phỏng vấn thử (Mock Interview)</span>
          <span className="sm:hidden">Mock</span>
        </button>
      </header>

      {/* TAB 1: STRUCTURED ROADMAP & STUDY NOTES */}
      {subTab === 'roadmap' && (
        <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 overflow-hidden">
          {/* Mobile Outline / Lesson Switcher */}
          <div className="grid grid-cols-2 lg:hidden border-b border-subtle bg-elevated shrink-0">
            <button
              onClick={() => setMobileRoadmapPane('outline')}
              className={`py-2 text-xs font-medium border-b-2 transition-colors ${
                mobileRoadmapPane === 'outline'
                  ? 'border-[#3B82F6] text-primary bg-surface'
                  : 'border-transparent text-secondary'
              }`}
            >
              Mục lục lộ trình (5 Module)
            </button>
            <button
              onClick={() => setMobileRoadmapPane('lesson')}
              className={`py-2 text-xs font-medium border-b-2 transition-colors ${
                mobileRoadmapPane === 'lesson'
                  ? 'border-[#3B82F6] text-primary bg-surface'
                  : 'border-transparent text-secondary'
              }`}
            >
              Bài học đang xem
            </button>
          </div>

          {/* Left Modules & Topics Outline */}
          <aside
            className={`${
              mobileRoadmapPane === 'outline' ? 'block' : 'hidden'
            } lg:block flex-1 lg:flex-none lg:col-span-4 xl:col-span-3 lg:border-r border-subtle overflow-y-auto bg-surface p-3 space-y-4`}
          >
            {DE_ROADMAP_MODULES.map((mod) => {
              const masteredCount = mod.topics.filter(
                (t) => deTopicStatus[t.id] === 'mastered'
              ).length;
              return (
                <div key={mod.id} className="space-y-1.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
                      {mod.order}. {mod.title.replace(/^Module \d+:\s*/, '')}
                    </span>
                    <span className="text-[10px] font-mono-tabular text-muted">
                      {masteredCount}/{mod.topics.length}
                    </span>
                  </div>

                  <div className="space-y-1">
                    {mod.topics.map((topic) => {
                      const status = deTopicStatus[topic.id] ?? 'not_started';
                      const active = topic.id === activeSelection.topic.id;
                      return (
                        <button
                          key={topic.id}
                          onClick={() => {
                            setSelectedTopicId(topic.id);
                            setMobileRoadmapPane('lesson');
                          }}
                          className={`w-full flex items-start gap-2 rounded px-2.5 py-2 text-left transition-colors border ${
                            active
                              ? 'border-[#3B82F6]/50 bg-elevated text-primary'
                              : 'border-transparent hover:bg-hover text-secondary'
                          }`}
                        >
                          {status === 'mastered' ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          ) : status === 'learning' ? (
                            <Clock className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="h-3.5 w-3.5 text-muted shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-medium leading-snug text-primary">
                              {topic.title}
                            </div>
                            <div className="mt-0.5 flex items-center gap-2 text-[10px] text-muted">
                              <span>{topic.demandTag}</span>
                              <span>·</span>
                              <span className="font-mono-tabular">{topic.estimatedHours}h</span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </aside>

          {/* Right Reading & Notes Workspace */}
          <div
            className={`${
              mobileRoadmapPane === 'lesson' ? 'block' : 'hidden'
            } lg:block flex-1 lg:flex-none lg:col-span-8 xl:col-span-9 overflow-y-auto overflow-x-hidden p-4 md:p-5 lg:p-7`}
          >
            <div className="mx-auto max-w-4xl space-y-6">
              {/* Topic Header */}
              <div className="border-b border-subtle pb-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono-tabular text-[#3B82F6] font-medium">
                      {activeSelection.mod.title}
                    </span>
                    <span className="rounded border border-subtle bg-elevated px-2 py-0.5 text-[10px] font-medium text-secondary">
                      {activeSelection.topic.demandTag}
                    </span>
                  </div>
                  <button
                    onClick={() =>
                      onAskAiWithContext(
                        currentContext,
                        `Giải thích sâu hơn về "${activeSelection.topic.title}" kèm ví dụ thực tế ở doanh nghiệp Việt Nam và 2 câu hỏi phỏng vấn kèm gợi ý trả lời.`
                      )
                    }
                    className="flex items-center gap-1.5 rounded bg-[#3B82F6] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2563EB]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Hỏi AI về bài học này
                  </button>
                </div>

                <h1 className="text-lg font-semibold text-primary">
                  {activeSelection.topic.title}
                </h1>
                <p className="text-xs sm:text-sm text-secondary leading-relaxed">
                  {activeSelection.topic.summary}
                </p>

                {/* Status Tracker Segmented Pills */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[11px] text-muted mr-1">Trạng thái học:</span>
                  {(['not_started', 'learning', 'mastered'] as TopicStatus[]).map((st) => {
                    const current = deTopicStatus[activeSelection.topic.id] ?? 'not_started';
                    const isSelected = current === st;
                    return (
                      <button
                        key={st}
                        onClick={() => onUpdateTopicStatus(activeSelection.topic.id, st)}
                        className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
                          isSelected
                            ? STATUS_META[st].badge
                            : 'border-subtle bg-surface text-muted hover:text-primary'
                        }`}
                      >
                        {STATUS_META[st].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Key Technical Concepts */}
              <section className="rounded-md border border-subtle bg-surface p-4 space-y-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Kiến thức trọng tâm cần nắm
                </h2>
                <ul className="space-y-2 text-xs sm:text-[13px] text-secondary leading-relaxed list-disc pl-5">
                  {activeSelection.topic.keyPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </section>

              {/* Code / SQL Pattern Example */}
              {activeSelection.topic.codeExample && (
                <section className="rounded-md border border-subtle bg-surface overflow-hidden">
                  <div className="flex items-center justify-between border-b border-subtle bg-elevated px-3.5 py-2">
                    <span className="text-xs font-medium text-primary">
                      {activeSelection.topic.codeTitle}
                    </span>
                    <span className="rounded bg-base border border-subtle px-1.5 py-0.5 text-[10px] font-mono-tabular uppercase text-muted">
                      {activeSelection.topic.codeLanguage}
                    </span>
                  </div>
                  <pre className="p-4 overflow-x-auto text-xs font-mono-tabular text-primary leading-relaxed bg-base/60">
                    <code>{activeSelection.topic.codeExample}</code>
                  </pre>
                </section>
              )}

              {/* VN Interview Insight Callout */}
              <section className="rounded-md border border-amber-500/30 bg-amber-500/8 p-4 flex items-start gap-3">
                <Lightbulb className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-amber-400">
                    Góc nhìn Phỏng vấn Thực tập DE tại Việt Nam
                  </div>
                  <p className="text-xs text-primary/90 leading-relaxed">
                    {activeSelection.topic.vnInterviewTip}
                  </p>
                </div>
              </section>

              {/* Self-Check Questions */}
              <section className="rounded-md border border-subtle bg-surface p-4 space-y-4">
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-[#3B82F6]" />
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-primary">
                    Kiểm tra nhanh (Self-Check)
                  </h2>
                </div>

                {activeSelection.topic.quiz.map((q, qIdx) => {
                  const chosen = quizAnswers[q.id];
                  const answered = chosen !== undefined;
                  return (
                    <div
                      key={q.id}
                      className="rounded border border-subtle bg-elevated p-3.5 space-y-2.5"
                    >
                      <div className="text-xs font-medium text-primary">
                        Câu {qIdx + 1}: {q.question}
                      </div>
                      <div className="space-y-1.5">
                        {q.options.map((opt, oIdx) => {
                          const isPicked = chosen === oIdx;
                          const isCorrect = oIdx === q.correctIndex;
                          let cls =
                            'border-subtle bg-surface text-secondary hover:border-strong hover:text-primary';
                          if (answered) {
                            if (isCorrect) {
                              cls =
                                'border-emerald-500/50 bg-emerald-500/15 text-emerald-300 font-medium';
                            } else if (isPicked && !isCorrect) {
                              cls = 'border-red-500/50 bg-red-500/15 text-red-300';
                            }
                          }
                          return (
                            <button
                              key={oIdx}
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                              }
                              className={`w-full rounded border px-3 py-2 text-left text-xs transition-colors ${cls}`}
                            >
                              {String.fromCharCode(65 + oIdx)}. {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <div className="rounded border border-subtle bg-surface px-3 py-2 text-xs text-secondary leading-relaxed">
                          <strong className="text-primary">Giải thích:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>

              {/* Personal Study Notes */}
              <section className="rounded-md border border-subtle bg-surface p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-primary">
                    Ghi chú cá nhân (Tự động lưu localStorage)
                  </label>
                  <span className="text-[10px] text-muted">
                    Ghi chú này cũng được gửi kèm khi bạn bấm "Hỏi AI"
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={deTopicNotes[activeSelection.topic.id] ?? ''}
                  onChange={(e) =>
                    onUpdateTopicNote(activeSelection.topic.id, e.target.value)
                  }
                  placeholder="Ghi lại các lưu ý, link tài liệu hoặc lỗi từng gặp cho chủ đề này..."
                  className="w-full rounded border border-strong bg-base p-3 text-xs text-primary placeholder:text-muted focus:border-[#3B82F6] focus:outline-none leading-relaxed"
                />
              </section>
            </div>
          </div>
        </div>
      )}

      {/* TAB: REAL-WORLD VN DE INTERVIEW CASE STUDIES */}
      {subTab === 'cases' && (() => {
        const activeCase =
          DE_CASE_STUDIES.find((c) => c.id === selectedCaseId) ?? DE_CASE_STUDIES[0];
        const isRevealed = Boolean(revealedCases[activeCase.id]);
        return (
          <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 overflow-y-auto lg:overflow-hidden">
            {/* Case List */}
            <aside className="lg:col-span-4 xl:col-span-3 border-b lg:border-b-0 lg:border-r border-subtle overflow-y-auto bg-surface divide-y divide-[var(--border-subtle)] max-h-[260px] lg:max-h-none">
              {DE_CASE_STUDIES.map((cs) => {
                const active = cs.id === activeCase.id;
                return (
                  <button
                    key={cs.id}
                    onClick={() => setSelectedCaseId(cs.id)}
                    className={`w-full px-3.5 py-3 text-left transition-colors ${
                      active ? 'bg-elevated border-l-2 border-l-[#3B82F6]' : 'hover:bg-hover'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="font-mono-tabular text-[#3B82F6] font-medium">
                        {cs.category}
                      </span>
                      <span className="text-muted">{cs.difficulty}</span>
                    </div>
                    <div className="text-xs font-semibold text-primary mt-1 leading-snug">
                      {cs.title}
                    </div>
                    <div className="text-[10px] text-muted mt-1">{cs.companyStyle}</div>
                  </button>
                );
              })}
            </aside>

            {/* Active Case Detail */}
            <div className="lg:col-span-8 xl:col-span-9 overflow-y-auto p-4 md:p-6">
              <div className="mx-auto max-w-4xl space-y-5">
                <div className="border-b border-subtle pb-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded border border-[#3B82F6]/40 bg-[#3B82F6]/12 px-2 py-0.5 font-medium text-[#3B82F6]">
                        {activeCase.category}
                      </span>
                      <span className="rounded border border-subtle bg-elevated px-2 py-0.5 text-secondary">
                        {activeCase.companyStyle}
                      </span>
                      <span className="text-muted">{activeCase.difficulty}</span>
                    </div>

                    <button
                      onClick={() =>
                        onAskAiWithContext(
                          {
                            kind: 'data-engineering',
                            moduleTitle: `Interview Case Study · ${activeCase.category}`,
                            topicTitle: activeCase.title,
                            topicSummary: `${activeCase.scenario}\nYêu cầu: ${activeCase.requirements.join('; ')}`,
                            userNotes: caseUserDrafts[activeCase.id] || '',
                          },
                          caseUserDrafts[activeCase.id]?.trim()
                            ? 'Hãy chấm điểm câu trả lời nháp tôi đã viết cho Case Study phỏng vấn DE này, chỉ ra điểm tốt, lỗ hổng kỹ thuật và đặt thêm 1 câu follow-up khó hơn.'
                            : 'Hãy đóng vai phỏng vấn viên Senior DE, dẫn dắt tôi trả lời từng phần Case Study này (đừng đưa hết đáp án ngay).'
                        )
                      }
                      className="flex items-center gap-1.5 rounded bg-[#3B82F6] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2563EB]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Chấm bài / Luyện cùng AI
                    </button>
                  </div>

                  <h2 className="text-base sm:text-lg font-semibold text-primary">
                    {activeCase.title}
                  </h2>
                </div>

                {/* Scenario */}
                <section className="rounded-md border border-subtle bg-surface p-4 space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-primary">
                    Tình huống thực tế
                  </div>
                  <p className="text-xs sm:text-[13px] text-secondary whitespace-pre-line leading-relaxed">
                    {activeCase.scenario}
                  </p>
                  <div className="border-t border-subtle pt-3">
                    <div className="text-xs font-semibold text-primary mb-1.5">
                      Yêu cầu bạn cần trình bày:
                    </div>
                    <ul className="list-disc pl-5 space-y-1 text-xs text-secondary leading-relaxed">
                      {activeCase.requirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ul>
                  </div>
                </section>

                {/* User Scratchpad before peeking at solution */}
                <section className="rounded-md border border-subtle bg-surface p-4 space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-primary">
                    Nháp câu trả lời của bạn (viết trước khi xem đáp án mẫu)
                  </label>
                  <textarea
                    rows={5}
                    value={caseUserDrafts[activeCase.id] ?? ''}
                    onChange={(e) =>
                      setCaseUserDrafts((prev) => ({
                        ...prev,
                        [activeCase.id]: e.target.value,
                      }))
                    }
                    placeholder="Gạch đầu dòng kiến trúc, bảng Fact/Dim, cách tối ưu hoặc thứ tự debug của bạn... Sau đó bấm 'Chấm bài / Luyện cùng AI' để được nhận xét chi tiết!"
                    className="w-full rounded border border-strong bg-base p-3 text-xs text-primary placeholder:text-muted focus:border-[#3B82F6] focus:outline-none leading-relaxed"
                  />
                </section>

                {/* Collapsible Senior Structured Answer */}
                <section className="rounded-md border border-subtle bg-surface overflow-hidden">
                  <button
                    onClick={() =>
                      setRevealedCases((prev) => ({
                        ...prev,
                        [activeCase.id]: !prev[activeCase.id],
                      }))
                    }
                    className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-primary hover:bg-hover transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      {isRevealed ? (
                        <EyeOff className="h-4 w-4 text-[#3B82F6]" />
                      ) : (
                        <Eye className="h-4 w-4 text-[#3B82F6]" />
                      )}
                      {isRevealed
                        ? 'Ẩn khung trả lời chuẩn Senior DE'
                        : 'Xem khung trả lời chuẩn Senior DE & Câu hỏi Follow-up'}
                    </span>
                  </button>

                  {isRevealed && (
                    <div className="border-t border-subtle p-4 space-y-4 bg-elevated/40">
                      <div className="space-y-3">
                        {activeCase.structuredAnswer.map((step, i) => (
                          <div
                            key={i}
                            className="rounded border border-subtle bg-surface p-3.5 text-xs text-primary whitespace-pre-line leading-relaxed"
                          >
                            {step}
                          </div>
                        ))}
                      </div>

                      <div className="rounded border border-amber-500/30 bg-amber-500/8 p-3.5 space-y-1.5">
                        <div className="text-xs font-semibold text-amber-400">
                          Câu hỏi đào sâu (Interviewer Follow-up)
                        </div>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-primary/90 leading-relaxed">
                          {activeCase.followUpQuestions.map((fq, idx) => (
                            <li key={idx}>{fq}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            </div>
          </div>
        );
      })()}

      {/* TAB 2: VN JD KEYWORD TRACKER & PORTFOLIO BLUEPRINT */}
      {subTab === 'jd-tracker' && (
        <div className="flex-1 overflow-y-auto p-5 lg:p-6">
          <div className="mx-auto max-w-5xl space-y-6">
            {/* Readiness Header */}
            <div className="rounded-md border border-subtle bg-surface p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-primary">
                  Checklist Kỹ năng theo JD Thực tập Data Engineer Việt Nam (2026)
                </h2>
                <p className="text-xs text-secondary">
                  Tổng hợp trọng số kỹ năng từ ITviec, TopDev, LinkedIn VN & cộng đồng Data Engineer Vietnam.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-[11px] text-muted">Mức độ sẵn sàng ứng tuyển</div>
                  <div className="text-2xl font-bold font-mono-tabular text-[#3B82F6]">
                    {jdStats.pct}%
                  </div>
                </div>
                <div className="w-28 h-2.5 rounded-full bg-elevated overflow-hidden border border-subtle">
                  <div
                    className="h-full bg-[#3B82F6] transition-all"
                    style={{ width: `${jdStats.pct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Category Checklists */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {jdStats.byCategory.map((group) => (
                <div
                  key={group.cat}
                  className="rounded-md border border-subtle bg-surface overflow-hidden"
                >
                  <div className="flex items-center justify-between border-b border-subtle bg-elevated px-4 py-2.5">
                    <span className="text-xs font-semibold text-primary">{group.cat}</span>
                    <span className="text-[11px] font-mono-tabular text-muted">
                      {group.checked}/{group.total}
                    </span>
                  </div>
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {group.items.map((skill) => {
                      const checked = Boolean(jdSkillsChecked[skill.id]);
                      return (
                        <label
                          key={skill.id}
                          className="flex items-start gap-3 px-4 py-3 hover:bg-hover/40 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onToggleJdSkill(skill.id)}
                            className="mt-0.5 accent-[#3B82F6]"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-xs font-medium ${
                                  checked ? 'text-muted line-through' : 'text-primary'
                                }`}
                              >
                                {skill.name}
                              </span>
                              <span
                                className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium border ${
                                  skill.priority === 'Core'
                                    ? 'border-red-500/30 bg-red-500/10 text-red-400'
                                    : skill.priority === 'Important'
                                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                                    : 'border-subtle bg-elevated text-muted'
                                }`}
                              >
                                {skill.priority}
                              </span>
                            </div>
                            <div className="text-[11px] text-muted mt-0.5">{skill.vnNote}</div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Dynamic Portfolio Blueprint Recommendation */}
            <div className="rounded-md border border-subtle bg-surface p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-[#3B82F6]" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Gợi ý Dự án Portfolio phù hợp với mức độ hiện tại ({jdStats.pct}%)
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded border border-subtle bg-elevated p-3.5 space-y-1.5">
                  <div className="font-semibold text-primary">
                    Blueprint 1: VN E-Commerce Batch ELT (Dễ ghi điểm nhất cho Intern)
                  </div>
                  <p className="text-secondary leading-relaxed">
                    <strong>Stack:</strong> Python API/CSV → Docker Postgres (Bronze) → dbt Star Schema + SCD Type 2 + Data Tests (Silver/Gold) → Apache Airflow lập lịch chạy hằng ngày → Metabase Dashboard.
                  </p>
                  <div className="text-[11px] text-[#3B82F6]">
                    {jdStats.pct < 50
                      ? 'Khuyến nghị làm ngay dự án này để thực hành đồng thời SQL, Python, Modeling và Docker.'
                      : 'Bạn đã đủ nền tảng để hoàn thiện dự án này kèm CI/CD GitHub Actions!'}
                  </div>
                </div>
                <div className="rounded border border-subtle bg-elevated p-3.5 space-y-1.5">
                  <div className="font-semibold text-primary">
                    Blueprint 2: Real-time Clickstream Lakehouse (Nâng tầm CV Fresher)
                  </div>
                  <p className="text-secondary leading-relaxed">
                    <strong>Stack:</strong> Python Event Generator → Apache Kafka → PySpark Structured Streaming → MinIO (Parquet / Iceberg) → DuckDB / Trino phân tích KPI thời gian thực.
                  </p>
                  <div className="text-[11px] text-amber-400">
                    {jdStats.pct >= 65
                      ? 'Phù hợp để bạn bứt phá vào các đội Big Data tại Shopee, VNG, MoMo, Viettel.'
                      : 'Ưu tiên hoàn thành kỹ năng Core (SQL + Python + Star Schema) trước khi triển khai Kafka/Spark.'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FLASHCARDS & QUICK QUIZ */}
      {subTab === 'flashcards' && (
        <div className="flex-1 overflow-y-auto p-5 lg:p-6">
          <div className="mx-auto max-w-4xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-subtle pb-3">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCardMode('cards')}
                  className={`rounded px-3 py-1.5 text-xs font-medium border ${
                    cardMode === 'cards'
                      ? 'border-[#3B82F6] bg-[#3B82F6]/15 text-primary'
                      : 'border-subtle bg-surface text-secondary'
                  }`}
                >
                  Flashcards Phỏng vấn ({DE_FLASHCARDS.length})
                </button>
                <button
                  onClick={() => setCardMode('quiz')}
                  className={`rounded px-3 py-1.5 text-xs font-medium border ${
                    cardMode === 'quiz'
                      ? 'border-[#3B82F6] bg-[#3B82F6]/15 text-primary'
                      : 'border-subtle bg-surface text-secondary'
                  }`}
                >
                  Quick Quiz Tổng hợp ({allQuizzes.length} câu)
                </button>
              </div>

              {cardMode === 'cards' && (
                <div className="flex flex-wrap gap-1">
                  {['All', 'Unmastered', 'SQL', 'Modeling', 'Spark & Kafka', 'Airflow & dbt', 'Storage & Cloud'].map(
                    (cat) => (
                      <button
                        key={cat}
                        onClick={() => {
                          setCardCategory(cat);
                          setCardIdx(0);
                          setCardFlipped(false);
                        }}
                        className={`rounded px-2 py-1 text-[11px] border ${
                          cardCategory === cat
                            ? 'border-strong bg-elevated text-primary font-medium'
                            : 'border-transparent text-muted hover:text-primary'
                        }`}
                      >
                        {cat === 'All' ? 'Tất cả' : cat === 'Unmastered' ? 'Chưa thuộc' : cat}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>

            {cardMode === 'cards' ? (
              filteredCards.length === 0 ? (
                <div className="rounded border border-subtle bg-surface p-10 text-center text-xs text-secondary">
                  Bạn đã đánh dấu thuộc tất cả thẻ trong mục này!
                </div>
              ) : (
                <div className="space-y-4">
                  <div
                    onClick={() => setCardFlipped((f) => !f)}
                    className="min-h-[260px] rounded-md border border-strong bg-surface p-6 flex flex-col justify-between cursor-pointer hover:border-[#3B82F6]/60 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded border border-subtle bg-elevated px-2 py-0.5 text-[10px] font-mono-tabular text-[#3B82F6]">
                        {activeCard.category}
                      </span>
                      <span className="text-[11px] font-mono-tabular text-muted">
                        Thẻ {safeCardIdx + 1} / {filteredCards.length} · Click để lật
                      </span>
                    </div>

                    {!cardFlipped ? (
                      <div className="py-8 text-center space-y-3">
                        <div className="text-[11px] uppercase tracking-wider text-muted">
                          Câu hỏi phỏng vấn
                        </div>
                        <h3 className="text-base sm:text-lg font-semibold text-primary max-w-2xl mx-auto leading-snug">
                          {activeCard.question}
                        </h3>
                      </div>
                    ) : (
                      <div className="py-4 space-y-3">
                        <div className="text-[11px] uppercase tracking-wider text-emerald-400">
                          Đáp án chuẩn DE
                        </div>
                        <div className="whitespace-pre-line text-xs sm:text-sm text-primary leading-relaxed">
                          {activeCard.answer}
                        </div>
                        <div className="rounded border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300">
                          <strong>Mẹo nâng điểm:</strong> {activeCard.followUpTip}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-subtle text-[11px] text-muted">
                      <span className="flex items-center gap-1">
                        <RotateCw className="h-3 w-3" />
                        {cardFlipped ? 'Click để quay lại câu hỏi' : 'Click để xem đáp án'}
                      </span>
                      {flashcardMastered[activeCard.id] && (
                        <span className="text-emerald-400 font-medium">Đã thuộc</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <button
                      onClick={() => {
                        setCardIdx((i) => (i - 1 + filteredCards.length) % filteredCards.length);
                        setCardFlipped(false);
                      }}
                      className="flex items-center gap-1 rounded border border-strong bg-surface px-3 py-1.5 text-xs font-medium text-primary hover:bg-hover"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Thẻ trước
                    </button>

                    <button
                      onClick={() => onToggleFlashcardMastered(activeCard.id)}
                      className={`flex items-center gap-1.5 rounded border px-4 py-1.5 text-xs font-semibold transition-colors ${
                        flashcardMastered[activeCard.id]
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-400'
                          : 'border-strong bg-elevated text-primary hover:bg-hover'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {flashcardMastered[activeCard.id] ? 'Đã thuộc thẻ này' : 'Đánh dấu đã thuộc'}
                    </button>

                    <button
                      onClick={() => {
                        setCardIdx((i) => (i + 1) % filteredCards.length);
                        setCardFlipped(false);
                      }}
                      className="flex items-center gap-1 rounded border border-strong bg-surface px-3 py-1.5 text-xs font-medium text-primary hover:bg-hover"
                    >
                      Thẻ tiếp
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )
            ) : (
              /* Quick Quiz Mode */
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded border border-subtle bg-surface px-4 py-3 text-xs">
                  <span className="text-secondary">
                    Đã trả lời: <strong className="text-primary font-mono-tabular">{quickQuizScore.answered}/{quickQuizScore.total}</strong> ·
                    Chính xác: <strong className="text-emerald-400 font-mono-tabular">{quickQuizScore.correct}</strong>
                  </span>
                  <button
                    onClick={() => setQuickQuizAnswers({})}
                    className="text-xs text-[#3B82F6] hover:underline"
                  >
                    Làm lại tất cả
                  </button>
                </div>

                {allQuizzes.map((q, idx) => {
                  const chosen = quickQuizAnswers[q.id];
                  const answered = chosen !== undefined;
                  return (
                    <div
                      key={q.id}
                      className="rounded-md border border-subtle bg-surface p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between text-[11px] text-muted">
                        <span>Câu {idx + 1} · {q.topicTitle}</span>
                        <span className="font-mono-tabular">Module {q.moduleOrder}</span>
                      </div>
                      <div className="text-xs sm:text-sm font-medium text-primary">
                        {q.question}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const isPicked = chosen === oIdx;
                          const isCorrect = oIdx === q.correctIndex;
                          let cls =
                            'border-subtle bg-elevated text-secondary hover:border-strong hover:text-primary';
                          if (answered) {
                            if (isCorrect) {
                              cls =
                                'border-emerald-500/50 bg-emerald-500/15 text-emerald-300 font-medium';
                            } else if (isPicked && !isCorrect) {
                              cls = 'border-red-500/50 bg-red-500/15 text-red-300';
                            }
                          }
                          return (
                            <button
                              key={oIdx}
                              onClick={() =>
                                setQuickQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                              }
                              className={`rounded border px-3 py-2 text-left text-xs transition-colors ${cls}`}
                            >
                              {String.fromCharCode(65 + oIdx)}. {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <div className="text-xs text-secondary pt-1">
                          <strong className="text-primary">Giải thích:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
