'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

interface NewProjectModalProps {
  workspaceId: string;
  isFirstWorkspace?: boolean;
}

export function NewProjectModal({ workspaceId, isFirstWorkspace }: NewProjectModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate() {
    if (!name.trim()) return;
    setLoading(true);
    setError(null);

    const supabase: any = createClient();
    const { error: err }: { error: any } = await supabase
      .from('projects')
      .insert({ workspace_id: workspaceId, name: name.trim(), description: description.trim() || null });

    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }

    setOpen(false);
    setName('');
    setDescription('');
    router.refresh();
    setLoading(false);
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-primary">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        {isFirstWorkspace ? 'Create workspace' : 'New project'}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-ink/20 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative card shadow-panel w-full max-w-md p-6 animate-slide-up">
            <h2 className="font-display text-lg font-medium text-ink mb-4">New project</h2>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">Name</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. Website Redesign"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">
                  Description <span className="text-ink-faint font-normal">(optional)</span>
                </label>
                <textarea
                  className="input resize-none"
                  rows={3}
                  placeholder="What is this project about?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <p className="mt-3 text-sm text-rose-brand">{error}</p>
            )}

            <div className="flex gap-2 mt-5 justify-end">
              <button onClick={() => setOpen(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleCreate} disabled={!name.trim() || loading} className="btn-primary">
                {loading ? 'Creating…' : 'Create project'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
