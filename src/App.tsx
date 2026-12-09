import React, { useEffect, useState } from 'react';
import { springSecurityLessons } from './data/lessons';
import { ActiveView, MasteryStatus } from './types/atlas';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { OverviewDashboard } from './components/OverviewDashboard';
import { LessonView } from './components/LessonView';
import { RequestSimulator } from './components/RequestSimulator';
import { InterviewDrill } from './components/InterviewDrill';
import { SearchModal } from './components/SearchModal';

const STORAGE_KEYS = {
  mastery: 'sba_mastery_v1',
  quiz: 'sba_quiz_v1',
  interview: 'sba_interview_v1',
  theme: 'sba_theme_v1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ActiveView>({ type: 'overview' });
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    readJson<'dark' | 'light'>(STORAGE_KEYS.theme, 'dark')
  );
  const [masteryMap, setMasteryMap] = useState<Record<string, MasteryStatus>>(() =>
    readJson(STORAGE_KEYS.mastery, {})
  );
  const [quizScores, setQuizScores] = useState<Record<string, boolean>>(() =>
    readJson(STORAGE_KEYS.quiz, {})
  );
  const [readyInterviewIds, setReadyInterviewIds] = useState<Record<string, boolean>>(() =>
    readJson(STORAGE_KEYS.interview, {})
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.mastery, JSON.stringify(masteryMap));
  }, [masteryMap]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.quiz, JSON.stringify(quizScores));
  }, [quizScores]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.interview, JSON.stringify(readyInterviewIds));
  }, [readyInterviewIds]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    if (view.type === 'lesson') {
      setMasteryMap((prev) => {
        if (!prev[view.lessonId] || prev[view.lessonId] === 'not_started') {
          return { ...prev, [view.lessonId]: 'learning' };
        }
        return prev;
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const masteredCount = springSecurityLessons.filter(
    (l) => masteryMap[l.id] === 'mastered'
  ).length;

  const activeLesson =
    activeView.type === 'lesson'
      ? springSecurityLessons.find((l) => l.id === activeView.lessonId) ?? springSecurityLessons[0]
      : null;

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenSearch={() => setSearchOpen(true)}
        onNavigate={handleNavigate}
        masteredCount={masteredCount}
        totalLessons={springSecurityLessons.length}
        onToggleMobileMenu={() => setMobileMenuOpen((m) => !m)}
      />

      <div className="flex flex-1">
        <Sidebar
          lessons={springSecurityLessons}
          activeView={activeView}
          onNavigate={handleNavigate}
          masteryMap={masteryMap}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0">
          {activeView.type === 'overview' && (
            <OverviewDashboard
              lessons={springSecurityLessons}
              masteryMap={masteryMap}
              quizScores={quizScores}
              readyInterviewIds={readyInterviewIds}
              onNavigate={handleNavigate}
            />
          )}

          {activeView.type === 'lesson' && activeLesson && (
            <LessonView
              lesson={activeLesson}
              allLessons={springSecurityLessons}
              mastery={masteryMap[activeLesson.id] ?? 'not_started'}
              onChangeMastery={(status) =>
                setMasteryMap((prev) => ({ ...prev, [activeLesson.id]: status }))
              }
              onSelectLesson={(lessonId) => handleNavigate({ type: 'lesson', lessonId })}
              onRecordQuizScore={(lessonId, correct) =>
                setQuizScores((prev) => ({ ...prev, [lessonId]: correct }))
              }
            />
          )}

          {activeView.type === 'simulator' && <RequestSimulator />}

          {activeView.type === 'interview' && (
            <InterviewDrill
              readyIds={readyInterviewIds}
              onToggleReady={(id) =>
                setReadyInterviewIds((prev) => ({ ...prev, [id]: !prev[id] }))
              }
            />
          )}
        </main>
      </div>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        lessons={springSecurityLessons}
        onNavigate={handleNavigate}
      />
    </div>
  );
};
export default App;
