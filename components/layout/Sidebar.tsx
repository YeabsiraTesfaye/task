'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils/cn';

interface SidebarProps {
  workspaces: { id: string; name: string }[];
  user: { id: string; email: string; fullName: string | null };
}

export function Sidebar({ workspaces, user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/auth/login');
    router.refresh();
  }

  function getInitials(name: string | null, email: string): string {
    if (name) return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
    return email[0].toUpperCase();
  }

  return (
    <aside className="w-60 shrink-0 flex flex-col h-full bg-white border-r border-canvas-warm">
      {/* Logo */}
      <div className="px-5 py-4 border-b border-canvas-warm">
        <span className="font-display text-lg font-medium text-ink tracking-tight">
          Task<span className="text-amber-brand">Flow</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-3">
        {/* Dashboard link */}
        <Link
          href="/dashboard"
          className={cn(
            'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors',
            pathname === '/dashboard'
              ? 'bg-ink text-canvas font-medium'
              : 'text-ink-muted hover:bg-canvas-warm hover:text-ink',
          )}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          Dashboard
        </Link>

        {/* Workspaces */}
        {workspaces.length > 0 && (
          <div className="mt-4">
            <p className="px-3 mb-1.5 text-xs font-medium text-ink-faint uppercase tracking-wider">
              Workspaces
            </p>
            <ul className="space-y-0.5">
              {workspaces.map((ws) => (
                <li key={ws.id}>
                  <Link
                    href={`/dashboard?workspace=${ws.id}`}
                    className={cn(
                      'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors',
                      pathname.includes(ws.id)
                        ? 'bg-amber-pale text-ink font-medium'
                        : 'text-ink-muted hover:bg-canvas-warm hover:text-ink',
                    )}
                  >
                    <span className="w-5 h-5 rounded bg-amber-brand/10 text-amber-brand text-[10px] font-bold flex items-center justify-center uppercase shrink-0">
                      {ws.name[0]}
                    </span>
                    <span className="truncate">{ws.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>

      {/* User footer */}
      <div className="px-3 py-3 border-t border-canvas-warm">
        <div className="flex items-center gap-2.5 px-2 py-2">
          <div className="w-7 h-7 rounded-full bg-ink text-canvas text-xs font-semibold flex items-center justify-center shrink-0">
            {getInitials(user.fullName, user.email)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-ink truncate">
              {user.fullName ?? user.email}
            </p>
            {user.fullName && (
              <p className="text-xs text-ink-faint truncate">{user.email}</p>
            )}
          </div>
          <button
            onClick={handleSignOut}
            title="Sign out"
            className="p-1 rounded text-ink-faint hover:text-rose-brand hover:bg-rose-pale transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>
    </aside>
  );
}
