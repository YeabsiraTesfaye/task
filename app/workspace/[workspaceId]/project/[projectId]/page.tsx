import { redirect, notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { TaskList } from '@/components/project/TaskList';
import { Header } from '@/components/layout/Header';
import type { TaskWithAssignee } from '@/lib/types/supabase';

interface ProjectPageProps {
  params: { workspaceId: string; projectId: string };
  searchParams: { status?: string; assignee?: string };
}

export default async function ProjectPage({ params, searchParams }: ProjectPageProps) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  // Fetch project (RLS ensures access)
  const { data: project, error: projectError }: any = await supabase
    .from('projects')
    .select('id, name, description, workspace_id')
    .eq('id', params.projectId)
    .single();

  if (projectError || !project) notFound();
  if (project.workspace_id !== params.workspaceId) notFound();

  // Fetch tasks
  const { data: tasks, error: tasksError } = await supabase
    .from('tasks')
    .select('id, project_id, title, description, status, assignee_id, due_date, created_at')
    .eq('project_id', params.projectId)
    .order('created_at', { ascending: false });

  if (tasksError) {
    return (
      <div className="p-8 text-sm text-rose-brand">
        Failed to load tasks: {tasksError.message}
      </div>
    );
  }

  // Fetch profiles for all unique assignees
  const assigneeIds = Array.from(
    new Set(
      (tasks ?? [])
        .map((t: any) => t.assignee_id)
        .filter(Boolean)
    )
  ) as string[];

  const { data: profiles }: { data: any } = assigneeIds.length
    ? await supabase
      .from('profiles')
      .select('id, full_name, avatar_url')
      .in('id', assigneeIds)
    : { data: [] };

  // Fetch workspace member IDs, then their profiles — split to avoid PGRST125
  const { data: memberRows }: { data: any } = await supabase
    .from('workspace_members')
    .select('user_id')
    .eq('workspace_id', params.workspaceId);

  const memberIds = (memberRows ?? []).map((m: any) => m.user_id);

  const { data: memberProfileRows }: { data: any } = memberIds.length
    ? await supabase
      .from('profiles')
      .select('id, full_name, avatar_url')
      .in('id', memberIds)
    : { data: [] };

  const memberProfiles = memberProfileRows ?? [];

  // Join assignee data onto tasks
  const tasksWithAssignees: TaskWithAssignee[] = (tasks ?? []).map((task: any) => ({
    ...task,
    assignee: task.assignee_id
      ? (profiles ?? []).find((p: any) => p.id === task.assignee_id) ?? null
      : null,
  }));

  return (
    <div className="flex flex-col h-full">
      <Header
        title={project.name}
        description={project.description ?? undefined}
        backHref={`/dashboard?workspace=${params.workspaceId}`}
      />
      <div className="flex-1 overflow-hidden">
        <TaskList
          initialTasks={tasksWithAssignees}
          projectId={params.projectId}
          workspaceId={params.workspaceId}
          members={memberProfiles}
          currentUserId={user.id}
          initialStatusFilter={searchParams.status}
          initialAssigneeFilter={searchParams.assignee}
        />
      </div>
    </div>
  );
}
