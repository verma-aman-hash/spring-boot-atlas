import React from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ActiveView, Lesson, MasteryStatus } from '../types/atlas';
import { allInterviewQuestions } from '../data/interviewBank';

interface OverviewDashboardProps {
  lessons: Lesson[];
  masteryMap: Record<string, MasteryStatus>;
  quizScores: Record<string, boolean>;
  readyInterviewIds: Record<string, boolean>;
  onNavigate: (view: ActiveView) => void;
}

const ATLAS_MAP_POSITIONS: Record<string, { x: number; y: number }> = {
  'filter-chain-architecture': { x: 40, y: 110 },
  'authentication-anatomy': { x: 265, y: 35 },
  'security-context-threadlocal': { x: 265, y: 185 },
  'stateless-jwt-auth': { x: 495, y: 35 },
  'authorization-rbac-method': { x: 495, y: 185 },
  'csrf-cors-browser': { x: 725, y: 35 },
  'oauth2-oidc-resource-server': { x: 725, y: 185 },
};

const ATLAS_EDGES: [string, string][] = [
  ['filter-chain-architecture', 'authentication-anatomy'],
  ['filter-chain-architecture', 'security-context-threadlocal'],
  ['authentication-anatomy', 'stateless-jwt-auth'],
  ['security-context-threadlocal', 'authorization-rbac-method'],
  ['stateless-jwt-auth', 'csrf-cors-browser'],
  ['stateless-jwt-auth', 'oauth2-oidc-resource-server'],
  ['authorization-rbac-method', 'oauth2-oidc-resource-server'],
];

function statusColor(status: MasteryStatus) {
  switch (status) {
    case 'mastered':
      return '#10b981';
    case 'practicing':
      return '#a855f7';
    case 'learning':
      return '#38bdf8';
    default:
      return '#64748b';
  }
}

function statusLabel(status: MasteryStatus) {
  switch (status) {
    case 'mastered':
      return 'Mastered';
    case 'practicing':
      return 'Practicing';
    case 'learning':
      return 'Learning';
    default:
      return 'Not Started';
  }
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  lessons,
  masteryMap,
  quizScores,
  readyInterviewIds,
  onNavigate,
}) => {
  const masteredCount = lessons.filter((l) => masteryMap[l.id] === 'mastered').length;
  const quizCorrectCount = Object.values(quizScores).filter(Boolean).length;
  const interviewReadyCount = allInterviewQuestions.filter((q) => readyInterviewIds[q.id]).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Hero */}
      <section
        className="rounded-2xl border p-6 sm:p-8 relative overflow-hidden"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="max-w-3xl space-y-4">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold"
            style={{ backgroundColor: 'rgba(16, 185, 129, 0.14)', color: 'var(--accent-spring)' }}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Interactive Spring Boot Learning & Interview Atlas
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Master Spring Security 6.x Visually — Without the Jargon
          </h1>

          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Designed for experienced developers preparing for senior backend interviews. Every concept starts with a{' '}
            <strong style={{ color: 'var(--text-primary)' }}>plain-English analogy</strong>, clicks open into{' '}
            <strong style={{ color: 'var(--text-primary)' }}>interactive architecture diagrams</strong>, and ends with{' '}
            <strong style={{ color: 'var(--text-primary)' }}>production pitfalls & real interview traps</strong>.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate({ type: 'lesson', lessonId: lessons[0].id })}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer hover:opacity-90"
              style={{ backgroundColor: 'var(--accent-spring)', color: '#090d16' }}
            >
              <BookOpen className="w-4 h-4" />
              Start Module 1: Filter Chain
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ type: 'simulator' })}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border cursor-pointer hover:opacity-90"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-flow)',
              }}
            >
              <Activity className="w-4 h-4" />
              Launch Request Simulator
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ type: 'interview' })}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border cursor-pointer hover:opacity-90"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-purple)',
              }}
            >
              <Award className="w-4 h-4" />
              Practice Interview Drill
            </button>
          </div>
        </div>
      </section>

      {/* Progress KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          className="rounded-xl border p-4 flex items-center justify-between"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Modules Mastered
            </div>
            <div className="text-2xl font-extrabold font-mono mt-1" style={{ color: 'var(--accent-spring)' }}>
              {masteredCount} / {lessons.length}
            </div>
          </div>
          <CheckCircle2 className="w-8 h-8 opacity-80" style={{ color: 'var(--accent-spring)' }} />
        </div>

        <div
          className="rounded-xl border p-4 flex items-center justify-between"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Module Quizzes Passed
            </div>
            <div className="text-2xl font-extrabold font-mono mt-1" style={{ color: 'var(--accent-flow)' }}>
              {quizCorrectCount} / {lessons.length}
            </div>
          </div>
          <Sparkles className="w-8 h-8 opacity-80" style={{ color: 'var(--accent-flow)' }} />
        </div>

        <div
          className="rounded-xl border p-4 flex items-center justify-between"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Interview Qs Ready
            </div>
            <div className="text-2xl font-extrabold font-mono mt-1" style={{ color: 'var(--accent-purple)' }}>
              {interviewReadyCount} / {allInterviewQuestions.length}
            </div>
          </div>
          <Award className="w-8 h-8 opacity-80" style={{ color: 'var(--accent-purple)' }} />
        </div>
      </section>

      {/* Interactive Learning Path Graph */}
      <section
        className="rounded-xl border overflow-hidden"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div
          className="px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
        >
          <div>
            <h2 className="font-bold text-base flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Layers className="w-4 h-4" style={{ color: 'var(--accent-spring)' }} />
              Spring Security Interactive Curriculum Map
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Click any module node below to open its interactive diagrams, code walkthrough, and interview Q&A.
            </p>
          </div>
        </div>

        <div className="diagram-grid p-4 overflow-x-auto">
          <svg viewBox="0 0 960 295" className="w-full min-w-[700px] h-auto select-none">
            <defs>
              <marker id="atlas-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M0,1 L7,4 L0,7 Z" fill="#64748b" />
              </marker>
            </defs>

            {ATLAS_EDGES.map(([fromId, toId]) => {
              const from = ATLAS_MAP_POSITIONS[fromId];
              const to = ATLAS_MAP_POSITIONS[toId];
              if (!from || !to) return null;
              const x1 = from.x + 190;
              const y1 = from.y + 38;
              const x2 = to.x;
              const y2 = to.y + 38;
              const mx = (x1 + x2) / 2;
              return (
                <path
                  key={`${fromId}-${toId}`}
                  d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                  fill="none"
                  stroke="#64748b"
                  strokeWidth={1.6}
                  opacity={0.65}
                  markerEnd="url(#atlas-arrow)"
                />
              );
            })}

            {lessons.map((lesson) => {
              const pos = ATLAS_MAP_POSITIONS[lesson.id];
              if (!pos) return null;
              const status = masteryMap[lesson.id] ?? 'not_started';
              const color = statusColor(status);

              return (
                <g
                  key={lesson.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  onClick={() => onNavigate({ type: 'lesson', lessonId: lesson.id })}
                  className="cursor-pointer group"
                >
                  <rect
                    width={190}
                    height={76}
                    rx={12}
                    fill="var(--bg-surface)"
                    stroke={color}
                    strokeWidth={1.8}
                  />
                  <rect x={12} y={0} width={166} height={3} rx={2} fill={color} />
                  <text x={14} y={24} fontSize="10.5" fontWeight="700" fill={color}>
                    MODULE {lesson.number} · {statusLabel(status).toUpperCase()}
                  </text>
                  <text x={14} y={45} fontSize="12" fontWeight="700" fill="var(--text-primary)">
                    {lesson.shortTitle.replace(/^\d+\.\s*/, '')}
                  </text>
                  <text x={14} y={62} fontSize="10" fill="var(--text-muted)">
                    {lesson.estimatedMinutes} min · {lesson.interviewWeight}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* Module Cards List */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
          All Spring Security Modules
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lessons.map((lesson) => {
            const status = masteryMap[lesson.id] ?? 'not_started';
            const color = statusColor(status);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onNavigate({ type: 'lesson', lessonId: lesson.id })}
                className="text-left p-5 rounded-xl border cursor-pointer transition-all hover:translate-y-[-1px] space-y-2.5"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[11px] font-bold px-2 py-0.5 rounded"
                    style={{ backgroundColor: `${color}20`, color }}
                  >
                    {statusLabel(status)}
                  </span>
                  <span className="text-xs inline-flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                    <Clock className="w-3 h-3" />
                    {lesson.estimatedMinutes} min
                  </span>
                </div>
                <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>
                  {lesson.title}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {lesson.tagline}
                </p>
                <div className="pt-1 flex items-center justify-between text-xs">
                  <span style={{ color: 'var(--accent-flow)' }}>
                    {lesson.diagrams.length} Interactive Diagrams · {lesson.interviewQuestions.length} Interview Qs
                  </span>
                  <ArrowRight className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
