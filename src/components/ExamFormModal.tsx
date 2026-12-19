import { FormEvent, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { ExamItem } from '../types/exam';
import { addDaysToDateKey, getTodayDateKey } from '../utils/dateUtils';

const QUICK_SUBJECTS = [
  'Physics',
  'Chemistry',
  'Mathematics',
  'Biology',
  'English Core',
  'Computer Science',
  'Accountancy',
  'Economics',
];

interface ExamFormModalProps {
  isOpen: boolean;
  editingExam: ExamItem | null;
  onClose: () => void;
  onSave: (payload: { name: string; date: string; id?: string }) => void;
}

export function ExamFormModal({ isOpen, editingExam, onClose, onSave }: ExamFormModalProps) {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingExam) {
      setName(editingExam.name);
      setDate(editingExam.date);
    } else {
      setName('');
      setDate(addDaysToDateKey(getTodayDateKey(), 7));
    }
    setError('');

    const focusTimer = window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 60);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, editingExam, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter an exam name before saving.');
      nameInputRef.current?.focus();
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError('Choose a valid exam date.');
      return;
    }
    onSave({
      id: editingExam?.id,
      name: trimmed,
      date,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exam-modal-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="animate-backdrop-in fixed inset-0 bg-black/60 backdrop-blur-[2px] cursor-default"
      />

      {/* Sheet on mobile / centered modal on desktop */}
      <div className="animate-sheet-up sm:animate-modal-in relative z-10 w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5 pb-7 sm:p-6 shadow-2xl">
        {/* Mobile grab handle */}
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--border-hairline)] sm:hidden"
        />

        <div className="flex items-center justify-between gap-4">
          <h2
            id="exam-modal-title"
            className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]"
          >
            {editingExam ? 'Edit Exam' : 'Add Exam'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex min-h-[44px] min-w-[44px] -mr-2 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-5" noValidate>
          <div>
            <label
              htmlFor="exam-name-input"
              className="block text-sm font-medium text-[var(--text-secondary)]"
            >
              Exam name
            </label>
            <input
              ref={nameInputRef}
              id="exam-name-input"
              type="text"
              maxLength={60}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Physics Theory"
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--canvas)] px-3.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--text-primary)]/20 transition-colors"
            />

            {!editingExam && (
              <div className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Quick subject suggestions">
                {QUICK_SUBJECTS.map((subject) => (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => {
                      setName(subject);
                      if (error) setError('');
                    }}
                    className="min-h-[34px] rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--text-muted)] hover:text-[var(--text-primary)] active:scale-[0.97] transition-all whitespace-nowrap cursor-pointer"
                  >
                    {subject}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="exam-date-input"
              className="block text-sm font-medium text-[var(--text-secondary)]"
            >
              Exam date
            </label>
            <input
              id="exam-date-input"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (error) setError('');
              }}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--canvas)] px-3.5 font-mono text-base tabular-nums text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--text-primary)]/20 transition-colors"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-[var(--urgent-text)]">
              {error}
            </p>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] flex-1 rounded-xl border border-[var(--border-hairline)] bg-transparent px-4 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[48px] flex-[1.5] rounded-xl bg-[var(--cta-bg)] px-4 text-sm font-semibold text-[var(--cta-fg)] hover:bg-[var(--cta-hover)] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
            >
              {editingExam ? 'Save Changes' : 'Save Exam'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
