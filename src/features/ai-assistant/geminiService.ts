import type { ActiveWorkspaceContext, GeminiSettings } from '@/shared/types';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  contextTag?: string;
}

export function resolveModelName(settings: GeminiSettings): string {
  if (settings.model === 'custom' && settings.customModel.trim()) {
    return settings.customModel.trim();
  }
  return settings.model === 'custom' ? 'gemini-2.5-flash' : settings.model || 'gemini-2.5-flash';
}

export function buildContextSummaryTag(ctx: ActiveWorkspaceContext): string {
  switch (ctx.kind) {
    case 'chess':
      return ctx.lessonTitle
        ? `Chess · ${ctx.lessonTitle}`
        : `Chess · Eval ${ctx.evaluationText} · ${ctx.turn === 'w' ? 'Lượt Trắng' : 'Lượt Đen'}`;
    case 'data-engineering':
      return `DE · ${ctx.topicTitle}`;
    case 'leetcode':
      return `${ctx.category} #${ctx.problemId} · ${ctx.title}`;
    default:
      return 'StudyHub · Tổng quan';
  }
}

function serializeWorkspaceContext(ctx: ActiveWorkspaceContext): string {
  switch (ctx.kind) {
    case 'chess':
      return [
        '[ACTIVE WORKSPACE CONTEXT: CHESS]',
        `FEN: ${ctx.fen}`,
        `Turn: ${ctx.turn === 'w' ? 'White to move' : 'Black to move'}`,
        ctx.lastMoveSan ? `Last Move (SAN): ${ctx.lastMoveSan}` : null,
        `Stockfish Evaluation (White perspective): ${ctx.evaluationText}`,
        ctx.bestMoveUci ? `Stockfish Best Move (UCI): ${ctx.bestMoveUci}` : null,
        ctx.pvLine ? `Principal Variation (SAN): ${ctx.pvLine}` : null,
        ctx.pgn ? `Recent PGN: ${ctx.pgn}` : null,
        ctx.lessonTitle ? `Academy Lesson: ${ctx.lessonTitle}` : null,
        ctx.lessonSummary ? `Lesson Summary: ${ctx.lessonSummary}` : null,
      ]
        .filter(Boolean)
        .join('\n');

    case 'data-engineering':
      return [
        '[ACTIVE WORKSPACE CONTEXT: DATA ENGINEERING (VIETNAM INTERN ROADMAP)]',
        `Module: ${ctx.moduleTitle}`,
        `Topic: ${ctx.topicTitle}`,
        `Summary: ${ctx.topicSummary}`,
        ctx.userNotes ? `User Notes:\n${ctx.userNotes}` : null,
      ]
        .filter(Boolean)
        .join('\n');

    case 'leetcode':
      return [
        '[ACTIVE WORKSPACE CONTEXT: LEETCODE / SQL PRACTICE]',
        `Problem: #${ctx.problemId} ${ctx.title} (${ctx.category} | ${ctx.difficulty})`,
        `Statement:\n${ctx.statement}`,
        `User Scratchpad Code:\n\`\`\`${ctx.category === 'SQL' ? 'sql' : 'python'}\n${ctx.userCode}\n\`\`\``,
      ].join('\n');

    default:
      return '[ACTIVE WORKSPACE CONTEXT: DASHBOARD]';
  }
}

function buildSystemInstruction(hintMode: boolean): string {
  return [
    'Bạn là trợ lý học tập chuyên sâu (Dual-Domain Mentor) tích hợp trong ứng dụng StudyHub.',
    'PHẠM VI NGHIÊM NGẶT: Bạn CHỈ hỗ trợ 2 lĩnh vực:',
    '1) Cờ vua (Chess): phân tích thế cờ theo FEN/PGN/Stockfish eval, giải thích sai lầm (Inaccuracy/Mistake/Blunder), kế hoạch khai cuộc, trung cuộc, chiến thuật và tàn cuộc.',
    '2) Data Engineering, SQL & LeetCode (định hướng thực tập/Fresher tại thị trường Việt Nam): SQL optimization, Window Functions, Python ETL/Polars/Pandas, Data Modeling (Star Schema, SCD, Medallion), Airflow, dbt, Spark, Kafka, Docker, Cloud, LeetCode SQL/Python và phỏng vấn giả lập (Mock Interview).',
    'Nếu người dùng hỏi chủ đề hoàn toàn ngoài 2 lĩnh vực trên (ví dụ viết thơ tình, tin tức giải trí, y tế...), hãy từ chối lịch sự trong 1-2 câu và nhắc rằng bạn chỉ chuyên sâu về Cờ vua và Data Engineering / LeetCode.',
    'NGÔN NGỮ & PHONG CÁCH: Trả lời bằng tiếng Việt rõ ràng, súc tích, thực chiến; giữ nguyên thuật ngữ tiếng Anh chuyên ngành chuẩn (Best/Blunder, Outpost, Window Function, CTE, Partition Pruning, Star Schema, SCD Type 2, Shuffle...).',
    'LUÔN dựa vào [ACTIVE WORKSPACE CONTEXT] được đính kèm (nếu có) để phân tích chính xác thế cờ hoặc đoạn code hiện tại của người dùng mà không bịa nước đi phi pháp.',
    hintMode
      ? 'CHẾ ĐỘ GỢI Ý (HINT MODE ĐANG BẬT): Khi người dùng hỏi giải bài LeetCode/SQL hoặc tìm nước cờ, ưu tiên đưa ra gợi ý từng bước và đặt câu hỏi dẫn dắt thay vì đưa ngay lời giải hoàn chỉnh, trừ khi người dùng yêu cầu rõ "cho đáp án đầy đủ".'
      : 'CHẾ ĐỘ ĐẦY ĐỦ: Bạn có thể phân tích trực tiếp và đưa lời giải/code tối ưu kèm giải thích.',
  ].join('\n');
}

export async function sendGeminiChat(params: {
  settings: GeminiSettings;
  history: ChatMessage[];
  userMessage: string;
  context: ActiveWorkspaceContext;
  attachContext: boolean;
}): Promise<string> {
  const apiKey = params.settings.apiKey.trim();
  if (!apiKey) {
    throw new Error('Chưa cấu hình Gemini API Key. Vui lòng nhập key trong phần Cài đặt.');
  }

  const model = resolveModelName(params.settings);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const recentHistory = params.history.slice(-10).map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.text }],
  }));

  const currentUserText = params.attachContext
    ? `${serializeWorkspaceContext(params.context)}\n\nCâu hỏi của người dùng:\n${params.userMessage}`
    : params.userMessage;

  const body = {
    system_instruction: {
      parts: [{ text: buildSystemInstruction(params.settings.hintMode) }],
    },
    contents: [
      ...recentHistory,
      {
        role: 'user',
        parts: [{ text: currentUserText }],
      },
    ],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 1600,
    },
  };

  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    let errDetail = `HTTP ${resp.status}`;
    try {
      const errJson = (await resp.json()) as { error?: { message?: string } };
      if (errJson.error?.message) errDetail = errJson.error.message;
    } catch {
      // ignore
    }
    throw new Error(`Gemini API lỗi (${model}): ${errDetail}`);
  }

  const data = (await resp.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? '')
    .join('')
    .trim();

  if (!text) {
    throw new Error('Gemini API không trả về nội dung văn bản.');
  }

  return text;
}
