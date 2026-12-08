import type {
  EngineSettings,
  GeminiSettings,
  ProblemStatus,
  SavedChessGame,
  StudyHubBackup,
  ThemeMode,
  TopicStatus,
} from './types';

export const STORAGE_KEYS = {
  THEME: 'studyhub_theme',
  ENGINE_SETTINGS: 'studyhub_engine_settings',
  GEMINI_SETTINGS: 'studyhub_gemini_settings',
  DE_TOPIC_STATUS: 'studyhub_de_topic_status',
  DE_TOPIC_NOTES: 'studyhub_de_topic_notes',
  JD_SKILLS_CHECKED: 'studyhub_jd_skills_checked',
  FLASHCARD_MASTERED: 'studyhub_flashcard_mastered',
  LEETCODE_STATUS: 'studyhub_leetcode_status',
  LEETCODE_CODE: 'studyhub_leetcode_code',
  SAVED_GAMES: 'studyhub_saved_games',
  TACTICS_SOLVED: 'studyhub_tactics_solved',
  COORD_BEST_SCORE: 'studyhub_coord_best_score',
} as const;

export const DEFAULT_ENGINE_SETTINGS: EngineSettings = {
  customWorkerUrl: '',
  boardTheme: 'tournament',
  soundEnabled: true,
  showCoordinates: true,
  showBestMoveArrow: false,
  autoFlipLocal: false,
};

export const DEFAULT_GEMINI_SETTINGS: GeminiSettings = {
  apiKey: '',
  model: 'gemini-2.5-flash',
  customModel: '',
  hintMode: true,
};

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function exportAllData(): StudyHubBackup {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    theme: readStorage<ThemeMode>(STORAGE_KEYS.THEME, 'dark'),
    engineSettings: readStorage<EngineSettings>(
      STORAGE_KEYS.ENGINE_SETTINGS,
      DEFAULT_ENGINE_SETTINGS
    ),
    deTopicStatus: readStorage<Record<string, TopicStatus>>(STORAGE_KEYS.DE_TOPIC_STATUS, {}),
    deTopicNotes: readStorage<Record<string, string>>(STORAGE_KEYS.DE_TOPIC_NOTES, {}),
    jdSkillsChecked: readStorage<Record<string, boolean>>(STORAGE_KEYS.JD_SKILLS_CHECKED, {}),
    flashcardMastered: readStorage<Record<string, boolean>>(STORAGE_KEYS.FLASHCARD_MASTERED, {}),
    leetcodeStatus: readStorage<Record<string, ProblemStatus>>(STORAGE_KEYS.LEETCODE_STATUS, {}),
    leetcodeCode: readStorage<Record<string, string>>(STORAGE_KEYS.LEETCODE_CODE, {}),
    savedGames: readStorage<SavedChessGame[]>(STORAGE_KEYS.SAVED_GAMES, []),
    tacticsSolved: readStorage<Record<string, boolean>>(STORAGE_KEYS.TACTICS_SOLVED, {}),
    coordBestScore: readStorage<number>(STORAGE_KEYS.COORD_BEST_SCORE, 0),
  };
}

export function importAllData(backup: Partial<StudyHubBackup>): void {
  if (backup.theme) writeStorage(STORAGE_KEYS.THEME, backup.theme);
  if (backup.engineSettings) {
    writeStorage(STORAGE_KEYS.ENGINE_SETTINGS, {
      ...DEFAULT_ENGINE_SETTINGS,
      ...backup.engineSettings,
    });
  }
  if (backup.deTopicStatus) writeStorage(STORAGE_KEYS.DE_TOPIC_STATUS, backup.deTopicStatus);
  if (backup.deTopicNotes) writeStorage(STORAGE_KEYS.DE_TOPIC_NOTES, backup.deTopicNotes);
  if (backup.jdSkillsChecked) writeStorage(STORAGE_KEYS.JD_SKILLS_CHECKED, backup.jdSkillsChecked);
  if (backup.flashcardMastered) {
    writeStorage(STORAGE_KEYS.FLASHCARD_MASTERED, backup.flashcardMastered);
  }
  if (backup.leetcodeStatus) writeStorage(STORAGE_KEYS.LEETCODE_STATUS, backup.leetcodeStatus);
  if (backup.leetcodeCode) writeStorage(STORAGE_KEYS.LEETCODE_CODE, backup.leetcodeCode);
  if (backup.savedGames) writeStorage(STORAGE_KEYS.SAVED_GAMES, backup.savedGames);
  if (backup.tacticsSolved) writeStorage(STORAGE_KEYS.TACTICS_SOLVED, backup.tacticsSolved);
  if (typeof backup.coordBestScore === 'number') {
    writeStorage(STORAGE_KEYS.COORD_BEST_SCORE, backup.coordBestScore);
  }
}
