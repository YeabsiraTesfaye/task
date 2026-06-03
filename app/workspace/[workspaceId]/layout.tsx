import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/layout/Sidebar';

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const { data: memberships }: { data: any } = await supabase
    .from('workspace_members')
    .select('workspace_id')
    .eq('user_id', user.id);

  const workspaceIds = (memberships ?? []).map((m: any) => m.workspace_id);

  const { data: workspacesData }: { data: any } = workspaceIds.length
    ? await supabase
      .from('workspaces')
      .select('id, name')
      .in('id', workspaceIds)
      .order('name')
    : { data: [] };

  const { data: profile }: { data: any } = await supabase
    .from('profiles')
    .select('full_name, avatar_url')
    .eq('id', user.id)
    .single();

  const workspaceList = workspacesData ?? [];

  return (
    <div className="flex h-screen bg-canvas overflow-hidden">
      <Sidebar
        workspaces={workspaceList}
        user={{ id: user.id, email: user.email ?? '', fullName: profile?.full_name ?? null }}
      />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
