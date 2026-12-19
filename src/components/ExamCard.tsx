import { useEffect, useState } from 'react';
import { Check, Pencil, Trash2 } from 'lucide-react';
import { ExamItem } from '../types/exam';
import {
  formatReadableDate,
  getCountdownDisplay,
  getDaysRemaining,
  isUrgentExam,
} from '../utils/dateUtils';

interface ExamCardProps {
  exam: ExamItem;
  todayKey: string;
  onToggleDone: (id: string) => void;
  onEdit: (exam: ExamItem) => void;
  onDelete: (id: string) => void;
}

export function ExamCard({ exam, todayKey, onToggleDone, onEdit, onDelete }: ExamCardProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const daysRemaining = getDaysRemaining(exam.date, todayKey);
  const urgent = isUrgentExam(daysRemaining, exam.done);
  const countdown = getCountdownDisplay(daysRemaining, exam.done);
  const readableDate = formatReadableDate(exam.date);

  useEffect(() => {
    if (!confirmingDelete) return;
    const timer = window.setTimeout(() => setConfirmingDelete(false), 4500);
    return () => window.clearTimeout(timer);
  }, [confirmingDelete]);

  const cardClasses = exam.done
    ? 'bg-[var(--done-surface)] border-[var(--done-border)]'
    : urgent
      ? 'bg-[var(--urgent-surface)] border-[var(--urgent-border)]'
      : 'bg-[var(--surface)] border-[var(--border-hairline)]';

  const statusTextClass = exam.done
    ? 'text-[var(--done-text)] font-semibold'
    : urgent
      ? 'text-[var(--urgent-text)] font-semibold'
      : 'text-[var(--text-muted)]';

  const numberTextClass = exam.done
    ? 'text-[var(--done-text)] opacity-80'
    : urgent
      ? 'text-[var(--urgent-text)]'
      : 'text-[var(--text-primary)]';

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border p-5 sm:p-6 transition-colors duration-200 ${cardClasses}`}
    >
      <div>
        {/* Quiet 1-line unboxed metadata header */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-[13px] text-[var(--text-secondary)]">
          <time dateTime={exam.date} className="tabular-nums">
            {readableDate}
          </time>
          <span aria-hidden="true" className="text-[var(--text-muted)]">
            ·
          </span>
          <span className={statusTextClass}>{countdown.statusLabel}</span>
        </div>

        {/* Exam Name */}
        <h2
          className={`mt-2.5 text-xl sm:text-2xl font-bold leading-snug tracking-tight break-words ${
            exam.done
              ? 'line-through decoration-[var(--done-text)]/60 text-[var(--text-secondary)]'
              : 'text-[var(--text-primary)]'
          }`}
        >
          {exam.name}
        </h2>

        {/* Big Countdown Numeral */}
        <div className="mt-5 flex items-baseline gap-2.5">
          <span
            className={`font-mono text-5xl sm:text-6xl font-bold leading-none tracking-tight tabular-nums ${numberTextClass}`}
          >
            {countdown.value}
          </span>
          <span
            className={`text-sm sm:text-base font-medium ${
              urgent ? 'text-[var(--urgent-accent)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            {countdown.unit}
          </span>
        </div>
      </div>

      {/* Footer Actions: Mark as Done toggle + Edit/Delete */}
      <div className="mt-6 flex items-center justify-between gap-2 border-t border-[var(--border-hairline)]/80 pt-4">
        <button
          type="button"
          onClick={() => onToggleDone(exam.id)}
          aria-pressed={exam.done}
          className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)] ${
            exam.done
              ? 'border-[var(--done-border)] bg-[var(--done-text)]/15 text-[var(--done-text)] hover:bg-[var(--done-text)]/20 focus-visible:ring-[var(--done-text)]'
              : urgent
                ? 'border-[var(--urgent-border)] bg-[var(--surface)]/70 text-[var(--text-primary)] hover:bg-[var(--surface)] focus-visible:ring-[var(--urgent-text)]'
                : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-primary)] hover:border-[var(--text-muted)] focus-visible:ring-[var(--text-primary)]'
          }`}
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
              exam.done
                ? 'border-[var(--done-text)] bg-[var(--done-text)] text-white dark:text-[#0c0f14]'
                : 'border-[var(--text-muted)]'
            }`}
            aria-hidden="true"
          >
            {exam.done && <Check className="h-3.5 w-3.5 stroke-[3]" />}
          </span>
          <span>{exam.done ? 'Completed' : 'Mark as Done'}</span>
        </button>

        {confirmingDelete ? (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onDelete(exam.id)}
              aria-label={`Confirm delete ${exam.name}`}
              className="min-h-[44px] rounded-xl bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-700 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="min-h-[44px] rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)]"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(exam)}
              aria-label={`Edit ${exam.name}`}
              title="Edit exam"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)]"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              aria-label={`Delete ${exam.name}`}
              title="Delete exam"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-red-500/10 hover:text-[var(--urgent-text)] active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--urgent-text)]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
