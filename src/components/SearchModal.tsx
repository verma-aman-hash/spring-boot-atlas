import React, { useEffect, useMemo, useState } from 'react';
import { Award, BookOpen, Search, X } from 'lucide-react';
import { ActiveView, Lesson } from '../types/atlas';
import { allInterviewQuestions } from '../data/interviewBank';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  lessons: Lesson[];
  onNavigate: (view: ActiveView) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ open, onClose, lessons, onNavigate }) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedLessons = lessons
      .filter((l) => {
        if (!q) return true;
        return (
          l.title.toLowerCase().includes(q) ||
          l.tagline.toLowerCase().includes(q) ||
          l.plainEnglish.keyTerms.some((t) => t.term.toLowerCase().includes(q)) ||
          l.diagrams.some((d) =>
            d.nodes.some(
              (n) =>
                n.label.toLowerCase().includes(q) ||
                (n.springClass ?? '').toLowerCase().includes(q)
            )
          )
        );
      })
      .slice(0, 6);

    const matchedQuestions = allInterviewQuestions
      .filter((iq) => {
        if (!q) return false;
        return (
          iq.question.toLowerCase().includes(q) ||
          iq.plainEnglishAnswer.toLowerCase().includes(q)
        );
      })
      .slice(0, 4);

    return { matchedLessons, matchedQuestions };
  }, [query, lessons]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />
      <div
        className="relative w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden z-10"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
      >
        <div
          className="flex items-center gap-3 px-4 py-3 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Spring classes (DelegatingFilterProxy, OncePerRequestFilter, @PreAuthorize) or topics..."
            className="w-full bg-transparent text-sm outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:opacity-80 cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          <div className="space-y-1">
            <div className="px-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Modules
            </div>
            {results.matchedLessons.map((lesson) => (
              <button
                key={lesson.id}
                type="button"
                onClick={() => {
                  onNavigate({ type: 'lesson', lessonId: lesson.id });
                  onClose();
                }}
                className="w-full text-left px-3 py-2.5 rounded-lg flex items-start gap-3 cursor-pointer hover:opacity-90"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              >
                <BookOpen className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--accent-spring)' }} />
                <div>
                  <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {lesson.title}
                  </div>
                  <div className="text-xs line-clamp-1" style={{ color: 'var(--text-muted)' }}>
                    {lesson.tagline}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {results.matchedQuestions.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Interview Questions
              </div>
              {results.matchedQuestions.map((iq) => (
                <button
                  key={iq.id}
                  type="button"
                  onClick={() => {
                    onNavigate({ type: 'interview' });
                    onClose();
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-lg flex items-start gap-3 cursor-pointer hover:opacity-90"
                  style={{ backgroundColor: 'var(--bg-elevated)' }}
                >
                  <Award className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--accent-purple)' }} />
                  <div className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {iq.question}
                  </div>
                </button>
              ))}
            </div>
          )}

          {results.matchedLessons.length === 0 && results.matchedQuestions.length === 0 && (
            <div className="p-6 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              No matching Spring Security concepts found for "{query}".
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
