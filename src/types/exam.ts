export interface ExamItem {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD local calendar date
  done: boolean;
  createdAt: number;
}

export type ExamFilter = 'all' | 'upcoming' | 'urgent' | 'done';

export type ExamSort = 'soonest' | 'latest' | 'name';

export type ThemeMode = 'dark' | 'light';
