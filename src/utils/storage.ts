import { ExamItem, ThemeMode } from '../types/exam';
import { addDaysToDateKey, getTodayDateKey } from './dateUtils';

const EXAMS_STORAGE_KEY = 'boardclock_exams_v1';
const THEME_STORAGE_KEY = 'boardclock_theme_v1';

export function createSampleExams(baseDateKey: string = getTodayDateKey()): ExamItem[] {
  const now = Date.now();
  return [
    {
      id: 'sample-english',
      name: 'English Core',
      date: addDaysToDateKey(baseDateKey, -2),
      done: true,
      createdAt: now - 5000,
    },
    {
      id: 'sample-physics',
      name: 'Physics Theory',
      date: addDaysToDateKey(baseDateKey, 3),
      done: false,
      createdAt: now - 4000,
    },
    {
      id: 'sample-chemistry',
      name: 'Chemistry',
      date: addDaysToDateKey(baseDateKey, 6),
      done: false,
      createdAt: now - 3000,
    },
    {
      id: 'sample-mathematics',
      name: 'Mathematics',
      date: addDaysToDateKey(baseDateKey, 14),
      done: false,
      createdAt: now - 2000,
    },
    {
      id: 'sample-cs',
      name: 'Computer Science',
      date: addDaysToDateKey(baseDateKey, 22),
      done: false,
      createdAt: now - 1000,
    },
  ];
}

function isValidExam(value: unknown): value is ExamItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.name === 'string' &&
    item.name.trim().length > 0 &&
    typeof item.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
    typeof item.done === 'boolean' &&
    typeof item.createdAt === 'number'
  );
}

export function loadExams(): ExamItem[] {
  try {
    const raw = window.localStorage.getItem(EXAMS_STORAGE_KEY);
    if (raw === null) {
      const defaults = createSampleExams();
      saveExams(defaults);
      return defaults;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isValidExam);
  } catch {
    return createSampleExams();
  }
}

export function saveExams(exams: ExamItem[]): void {
  try {
    window.localStorage.setItem(EXAMS_STORAGE_KEY, JSON.stringify(exams));
  } catch {
    // Ignore storage quota or private-browsing write errors gracefully
  }
}

export function loadTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors gracefully
  }
}
