import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ProjectCard } from '@/components/dashboard/ProjectCard';
import { NewProjectModal } from '@/components/dashboard/NewProjectModal';
import { WorkspaceSwitcher } from '@/components/dashboard/WorkspaceSwitcher';
import { EmptyState } from '@/components/ui/EmptyState';
import type { ProjectWithTaskCounts } from '@/lib/types/supabase';

interface DashboardPageProps {
  searchParams: { workspace?: string };
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  // Get all workspaces for this user — two queries to avoid PGRST125 on nested path
  const { data: memberships } = await supabase
    .from('workspace_members')
    .select('workspace_id')
    .eq('user_id', user.id);

  const workspaceIds = (memberships ?? []).map((m: any) => m.workspace_id);

  const { data: workspacesData } = workspaceIds.length
    ? await supabase
      .from('workspaces')
      .select('id, name, created_at')
      .in('id', workspaceIds)
      .order('name')
    : { data: [] };

  const workspaces: any = workspacesData ?? [];

  // Determine active workspace
  const activeWorkspaceId = searchParams.workspace ?? workspaces[0]?.id;
  if (!activeWorkspaceId) {
    return (
      <div className="p-8">
        <EmptyState
          title="No workspaces yet"
          description="Create your first workspace to start organising tasks."
          action={<NewProjectModal workspaceId="" isFirstWorkspace />}
        />
      </div>
    );
  }

  const activeWorkspace = workspaces.find((w: any) => w.id === activeWorkspaceId);

  // Get projects with task counts
  const { data: projects, error } = await supabase
    .from('projects')
    .select('id, workspace_id, name, description, created_at')
    .eq('workspace_id', activeWorkspaceId)
    .order('created_at', { ascending: false });

  if (error) {
    return (
      <div className="p-8 text-sm text-rose-brand">
        Failed to load projects: {error.message}
      </div>
    );
  }

  // Get task counts per project
  const { data: taskRows } = await supabase
    .from('tasks')
    .select('project_id, status')
    .in('project_id', (projects ?? []).map((p: any) => p.id));

  const projectsWithCounts: ProjectWithTaskCounts[] = (projects ?? []).map((p: any) => {
    const tasks = (taskRows ?? []).filter((t: any) => t.project_id === p.id);
    return {
      ...p,
      task_counts: {
        todo: tasks.filter((t: any) => t.status === 'todo').length,
        in_progress: tasks.filter((t: any) => t.status === 'in_progress').length,
        done: tasks.filter((t: any) => t.status === 'done').length,
        total: tasks.length,
      },
    };
  });

  return (
    <div className="p-6 md:p-8 max-w-6xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <WorkspaceSwitcher
            workspaces={workspaces}
            activeWorkspaceId={activeWorkspaceId}
          />
          <p className="mt-1 text-sm text-ink-muted">
            {projectsWithCounts.length} project{projectsWithCounts.length !== 1 ? 's' : ''}
          </p>
        </div>
        <NewProjectModal workspaceId={activeWorkspaceId} />
      </div>

      {/* Projects grid */}
      {projectsWithCounts.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description={`Create the first project in ${activeWorkspace?.name ?? 'this workspace'}.`}
          action={<NewProjectModal workspaceId={activeWorkspaceId} />}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projectsWithCounts.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              workspaceId={activeWorkspaceId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
