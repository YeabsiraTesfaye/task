'use client';

import useSWR from 'swr';
import { createClient } from '@/lib/supabase/client';

interface Member {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
}

async function fetchMembers(workspaceId: string): Promise<Member[]> {
  const supabase: any = createClient();
  const { data, error }: { data: any; error: any } = await supabase
    .from('workspace_members')
    .select('profiles(id, full_name, avatar_url)')
    .eq('workspace_id', workspaceId);

  if (error) throw error;
  return (data ?? [])
    .map((m: any) => m.profiles)
    .filter((p: any): p is Member => p !== null);
}

export function useWorkspaceMembers(workspaceId: string): {
  members: Member[];
  isLoading: boolean;
  error: Error | null;
} {
  const { data, isLoading, error } = useSWR<Member[], Error>(
    `workspace-members:${workspaceId}`,
    () => fetchMembers(workspaceId),
    { revalidateOnFocus: false },
  );

  return { members: data ?? [], isLoading, error: error ?? null };
}
