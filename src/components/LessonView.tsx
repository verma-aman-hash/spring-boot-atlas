import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  Copy,
  HelpCircle,
  Lightbulb,
  MessageSquareCode,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';
import { Lesson, MasteryStatus } from '../types/atlas';
import { InteractiveDiagram } from './InteractiveDiagram';

interface LessonViewProps {
  lesson: Lesson;
  allLessons: Lesson[];
  mastery: MasteryStatus;
  onChangeMastery: (status: MasteryStatus) => void;
  onSelectLesson: (lessonId: string) => void;
  onRecordQuizScore: (lessonId: string, correct: boolean) => void;
}

const STATUS_OPTIONS: { value: MasteryStatus; label: string; color: string }[] = [
  { value: 'not_started', label: 'Not Started', color: 'var(--text-muted)' },
  { value: 'learning', label: 'Learning', color: 'var(--accent-flow)' },
  { value: 'practicing', label: 'Practicing', color: 'var(--accent-purple)' },
  { value: 'mastered', label: 'Mastered', color: 'var(--accent-spring)' },
];

export const LessonView: React.FC<LessonViewProps> = ({
  lesson,
  allLessons,
  mastery,
  onChangeMastery,
  onSelectLesson,
  onRecordQuizScore,
}) => {
  const [activeCodeTab, setActiveCodeTab] = useState(0);
  const [copied, setCopied] = useState(false);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [expandedInterviewIds, setExpandedInterviewIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveCodeTab(0);
    setCopied(false);
    setSelectedQuizOption(null);
    setExpandedInterviewIds({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [lesson.id]);

  const currentIdx = allLessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIdx > 0 ? allLessons[currentIdx - 1] : null;
  const nextLesson = currentIdx < allLessons.length - 1 ? allLessons[currentIdx + 1] : null;
  const currentCode = lesson.codeExamples[activeCodeTab] ?? lesson.codeExamples[0];

  const handleCopy = async () => {
    if (!currentCode) return;
    await navigator.clipboard.writeText(currentCode.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const toggleInterview = (id: string) => {
    setExpandedInterviewIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Lesson Header */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className="px-2.5 py-1 rounded-full font-semibold"
              style={{ backgroundColor: 'rgba(16, 185, 129, 0.14)', color: 'var(--accent-spring)' }}
            >
              Module {lesson.number} of {allLessons.length}
            </span>
            <span
              className="px-2.5 py-1 rounded-full font-medium border"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              {lesson.difficulty}
            </span>
            <span
              className="px-2.5 py-1 rounded-full font-medium inline-flex items-center gap-1"
              style={{ backgroundColor: 'rgba(168, 85, 247, 0.14)', color: 'var(--accent-purple)' }}
            >
              <Target className="w-3 h-3" />
              Interview Weight: {lesson.interviewWeight}
            </span>
            <span className="inline-flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
              <Clock className="w-3.5 h-3.5" />
              {lesson.estimatedMinutes} min
            </span>
          </div>

          {/* Mastery Status Pills */}
          <div
            className="inline-flex items-center gap-1 p-1 rounded-lg border"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            {STATUS_OPTIONS.map((opt) => {
              const active = mastery === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeMastery(opt.value)}
                  className="px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-all"
                  style={{
                    backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                    color: active ? opt.color : 'var(--text-muted)',
                    border: active ? `1px solid var(--border-strong)` : '1px solid transparent',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {lesson.title}
          </h1>
          <p className="mt-2 text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {lesson.tagline}
          </p>
        </div>
      </div>

      {/* 1. In Plain English Card */}
      <section
        className="rounded-xl border p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: 'rgba(245, 158, 11, 0.14)', color: 'var(--accent-warn)' }}
          >
            <Lightbulb className="w-4.5 h-4.5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--accent-warn)' }}>
              In Plain English · Real-World Analogy
            </div>
            <h2 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              {lesson.plainEnglish.analogyTitle}
            </h2>
          </div>
        </div>

        <p className="text-sm sm:text-[15px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {lesson.plainEnglish.analogy}
        </p>

        <div
          className="rounded-lg p-3.5 border-l-4 text-sm"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--accent-spring)',
            color: 'var(--text-primary)',
          }}
        >
          <strong style={{ color: 'var(--accent-spring)' }}>Core Takeaway: </strong>
          {lesson.plainEnglish.coreTakeaway}
        </div>

        {/* Key Terms Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {lesson.plainEnglish.keyTerms.map((item) => (
            <div
              key={item.term}
              className="rounded-lg p-3 border"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <code className="text-xs font-bold" style={{ color: 'var(--accent-flow)' }}>
                {item.term}
              </code>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {item.simpleMeaning}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Interactive Diagrams */}
      <section className="space-y-6">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5" style={{ color: 'var(--accent-flow)' }} />
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Interactive Architecture & Flow Diagrams
          </h2>
        </div>
        {lesson.diagrams.map((diagram) => (
          <InteractiveDiagram key={diagram.id} diagram={diagram} />
        ))}
      </section>

      {/* 3. Side-by-Side Comparison (if provided) */}
      {lesson.comparison && (
        <section
          className="rounded-xl border overflow-hidden"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="px-5 py-3.5 border-b" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
            <h2 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>
              {lesson.comparison.title}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <th className="p-3.5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    Dimension
                  </th>
                  <th className="p-3.5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-spring)' }}>
                    {lesson.comparison.leftHeader}
                  </th>
                  <th className="p-3.5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-flow)' }}>
                    {lesson.comparison.rightHeader}
                  </th>
                </tr>
              </thead>
              <tbody>
                {lesson.comparison.rows.map((row) => (
                  <tr key={row.aspect} className="border-b last:border-b-0" style={{ borderColor: 'var(--border-subtle)' }}>
                    <td className="p-3.5 font-medium text-xs sm:text-sm" style={{ color: 'var(--text-primary)' }}>
                      {row.aspect}
                    </td>
                    <td className="p-3.5 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {row.leftValue}
                    </td>
                    <td className="p-3.5 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {row.rightValue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 4. Production Code & Line Annotations */}
      {currentCode && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Code2 className="w-5 h-5" style={{ color: 'var(--accent-spring)' }} />
              <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                Spring Boot 3 / Security 6 Implementation
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {lesson.codeExamples.map((tab, idx) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCodeTab(idx)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition-colors"
                  style={{
                    backgroundColor: activeCodeTab === idx ? 'var(--bg-elevated)' : 'var(--bg-surface)',
                    borderColor: activeCodeTab === idx ? 'var(--accent-spring)' : 'var(--border-subtle)',
                    color: activeCodeTab === idx ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className="rounded-xl border overflow-hidden grid grid-cols-1 lg:grid-cols-3"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="lg:col-span-2 relative" style={{ backgroundColor: 'var(--bg-code)' }}>
              <div
                className="px-4 py-2.5 border-b flex items-center justify-between"
                style={{ borderColor: 'rgba(148, 163, 184, 0.16)' }}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-300">{currentCode.label}</span>
                  {currentCode.badge && (
                    <span
                      className="text-[10px] px-2 py-0.5 rounded-full font-semibold"
                      style={{
                        backgroundColor:
                          currentCode.tone === 'bad'
                            ? 'rgba(239, 68, 68, 0.2)'
                            : 'rgba(16, 185, 129, 0.2)',
                        color: currentCode.tone === 'bad' ? '#f87171' : '#34d399',
                      }}
                    >
                      {currentCode.badge}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="p-4 text-xs sm:text-[13px] leading-relaxed text-slate-100 overflow-x-auto">
                <code>
                  {currentCode.code.split('\n').map((line, i) => (
                    <div key={i} className="table-row">
                      <span className="table-cell pr-4 text-right select-none text-slate-500 text-[11px]">
                        {i + 1}
                      </span>
                      <span className="table-cell whitespace-pre">{line}</span>
                    </div>
                  ))}
                </code>
              </pre>
            </div>

            <div
              className="p-4 border-t lg:border-t-0 lg:border-l space-y-3"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
            >
              <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Code Walkthrough
              </div>
              {currentCode.annotations.map((note) => (
                <div
                  key={note.title}
                  className="p-3 rounded-lg border space-y-1"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {note.title}
                    </span>
                    <span
                      className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                      style={{ backgroundColor: 'rgba(56, 189, 248, 0.14)', color: 'var(--accent-flow)' }}
                    >
                      L{note.lines}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {note.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Production Pitfalls */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5" style={{ color: 'var(--accent-warn)' }} />
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Production Pitfalls & Debugging Guide
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lesson.pitfalls.map((pitfall) => (
            <div
              key={pitfall.title}
              className="rounded-xl border p-4 space-y-2.5"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-start gap-2">
                <AlertOctagon className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--accent-danger)' }} />
                <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                  {pitfall.title}
                </h3>
              </div>
              <div className="text-xs space-y-1.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                <p>
                  <strong style={{ color: 'var(--accent-danger)' }}>Symptom: </strong>
                  {pitfall.symptom}
                </p>
                <p>
                  <strong style={{ color: 'var(--accent-warn)' }}>Why it happens: </strong>
                  {pitfall.rootCause}
                </p>
                <p>
                  <strong style={{ color: 'var(--accent-spring)' }}>Fix: </strong>
                  {pitfall.fix}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Quick Knowledge Check */}
      <section
        className="rounded-xl border p-5 space-y-4"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5" style={{ color: 'var(--accent-flow)' }} />
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            Check Your Understanding
          </h2>
        </div>

        <p className="text-sm font-medium leading-relaxed" style={{ color: 'var(--text-primary)' }}>
          {lesson.quiz.prompt}
        </p>

        <div className="space-y-2">
          {lesson.quiz.options.map((opt, idx) => {
            const answered = selectedQuizOption !== null;
            const isChosen = selectedQuizOption === idx;
            const isCorrect = idx === lesson.quiz.correctIndex;

            let borderColor = 'var(--border-subtle)';
            let bgColor = 'var(--bg-elevated)';
            if (answered) {
              if (isCorrect) {
                borderColor = '#10b981';
                bgColor = 'rgba(16, 185, 129, 0.12)';
              } else if (isChosen) {
                borderColor = '#ef4444';
                bgColor = 'rgba(239, 68, 68, 0.12)';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (selectedQuizOption !== null) return;
                  setSelectedQuizOption(idx);
                  onRecordQuizScore(lesson.id, idx === lesson.quiz.correctIndex);
                }}
                className="w-full text-left px-4 py-3 rounded-lg border text-sm flex items-start gap-3 cursor-pointer transition-colors"
                style={{ borderColor, backgroundColor: bgColor, color: 'var(--text-secondary)' }}
              >
                <span className="font-mono text-xs font-bold mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {String.fromCharCode(65 + idx)}.
                </span>
                <span className="flex-1">{opt}</span>
                {answered && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />}
              </button>
            );
          })}
        </div>

        {selectedQuizOption !== null && (
          <div
            className="rounded-lg p-3.5 border text-xs sm:text-sm leading-relaxed"
            style={{
              backgroundColor:
                selectedQuizOption === lesson.quiz.correctIndex
                  ? 'rgba(16, 185, 129, 0.1)'
                  : 'rgba(245, 158, 11, 0.1)',
              borderColor:
                selectedQuizOption === lesson.quiz.correctIndex
                  ? 'rgba(16, 185, 129, 0.35)'
                  : 'rgba(245, 158, 11, 0.35)',
              color: 'var(--text-secondary)',
            }}
          >
            <strong style={{ color: 'var(--text-primary)' }}>
              {selectedQuizOption === lesson.quiz.correctIndex ? 'Spot on! ' : 'Not quite — '}
            </strong>
            {lesson.quiz.explanation}
          </div>
        )}
      </section>

      {/* 7. Interview Corner */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <MessageSquareCode className="w-5 h-5" style={{ color: 'var(--accent-purple)' }} />
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Interview Corner · How Senior Engineers Answer
          </h2>
        </div>

        <div className="space-y-3">
          {lesson.interviewQuestions.map((iq) => {
            const open = !!expandedInterviewIds[iq.id];
            return (
              <div
                key={iq.id}
                className="rounded-xl border overflow-hidden"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <button
                  type="button"
                  onClick={() => toggleInterview(iq.id)}
                  className="w-full p-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:opacity-90"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span
                        className="px-2 py-0.5 rounded font-semibold"
                        style={{ backgroundColor: 'rgba(168, 85, 247, 0.14)', color: 'var(--accent-purple)' }}
                      >
                        {iq.difficulty}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded font-medium"
                        style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)' }}
                      >
                        Frequency: {iq.frequency}
                      </span>
                    </div>
                    <h3 className="font-semibold text-sm sm:text-base" style={{ color: 'var(--text-primary)' }}>
                      {iq.question}
                    </h3>
                  </div>
                  {open ? (
                    <ChevronUp className="w-5 h-5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                  ) : (
                    <ChevronDown className="w-5 h-5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                  )}
                </button>

                {open && (
                  <div
                    className="px-4 pb-4 pt-3 border-t space-y-3 text-sm"
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
                  >
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--accent-spring)' }}>
                        Clear Plain-English Answer
                      </div>
                      <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {iq.plainEnglishAnswer}
                      </p>
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--accent-flow)' }}>
                        Senior / Staff Depth
                      </div>
                      <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {iq.seniorDepth}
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
                      <strong style={{ color: 'var(--accent-warn)' }}>Watch Out · </strong>
                      {iq.followUpTrap}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Module Navigation */}
      <footer
        className="pt-6 border-t flex flex-wrap items-center justify-between gap-4"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {prevLesson ? (
          <button
            type="button"
            onClick={() => onSelectLesson(prevLesson.id)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium cursor-pointer hover:opacity-90"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{prevLesson.shortTitle}</span>
          </button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-3">
          {mastery !== 'mastered' && (
            <button
              type="button"
              onClick={() => onChangeMastery('mastered')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
              style={{ backgroundColor: 'rgba(16, 185, 129, 0.14)', color: 'var(--accent-spring)' }}
            >
              <BookOpenCheck className="w-4 h-4" />
              Mark Mastered
            </button>
          )}

          {nextLesson && (
            <button
              type="button"
              onClick={() => onSelectLesson(nextLesson.id)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer hover:opacity-90"
              style={{ backgroundColor: 'var(--accent-spring)', color: '#090d16' }}
            >
              <span>Next: {nextLesson.shortTitle}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};
