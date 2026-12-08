import React, { useCallback, useEffect, useState } from 'react';
import type {
  ActiveWorkspaceContext,
  EngineSettings,
  GeminiSettings,
  ProblemStatus,
  SavedChessGame,
  ThemeMode,
  TopicStatus,
  WorkspaceTab,
} from './shared/types';
import {
  DEFAULT_ENGINE_SETTINGS,
  DEFAULT_GEMINI_SETTINGS,
  STORAGE_KEYS,
  readStorage,
  writeStorage,
} from './shared/storage';
import { MobileBottomNav, MobileTopBar, Sidebar } from './shared/components/Sidebar';
import { SettingsModal } from './shared/components/SettingsModal';
import { DashboardView } from './shared/components/DashboardView';
import { ChessWorkspace } from './features/chess/ChessWorkspace';
import { DataEngineeringWorkspace } from './features/data-engineering/DataEngineeringWorkspace';
import { LeetCodeWorkspace } from './features/data-engineering/LeetCodeWorkspace';
import { AiAssistantDrawer } from './features/ai-assistant/AiAssistantDrawer';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('chess');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );
  const [aiOpen, setAiOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Persisted state
  const [theme, setTheme] = useState<ThemeMode>(() =>
    readStorage<ThemeMode>(STORAGE_KEYS.THEME, 'dark')
  );
  const [engineSettings, setEngineSettings] = useState<EngineSettings>(() =>
    readStorage<EngineSettings>(STORAGE_KEYS.ENGINE_SETTINGS, DEFAULT_ENGINE_SETTINGS)
  );
  const [geminiSettings, setGeminiSettings] = useState<GeminiSettings>(() =>
    readStorage<GeminiSettings>(STORAGE_KEYS.GEMINI_SETTINGS, DEFAULT_GEMINI_SETTINGS)
  );
  const [deTopicStatus, setDeTopicStatus] = useState<Record<string, TopicStatus>>(() =>
    readStorage<Record<string, TopicStatus>>(STORAGE_KEYS.DE_TOPIC_STATUS, {})
  );
  const [deTopicNotes, setDeTopicNotes] = useState<Record<string, string>>(() =>
    readStorage<Record<string, string>>(STORAGE_KEYS.DE_TOPIC_NOTES, {})
  );
  const [jdSkillsChecked, setJdSkillsChecked] = useState<Record<string, boolean>>(() =>
    readStorage<Record<string, boolean>>(STORAGE_KEYS.JD_SKILLS_CHECKED, {})
  );
  const [flashcardMastered, setFlashcardMastered] = useState<Record<string, boolean>>(() =>
    readStorage<Record<string, boolean>>(STORAGE_KEYS.FLASHCARD_MASTERED, {})
  );
  const [leetcodeStatus, setLeetcodeStatus] = useState<Record<string, ProblemStatus>>(() =>
    readStorage<Record<string, ProblemStatus>>(STORAGE_KEYS.LEETCODE_STATUS, {})
  );
  const [leetcodeCode, setLeetcodeCode] = useState<Record<string, string>>(() =>
    readStorage<Record<string, string>>(STORAGE_KEYS.LEETCODE_CODE, {})
  );
  const [savedGames, setSavedGames] = useState<SavedChessGame[]>(() =>
    readStorage<SavedChessGame[]>(STORAGE_KEYS.SAVED_GAMES, [])
  );
  const [tacticsSolved, setTacticsSolved] = useState<Record<string, boolean>>(() =>
    readStorage<Record<string, boolean>>(STORAGE_KEYS.TACTICS_SOLVED, {})
  );
  const [coordBestScore, setCoordBestScore] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.COORD_BEST_SCORE, 0)
  );

  // Cross-workspace state
  const [activeContext, setActiveContext] = useState<ActiveWorkspaceContext>({
    kind: 'dashboard',
  });
  const [pendingPrompt, setPendingPrompt] = useState<{ id: number; prompt: string } | null>(null);
  const [pendingLoadGame, setPendingLoadGame] = useState<SavedChessGame | null>(null);

  // Sync HTML class for theme
  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'light') {
      html.classList.remove('dark');
      html.classList.add('light');
    } else {
      html.classList.remove('light');
      html.classList.add('dark');
    }
    writeStorage(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  const reloadFromStorage = () => {
    setTheme(readStorage<ThemeMode>(STORAGE_KEYS.THEME, 'dark'));
    setEngineSettings(
      readStorage<EngineSettings>(STORAGE_KEYS.ENGINE_SETTINGS, DEFAULT_ENGINE_SETTINGS)
    );
    setDeTopicStatus(readStorage<Record<string, TopicStatus>>(STORAGE_KEYS.DE_TOPIC_STATUS, {}));
    setDeTopicNotes(readStorage<Record<string, string>>(STORAGE_KEYS.DE_TOPIC_NOTES, {}));
    setJdSkillsChecked(readStorage<Record<string, boolean>>(STORAGE_KEYS.JD_SKILLS_CHECKED, {}));
    setFlashcardMastered(
      readStorage<Record<string, boolean>>(STORAGE_KEYS.FLASHCARD_MASTERED, {})
    );
    setLeetcodeStatus(readStorage<Record<string, ProblemStatus>>(STORAGE_KEYS.LEETCODE_STATUS, {}));
    setLeetcodeCode(readStorage<Record<string, string>>(STORAGE_KEYS.LEETCODE_CODE, {}));
    setSavedGames(readStorage<SavedChessGame[]>(STORAGE_KEYS.SAVED_GAMES, []));
    setTacticsSolved(readStorage<Record<string, boolean>>(STORAGE_KEYS.TACTICS_SOLVED, {}));
    setCoordBestScore(readStorage<number>(STORAGE_KEYS.COORD_BEST_SCORE, 0));
  };

  const handleAskAiWithContext = useCallback(
    (ctx: ActiveWorkspaceContext, prompt?: string) => {
      setActiveContext(ctx);
      setAiOpen(true);
      if (prompt) {
        setPendingPrompt({ id: Date.now(), prompt });
      }
    },
    []
  );

  return (
    <div className="flex flex-col md:flex-row h-[100dvh] w-screen overflow-hidden bg-base text-primary">
      <MobileTopBar
        activeTab={activeTab}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'dashboard') {
            setActiveContext({ kind: 'dashboard' });
          }
        }}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        aiOpen={aiOpen}
        onToggleAi={() => setAiOpen((o) => !o)}
        hasApiKey={Boolean(geminiSettings.apiKey.trim())}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="flex-1 min-w-0 min-h-0 overflow-hidden">
        {activeTab === 'dashboard' && (
          <DashboardView
            onNavigate={setActiveTab}
            onOpenSavedGame={(g) => {
              setPendingLoadGame(g);
              setActiveTab('chess');
            }}
            savedGames={savedGames}
            tacticsSolved={tacticsSolved}
            deTopicStatus={deTopicStatus}
            jdSkillsChecked={jdSkillsChecked}
            leetcodeStatus={leetcodeStatus}
          />
        )}

        {activeTab === 'chess' && (
          <ChessWorkspace
            engineSettings={engineSettings}
            onUpdateEngineSettings={(next) => {
              setEngineSettings(next);
              writeStorage(STORAGE_KEYS.ENGINE_SETTINGS, next);
            }}
            savedGames={savedGames}
            onSaveGame={(g) => {
              const next = [g, ...savedGames];
              setSavedGames(next);
              writeStorage(STORAGE_KEYS.SAVED_GAMES, next);
            }}
            onDeleteGame={(id) => {
              const next = savedGames.filter((g) => g.id !== id);
              setSavedGames(next);
              writeStorage(STORAGE_KEYS.SAVED_GAMES, next);
            }}
            tacticsSolved={tacticsSolved}
            onMarkTacticSolved={(id) => {
              const next = { ...tacticsSolved, [id]: true };
              setTacticsSolved(next);
              writeStorage(STORAGE_KEYS.TACTICS_SOLVED, next);
            }}
            coordBestScore={coordBestScore}
            onUpdateCoordBestScore={(score) => {
              setCoordBestScore(score);
              writeStorage(STORAGE_KEYS.COORD_BEST_SCORE, score);
            }}
            onContextChange={setActiveContext}
            onAskAiWithContext={handleAskAiWithContext}
            pendingLoadGame={pendingLoadGame}
            onClearPendingLoadGame={() => setPendingLoadGame(null)}
          />
        )}

        {activeTab === 'data-engineering' && (
          <DataEngineeringWorkspace
            deTopicStatus={deTopicStatus}
            onUpdateTopicStatus={(id, status) => {
              const next = { ...deTopicStatus, [id]: status };
              setDeTopicStatus(next);
              writeStorage(STORAGE_KEYS.DE_TOPIC_STATUS, next);
            }}
            deTopicNotes={deTopicNotes}
            onUpdateTopicNote={(id, note) => {
              const next = { ...deTopicNotes, [id]: note };
              setDeTopicNotes(next);
              writeStorage(STORAGE_KEYS.DE_TOPIC_NOTES, next);
            }}
            jdSkillsChecked={jdSkillsChecked}
            onToggleJdSkill={(id) => {
              const next = { ...jdSkillsChecked, [id]: !jdSkillsChecked[id] };
              setJdSkillsChecked(next);
              writeStorage(STORAGE_KEYS.JD_SKILLS_CHECKED, next);
            }}
            flashcardMastered={flashcardMastered}
            onToggleFlashcardMastered={(id) => {
              const next = { ...flashcardMastered, [id]: !flashcardMastered[id] };
              setFlashcardMastered(next);
              writeStorage(STORAGE_KEYS.FLASHCARD_MASTERED, next);
            }}
            onContextChange={setActiveContext}
            onAskAiWithContext={handleAskAiWithContext}
          />
        )}

        {activeTab === 'leetcode' && (
          <LeetCodeWorkspace
            theme={theme}
            leetcodeStatus={leetcodeStatus}
            onUpdateStatus={(id, st) => {
              const next = { ...leetcodeStatus, [id]: st };
              setLeetcodeStatus(next);
              writeStorage(STORAGE_KEYS.LEETCODE_STATUS, next);
            }}
            leetcodeCode={leetcodeCode}
            onUpdateCode={(id, code) => {
              const next = { ...leetcodeCode, [id]: code };
              setLeetcodeCode(next);
              writeStorage(STORAGE_KEYS.LEETCODE_CODE, next);
            }}
            onContextChange={setActiveContext}
            onAskAiWithContext={handleAskAiWithContext}
          />
        )}
      </main>

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'dashboard') {
            setActiveContext({ kind: 'dashboard' });
          }
        }}
        aiOpen={aiOpen}
        onToggleAi={() => setAiOpen((o) => !o)}
        hasApiKey={Boolean(geminiSettings.apiKey.trim())}
      />

      <AiAssistantDrawer
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        settings={geminiSettings}
        onOpenSettings={() => setSettingsOpen(true)}
        activeContext={activeContext}
        pendingPrompt={pendingPrompt}
        onClearPendingPrompt={() => setPendingPrompt(null)}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        geminiSettings={geminiSettings}
        onUpdateGemini={(next) => {
          setGeminiSettings(next);
          writeStorage(STORAGE_KEYS.GEMINI_SETTINGS, next);
        }}
        engineSettings={engineSettings}
        onUpdateEngine={(next) => {
          setEngineSettings(next);
          writeStorage(STORAGE_KEYS.ENGINE_SETTINGS, next);
        }}
        onDataImported={reloadFromStorage}
      />
    </div>
  );
};

export default App;
