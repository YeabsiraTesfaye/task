'use client';

import { useState, useMemo, useCallback } from 'react';
import { TaskRow } from '@/components/task/TaskRow';
import { TaskDetailPanel } from '@/components/task/TaskDetailPanel';
import { TaskFilters } from './TaskFilters';
import { OverdueTasksPanel } from './OverdueTasksPanel';
import { EmptyState } from '@/components/ui/EmptyState';
import { useOptimisticTask } from '@/hooks/useOptimisticTask';
import { useTaskRealtime } from '@/hooks/useTaskRealtime';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils/cn';
import type { TaskWithAssignee, TaskStatus } from '@/lib/types/supabase';

interface Member {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
}

interface TaskListProps {
  initialTasks: TaskWithAssignee[];
  projectId: string;
  workspaceId: string;
  members: Member[];
  currentUserId: string;
  initialStatusFilter?: string;
  initialAssigneeFilter?: string;
}

export function TaskList({
  initialTasks,
  projectId,
  workspaceId,
  members,
  currentUserId,
  initialStatusFilter,
  initialAssigneeFilter,
}: TaskListProps) {
  const {
    tasks,
    updateTask,
    deleteTask,
    applyRealtimeUpdate,
    applyRealtimeInsert,
    applyRealtimeDelete,
    toast,
  } = useOptimisticTask(initialTasks);

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [addingTask, setAddingTask] = useState(false);
  const [creatingTask, setCreatingTask] = useState(false);

  // Realtime subscriptions
  useTaskRealtime({
    projectId,
    onUpdate: useCallback(applyRealtimeUpdate, [applyRealtimeUpdate]),
    onInsert: useCallback(applyRealtimeInsert, [applyRealtimeInsert]),
    onDelete: useCallback(applyRealtimeDelete, [applyRealtimeDelete]),
  });

  // Filters (read from URL params passed as props, updated by TaskFilters via URL)
  const statusFilter = initialStatusFilter as TaskStatus | undefined;
  const assigneeFilter = initialAssigneeFilter;

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (statusFilter && t.status !== statusFilter) return false;
      if (assigneeFilter === 'unassigned' && t.assignee_id !== null) return false;
      if (assigneeFilter && assigneeFilter !== 'unassigned' && t.assignee_id !== assigneeFilter) return false;
      return true;
    });
  }, [tasks, statusFilter, assigneeFilter]);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

  async function handleCreateTask() {
    if (!newTaskTitle.trim()) return;
    setCreatingTask(true);

    const supabase: any = createClient();
    const { data, error } = await supabase
      .from('tasks')
      .insert({
        project_id: projectId,
        title: newTaskTitle.trim(),
        status: 'todo',
        assignee_id: null,
      })
      .select('id, project_id, title, description, status, assignee_id, due_date, created_at')
      .single();

    if (!error && data) {
      applyRealtimeInsert({ ...data, assignee: null });
      setNewTaskTitle('');
      setAddingTask(false);
    }
    setCreatingTask(false);
  }

  async function handleDeleteTask(id: string) {
    setSelectedTaskId(null);
    await deleteTask(id);
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: task list */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="px-6 md:px-8 py-3 border-b border-canvas-warm bg-white flex flex-wrap items-center gap-3">
          <TaskFilters
            members={members}
            statusFilter={statusFilter ?? null}
            assigneeFilter={assigneeFilter ?? null}
            totalCount={tasks.length}
            filteredCount={filteredTasks.length}
          />
          <OverdueTasksPanel projectId={projectId} />
        </div>

        {/* Task rows */}
        <div className="flex-1 overflow-y-auto">
          {filteredTasks.length === 0 ? (
            <div className="p-8">
              <EmptyState
                title={tasks.length === 0 ? 'No tasks yet' : 'No matching tasks'}
                description={
                  tasks.length === 0
                    ? 'Add your first task to get started.'
                    : 'Try clearing the filters to see all tasks.'
                }
                action={
                  tasks.length === 0 ? (
                    <button onClick={() => setAddingTask(true)} className="btn-primary">
                      Add first task
                    </button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <div className="divide-y divide-canvas-warm">
              {filteredTasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  members={members}
                  onClick={() => setSelectedTaskId(task.id === selectedTaskId ? null : task.id)}
                  onUpdate={updateTask}
                />
              ))}
            </div>
          )}
        </div>

        {/* Add task input */}
        <div className="px-4 py-3 border-t border-canvas-warm bg-white">
          {addingTask ? (
            <div className="flex gap-2">
              <input
                type="text"
                className="input flex-1 text-sm"
                placeholder="Task title…"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreateTask();
                  if (e.key === 'Escape') { setAddingTask(false); setNewTaskTitle(''); }
                }}
              />
              <button onClick={handleCreateTask} disabled={!newTaskTitle.trim() || creatingTask} className="btn-primary text-sm">
                {creatingTask ? 'Adding…' : 'Add'}
              </button>
              <button onClick={() => { setAddingTask(false); setNewTaskTitle(''); }} className="btn-secondary text-sm">
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAddingTask(true)}
              className="flex items-center gap-2 text-sm text-ink-muted hover:text-ink transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Add task
            </button>
          )}
        </div>
      </div>

      {/* Right: task detail panel */}
      {selectedTask && (
        <TaskDetailPanel
          task={selectedTask}
          members={members}
          onClose={() => setSelectedTaskId(null)}
          onUpdate={updateTask}
          onDelete={handleDeleteTask}
        />
      )}

      {/* Toast notification */}
      {toast && (
        <div
          className={cn(
            'fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-xl shadow-panel text-sm font-medium animate-slide-up',
            toast.type === 'error'
              ? 'bg-rose-brand text-white'
              : 'bg-jade-brand text-white',
          )}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
