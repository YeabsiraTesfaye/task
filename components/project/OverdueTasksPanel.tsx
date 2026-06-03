'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatDate } from '@/lib/utils/date';
import { cn } from '@/lib/utils/cn';

interface OverdueTask {
  id: string;
  title: string;
  due_date: string;
  assignee_name: string | null;
  project_id: string;
}

interface OverdueTasksPanelProps {
  projectId: string;
}

export function OverdueTasksPanel({ projectId }: OverdueTasksPanelProps) {
  const [open, setOpen] = useState(false);
  const [tasks, setTasks] = useState<OverdueTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchOverdue() {
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error: fnError } = await supabase.functions.invoke('overdue-tasks', {
      body: { project_id: projectId },
    });

    if (fnError) {
      setError(fnError.message);
    } else {
      setTasks((data as { tasks: OverdueTask[] }).tasks ?? []);
    }
    setLoading(false);
    setOpen(true);
  }

  return (
    <>
      <button
        onClick={fetchOverdue}
        disabled={loading}
        className="btn-secondary text-xs gap-1.5"
      >
        <svg className="w-3.5 h-3.5 text-rose-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        {loading ? 'Loading…' : 'Overdue tasks'}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-ink/20 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative card shadow-panel w-full max-w-lg p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-medium text-ink flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-brand animate-pulse-soft" />
                Overdue tasks
              </h2>
              <button onClick={() => setOpen(false)} className="btn-ghost p-1.5">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {error && (
              <p className="text-sm text-rose-brand bg-rose-pale rounded-lg p-3 mb-4">{error}</p>
            )}

            {tasks.length === 0 && !error ? (
              <div className="py-8 text-center">
                <div className="w-10 h-10 rounded-full bg-jade-pale flex items-center justify-center mx-auto mb-3">
                  <svg className="w-5 h-5 text-jade-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-ink">No overdue tasks</p>
                <p className="text-xs text-ink-muted mt-1">Everything is on track.</p>
              </div>
            ) : (
              <ul className="divide-y divide-canvas-warm">
                {tasks.map((t) => (
                  <li key={t.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{t.title}</p>
                      <p className="text-xs text-ink-muted mt-0.5">
                        {t.assignee_name ?? 'Unassigned'}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-rose-brand bg-rose-pale px-2 py-0.5 rounded-full">
                      {formatDate(t.due_date)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </>
  );
}
