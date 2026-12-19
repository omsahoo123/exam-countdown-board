interface ProgressSummaryProps {
  totalCount: number;
  doneCount: number;
  urgentCount: number;
  nextExam: { name: string; daysRemaining: number } | null;
}

export function ProgressSummary({
  totalCount,
  doneCount,
  urgentCount,
  nextExam,
}: ProgressSummaryProps) {
  const ratio = totalCount === 0 ? 0 : Math.min(1, Math.max(0, doneCount / totalCount));
  const percent = Math.round(ratio * 100);
  const allComplete = totalCount > 0 && doneCount === totalCount;

  let nextText = 'No pending exams';
  if (nextExam) {
    if (nextExam.daysRemaining < 0) {
      const abs = Math.abs(nextExam.daysRemaining);
      nextText = `Past due: ${nextExam.name} (${abs} ${abs === 1 ? 'day' : 'days'} ago)`;
    } else if (nextExam.daysRemaining === 0) {
      nextText = `Today: ${nextExam.name}`;
    } else if (nextExam.daysRemaining === 1) {
      nextText = `Next: ${nextExam.name} tomorrow`;
    } else {
      nextText = `Next: ${nextExam.name} in ${nextExam.daysRemaining} days`;
    }
  } else if (totalCount === 0) {
    nextText = 'Add your first exam to start tracking';
  }

  return (
    <section
      id="progress"
      aria-label="Exam completion progress"
      className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Overall progress
          </p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[var(--text-primary)]">
              {doneCount} of {totalCount}
            </span>
            <span className="text-sm sm:text-base font-medium text-[var(--text-secondary)]">
              {totalCount === 1 ? 'exam completed' : 'exams completed'}
            </span>
          </div>
        </div>

        <div className="flex items-baseline gap-2 sm:text-right">
          <span
            className={`font-mono text-3xl sm:text-4xl font-bold tabular-nums leading-none ${
              allComplete ? 'text-[var(--done-text)]' : 'text-[var(--text-primary)]'
            }`}
          >
            {percent}%
          </span>
        </div>
      </div>

      {/* Compositor-friendly progress bar using scaleX */}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={`${percent}% of exams completed`}
        className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[var(--accent-track)]"
      >
        <div
          className="h-full w-full origin-left rounded-full bg-[var(--accent-fill)] transition-transform duration-300 ease-out"
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>

      {/* Quiet unboxed metadata line */}
      <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-[var(--text-secondary)]">
        {allComplete ? (
          <span className="font-medium text-[var(--done-text)]">
            All exams completed — well done.
          </span>
        ) : (
          <>
            <span
              className={
                urgentCount > 0
                  ? 'font-semibold text-[var(--urgent-text)] tabular-nums'
                  : 'tabular-nums'
              }
            >
              {urgentCount === 0
                ? '0 within 7 days'
                : urgentCount === 1
                  ? '1 within 7 days'
                  : `${urgentCount} within 7 days`}
            </span>
            <span aria-hidden="true" className="text-[var(--text-muted)]">
              ·
            </span>
            <span className="truncate">{nextText}</span>
          </>
        )}
      </div>
    </section>
  );
}
