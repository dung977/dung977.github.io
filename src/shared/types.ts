export type WorkspaceTab = 'dashboard' | 'chess' | 'data-engineering' | 'leetcode';

export type ThemeMode = 'dark' | 'light';

export type TopicStatus = 'not_started' | 'learning' | 'mastered';

export type ProblemStatus = 'todo' | 'attempted' | 'solved';

export type MoveClassification =
  | 'best'
  | 'excellent'
  | 'good'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder';

export interface SavedChessGame {
  id: string;
  date: string;
  mode: 'ai' | 'local';
  aiElo?: number;
  playerColor: 'w' | 'b';
  timeControl: string;
  result: string;
  termination: string;
  pgn: string;
  fen: string;
  moveCount: number;
  whiteAccuracy?: number;
  blackAccuracy?: number;
}

export interface EngineSettings {
  customWorkerUrl: string;
  boardTheme: 'tournament' | 'walnut' | 'slate';
  soundEnabled: boolean;
  showCoordinates: boolean;
  showBestMoveArrow: boolean;
  autoFlipLocal: boolean;
}

export interface GeminiSettings {
  apiKey: string;
  model: string;
  customModel: string;
  hintMode: boolean;
}

export interface StudyHubBackup {
  version: number;
  exportedAt: string;
  theme: ThemeMode;
  engineSettings: EngineSettings;
  deTopicStatus: Record<string, TopicStatus>;
  deTopicNotes: Record<string, string>;
  jdSkillsChecked: Record<string, boolean>;
  flashcardMastered: Record<string, boolean>;
  leetcodeStatus: Record<string, ProblemStatus>;
  leetcodeCode: Record<string, string>;
  savedGames: SavedChessGame[];
  tacticsSolved: Record<string, boolean>;
  coordBestScore: number;
}

export interface ChessAIContext {
  kind: 'chess';
  fen: string;
  pgn: string;
  turn: 'w' | 'b';
  lastMoveSan?: string;
  evaluationText: string;
  bestMoveUci?: string;
  pvLine?: string;
  lessonTitle?: string;
  lessonSummary?: string;
}

export interface DataEngineeringAIContext {
  kind: 'data-engineering';
  moduleTitle: string;
  topicTitle: string;
  topicSummary: string;
  userNotes?: string;
}

export interface LeetCodeAIContext {
  kind: 'leetcode';
  problemId: string;
  title: string;
  category: 'SQL' | 'Python';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  statement: string;
  userCode: string;
}

export type ActiveWorkspaceContext =
  | ChessAIContext
  | DataEngineeringAIContext
  | LeetCodeAIContext
  | { kind: 'dashboard' };
