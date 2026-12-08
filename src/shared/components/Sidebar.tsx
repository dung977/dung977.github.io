import React from 'react';
import {
  LayoutDashboard,
  Crown,
  Database,
  Code2,
  Bot,
  Settings,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import type { ThemeMode, WorkspaceTab } from '../types';

interface SidebarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  aiOpen: boolean;
  onToggleAi: () => void;
  hasApiKey: boolean;
  onOpenSettings: () => void;
}

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  shortLabel: string;
  mobileLabel: string;
  icon: React.FC<{ className?: string }>;
  accent: string;
}> = [
  {
    id: 'dashboard',
    label: 'Tổng quan',
    shortLabel: 'Home',
    mobileLabel: 'Home',
    icon: LayoutDashboard,
    accent: 'text-primary',
  },
  {
    id: 'chess',
    label: 'Cờ vua (Arena & Academy)',
    shortLabel: 'Cờ vua',
    mobileLabel: 'Cờ vua',
    icon: Crown,
    accent: 'text-[#81B64C]',
  },
  {
    id: 'data-engineering',
    label: 'Data Engineering (VN)',
    shortLabel: 'DE Roadmap',
    mobileLabel: 'DE',
    icon: Database,
    accent: 'text-[#3B82F6]',
  },
  {
    id: 'leetcode',
    label: 'LeetCode & SQL Sandbox',
    shortLabel: 'SQL / Algo',
    mobileLabel: 'SQL/Code',
    icon: Code2,
    accent: 'text-[#F59E0B]',
  },
];

const BrandGlyph: React.FC = () => (
  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-strong bg-elevated">
    <div className="grid grid-cols-2 gap-[2px] w-3.5 h-3.5">
      <span className="bg-[#81B64C] rounded-[1px]" />
      <span className="bg-zinc-500/40 rounded-[1px]" />
      <span className="bg-zinc-500/40 rounded-[1px]" />
      <span className="bg-[#3B82F6] rounded-[1px]" />
    </div>
  </div>
);

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  theme,
  onToggleTheme,
  aiOpen,
  onToggleAi,
  hasApiKey,
  onOpenSettings,
}) => {
  return (
    <aside
      className={`hidden md:flex flex-col shrink-0 border-r border-subtle bg-surface transition-[width] duration-150 ${
        collapsed ? 'w-14' : 'w-60'
      }`}
    >
      {/* Workspace Header */}
      <div className="flex h-12 items-center justify-between border-b border-subtle px-3">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <BrandGlyph />
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-xs font-semibold tracking-tight text-primary truncate">
                StudyHub
              </div>
              <div className="text-[10px] text-muted truncate">Chess · Data Eng</div>
            </div>
          )}
        </div>
        {!collapsed && (
          <button
            onClick={onToggleCollapse}
            className="rounded p-1 text-muted hover:bg-hover hover:text-primary transition-colors"
            title="Thu gọn thanh bên"
          >
            <PanelLeftClose className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 space-y-1 p-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              title={collapsed ? item.label : undefined}
              className={`group flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                active
                  ? 'bg-elevated text-primary border border-strong'
                  : 'text-secondary border border-transparent hover:bg-hover hover:text-primary'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  active ? item.accent : 'text-muted group-hover:text-secondary'
                }`}
              />
              {!collapsed && <span className="truncate">{item.shortLabel}</span>}
            </button>
          );
        })}
      </nav>

      {/* Bottom Utilities */}
      <div className="border-t border-subtle p-2 space-y-1">
        <button
          onClick={onToggleAi}
          title={collapsed ? 'Gemini AI Tutor' : undefined}
          className={`flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-xs font-medium transition-colors border ${
            aiOpen
              ? 'border-[#3B82F6]/50 bg-[#3B82F6]/10 text-primary'
              : 'border-transparent text-secondary hover:bg-hover hover:text-primary'
          }`}
        >
          <div className="relative shrink-0">
            <Bot className={`h-4 w-4 ${aiOpen ? 'text-[#3B82F6]' : 'text-muted'}`} />
            <span
              className={`absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full ${
                hasApiKey ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
          </div>
          {!collapsed && <span className="flex-1 text-left truncate">AI Tutor</span>}
          {!collapsed && (
            <span className="text-[10px] font-mono-tabular text-muted">
              {hasApiKey ? 'BYOK' : 'Setup'}
            </span>
          )}
        </button>

        <button
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Chuyển sang Light Mode' : 'Chuyển sang Dark Mode'}
          className="flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-xs font-medium text-secondary hover:bg-hover hover:text-primary transition-colors"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 shrink-0 text-muted" />
          ) : (
            <Moon className="h-4 w-4 shrink-0 text-muted" />
          )}
          {!collapsed && (
            <span className="truncate">
              {theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
            </span>
          )}
        </button>

        <button
          onClick={onOpenSettings}
          title={collapsed ? 'Cài đặt' : undefined}
          className="flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-xs font-medium text-secondary hover:bg-hover hover:text-primary transition-colors"
        >
          <Settings className="h-4 w-4 shrink-0 text-muted" />
          {!collapsed && <span className="truncate">Cài đặt & Backup</span>}
        </button>

        {collapsed && (
          <button
            onClick={onToggleCollapse}
            title="Mở rộng thanh bên"
            className="flex w-full items-center justify-center rounded px-2.5 py-2 text-muted hover:bg-hover hover:text-primary transition-colors"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        )}
      </div>
    </aside>
  );
};

interface MobileHeaderProps {
  activeTab: WorkspaceTab;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export const MobileTopBar: React.FC<MobileHeaderProps> = ({
  activeTab,
  theme,
  onToggleTheme,
  onOpenSettings,
}) => {
  const activeItem = NAV_ITEMS.find((i) => i.id === activeTab) ?? NAV_ITEMS[0];
  return (
    <header className="flex md:hidden h-11 shrink-0 items-center justify-between border-b border-subtle bg-surface px-3">
      <div className="flex items-center gap-2 min-w-0">
        <BrandGlyph />
        <span className="text-xs font-semibold text-primary truncate">
          StudyHub · {activeItem.shortLabel}
        </span>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={onToggleTheme}
          className="rounded p-2 text-secondary hover:bg-hover hover:text-primary"
          aria-label="Đổi giao diện sáng/tối"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <button
          onClick={onOpenSettings}
          className="rounded p-2 text-secondary hover:bg-hover hover:text-primary"
          aria-label="Cài đặt"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};

interface MobileBottomNavProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  aiOpen: boolean;
  onToggleAi: () => void;
  hasApiKey: boolean;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  aiOpen,
  onToggleAi,
  hasApiKey,
}) => {
  return (
    <nav
      aria-label="Mobile Navigation"
      className="flex md:hidden shrink-0 items-stretch justify-around border-t border-subtle bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = !aiOpen && activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => {
              if (aiOpen) onToggleAi();
              onSelectTab(item.id);
            }}
            className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium transition-colors ${
              active ? 'text-primary' : 'text-muted'
            }`}
          >
            <Icon className={`h-4 w-4 ${active ? item.accent : 'text-muted'}`} />
            <span>{item.mobileLabel}</span>
          </button>
        );
      })}
      <button
        onClick={onToggleAi}
        className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium transition-colors ${
          aiOpen ? 'text-[#3B82F6]' : 'text-muted'
        }`}
      >
        <div className="relative">
          <Bot className={`h-4 w-4 ${aiOpen ? 'text-[#3B82F6]' : 'text-muted'}`} />
          <span
            className={`absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full ${
              hasApiKey ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
        </div>
        <span>AI Tutor</span>
      </button>
    </nav>
  );
};
