// Admin-only access to the inbox staging table. The table itself denies every
// direct read and write, so the admin panel goes through this function, which
// checks the signed-in user against the admin list before using the service role.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';

const ADMIN_EMAILS = [
  'agonz439@asu.edu',
  'augusto.gonzalez-bonorino@cgu.edu',
  'agbonorino21@gmail.com',
];

const Body = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('list'),
    status: z.enum(['pending', 'approved', 'rejected']).optional(),
  }),
  z.object({
    action: z.literal('approve'),
    id: z.string().uuid(),
    artifactData: z.record(z.unknown()),
  }),
  z.object({ action: z.literal('reject'), id: z.string().uuid() }),
  z.object({
    action: z.literal('update'),
    id: z.string().uuid(),
    updates: z
      .object({
        suggested_artifact: z.record(z.unknown()).optional(),
        notes: z.string().max(5000).optional(),
      })
      .strict(),
  }),
]);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

  try {
    const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '');
    const { data: userData } = await createClient(supabaseUrl, anonKey).auth.getUser(token);
    const email = userData?.user?.email?.toLowerCase();
    if (!email || !ADMIN_EMAILS.includes(email)) return json({ error: 'Not authorized' }, 401);

    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: parsed.error.flatten() }, 400);
    const body = parsed.data;

    const admin = createClient(supabaseUrl, serviceKey);

    if (body.action === 'list') {
      // Page through every row: a single response is capped.
      const items: unknown[] = [];
      const PAGE = 1000;
      for (let from = 0; ; from += PAGE) {
        let q = admin
          .from('inbox_items')
          .select('*')
          .order('discovered_at', { ascending: false })
          .order('id', { ascending: true })
          .range(from, from + PAGE - 1);
        if (body.status) q = q.eq('status', body.status);
        const { data, error } = await q;
        if (error) throw error;
        items.push(...(data ?? []));
        if (!data || data.length < PAGE) break;
      }
      return json({ items });
    }

    if (body.action === 'approve') {
      const { data, error } = await admin.rpc('approve_inbox_item', {
        p_inbox_id: body.id,
        p_artifact_data: body.artifactData,
      });
      if (error) throw error;
      return json({ artifactId: data });
    }

    if (body.action === 'reject') {
      const { error } = await admin
        .from('inbox_items')
        .update({ status: 'rejected', reviewed_at: new Date().toISOString() })
        .eq('id', body.id);
      if (error) throw error;
      return json({ ok: true });
    }

    const { error } = await admin.from('inbox_items').update(body.updates).eq('id', body.id);
    if (error) throw error;
    return json({ ok: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error('admin-inbox failed:', message);
    return json({ error: message }, 500);
  }
});
