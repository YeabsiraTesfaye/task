'use client';

import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils/cn';

interface Member {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
}

interface AssigneePickerProps {
  members: Member[];
  value: string | null;
  onChange: (userId: string | null) => void;
  disabled?: boolean;
}

export function AssigneePicker({ members, value, onChange, disabled }: AssigneePickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = members.find((m) => m.id === value) ?? null;

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function getInitials(name: string | null, id: string): string {
    if (name) return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
    return id[0].toUpperCase();
  }

  return (
    <div ref={ref} className="relative">
      <button
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex items-center gap-1.5 text-xs rounded-lg px-2 py-1 transition-colors',
          disabled ? 'cursor-default' : 'hover:bg-canvas-warm cursor-pointer',
          selected ? 'text-ink' : 'text-ink-faint',
        )}
      >
        {selected ? (
          <>
            <span className="w-5 h-5 rounded-full bg-ink text-canvas text-[10px] font-semibold flex items-center justify-center">
              {getInitials(selected.full_name, selected.id)}
            </span>
            <span>{selected.full_name ?? 'Unknown'}</span>
          </>
        ) : (
          <>
            <span className="w-5 h-5 rounded-full border border-dashed border-ink-faint flex items-center justify-center">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </span>
            Unassigned
          </>
        )}
      </button>

      {open && !disabled && (
        <div className="absolute top-full left-0 mt-1 w-48 card shadow-panel z-20 py-1 animate-slide-up">
          <button
            onClick={() => { onChange(null); setOpen(false); }}
            className={cn(
              'w-full flex items-center gap-2 px-3 py-2 text-sm text-left transition-colors',
              !value ? 'bg-canvas-warm text-ink font-medium' : 'text-ink-muted hover:bg-canvas-warm hover:text-ink',
            )}
          >
            <span className="w-5 h-5 rounded-full border border-dashed border-ink-faint flex items-center justify-center shrink-0">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </span>
            Unassigned
          </button>
          {members.map((m) => (
            <button
              key={m.id}
              onClick={() => { onChange(m.id); setOpen(false); }}
              className={cn(
                'w-full flex items-center gap-2 px-3 py-2 text-sm text-left transition-colors',
                m.id === value ? 'bg-canvas-warm text-ink font-medium' : 'text-ink-muted hover:bg-canvas-warm hover:text-ink',
              )}
            >
              <span className="w-5 h-5 rounded-full bg-ink text-canvas text-[10px] font-semibold flex items-center justify-center shrink-0">
                {getInitials(m.full_name, m.id)}
              </span>
              {m.full_name ?? 'Unknown'}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
