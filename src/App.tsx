import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpDown, CalendarPlus, Moon, Plus, Sun } from 'lucide-react';
import { ExamCard } from './components/ExamCard';
import { ExamFormModal } from './components/ExamFormModal';
import { Header } from './components/Header';
import { ProgressSummary } from './components/ProgressSummary';
import { ExamFilter, ExamItem, ExamSort, ThemeMode } from './types/exam';
import {
  addDaysToDateKey,
  formatReadableDate,
  getDaysRemaining,
  getTodayDateKey,
  isUrgentExam,
  msUntilNextLocalMidnight,
} from './utils/dateUtils';
import { createSampleExams, loadExams, loadTheme, saveExams, saveTheme } from './utils/storage';

export default function App() {
  const [exams, setExams] = useState<ExamItem[]>(() => loadExams());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [todayKey, setTodayKey] = useState<string>(() => getTodayDateKey());
  const [filter, setFilter] = useState<ExamFilter>('all');
  const [sortBy, setSortBy] = useState<ExamSort>('soonest');

  // Inline quick-add form state
  const [quickName, setQuickName] = useState('');
  const [quickDate, setQuickDate] = useState(() => addDaysToDateKey(getTodayDateKey(), 5));
  const [quickError, setQuickError] = useState('');
  const quickNameInputRef = useRef<HTMLInputElement>(null);

  // Modal state (used for editing exams and header Add Exam button on mobile)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<ExamItem | null>(null);

  // Screen-reader / subtle toast feedback
  const [notice, setNotice] = useState('');

  // Persist exams to localStorage whenever changed
  useEffect(() => {
    saveExams(exams);
  }, [exams]);

  // Apply and persist theme
  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#0c0f14' : '#f5f7fa');
    }
    saveTheme(theme);
  }, [theme]);

  // Keep today's local date synced across midnight and tab focus
  useEffect(() => {
    let midnightTimer: number;

    const scheduleMidnightRefresh = () => {
      midnightTimer = window.setTimeout(() => {
        setTodayKey(getTodayDateKey());
        scheduleMidnightRefresh();
      }, msUntilNextLocalMidnight());
    };

    const handleVisibilityOrFocus = () => {
      const current = getTodayDateKey();
      setTodayKey((prev) => (prev === current ? prev : current));
    };

    scheduleMidnightRefresh();
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      window.clearTimeout(midnightTimer);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, []);

  // Auto-dismiss transient confirmation text
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const showNotice = (message: string) => {
    setNotice(message);
  };

  const stats = useMemo(() => {
    let doneCount = 0;
    let urgentCount = 0;
    let upcomingCount = 0;
    let nextExam: { name: string; daysRemaining: number } | null = null;

    for (const exam of exams) {
      const days = getDaysRemaining(exam.date, todayKey);
      if (exam.done) {
        doneCount += 1;
      } else {
        upcomingCount += 1;
        if (isUrgentExam(days, exam.done)) {
          urgentCount += 1;
        }
        if (nextExam === null || days < nextExam.daysRemaining) {
          nextExam = { name: exam.name, daysRemaining: days };
        }
      }
    }

    return {
      totalCount: exams.length,
      doneCount,
      urgentCount,
      upcomingCount,
      nextExam,
    };
  }, [exams, todayKey]);

  const visibleExams = useMemo(() => {
    const filtered = exams.filter((exam) => {
      const days = getDaysRemaining(exam.date, todayKey);
      if (filter === 'upcoming') return !exam.done;
      if (filter === 'urgent') return isUrgentExam(days, exam.done);
      if (filter === 'done') return exam.done;
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      const daysA = getDaysRemaining(a.date, todayKey);
      const daysB = getDaysRemaining(b.date, todayKey);
      if (sortBy === 'soonest') {
        // Keep active exams before completed exams in All view when sorting by soonest
        if (filter === 'all' && a.done !== b.done) {
          return a.done ? 1 : -1;
        }
        if (daysA !== daysB) return daysA - daysB;
        return a.name.localeCompare(b.name);
      }
      // latest first
      if (daysA !== daysB) return daysB - daysA;
      return a.name.localeCompare(b.name);
    });
  }, [exams, filter, sortBy, todayKey]);

  const handleOpenAddModal = () => {
    setEditingExam(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (exam: ExamItem) => {
    setEditingExam(exam);
    setIsModalOpen(true);
  };

  const handleSaveExam = ({ id, name, date }: { id?: string; name: string; date: string }) => {
    if (id) {
      setExams((prev) => prev.map((item) => (item.id === id ? { ...item, name, date } : item)));
      showNotice(`Updated ${name}`);
    } else {
      const newExam: ExamItem = {
        id:
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `exam-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name,
        date,
        done: false,
        createdAt: Date.now(),
      };
      setExams((prev) => [newExam, ...prev]);
      showNotice(`Added ${name}`);
    }
  };

  const handleQuickAddSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = quickName.trim();
    if (!trimmed) {
      setQuickError('Enter an exam name.');
      quickNameInputRef.current?.focus();
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(quickDate)) {
      setQuickError('Pick a valid exam date.');
      return;
    }
    handleSaveExam({ name: trimmed, date: quickDate });
    setQuickName('');
    setQuickError('');
  };

  const handleToggleDone = (id: string) => {
    setExams((prev) =>
      prev.map((exam) => {
        if (exam.id !== id) return exam;
        const nextDone = !exam.done;
        showNotice(nextDone ? `Marked ${exam.name} as done` : `Moved ${exam.name} back to upcoming`);
        return { ...exam, done: nextDone };
      })
    );
  };

  const handleDeleteExam = (id: string) => {
    const target = exams.find((exam) => exam.id === id);
    setExams((prev) => prev.filter((exam) => exam.id !== id));
    if (target) {
      showNotice(`Deleted ${target.name}`);
    }
  };

  const handleLoadSamples = () => {
    const samples = createSampleExams(todayKey);
    setExams(samples);
    setFilter('all');
    showNotice('Loaded sample Class 12 schedule');
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const filterOptions: Array<{ key: ExamFilter; label: string; count: number }> = [
    { key: 'all', label: 'All', count: stats.totalCount },
    { key: 'upcoming', label: 'Active', count: stats.upcomingCount },
    { key: 'urgent', label: '7 Days', count: stats.urgentCount },
    { key: 'done', label: 'Done', count: stats.doneCount },
  ];

  return (
    <div id="top" className="flex min-h-dvh flex-col bg-[var(--canvas)] text-[var(--text-primary)]">
      <Header onAddExam={handleOpenAddModal} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        {/* Intro heading */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1
              className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)]"
              style={{ textWrap: 'balance' }}
            >
              Class 12 Exam Countdown
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-[var(--text-secondary)]">
              <span className="tabular-nums">Today · {formatReadableDate(todayKey)}</span>
              <span aria-hidden="true" className="mx-2 text-[var(--text-muted)]">
                ·
              </span>
              <span>Exams within 7 days appear in red.</span>
            </p>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] px-3.5 text-sm font-medium text-[var(--text-secondary)] hover:border-[var(--text-muted)] hover:text-[var(--text-primary)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)]"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Light mode</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Dark mode</span>
              </>
            )}
          </button>
        </div>

        {/* Progress Bar Summary */}
        <div className="mt-6">
          <ProgressSummary
            totalCount={stats.totalCount}
            doneCount={stats.doneCount}
            urgentCount={stats.urgentCount}
            nextExam={stats.nextExam}
          />
        </div>

        {/* Inline Quick-Add Form */}
        <section
          aria-label="Quick add exam"
          className="mt-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface)] p-4 sm:p-5"
        >
          <form
            onSubmit={handleQuickAddSubmit}
            noValidate
            className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_200px_auto] md:items-end"
          >
            <div className="min-w-0">
              <label
                htmlFor="quick-exam-name"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Exam name
              </label>
              <input
                ref={quickNameInputRef}
                id="quick-exam-name"
                type="text"
                maxLength={60}
                value={quickName}
                onChange={(e) => {
                  setQuickName(e.target.value);
                  if (quickError) setQuickError('');
                }}
                placeholder="e.g. Mathematics, Biology, Accountancy"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--canvas)] px-3.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--text-primary)]/20 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="quick-exam-date"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Exam date
              </label>
              <input
                id="quick-exam-date"
                type="date"
                value={quickDate}
                onChange={(e) => {
                  setQuickDate(e.target.value);
                  if (quickError) setQuickError('');
                }}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--canvas)] px-3.5 font-mono text-base tabular-nums text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--text-primary)]/20 transition-colors"
              />
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[var(--cta-bg)] px-5 text-sm font-semibold text-[var(--cta-fg)] hover:bg-[var(--cta-hover)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Exam</span>
            </button>
          </form>

          {quickError && (
            <p role="alert" className="mt-2.5 text-sm font-medium text-[var(--urgent-text)]">
              {quickError}
            </p>
          )}
        </section>

        {/* Filter & Sort Toolbar */}
        <section
          id="filters"
          aria-label="Filter and sort exams"
          className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div
            role="tablist"
            aria-label="Exam view filter"
            className="grid grid-cols-4 gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-1 sm:inline-flex"
          >
            {filterOptions.map((option) => {
              const active = filter === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(option.key)}
                  className={`min-h-[40px] rounded-lg px-2 sm:px-3.5 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)] ${
                    active
                      ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{option.label}</span>
                  <span
                    className={`ml-1 sm:ml-1.5 font-mono text-[11px] sm:text-xs tabular-nums ${
                      option.key === 'urgent' && option.count > 0 && !active
                        ? 'text-[var(--urgent-text)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {option.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <div className="relative flex items-center">
              <ArrowUpDown
                className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <label htmlFor="sort-exams-select" className="sr-only">
                Sort exams
              </label>
              <select
                id="sort-exams-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as ExamSort)}
                className="min-h-[44px] appearance-none rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] pl-9 pr-8 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--text-muted)] focus:border-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--text-primary)]/20 cursor-pointer"
              >
                <option value="soonest">Soonest first</option>
                <option value="latest">Latest first</option>
                <option value="name">Name (A–Z)</option>
              </select>
            </div>
          </div>
        </section>

        {/* Subtle live action confirmation */}
        <div
          aria-live="polite"
          className="mt-3 min-h-[20px] text-xs font-medium text-[var(--text-muted)]"
        >
          {notice}
        </div>

        {/* Countdown Cards Grid */}
        <section id="exams" aria-label="Exam countdown cards" className="mt-2">
          {exams.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface)] px-6 py-14 text-center">
              <CalendarPlus
                className="h-9 w-9 text-[var(--text-muted)]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <h2 className="mt-4 text-lg font-bold text-[var(--text-primary)]">
                No exams saved yet
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-[var(--text-secondary)]">
                Add your Class 12 exam dates above, or load a sample schedule to see how countdowns
                and progress tracking look.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--cta-bg)] px-4 text-sm font-semibold text-[var(--cta-fg)] hover:bg-[var(--cta-hover)] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Exam</span>
                </button>
                <button
                  type="button"
                  onClick={handleLoadSamples}
                  className="min-h-[44px] rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--text-muted)] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
                >
                  Load sample schedule
                </button>
              </div>
            </div>
          ) : visibleExams.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface)] px-6 py-12 text-center">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                No exams match this filter
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Switch back to see all {stats.totalCount} saved exams.
              </p>
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="mt-5 min-h-[44px] rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--text-muted)] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
              >
                Show all exams
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {visibleExams.map((exam) => (
                <ExamCard
                  key={exam.id}
                  exam={exam}
                  todayKey={todayKey}
                  onToggleDone={handleToggleDone}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDeleteExam}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-[var(--border-hairline)] py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-[var(--text-muted)] sm:flex-row sm:px-6 lg:px-8">
          <span>Saved automatically on this device via browser storage.</span>
          <span className="tabular-nums">BoardClock · Class 12 Study Planner</span>
        </div>
      </footer>

      <ExamFormModal
        isOpen={isModalOpen}
        editingExam={editingExam}
        onClose={() => {
          setIsModalOpen(false);
          setEditingExam(null);
        }}
        onSave={handleSaveExam}
      />
    </div>
  );
}
