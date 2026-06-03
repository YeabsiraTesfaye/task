import type { TaskStatus } from '@/lib/types/supabase';

export const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; color: string; bg: string; dot: string }
> = {
  todo: {
    label: 'To Do',
    color: 'text-ink-muted',
    bg: 'bg-canvas-warm',
    dot: 'bg-ink-faint',
  },
  in_progress: {
    label: 'In Progress',
    color: 'text-cobalt-brand',
    bg: 'bg-cobalt-pale',
    dot: 'bg-cobalt-brand',
  },
  done: {
    label: 'Done',
    color: 'text-jade-brand',
    bg: 'bg-jade-pale',
    dot: 'bg-jade-brand',
  },
};

export const ALL_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'done'];
