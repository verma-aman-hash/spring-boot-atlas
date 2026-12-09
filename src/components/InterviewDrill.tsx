import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Eye, EyeOff, Filter, RefreshCw, Sparkles } from 'lucide-react';
import { allInterviewQuestions } from '../data/interviewBank';

interface InterviewDrillProps {
  readyIds: Record<string, boolean>;
  onToggleReady: (id: string) => void;
}

export const InterviewDrill: React.FC<InterviewDrillProps> = ({ readyIds, onToggleReady }) => {
  const [difficultyFilter, setDifficultyFilter] = useState<'ALL' | 'Mid' | 'Senior' | 'Staff'>('ALL');
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    return allInterviewQuestions.filter((q) => {
      if (difficultyFilter !== 'ALL' && q.difficulty !== difficultyFilter) return false;
      if (onlyUnmastered && readyIds[q.id]) return false;
      return true;
    });
  }, [difficultyFilter, onlyUnmastered, readyIds]);

  const readyCount = allInterviewQuestions.filter((q) => readyIds[q.id]).length;

  const revealAll = () => {
    const next: Record<string, boolean> = {};
    filtered.forEach((q) => (next[q.id] = true));
    setRevealedMap(next);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-purple)' }}>
            <Award className="w-4 h-4" />
            Senior & Staff Interview Prep Arena
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Spring Security Interview Drill ({allInterviewQuestions.length} Questions)
          </h1>
          <p className="text-sm sm:text-base max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
            Practice explaining each answer out loud in plain English first, then flip the card to verify Senior depth
            and follow-up traps.
          </p>
        </div>

        <div
          className="px-4 py-3 rounded-xl border text-center min-w-[150px]"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="text-2xl font-extrabold font-mono" style={{ color: 'var(--accent-spring)' }}>
            {readyCount}/{allInterviewQuestions.length}
          </div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Interview Ready
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div
        className="p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium mr-1" style={{ color: 'var(--text-muted)' }}>
            <Filter className="w-3.5 h-3.5" />
            Level:
          </span>
          {(['ALL', 'Mid', 'Senior', 'Staff'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setDifficultyFilter(lvl)}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer border"
              style={{
                backgroundColor: difficultyFilter === lvl ? 'var(--accent-purple)' : 'var(--bg-elevated)',
                borderColor: difficultyFilter === lvl ? 'var(--accent-purple)' : 'var(--border-subtle)',
                color: difficultyFilter === lvl ? '#ffffff' : 'var(--text-secondary)',
              }}
            >
              {lvl}
            </button>
          ))}

          <label className="inline-flex items-center gap-1.5 text-xs ml-2 cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
            <input
              type="checkbox"
              checked={onlyUnmastered}
              onChange={(e) => setOnlyUnmastered(e.target.checked)}
              className="rounded accent-emerald-500"
            />
            Hide "Interview Ready"
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={revealAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            <Eye className="w-3.5 h-3.5" />
            Reveal All
          </button>
          <button
            type="button"
            onClick={() => setRevealedMap({})}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Hide All
          </button>
        </div>
      </div>

      {/* Cards */}
      <div className="space-y-4">
        {filtered.map((q, index) => {
          const revealed = !!revealedMap[q.id];
          const isReady = !!readyIds[q.id];
          return (
            <div
              key={q.id}
              className="rounded-xl border overflow-hidden transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: isReady ? 'rgba(16, 185, 129, 0.4)' : 'var(--border-subtle)',
              }}
            >
              <div className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-mono font-bold" style={{ color: 'var(--text-muted)' }}>
                      #{index + 1}
                    </span>
                    <span
                      className="px-2 py-0.5 rounded font-semibold"
                      style={{ backgroundColor: 'rgba(168, 85, 247, 0.14)', color: 'var(--accent-purple)' }}
                    >
                      {q.difficulty}
                    </span>
                    <span
                      className="px-2 py-0.5 rounded font-medium"
                      style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--accent-flow)' }}
                    >
                      {q.topicLabel}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>Frequency: {q.frequency}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleReady(q.id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer border"
                    style={{
                      backgroundColor: isReady ? 'rgba(16, 185, 129, 0.14)' : 'var(--bg-elevated)',
                      borderColor: isReady ? 'rgba(16, 185, 129, 0.4)' : 'var(--border-subtle)',
                      color: isReady ? 'var(--accent-spring)' : 'var(--text-muted)',
                    }}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isReady ? 'Interview Ready' : 'Mark Ready'}
                  </button>
                </div>

                <h2 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  {q.question}
                </h2>

                <button
                  type="button"
                  onClick={() => setRevealedMap((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: revealed ? 'var(--bg-elevated)' : 'rgba(56, 189, 248, 0.14)',
                    color: revealed ? 'var(--text-secondary)' : 'var(--accent-flow)',
                  }}
                >
                  {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                  {revealed ? 'Hide Model Answer' : 'Reveal Model Answer & Traps'}
                </button>
              </div>

              {revealed && (
                <div
                  className="p-5 border-t space-y-3 text-sm"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
                >
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--accent-spring)' }}>
                      Plain-English Core Answer
                    </div>
                    <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {q.plainEnglishAnswer}
                    </p>
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--accent-flow)' }}>
                      What Separates Senior/Staff Engineers
                    </div>
                    <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {q.seniorDepth}
                    </p>
                  </div>
                  <div
                    className="p-3 rounded-lg border text-xs"
                    style={{
                      backgroundColor: 'rgba(245, 158, 11, 0.08)',
                      borderColor: 'rgba(245, 158, 11, 0.3)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <strong style={{ color: 'var(--accent-warn)' }}>Interviewer Follow-up Trap: </strong>
                    {q.followUpTrap}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div
            className="p-8 rounded-xl border text-center text-sm"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
          >
            All questions in this filter are marked Interview Ready!
          </div>
        )}
      </div>
    </div>
  );
};
