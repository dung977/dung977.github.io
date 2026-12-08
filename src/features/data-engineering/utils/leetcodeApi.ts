import { FALLBACK_PROBLEMS, type PracticeProblem } from '../data/leetcodeFallback';

const ALFA_API_BASE = 'https://alfa-leetcode-api.onrender.com';

interface AlfaProblemItem {
  questionFrontendId?: string;
  title?: string;
  titleSlug?: string;
  difficulty?: string;
  topicTags?: Array<{ name: string; slug: string }>;
  isPaidOnly?: boolean;
}

interface AlfaProblemDetail {
  questionId?: string;
  questionFrontendId?: string;
  questionTitle?: string;
  titleSlug?: string;
  difficulty?: string;
  question?: string; // HTML string
  topicTags?: Array<{ name: string }>;
}

function stripHtmlToPlainText(html: string): string {
  return html
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<li>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function fetchWithTimeout(url: string, timeoutMs = 4500): Promise<Response> {
  const controller = new AbortController();
  const id = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(id);
  }
}

export async function fetchLeetCodeProblemsWithFallback(): Promise<{
  problems: PracticeProblem[];
  source: 'live+local' | 'fallback';
  message: string;
}> {
  try {
    const resp = await fetchWithTimeout(`${ALFA_API_BASE}/problems?limit=25`, 4500);
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    const json = (await resp.json()) as { problemsetQuestionList?: AlfaProblemItem[] };
    const list = json.problemsetQuestionList ?? [];
    if (list.length === 0) {
      throw new Error('Empty API list');
    }

    const existingSlugs = new Set(FALLBACK_PROBLEMS.map((p) => p.slug));
    const liveExtras: PracticeProblem[] = [];

    for (const item of list) {
      if (!item.titleSlug || !item.title || item.isPaidOnly) continue;
      if (existingSlugs.has(item.titleSlug)) continue;

      const tags = (item.topicTags ?? []).map((t) => t.name);
      const isSql = tags.some((t) => t.toLowerCase() === 'database');
      const diff =
        item.difficulty === 'Easy' || item.difficulty === 'Medium' || item.difficulty === 'Hard'
          ? item.difficulty
          : 'Medium';

      liveExtras.push({
        id: `api-${item.titleSlug}`,
        frontendId: item.questionFrontendId ?? '—',
        slug: item.titleSlug,
        title: item.title,
        category: isSql ? 'SQL' : 'Python',
        difficulty: diff,
        tags: tags.length ? tags : isSql ? ['Database'] : ['Algorithms'],
        deRelevance: 'Bài tập đồng bộ trực tiếp từ Alfa LeetCode API.',
        statement:
          'Nhấn "Tải chi tiết đề bài" hoặc mở trực tiếp trên LeetCode để xem đầy đủ ví dụ và ràng buộc.',
        starterCode: isSql
          ? `-- Viết truy vấn SQL cho bài ${item.title}\nSELECT * FROM table_name;`
          : `# Giải thuật Python cho bài ${item.title}\ndef solve():\n    pass\n`,
        referenceSolution: 'Xem lời giải chi tiết trên LeetCode hoặc hỏi Gemini AI Tutor.',
        source: 'api',
      });
    }

    return {
      problems: [...FALLBACK_PROBLEMS, ...liveExtras],
      source: 'live+local',
      message: `Đã đồng bộ thêm ${liveExtras.length} bài từ Alfa LeetCode API (kết hợp bộ ${FALLBACK_PROBLEMS.length} bài DE chọn lọc).`,
    };
  } catch {
    return {
      problems: FALLBACK_PROBLEMS,
      source: 'fallback',
      message: `Alfa LeetCode API tạm thời không phản hồi/rate-limit — đang dùng bộ ${FALLBACK_PROBLEMS.length} bài SQL & Python DE cục bộ (hỗ trợ chạy SQL Sandbox).`,
    };
  }
}

export async function fetchProblemDetailFromAlfa(slug: string): Promise<string | null> {
  try {
    const resp = await fetchWithTimeout(`${ALFA_API_BASE}/select?titleSlug=${encodeURIComponent(slug)}`, 4500);
    if (!resp.ok) return null;
    const data = (await resp.json()) as AlfaProblemDetail;
    if (!data.question) return null;
    return stripHtmlToPlainText(data.question);
  } catch {
    return null;
  }
}
