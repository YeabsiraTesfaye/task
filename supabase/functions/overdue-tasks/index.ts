import { createClient } from '@supabase/supabase-js';
declare namespace Deno {
  const env: {
    get(name: string): string | undefined;
  };

  function serve(
    handler: (req: Request) => Response | Promise<Response>,
  ): void;
}
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Use the user's JWT so RLS is enforced — never use service role here
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } },
    );

    const body = await req.json() as { project_id?: string };
    const { project_id } = body;

    if (!project_id) {
      return new Response(JSON.stringify({ error: 'project_id is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // RLS policies on tasks enforce workspace isolation automatically
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select('id, title, due_date, assignee_id, project_id')
      .eq('project_id', project_id)
      .neq('status', 'done')
      .lt('due_date', new Date().toISOString().split('T')[0])
      .not('due_date', 'is', null)
      .order('due_date', { ascending: true });

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const assigneeIds = Array.from(
      new Set(
        (tasks ?? [])
          .map((t: { assignee_id: string | null }) => t.assignee_id)
          .filter((id): id is string => id !== null)
      )
    );
    const profileMap: Record<string, string> = {};
    if (assigneeIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', assigneeIds);

      for (const p of profiles ?? []) {
        profileMap[p.id] = p.full_name ?? 'Unknown';
      }
    }

    const result = (tasks ?? []).map((t: { id: string; title: string; due_date: string; assignee_id: string | null; project_id: string }) => ({
      id: t.id,
      title: t.title,
      due_date: t.due_date,
      project_id: t.project_id,
      assignee_name: t.assignee_id ? (profileMap[t.assignee_id] ?? null) : null,
    }));

    return new Response(JSON.stringify({ tasks: result }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
