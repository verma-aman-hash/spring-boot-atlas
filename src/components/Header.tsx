import React from 'react';
import { Compass, Menu, Moon, Search, ShieldCheck, Sun } from 'lucide-react';
import { ActiveView } from '../types/atlas';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onNavigate: (view: ActiveView) => void;
  masteredCount: number;
  totalLessons: number;
  onToggleMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
  onOpenSearch,
  onNavigate,
  masteredCount,
  totalLessons,
  onToggleMobileMenu,
}) => {
  const pct = Math.round((masteredCount / Math.max(1, totalLessons)) * 100);

  return (
    <header
      className="sticky top-0 z-30 h-14 px-4 border-b flex items-center justify-between gap-3 backdrop-blur-md"
      style={{
        backgroundColor: theme === 'dark' ? 'rgba(9, 13, 22, 0.88)' : 'rgba(248, 250, 252, 0.9)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="lg:hidden p-1.5 rounded-lg border cursor-pointer"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          aria-label="Toggle navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ type: 'overview' })}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shadow-sm"
            style={{
              background: 'linear-gradient(135deg, #10b981 0%, #0284c7 100%)',
              color: '#ffffff',
            }}
          >
            <Compass className="w-4.5 h-4.5" />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm sm:text-base tracking-tight" style={{ color: 'var(--text-primary)' }}>
                Spring Boot Atlas
              </span>
              <span
                className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold"
                style={{
                  backgroundColor: 'rgba(16, 185, 129, 0.14)',
                  color: 'var(--accent-spring)',
                }}
              >
                <ShieldCheck className="w-3 h-3" />
                Spring Security 6.x
              </span>
            </div>
          </div>
        </button>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search Trigger */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs cursor-pointer transition-colors hover:opacity-90"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Search filters, classes, interview Qs...</span>
          <span className="md:hidden">Search</span>
          <kbd
            className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] rounded border font-mono"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}
          >
            ⌘K
          </kbd>
        </button>

        {/* Mastery Progress Pill */}
        <div
          className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-lg border text-xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <span style={{ color: 'var(--text-muted)' }}>Readiness</span>
          <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${pct}%`, backgroundColor: 'var(--accent-spring)' }}
            />
          </div>
          <span className="font-semibold font-mono" style={{ color: 'var(--accent-spring)' }}>
            {masteredCount}/{totalLessons}
          </span>
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          className="p-2 rounded-lg border cursor-pointer transition-colors hover:opacity-80"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
