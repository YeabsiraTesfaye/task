'use client';

import { useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils/cn';

interface WorkspaceSwitcherProps {
  workspaces: { id: string; name: string }[];
  activeWorkspaceId: string;
}

export function WorkspaceSwitcher({ workspaces, activeWorkspaceId }: WorkspaceSwitcherProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const active = workspaces.find((w) => w.id === activeWorkspaceId);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div ref={ref} className="relative inline-block">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 group"
      >
        <h1 className="font-display text-2xl font-medium text-ink group-hover:text-amber-brand transition-colors">
          {active?.name ?? 'Workspace'}
        </h1>
        <svg
          className={cn('w-4 h-4 text-ink-faint mt-1 transition-transform', open && 'rotate-180')}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && workspaces.length > 1 && (
        <div className="absolute top-full left-0 mt-2 w-56 card shadow-panel z-20 animate-slide-up py-1">
          {workspaces.map((ws) => (
            <button
              key={ws.id}
              onClick={() => {
                router.push(`/dashboard?workspace=${ws.id}`);
                setOpen(false);
              }}
              className={cn(
                'w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-left transition-colors',
                ws.id === activeWorkspaceId
                  ? 'bg-amber-pale text-ink font-medium'
                  : 'text-ink-muted hover:bg-canvas-warm hover:text-ink',
              )}
            >
              <span className="w-5 h-5 rounded bg-amber-brand/10 text-amber-brand text-[10px] font-bold flex items-center justify-center uppercase shrink-0">
                {ws.name[0]}
              </span>
              {ws.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
