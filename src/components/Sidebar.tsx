import React from 'react';
import {
  Activity,
  Award,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Cpu,
  Database,
  Layers,
  Lock,
  Map as MapIcon,
  Network,
  Sparkles,
} from 'lucide-react';
import { ActiveView, Lesson, MasteryStatus } from '../types/atlas';

interface SidebarProps {
  lessons: Lesson[];
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  masteryMap: Record<string, MasteryStatus>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function StatusIcon({ status }: { status: MasteryStatus }) {
  switch (status) {
    case 'mastered':
      return <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-spring)' }} />;
    case 'practicing':
      return <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-purple)' }} />;
    case 'learning':
      return <Clock className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-flow)' }} />;
    default:
      return <Circle className="w-4 h-4 shrink-0 opacity-40" style={{ color: 'var(--text-muted)' }} />;
  }
}

const UPCOMING_TRACKS = [
  { name: 'Spring Core, IoC & AOP Proxies', icon: Cpu },
  { name: 'Spring Data JPA & Transactions', icon: Database },
  { name: 'Spring Web, Resilience & Caching', icon: Network },
  { name: 'Observability, Actuator & Testing', icon: Layers },
];

export const Sidebar: React.FC<SidebarProps> = ({
  lessons,
  activeView,
  onNavigate,
  masteryMap,
  mobileOpen,
  onCloseMobile,
}) => {
  const go = (view: ActiveView) => {
    onNavigate(view);
    onCloseMobile();
  };

  const isSelected = (view: ActiveView) => {
    if (view.type !== activeView.type) return false;
    if (view.type === 'lesson' && activeView.type === 'lesson') {
      return view.lessonId === activeView.lessonId;
    }
    return true;
  };

  const content = (
    <div className="h-full flex flex-col overflow-y-auto p-3 space-y-5">
      {/* Atlas Home */}
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => go({ type: 'overview' })}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors border"
          style={{
            backgroundColor: isSelected({ type: 'overview' })
              ? 'rgba(16, 185, 129, 0.12)'
              : 'transparent',
            borderColor: isSelected({ type: 'overview' })
              ? 'rgba(16, 185, 129, 0.35)'
              : 'transparent',
            color: isSelected({ type: 'overview' })
              ? 'var(--accent-spring)'
              : 'var(--text-secondary)',
          }}
        >
          <MapIcon className="w-4 h-4 shrink-0" />
          <span>Track Atlas & Learning Map</span>
        </button>
      </div>

      {/* Track 1: Spring Security */}
      <div className="space-y-1.5">
        <div className="px-3 flex items-center justify-between">
          <span
            className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5"
            style={{ color: 'var(--text-muted)' }}
          >
            <BookOpen className="w-3.5 h-3.5" style={{ color: 'var(--accent-spring)' }} />
            Track 1 · Spring Security
          </span>
          <span
            className="text-[10px] font-mono px-1.5 py-0.5 rounded"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--accent-spring)' }}
          >
            Active
          </span>
        </div>

        <nav className="space-y-1">
          {lessons.map((lesson) => {
            const selected = isSelected({ type: 'lesson', lessonId: lesson.id });
            const status = masteryMap[lesson.id] ?? 'not_started';
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => go({ type: 'lesson', lessonId: lesson.id })}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-[13px] cursor-pointer transition-colors border"
                style={{
                  backgroundColor: selected ? 'var(--bg-elevated)' : 'transparent',
                  borderColor: selected ? 'var(--border-strong)' : 'transparent',
                  color: selected ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontWeight: selected ? 600 : 400,
                }}
              >
                <StatusIcon status={status} />
                <span className="truncate">{lesson.shortTitle}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Interactive Labs */}
      <div className="space-y-1.5">
        <div
          className="px-3 text-[11px] font-bold uppercase tracking-wider"
          style={{ color: 'var(--text-muted)' }}
        >
          Hands-On & Interview Labs
        </div>

        <button
          type="button"
          onClick={() => go({ type: 'simulator' })}
          className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors border"
          style={{
            backgroundColor: isSelected({ type: 'simulator' })
              ? 'rgba(56, 189, 248, 0.12)'
              : 'transparent',
            borderColor: isSelected({ type: 'simulator' })
              ? 'rgba(56, 189, 248, 0.35)'
              : 'transparent',
            color: isSelected({ type: 'simulator' })
              ? 'var(--accent-flow)'
              : 'var(--text-secondary)',
          }}
        >
          <span className="flex items-center gap-2.5">
            <Activity className="w-4 h-4 shrink-0" />
            <span>Request Flow Simulator</span>
          </span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded font-semibold"
            style={{ backgroundColor: 'rgba(56, 189, 248, 0.16)', color: 'var(--accent-flow)' }}
          >
            Lab
          </span>
        </button>

        <button
          type="button"
          onClick={() => go({ type: 'interview' })}
          className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors border"
          style={{
            backgroundColor: isSelected({ type: 'interview' })
              ? 'rgba(168, 85, 247, 0.12)'
              : 'transparent',
            borderColor: isSelected({ type: 'interview' })
              ? 'rgba(168, 85, 247, 0.35)'
              : 'transparent',
            color: isSelected({ type: 'interview' })
              ? 'var(--accent-purple)'
              : 'var(--text-secondary)',
          }}
        >
          <span className="flex items-center gap-2.5">
            <Award className="w-4 h-4 shrink-0" />
            <span>Senior Interview Drill</span>
          </span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded font-semibold"
            style={{ backgroundColor: 'rgba(168, 85, 247, 0.16)', color: 'var(--accent-purple)' }}
          >
            Prep
          </span>
        </button>
      </div>

      {/* Upcoming Spring Boot Atlas Tracks */}
      <div className="space-y-1.5 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <div
          className="px-3 text-[11px] font-bold uppercase tracking-wider"
          style={{ color: 'var(--text-muted)' }}
        >
          Roadmap · Next Tracks
        </div>
        <div className="space-y-1">
          {UPCOMING_TRACKS.map((track) => {
            const Icon = track.icon;
            return (
              <div
                key={track.name}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs opacity-65"
                style={{ color: 'var(--text-muted)' }}
              >
                <span className="flex items-center gap-2 truncate">
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{track.name}</span>
                </span>
                <Lock className="w-3 h-3 shrink-0" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:block w-72 shrink-0 border-r h-[calc(100vh-3.5rem)] sticky top-14"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {content}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={onCloseMobile} />
          <aside
            className="relative w-72 max-w-[85vw] h-full border-r z-50"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {content}
          </aside>
        </div>
      )}
    </>
  );
};
