'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { cn } from '@/lib/utils/cn';
import { ALL_STATUSES, STATUS_CONFIG } from '@/lib/utils/task-status';
import type { TaskStatus } from '@/lib/types/supabase';

interface Member {
  id: string;
  full_name: string | null;
}

interface TaskFiltersProps {
  members: Member[];
  statusFilter: string | null;
  assigneeFilter: string | null;
  totalCount: number;
  filteredCount: number;
}

export function TaskFilters({ members, statusFilter, assigneeFilter, totalCount, filteredCount }: TaskFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const updateParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(key, value);
      else params.delete(key);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const hasFilters = statusFilter || assigneeFilter;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Status filters */}
      <div className="flex items-center gap-1 bg-white rounded-lg border border-canvas-warm p-1">
        <button
          onClick={() => updateParam('status', null)}
          className={cn(
            'px-2.5 py-1 rounded-md text-xs font-medium transition-colors',
            !statusFilter ? 'bg-ink text-canvas' : 'text-ink-muted hover:text-ink hover:bg-canvas-warm',
          )}
        >
          All
        </button>
        {ALL_STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => updateParam('status', s === statusFilter ? null : s)}
            className={cn(
              'px-2.5 py-1 rounded-md text-xs font-medium transition-colors',
              s === statusFilter
                ? cn(STATUS_CONFIG[s].bg, STATUS_CONFIG[s].color)
                : 'text-ink-muted hover:text-ink hover:bg-canvas-warm',
            )}
          >
            {STATUS_CONFIG[s].label}
          </button>
        ))}
      </div>

      {/* Assignee filter */}
      <select
        value={assigneeFilter ?? ''}
        onChange={(e) => updateParam('assignee', e.target.value || null)}
        className="text-xs border border-canvas-warm rounded-lg px-2 py-1.5 bg-white text-ink hover:border-ink-faint focus:outline-none focus:border-ink transition-colors"
      >
        <option value="">All assignees</option>
        <option value="unassigned">Unassigned</option>
        {members.map((m) => (
          <option key={m.id} value={m.id}>
            {m.full_name ?? 'Unknown'}
          </option>
        ))}
      </select>

      {/* Clear + count */}
      {hasFilters && (
        <button
          onClick={() => {
            updateParam('status', null);
            updateParam('assignee', null);
          }}
          className="text-xs text-ink-muted hover:text-rose-brand transition-colors px-2 py-1.5"
        >
          Clear filters
        </button>
      )}

      <span className="ml-auto text-xs text-ink-faint">
        {hasFilters ? `${filteredCount} of ${totalCount}` : `${totalCount}`} task{totalCount !== 1 ? 's' : ''}
      </span>
    </div>
  );
}
