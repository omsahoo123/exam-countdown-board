import { Plus } from 'lucide-react';

interface HeaderProps {
  onAddExam: () => void;
}

export function Header({ onAddExam }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--canvas)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="text-lg font-extrabold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)] rounded-sm"
        >
          BoardClock
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--text-secondary)]"
        >
          <a
            href="#progress"
            className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 py-1 hover:underline underline-offset-4"
          >
            Progress
          </a>
          <a
            href="#exams"
            className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 py-1 hover:underline underline-offset-4"
          >
            Countdown
          </a>
          <a
            href="#filters"
            className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 py-1 hover:underline underline-offset-4"
          >
            Filters
          </a>
        </nav>

        <button
          type="button"
          onClick={onAddExam}
          className="inline-flex min-h-[40px] sm:min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--cta-bg)] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[var(--cta-fg)] hover:bg-[var(--cta-hover)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)]"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add Exam</span>
        </button>
      </div>
    </header>
  );
}
