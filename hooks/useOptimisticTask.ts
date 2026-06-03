'use client';

import { useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { TaskWithAssignee, TaskStatus } from '@/lib/types/supabase';

type TaskPatch = Partial<Pick<TaskWithAssignee, 'title' | 'description' | 'status' | 'assignee_id' | 'due_date'>>;

interface UseOptimisticTaskReturn {
  tasks: TaskWithAssignee[];
  updateTask: (id: string, patch: TaskPatch) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  applyRealtimeUpdate: (update: Partial<TaskWithAssignee> & { id: string }) => void;
  applyRealtimeInsert: (task: TaskWithAssignee) => void;
  applyRealtimeDelete: (taskId: string) => void;
  toast: { message: string; type: 'error' | 'success' } | null;
  clearToast: () => void;
}

export function useOptimisticTask(initialTasks: TaskWithAssignee[]): UseOptimisticTaskReturn {
  const [tasks, setTasks] = useState<TaskWithAssignee[]>(initialTasks);
  const [toast, setToast] = useState<{ message: string; type: 'error' | 'success' } | null>(null);

  function showToast(message: string, type: 'error' | 'success') {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }

  const updateTask = useCallback(async (id: string, patch: TaskPatch) => {
    // Snapshot for rollback
    const prev = tasks.find((t) => t.id === id);
    if (!prev) return;

    // Optimistic update
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));

    const supabase = createClient();
    const { error } = await supabase
      .from('tasks')
      .update(patch as Record<string, TaskStatus | string | null>)
      .eq('id', id);

    if (error) {
      // Rollback
      setTasks((ts) => ts.map((t) => (t.id === id ? prev : t)));
      showToast('Failed to save change. Rolled back.', 'error');
    }
  }, [tasks]);

  const deleteTask = useCallback(async (id: string) => {
    const prev = tasks.find((t) => t.id === id);
    if (!prev) return;

    setTasks((ts) => ts.filter((t) => t.id !== id));

    const supabase = createClient();
    const { error } = await supabase.from('tasks').delete().eq('id', id);

    if (error) {
      setTasks((ts) => [prev, ...ts]);
      showToast('Failed to delete task.', 'error');
    }
  }, [tasks]);

  const applyRealtimeUpdate = useCallback((update: Partial<TaskWithAssignee> & { id: string }) => {
    setTasks((ts) =>
      ts.map((t) => (t.id === update.id ? { ...t, ...update } : t)),
    );
  }, []);

  const applyRealtimeInsert = useCallback((task: TaskWithAssignee) => {
    setTasks((ts) => {
      if (ts.find((t) => t.id === task.id)) return ts;
      return [task, ...ts];
    });
  }, []);

  const applyRealtimeDelete = useCallback((taskId: string) => {
    setTasks((ts) => ts.filter((t) => t.id !== taskId));
  }, []);

  return {
    tasks,
    updateTask,
    deleteTask,
    applyRealtimeUpdate,
    applyRealtimeInsert,
    applyRealtimeDelete,
    toast,
    clearToast: () => setToast(null),
  };
}
