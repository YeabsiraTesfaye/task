'use client';

import { useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { TaskWithAssignee } from '@/lib/types/supabase';

interface UseTaskRealtimeOptions {
  projectId: string;
  onUpdate: (task: Partial<TaskWithAssignee> & { id: string }) => void;
  onInsert: (task: TaskWithAssignee) => void;
  onDelete: (taskId: string) => void;
}

export function useTaskRealtime({ projectId, onUpdate, onInsert, onDelete }: UseTaskRealtimeOptions): void {
  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`tasks:project:${projectId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'tasks',
          filter: `project_id=eq.${projectId}`,
        },
        (payload) => {
          onUpdate(payload.new as TaskWithAssignee);
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'tasks',
          filter: `project_id=eq.${projectId}`,
        },
        (payload) => {
          onInsert(payload.new as TaskWithAssignee);
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'tasks',
          filter: `project_id=eq.${projectId}`,
        },
        (payload) => {
          onDelete((payload.old as { id: string }).id);
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [projectId, onUpdate, onInsert, onDelete]);
}
