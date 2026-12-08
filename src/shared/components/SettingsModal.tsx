import React, { useRef, useState } from 'react';
import {
  X,
  KeyRound,
  Cpu,
  HardDriveDownload,
  Eye,
  EyeOff,
  Trash2,
  Download,
  Upload,
  Check,
  AlertCircle,
  RotateCcw,
  Smartphone,
  Copy,
} from 'lucide-react';
import type { EngineSettings, GeminiSettings } from '../types';
import {
  DEFAULT_ENGINE_SETTINGS,
  exportAllData,
  importAllData,
} from '../storage';
import { DEFAULT_STOCKFISH_URL, stockfishEngine } from '@/features/chess/engine/stockfishService';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  geminiSettings: GeminiSettings;
  onUpdateGemini: (next: GeminiSettings) => void;
  engineSettings: EngineSettings;
  onUpdateEngine: (next: EngineSettings) => void;
  onDataImported: () => void;
}

const GEMINI_MODELS = [
  { value: 'gemini-2.5-flash', label: 'gemini-2.5-flash (Nhanh, mặc định)' },
  { value: 'gemini-2.5-pro', label: 'gemini-2.5-pro (Phân tích sâu)' },
  { value: 'gemini-2.0-flash', label: 'gemini-2.0-flash (Ổn định)' },
  { value: 'custom', label: 'Tùy chỉnh (Nhập tên model...)' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  geminiSettings,
  onUpdateGemini,
  engineSettings,
  onUpdateEngine,
  onDataImported,
}) => {
  const [tab, setTab] = useState<'gemini' | 'engine' | 'backup'>('gemini');
  const [showKey, setShowKey] = useState(false);
  const [engineTestState, setEngineTestState] = useState<{
    status: 'idle' | 'testing' | 'ok' | 'error';
    message: string;
  }>({ status: 'idle', message: '' });
  const [backupNotice, setBackupNotice] = useState<{
    type: 'ok' | 'error';
    text: string;
  } | null>(null);
  const [urlCopied, setUrlCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const currentOrigin =
    typeof window !== 'undefined' ? window.location.origin : '';
  const isLoopbackHost =
    typeof window !== 'undefined' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

  const handleCopyOrigin = () => {
    if (!currentOrigin) return;
    navigator.clipboard?.writeText(currentOrigin).catch(() => {});
    setUrlCopied(true);
    window.setTimeout(() => setUrlCopied(false), 1500);
  };

  const handleTestEngine = async () => {
    setEngineTestState({ status: 'testing', message: 'Đang khởi tạo Stockfish Worker...' });
    try {
      await stockfishEngine.init(engineSettings.customWorkerUrl || DEFAULT_STOCKFISH_URL);
      const st = stockfishEngine.getStatus();
      setEngineTestState({
        status: 'ok',
        message: `Sẵn sàng: ${st.name}`,
      });
    } catch (err) {
      setEngineTestState({
        status: 'error',
        message: err instanceof Error ? err.message : 'Không thể kết nối Stockfish Worker.',
      });
    }
  };

  const handleExport = () => {
    const data = exportAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studyhub-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice({ type: 'ok', text: 'Đã xuất file JSON sao lưu thành công (không kèm API Key).' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('File JSON không hợp lệ.');
      }
      importAllData(parsed);
      onDataImported();
      setBackupNotice({ type: 'ok', text: 'Đã khôi phục dữ liệu học tập và lịch sử ván cờ.' });
    } catch (err) {
      setBackupNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Lỗi đọc file sao lưu.',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
      <div className="w-full max-w-xl rounded-lg border border-strong bg-surface shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-subtle px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-primary">Cài đặt hệ thống</h2>
            <p className="text-xs text-muted">Lưu trữ hoàn toàn cục bộ trên trình duyệt (localStorage)</p>
          </div>
          <button
            onClick={onClose}
            className="rounded p-1.5 text-secondary hover:bg-hover hover:text-primary transition-colors"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="flex border-b border-subtle bg-elevated px-3 pt-2 gap-1">
          {[
            { id: 'gemini' as const, label: 'Gemini AI (BYOK)', icon: KeyRound },
            { id: 'engine' as const, label: 'Stockfish & Bàn cờ', icon: Cpu },
            { id: 'backup' as const, label: 'Sao lưu & LAN', icon: HardDriveDownload },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t border-b-2 transition-colors ${
                  active
                    ? 'border-[#81B64C] text-primary bg-surface'
                    : 'border-transparent text-secondary hover:text-primary'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {tab === 'gemini' && (
            <>
              <div>
                <label className="block text-xs font-medium text-primary mb-1.5">
                  Gemini API Key (Google AI Studio)
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={geminiSettings.apiKey}
                      onChange={(e) =>
                        onUpdateGemini({ ...geminiSettings, apiKey: e.target.value })
                      }
                      placeholder="AIzaSy..."
                      className="w-full rounded border border-strong bg-base px-3 py-2 pr-9 text-xs font-mono-tabular text-primary placeholder:text-muted focus:border-[#3B82F6] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey((s) => !s)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-primary"
                      aria-label="Hiện/ẩn API key"
                    >
                      {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  {geminiSettings.apiKey && (
                    <button
                      type="button"
                      onClick={() => onUpdateGemini({ ...geminiSettings, apiKey: '' })}
                      className="flex items-center gap-1 rounded border border-strong px-2.5 py-2 text-xs text-red-400 hover:bg-red-500/10"
                      title="Xóa API Key"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Xóa
                    </button>
                  )}
                </div>
                <p className="mt-1.5 text-[11px] text-muted leading-relaxed">
                  Key chỉ được lưu trong <code className="font-mono-tabular">localStorage</code> và gửi trực tiếp từ trình duyệt tới Google Generative Language API. Không đi qua server trung gian.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-primary mb-1.5">
                    Chọn Model
                  </label>
                  <select
                    value={geminiSettings.model}
                    onChange={(e) =>
                      onUpdateGemini({ ...geminiSettings, model: e.target.value })
                    }
                    className="w-full rounded border border-strong bg-base px-3 py-2 text-xs text-primary focus:border-[#3B82F6] focus:outline-none"
                  >
                    {GEMINI_MODELS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                {geminiSettings.model === 'custom' && (
                  <div>
                    <label className="block text-xs font-medium text-primary mb-1.5">
                      Tên Model tùy chỉnh
                    </label>
                    <input
                      type="text"
                      value={geminiSettings.customModel}
                      onChange={(e) =>
                        onUpdateGemini({ ...geminiSettings, customModel: e.target.value })
                      }
                      placeholder="vd: gemini-2.5-flash-lite"
                      className="w-full rounded border border-strong bg-base px-3 py-2 text-xs font-mono-tabular text-primary placeholder:text-muted focus:border-[#3B82F6] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <label className="flex items-start gap-2.5 rounded border border-subtle bg-elevated p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={geminiSettings.hintMode}
                  onChange={(e) =>
                    onUpdateGemini({ ...geminiSettings, hintMode: e.target.checked })
                  }
                  className="mt-0.5 accent-[#3B82F6]"
                />
                <div>
                  <div className="text-xs font-medium text-primary">Chế độ Gợi ý (Hint Mode)</div>
                  <div className="text-[11px] text-secondary mt-0.5">
                    Khi hỏi về bài LeetCode/SQL hoặc thế cờ, AI ưu tiên gợi ý hướng tư duy từng bước thay vì đưa thẳng đáp án hoàn chỉnh.
                  </div>
                </div>
              </label>
            </>
          )}

          {tab === 'engine' && (
            <>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-primary">
                    Stockfish WASM / JS Worker URL (Tùy chọn)
                  </label>
                  {engineSettings.customWorkerUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateEngine({ ...engineSettings, customWorkerUrl: '' })
                      }
                      className="flex items-center gap-1 text-[11px] text-secondary hover:text-primary"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Dùng bản mặc định
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={engineSettings.customWorkerUrl}
                    onChange={(e) =>
                      onUpdateEngine({ ...engineSettings, customWorkerUrl: e.target.value })
                    }
                    placeholder={DEFAULT_STOCKFISH_URL}
                    className="flex-1 rounded border border-strong bg-base px-3 py-2 text-xs font-mono-tabular text-primary placeholder:text-muted focus:border-[#81B64C] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleTestEngine}
                    disabled={engineTestState.status === 'testing'}
                    className="rounded border border-strong bg-elevated px-3 py-2 text-xs font-medium text-primary hover:bg-hover disabled:opacity-50"
                  >
                    Kiểm tra
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] text-muted">
                  Để trống để dùng <strong>Stockfish 17.1 Lite Single-Threaded WASM</strong> tích hợp sẵn trong <code className="font-mono-tabular">public/stockfish/</code> (chạy offline qua Web Worker, không cần SharedArrayBuffer).
                </p>
                {engineTestState.status !== 'idle' && (
                  <div
                    className={`mt-2 flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs ${
                      engineTestState.status === 'ok'
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                        : engineTestState.status === 'error'
                        ? 'border-red-500/30 bg-red-500/10 text-red-400'
                        : 'border-subtle bg-elevated text-secondary'
                    }`}
                  >
                    {engineTestState.status === 'ok' ? (
                      <Check className="h-3.5 w-3.5 shrink-0" />
                    ) : engineTestState.status === 'error' ? (
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    ) : null}
                    <span>{engineTestState.message}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-primary mb-2">
                  Màu bàn cờ
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'tournament' as const, label: 'Tournament Green', light: '#EEEED2', dark: '#769656' },
                    { id: 'walnut' as const, label: 'Classic Walnut', light: '#F0D9B5', dark: '#B58863' },
                    { id: 'slate' as const, label: 'Minimal Slate', light: '#DEE3E6', dark: '#6E7F91' },
                  ].map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => onUpdateEngine({ ...engineSettings, boardTheme: theme.id })}
                      className={`flex items-center gap-2 rounded border p-2 text-left transition-colors ${
                        engineSettings.boardTheme === theme.id
                          ? 'border-[#81B64C] bg-[#81B64C]/10'
                          : 'border-subtle bg-elevated hover:border-strong'
                      }`}
                    >
                      <div className="grid grid-cols-2 w-6 h-6 rounded-sm overflow-hidden shrink-0 border border-black/20">
                        <span style={{ background: theme.light }} />
                        <span style={{ background: theme.dark }} />
                        <span style={{ background: theme.dark }} />
                        <span style={{ background: theme.light }} />
                      </div>
                      <span className="text-[11px] font-medium text-primary truncate">
                        {theme.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { key: 'soundEnabled' as const, label: 'Âm thanh đi quân / chiếu' },
                  { key: 'showCoordinates' as const, label: 'Hiển thị tọa độ a-h, 1-8' },
                  { key: 'showBestMoveArrow' as const, label: 'Mũi tên Best Move (Phân tích)' },
                  { key: 'autoFlipLocal' as const, label: 'Tự xoay bàn cờ ở chế độ 1 vs 1' },
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className="flex items-center gap-2 rounded border border-subtle bg-elevated px-3 py-2 text-xs text-primary cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={engineSettings[opt.key]}
                      onChange={(e) =>
                        onUpdateEngine({ ...engineSettings, [opt.key]: e.target.checked })
                      }
                      className="accent-[#81B64C]"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onUpdateEngine(DEFAULT_ENGINE_SETTINGS)}
                className="text-xs text-muted hover:text-primary underline underline-offset-2"
              >
                Khôi phục cài đặt bàn cờ mặc định
              </button>
            </>
          )}

          {tab === 'backup' && (
            <div className="space-y-4">
              {/* Mobile LAN Access Box */}
              <div className="rounded border border-subtle bg-elevated p-3.5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                  <Smartphone className="h-4 w-4 text-[#81B64C] shrink-0" />
                  Truy cập từ điện thoại (LAN / cùng Wi-Fi)
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 min-w-0 rounded border border-strong bg-base px-2.5 py-1.5 text-xs font-mono-tabular text-primary truncate">
                    {currentOrigin || 'http://<LAN-IP>:5173'}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyOrigin}
                    className="shrink-0 flex items-center gap-1 rounded border border-strong bg-surface px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-hover"
                  >
                    {urlCopied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {urlCopied ? 'Đã copy' : 'Copy'}
                  </button>
                </div>
                <p className="text-[11px] text-secondary leading-relaxed">
                  {isLoopbackHost
                    ? 'Bạn đang mở bằng địa chỉ nội bộ máy tính. Để mở trên điện thoại cùng Wi-Fi, hãy dùng địa chỉ Network (dạng http://192.168.x.x:5173 hoặc :4173) hiển thị trong cửa sổ terminal khi chạy npm run dev / npm run preview.'
                    : 'Mở đúng địa chỉ LAN phía trên trên trình duyệt điện thoại cùng mạng Wi-Fi để học và đánh cờ trực tiếp.'}
                </p>
                <p className="text-[11px] text-muted leading-relaxed">
                  Lưu ý: Dữ liệu học tập, ván cờ và ghi chú được lưu riêng trong <code className="font-mono-tabular">localStorage</code> trên từng thiết bị. Dùng chức năng Xuất / Nhập file JSON bên dưới để đồng bộ giữa máy tính và điện thoại.
                </p>
              </div>

              <p className="text-xs text-secondary leading-relaxed">
                Xuất toàn bộ tiến độ lộ trình Data Engineering, ghi chú cá nhân, bài LeetCode/SQL đã làm, thẻ Flashcard và lịch sử ván cờ ra tệp JSON để sao lưu hoặc chuyển sang thiết bị khác.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleExport}
                  className="flex items-center justify-center gap-2 rounded border border-strong bg-elevated px-4 py-2.5 text-xs font-medium text-primary hover:bg-hover transition-colors"
                >
                  <Download className="h-4 w-4 text-[#81B64C]" />
                  Xuất file sao lưu (.json)
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center justify-center gap-2 rounded border border-strong bg-elevated px-4 py-2.5 text-xs font-medium text-primary hover:bg-hover transition-colors"
                >
                  <Upload className="h-4 w-4 text-[#3B82F6]" />
                  Nhập file sao lưu (.json)
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={handleImportFile}
                />
              </div>

              {backupNotice && (
                <div
                  className={`rounded border px-3 py-2 text-xs flex items-center gap-2 ${
                    backupNotice.type === 'ok'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                      : 'border-red-500/30 bg-red-500/10 text-red-400'
                  }`}
                >
                  {backupNotice.type === 'ok' ? (
                    <Check className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{backupNotice.text}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-subtle px-5 py-3 bg-elevated">
          <button
            onClick={onClose}
            className="rounded bg-[#81B64C] px-4 py-1.5 text-xs font-semibold text-[#0F1115] hover:bg-[#73A640] transition-colors"
          >
            Hoàn tất
          </button>
        </div>
      </div>
    </div>
  );
};
