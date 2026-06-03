import Link from 'next/link';
import type { ProjectWithTaskCounts } from '@/lib/types/supabase';

interface ProjectCardProps {
  project: ProjectWithTaskCounts;
  workspaceId: string;
}

export function ProjectCard({ project, workspaceId }: ProjectCardProps) {
  const { task_counts } = project;
  const pct = task_counts.total > 0
    ? Math.round((task_counts.done / task_counts.total) * 100)
    : 0;

  return (
    <Link
      href={`/workspace/${workspaceId}/project/${project.id}`}
      className="card-hover p-5 flex flex-col gap-4 animate-fade-in group block"
    >
      {/* Title */}
      <div>
        <h2 className="font-medium text-ink group-hover:text-amber-brand transition-colors line-clamp-1">
          {project.name}
        </h2>
        {project.description && (
          <p className="mt-1 text-sm text-ink-muted line-clamp-2">{project.description}</p>
        )}
      </div>

      {/* Progress bar */}
      <div>
        <div className="flex justify-between items-center mb-1.5 text-xs text-ink-muted">
          <span>{task_counts.total} task{task_counts.total !== 1 ? 's' : ''}</span>
          <span className="font-medium text-ink">{pct}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-canvas-warm overflow-hidden">
          <div
            className="h-full rounded-full bg-jade-brand transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Status pills */}
      <div className="flex gap-2 flex-wrap">
        {task_counts.todo > 0 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-canvas-warm text-ink-muted">
            <span className="w-1.5 h-1.5 rounded-full bg-ink-faint" />
            {task_counts.todo} to do
          </span>
        )}
        {task_counts.in_progress > 0 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-cobalt-pale text-cobalt-brand">
            <span className="w-1.5 h-1.5 rounded-full bg-cobalt-brand" />
            {task_counts.in_progress} in progress
          </span>
        )}
        {task_counts.done > 0 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-jade-pale text-jade-brand">
            <span className="w-1.5 h-1.5 rounded-full bg-jade-brand" />
            {task_counts.done} done
          </span>
        )}
      </div>
    </Link>
  );
}
