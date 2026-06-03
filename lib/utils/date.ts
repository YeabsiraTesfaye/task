import { format, isPast, isToday, formatDistanceToNow } from 'date-fns';

export function formatDate(date: string | null | undefined): string {
  if (!date) return '—';
  return format(new Date(date), 'MMM d, yyyy');
}

export function formatDateShort(date: string | null | undefined): string {
  if (!date) return '—';
  return format(new Date(date), 'MMM d');
}

export function isOverdue(date: string | null | undefined): boolean {
  if (!date) return false;
  const d = new Date(date);
  return isPast(d) && !isToday(d);
}

export function getDueDateLabel(date: string | null | undefined): string {
  if (!date) return '';
  const d = new Date(date);
  if (isToday(d)) return 'Due today';
  if (isOverdue(date)) return `${formatDistanceToNow(d)} overdue`;
  return `Due ${formatDate(date)}`;
}

export function formatRelative(date: string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}
