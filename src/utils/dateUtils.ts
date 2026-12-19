const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function formatLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayDateKey(): string {
  return formatLocalDateKey(new Date());
}

export function parseLocalDate(dateKey: string): Date {
  const [yearStr, monthStr, dayStr] = dateKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    return new Date(NaN);
  }
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

export function addDaysToDateKey(baseDateKey: string, offsetDays: number): string {
  const base = parseLocalDate(baseDateKey);
  base.setDate(base.getDate() + offsetDays);
  return formatLocalDateKey(base);
}

export function getDaysRemaining(examDateKey: string, todayDateKey: string): number {
  const examDate = parseLocalDate(examDateKey);
  const todayDate = parseLocalDate(todayDateKey);
  if (Number.isNaN(examDate.getTime()) || Number.isNaN(todayDate.getTime())) {
    return 0;
  }
  return Math.round((examDate.getTime() - todayDate.getTime()) / MS_PER_DAY);
}

export function formatReadableDate(dateKey: string): string {
  const date = parseLocalDate(dateKey);
  if (Number.isNaN(date.getTime())) {
    return dateKey;
  }
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function isUrgentExam(daysRemaining: number, done: boolean): boolean {
  return !done && daysRemaining <= 7;
}

export function getCountdownDisplay(daysRemaining: number, done: boolean): {
  value: string;
  unit: string;
  statusLabel: string;
} {
  if (done) {
    return {
      value: daysRemaining < 0 ? String(Math.abs(daysRemaining)) : String(daysRemaining),
      unit:
        daysRemaining === 0
          ? 'today · done'
          : daysRemaining > 0
            ? `${daysRemaining === 1 ? 'day' : 'days'} early`
            : `${Math.abs(daysRemaining) === 1 ? 'day' : 'days'} ago`,
      statusLabel: 'Completed',
    };
  }

  if (daysRemaining < 0) {
    const abs = Math.abs(daysRemaining);
    return {
      value: String(abs),
      unit: abs === 1 ? 'day past' : 'days past',
      statusLabel: 'Past due',
    };
  }

  if (daysRemaining === 0) {
    return {
      value: '0',
      unit: 'days left',
      statusLabel: 'Exam today',
    };
  }

  if (daysRemaining === 1) {
    return {
      value: '1',
      unit: 'day left',
      statusLabel: 'Tomorrow · Urgent',
    };
  }

  if (daysRemaining <= 7) {
    return {
      value: String(daysRemaining),
      unit: 'days left',
      statusLabel: 'Within 7 days',
    };
  }

  if (daysRemaining <= 21) {
    return {
      value: String(daysRemaining),
      unit: 'days left',
      statusLabel: 'Coming up',
    };
  }

  return {
    value: String(daysRemaining),
    unit: 'days left',
    statusLabel: 'On track',
  };
}

export function msUntilNextLocalMidnight(): number {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5, 0);
  return Math.max(1000, next.getTime() - now.getTime());
}
