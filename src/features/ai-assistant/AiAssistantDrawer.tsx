import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Send,
  Settings,
  Trash2,
  Bot,
  AlertCircle,
  Paperclip,
  Loader2,
} from 'lucide-react';
import type { ActiveWorkspaceContext, GeminiSettings } from '@/shared/types';
import {
  buildContextSummaryTag,
  resolveModelName,
  sendGeminiChat,
  type ChatMessage,
} from './geminiService';

interface AiAssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  settings: GeminiSettings;
  onOpenSettings: () => void;
  activeContext: ActiveWorkspaceContext;
  pendingPrompt: { id: number; prompt: string } | null;
  onClearPendingPrompt: () => void;
}

/**
 * Lightweight markdown formatter for AI responses (code blocks, inline code, bold, lists)
 */
const SimpleMarkdown: React.FC<{ text: string }> = ({ text }) => {
  const blocks = text.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-2 text-xs leading-relaxed">
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3);
          const firstNewline = inner.indexOf('\n');
          const code = firstNewline >= 0 ? inner.slice(firstNewline + 1) : inner;
          return (
            <pre
              key={bIdx}
              className="rounded border border-subtle bg-base p-2.5 overflow-x-auto font-mono-tabular text-[11px] text-primary"
            >
              <code>{code.trim()}</code>
            </pre>
          );
        }

        const lines = block.split('\n').filter((l) => l.trim().length > 0);
        return (
          <div key={bIdx} className="space-y-1">
            {lines.map((line, lIdx) => {
              const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
              return (
                <p key={lIdx} className="whitespace-pre-wrap">
                  {parts.map((part, pIdx) => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                      return (
                        <strong key={pIdx} className="font-semibold text-primary">
                          {part.slice(2, -2)}
                        </strong>
                      );
                    }
                    if (part.startsWith('`') && part.endsWith('`')) {
                      return (
                        <code
                          key={pIdx}
                          className="rounded bg-base border border-subtle px-1 py-0.2 font-mono-tabular text-[11px] text-primary"
                        >
                          {part.slice(1, -1)}
                        </code>
                      );
                    }
                    return <React.Fragment key={pIdx}>{part}</React.Fragment>;
                  })}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  open,
  onClose,
  settings,
  onOpenSettings,
  activeContext,
  pendingPrompt,
  onClearPendingPrompt,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [attachContext, setAttachContext] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const contextTag = buildContextSummaryTag(activeContext);
  const modelName = resolveModelName(settings);
  const hasKey = Boolean(settings.apiKey.trim());

  const quickPrompts = (() => {
    switch (activeContext.kind) {
      case 'chess':
        return [
          'Tại sao nước đi gần nhất tốt hay sai?',
          'Kế hoạch tiếp theo trong thế cờ này là gì?',
          'Phân tích cấu trúc tốt & điểm yếu 2 bên',
        ];
      case 'data-engineering':
        return [
          'Giải thích dễ hiểu kèm ví dụ thực tế VN',
          'Đặt 3 câu hỏi phỏng vấn cho chủ đề này',
          'Bắt đầu Mock Interview Intern DE (từng câu một)',
        ];
      case 'leetcode':
        return [
          'Gợi ý hướng giải từng bước (Hint)',
          'Review đoạn code hiện tại & chỉ ra edge case',
          'Tối ưu hiệu năng / Execution Plan',
        ];
      default:
        return [
          'Lên kế hoạch ôn tập DE Intern VN 4 tuần',
          'Cách luyện tàn cuộc cờ vua hiệu quả cho 1200 Elo',
        ];
    }
  })();

  const submitPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    if (!hasKey) {
      setError('Vui lòng nhập Gemini API Key trong Cài đặt trước khi gửi câu hỏi.');
      return;
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      contextTag: attachContext ? contextTag : undefined,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const reply = await sendGeminiChat({
        settings,
        history: messages,
        userMessage: trimmed,
        context: activeContext,
        attachContext,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: reply,
          timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi kết nối Gemini API.');
    } finally {
      setLoading(false);
    }
  };

  // Auto-run prompt dispatched from workspace "Hỏi AI" buttons
  useEffect(() => {
    if (open && pendingPrompt) {
      const text = pendingPrompt.prompt;
      onClearPendingPrompt();
      if (hasKey) {
        submitPrompt(text);
      } else {
        setInput(text);
        setError('Đã đính kèm ngữ cảnh sẵn. Hãy nhập Gemini API Key trong Cài đặt để gửi câu hỏi.');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, pendingPrompt]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (!open) return null;

  return (
    <aside className="fixed inset-0 z-50 h-[100dvh] w-full md:inset-y-0 md:left-auto md:right-0 md:w-[400px] lg:static lg:h-auto lg:w-[370px] xl:w-[400px] shrink-0 flex flex-col md:border-l border-subtle bg-surface shadow-2xl lg:shadow-none">
      {/* Mobile Slide-Up Sheet Handle */}
      <div className="flex md:hidden justify-center pt-2 pb-0.5 shrink-0">
        <div className="h-1 w-10 rounded-full bg-zinc-500/40" />
      </div>

      {/* Header */}
      <div className="flex h-12 items-center justify-between border-b border-subtle px-3.5 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Bot className="h-4 w-4 text-[#3B82F6] shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-primary truncate">
              Gemini Study Mentor
            </div>
            <div className="text-[10px] font-mono-tabular text-muted truncate">
              {modelName} · {settings.hintMode ? 'Hint Mode' : 'Full Mode'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              setMessages([]);
              setError(null);
            }}
            className="rounded p-1.5 text-muted hover:bg-hover hover:text-primary"
            title="Xóa hội thoại"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onOpenSettings}
            className="rounded p-1.5 text-muted hover:bg-hover hover:text-primary"
            title="Cấu hình Gemini API Key & Model"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onClose}
            className="rounded p-1.5 text-muted hover:bg-hover hover:text-primary"
            title="Đóng bảng AI"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Live Workspace Context Bar */}
      <div className="border-b border-subtle bg-elevated px-3.5 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0 text-[11px]">
          <Paperclip className="h-3 w-3 text-[#3B82F6] shrink-0" />
          <span className="text-primary font-medium truncate" title={contextTag}>
            {contextTag}
          </span>
        </div>
        <label className="flex items-center gap-1 text-[10px] text-secondary shrink-0 cursor-pointer">
          <input
            type="checkbox"
            checked={attachContext}
            onChange={(e) => setAttachContext(e.target.checked)}
            className="accent-[#3B82F6]"
          />
          Tự động gửi
        </label>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {!hasKey && (
          <div className="rounded border border-amber-500/35 bg-amber-500/10 p-3 space-y-2 text-xs">
            <div className="font-semibold text-amber-400">Cần nhập Gemini API Key (BYOK)</div>
            <p className="text-secondary leading-relaxed">
              API Key của bạn được lưu cục bộ trong <code className="font-mono-tabular">localStorage</code> và gọi trực tiếp đến Google Gemini API.
            </p>
            <button
              onClick={onOpenSettings}
              className="rounded bg-amber-500/20 border border-amber-500/40 px-2.5 py-1 text-[11px] font-medium text-amber-300 hover:bg-amber-500/30"
            >
              Mở Cài đặt nhập API Key
            </button>
          </div>
        )}

        {messages.length === 0 && (
          <div className="space-y-3 pt-2">
            <div className="text-xs text-secondary leading-relaxed">
              Trợ lý chuyên sâu cho <strong>Cờ vua</strong> & <strong>Data Engineering / SQL / LeetCode</strong>. Ngữ cảnh bàn cờ (FEN/PGN/Eval) hoặc bài học/code của bạn sẽ tự động đính kèm khi hỏi.
            </div>
            <div className="space-y-1.5">
              <div className="text-[10px] uppercase tracking-wider text-muted">
                Gợi ý nhanh cho màn hình hiện tại
              </div>
              {quickPrompts.map((q) => (
                <button
                  key={q}
                  onClick={() => submitPrompt(q)}
                  className="w-full rounded border border-subtle bg-elevated px-3 py-2 text-left text-xs text-primary hover:border-[#3B82F6]/50 hover:bg-hover transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[92%] rounded-md border px-3 py-2.5 ${
                msg.role === 'user'
                  ? 'border-[#3B82F6]/40 bg-[#3B82F6]/15 text-primary'
                  : 'border-subtle bg-elevated text-secondary'
              }`}
            >
              {msg.contextTag && (
                <div className="mb-1 text-[10px] font-mono-tabular text-[#3B82F6] truncate">
                  [{msg.contextTag}]
                </div>
              )}
              {msg.role === 'user' ? (
                <div className="text-xs whitespace-pre-wrap leading-relaxed">{msg.text}</div>
              ) : (
                <SimpleMarkdown text={msg.text} />
              )}
            </div>
            <span className="mt-1 text-[10px] font-mono-tabular text-muted">{msg.timestamp}</span>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 rounded border border-subtle bg-elevated px-3 py-2 text-xs text-secondary w-fit">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#3B82F6]" />
            Đang phân tích ngữ cảnh...
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded border border-red-500/35 bg-red-500/10 p-2.5 text-xs text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitPrompt(input);
        }}
        className="border-t border-subtle p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] bg-elevated/40 shrink-0"
      >
        <div className="flex items-end gap-2">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submitPrompt(input);
              }
            }}
            placeholder="Hỏi về thế cờ, SQL, hoặc lộ trình DE... (Enter để gửi)"
            className="flex-1 resize-none rounded border border-strong bg-base px-2.5 py-2 text-xs text-primary placeholder:text-muted focus:border-[#3B82F6] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-[#3B82F6] text-white hover:bg-[#2563EB] disabled:opacity-40 transition-colors"
            aria-label="Gửi"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </form>
    </aside>
  );
};
