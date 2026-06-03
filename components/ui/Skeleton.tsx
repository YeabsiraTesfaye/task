import { cn } from '@/lib/utils/cn';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return <div className={cn('skeleton rounded-lg', className)} />;
}

export function TaskRowSkeleton() {
  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-canvas-warm">
      <Skeleton className="w-20 h-5 rounded-full" />
      <Skeleton className="flex-1 h-4" />
      <Skeleton className="w-24 h-5 rounded-full hidden sm:block" />
      <Skeleton className="w-16 h-5 rounded-full hidden md:block" />
    </div>
  );
}

export function ProjectCardSkeleton() {
  return (
    <div className="card p-5 flex flex-col gap-4">
      <div>
        <Skeleton className="h-5 w-2/3 mb-2" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5 mt-1" />
      </div>
      <div>
        <div className="flex justify-between mb-1.5">
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-3 w-8" />
        </div>
        <Skeleton className="h-1.5 w-full rounded-full" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
    </div>
  );
}
