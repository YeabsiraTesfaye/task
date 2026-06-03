'use client';

import { useState, useEffect, useRef } from 'react';
import { StatusBadge } from './StatusBadge';
import { AssigneePicker } from './AssigneePicker';
import { ALL_STATUSES, STATUS_CONFIG } from '@/lib/utils/task-status';
import { formatDate, isOverdue, getDueDateLabel } from '@/lib/utils/date';
import { cn } from '@/lib/utils/cn';
import type { TaskWithAssignee, TaskStatus } from '@/lib/types/supabase';

interface Member {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
}

interface TaskDetailPanelProps {
  task: TaskWithAssignee;
  members: Member[];
  onClose: () => void;
  onUpdate: (id: string, patch: Partial<Pick<TaskWithAssignee, 'title' | 'description' | 'status' | 'assignee_id' | 'due_date'>>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function TaskDetailPanel({ task, members, onClose, onUpdate, onDelete }: TaskDetailPanelProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [editingDesc, setEditingDesc] = useState(false);
  const [description, setDescription] = useState(task.description ?? '');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);

  // Sync if task changes externally (realtime)
  useEffect(() => {
    if (!editingTitle) setTitle(task.title);
    if (!editingDesc) setDescription(task.description ?? '');
  }, [task, editingTitle, editingDesc]);

  useEffect(() => {
    if (editingTitle) titleRef.current?.focus();
  }, [editingTitle]);

  useEffect(() => {
    if (editingDesc) descRef.current?.focus();
  }, [editingDesc]);

  async function saveTitle() {
    if (title.trim() === task.title) { setEditingTitle(false); return; }
    setSaving(true);
    await onUpdate(task.id, { title: title.trim() });
    setSaving(false);
    setEditingTitle(false);
  }

  async function saveDescription() {
    const val = description.trim() || null;
    if (val === (task.description ?? null)) { setEditingDesc(false); setDirty(false); return; }
    setSaving(true);
    await onUpdate(task.id, { description: val });
    setSaving(false);
    setEditingDesc(false);
    setDirty(false);
  }

  async function handleStatusChange(status: TaskStatus) {
    await onUpdate(task.id, { status });
  }

  async function handleAssigneeChange(userId: string | null) {
    await onUpdate(task.id, { assignee_id: userId });
  }

  async function handleDueDateChange(e: React.ChangeEvent<HTMLInputElement>) {
    await onUpdate(task.id, { due_date: e.target.value || null });
  }

  const overdue = isOverdue(task.due_date) && task.status !== 'done';

  return (
    <aside className="w-full md:w-96 shrink-0 bg-white border-l border-canvas-warm flex flex-col h-full animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-canvas-warm">
        <span className="text-xs font-medium text-ink-muted uppercase tracking-wider">Task detail</span>
        <button onClick={onClose} className="btn-ghost p-1.5 rounded">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Title */}
        <div>
          {editingTitle ? (
            <div className="flex flex-col gap-2">
              <input
                ref={titleRef}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveTitle();
                  if (e.key === 'Escape') { setTitle(task.title); setEditingTitle(false); }
                }}
                className="input font-display text-lg"
              />
              <div className="flex gap-2">
                <button onClick={saveTitle} disabled={saving} className="btn-primary text-xs px-3 py-1.5">
                  {saving ? 'Saving…' : 'Save'}
                </button>
                <button onClick={() => { setTitle(task.title); setEditingTitle(false); }} className="btn-secondary text-xs px-3 py-1.5">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setEditingTitle(true)}
              className="w-full text-left group"
            >
              <h2 className={cn(
                'font-display text-lg font-medium leading-snug group-hover:text-amber-brand transition-colors',
                task.status === 'done' ? 'line-through text-ink-muted' : 'text-ink',
              )}>
                {task.title}
                <span className="ml-2 opacity-0 group-hover:opacity-100 inline-block transition-opacity">
                  <svg className="inline w-3.5 h-3.5 text-ink-faint" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </span>
              </h2>
            </button>
          )}
        </div>

        {/* Status */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-ink-muted">Status</span>
          <div className="flex gap-1">
            {ALL_STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => handleStatusChange(s)}
                className={cn(
                  'px-2.5 py-1 rounded-full text-xs font-medium transition-all',
                  s === task.status
                    ? cn(STATUS_CONFIG[s].bg, STATUS_CONFIG[s].color, 'ring-1 ring-current')
                    : 'text-ink-faint hover:text-ink-muted bg-canvas-warm',
                )}
              >
                {STATUS_CONFIG[s].label}
              </button>
            ))}
          </div>
        </div>

        {/* Assignee */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-ink-muted">Assignee</span>
          <AssigneePicker members={members} value={task.assignee_id} onChange={handleAssigneeChange} />
        </div>

        {/* Due date */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-ink-muted">Due date</span>
          <div className="flex items-center gap-2">
            {overdue && (
              <span className="text-xs text-rose-brand">{getDueDateLabel(task.due_date)}</span>
            )}
            <input
              type="date"
              value={task.due_date ?? ''}
              onChange={handleDueDateChange}
              className="text-xs border border-canvas-warm rounded-lg px-2 py-1 text-ink bg-white hover:border-ink-faint focus:outline-none focus:border-ink transition-colors"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-ink-muted">Description</span>
            {!editingDesc && (
              <button onClick={() => setEditingDesc(true)} className="btn-ghost text-xs px-2 py-1">
                {task.description ? 'Edit' : 'Add'}
              </button>
            )}
          </div>
          {editingDesc ? (
            <div className="flex flex-col gap-2">
              <textarea
                ref={descRef}
                value={description}
                onChange={(e) => { setDescription(e.target.value); setDirty(true); }}
                onKeyDown={(e) => { if (e.key === 'Escape') { setDescription(task.description ?? ''); setEditingDesc(false); setDirty(false); } }}
                rows={4}
                placeholder="Add a description…"
                className="input resize-none text-sm"
              />
              <div className="flex gap-2">
                <button onClick={saveDescription} disabled={saving || !dirty} className="btn-primary text-xs px-3 py-1.5">
                  {saving ? 'Saving…' : 'Save'}
                </button>
                <button onClick={() => { setDescription(task.description ?? ''); setEditingDesc(false); setDirty(false); }} className="btn-secondary text-xs px-3 py-1.5">
                  Cancel
                </button>
              </div>
            </div>
          ) : task.description ? (
            <p className="text-sm text-ink leading-relaxed whitespace-pre-wrap">{task.description}</p>
          ) : (
            <p className="text-sm text-ink-faint italic">No description</p>
          )}
        </div>

        {/* Meta */}
        <div className="pt-2 border-t border-canvas-warm">
          <p className="text-xs text-ink-faint">
            Created {formatDate(task.created_at)}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-canvas-warm">
        <button
          onClick={() => onDelete(task.id)}
          className="btn-ghost text-xs text-rose-brand hover:bg-rose-pale hover:text-rose-brand w-full justify-center"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          Delete task
        </button>
      </div>
    </aside>
  );
}
