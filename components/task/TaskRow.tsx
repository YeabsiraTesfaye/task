'use client';

import { useState, useRef } from 'react';
import { StatusBadge } from './StatusBadge';
import { AssigneePicker } from './AssigneePicker';
import { cn } from '@/lib/utils/cn';
import { formatDateShort, isOverdue } from '@/lib/utils/date';
import { ALL_STATUSES, STATUS_CONFIG } from '@/lib/utils/task-status';
import type { TaskWithAssignee, TaskStatus } from '@/lib/types/supabase';

interface Member {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
}

interface TaskRowProps {
  task: TaskWithAssignee;
  members: Member[];
  onClick: () => void;
  onUpdate: (id: string, patch: { status?: TaskStatus; assignee_id?: string | null }) => Promise<void>;
}

export function TaskRow({ task, members, onClick, onUpdate }: TaskRowProps) {
  const [statusOpen, setStatusOpen] = useState(false);
  const statusRef = useRef<HTMLDivElement>(null);

  async function handleStatusChange(status: TaskStatus) {
    setStatusOpen(false);
    await onUpdate(task.id, { status });
  }

  async function handleAssigneeChange(userId: string | null) {
    await onUpdate(task.id, { assignee_id: userId });
  }

  const overdue = isOverdue(task.due_date) && task.status !== 'done';

  return (
    <div className="flex items-center gap-3 px-4 py-3 hover:bg-canvas/60 transition-colors group border-b border-canvas-warm last:border-0">
      {/* Status toggle */}
      <div ref={statusRef} className="relative shrink-0">
        <button
          onClick={(e) => { e.stopPropagation(); setStatusOpen((o) => !o); }}
          className="focus:outline-none"
          title="Change status"
        >
          <StatusBadge status={task.status} size="sm" />
        </button>
        {statusOpen && (
          <div className="absolute top-full left-0 mt-1 w-40 card shadow-panel z-20 py-1 animate-slide-up">
            {ALL_STATUSES.map((s) => (
              <button
                key={s}
                onClick={(e) => { e.stopPropagation(); handleStatusChange(s); }}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 text-xs text-left transition-colors',
                  s === task.status ? 'bg-canvas-warm' : 'hover:bg-canvas-warm',
                )}
              >
                <span className={cn('w-1.5 h-1.5 rounded-full', STATUS_CONFIG[s].dot)} />
                <span className={STATUS_CONFIG[s].color}>{STATUS_CONFIG[s].label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Title - clickable for detail */}
      <button
        onClick={onClick}
        className={cn(
          'flex-1 text-left text-sm font-medium truncate hover:text-amber-brand transition-colors',
          task.status === 'done' ? 'line-through text-ink-muted' : 'text-ink',
        )}
      >
        {task.title}
      </button>

      {/* Assignee */}
      <div className="shrink-0 hidden sm:block" onClick={(e) => e.stopPropagation()}>
        <AssigneePicker
          members={members}
          value={task.assignee_id}
          onChange={handleAssigneeChange}
        />
      </div>

      {/* Due date */}
      {task.due_date && (
        <span
          className={cn(
            'shrink-0 hidden md:block text-xs px-2 py-0.5 rounded-full',
            overdue
              ? 'bg-rose-pale text-rose-brand'
              : task.status === 'done'
              ? 'text-ink-faint bg-canvas-warm'
              : 'text-ink-muted bg-canvas-warm',
          )}
        >
          {formatDateShort(task.due_date)}
        </span>
      )}

      {/* Detail arrow */}
      <button
        onClick={onClick}
        className="shrink-0 p-1 rounded opacity-0 group-hover:opacity-100 text-ink-faint hover:text-ink transition-all"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}
