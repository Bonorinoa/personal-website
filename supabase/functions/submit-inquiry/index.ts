// Public endpoint for the Consulting "Describe a decision" form: stores the
// inquiry, then emails the project's owner about it. The visitor's answer
// depends only on the stored row, never on whether the email went out.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { notifyOwner } from 'npm:@lovable.dev/email-js@^0.12.0';

const TOPIC_LABELS: Record<string, string> = {
  measure: 'Measurement audit',
  population: 'Synthetic survey panel',
  'private-ai': 'Private AI',
  other: 'Other',
};

const Body = z.object({
  decision: z.string().trim().min(1).max(5000),
  deadline: z.string().trim().min(1).max(500),
  cost: z.string().trim().min(1).max(5000),
  email: z.string().trim().email().max(320).nullish(),
  topic: z.enum(['measure', 'population', 'private-ai', 'other']),
  // Honeypot: hidden from people, often filled in by bots.
  website: z.string().max(500).optional(),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: 'Invalid request', fields: parsed.error.flatten().fieldErrors }, 400);
  const { decision, deadline, cost, topic, website } = parsed.data;
  const email = parsed.data.email || null;

  // Bot submission: drop it without saving or emailing, and don't tell the bot.
  if (website?.trim()) return json({ ok: true });

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const id = crypto.randomUUID();
  const { error } = await admin.from('consulting_inquiries').insert({ id, decision, deadline, cost, email, topic });
  if (error) {
    console.error('submit-inquiry: save failed:', error.message);
    return json({ error: 'Could not save the inquiry' }, 500);
  }

  const text = [
    `Service: ${TOPIC_LABELS[topic]}`,
    `Reply to: ${email ?? '(not provided)'}`,
    '',
    'Decision / problem',
    decision,
    '',
    'Deadline',
    deadline,
    '',
    'Cost of being wrong / what is at stake',
    cost,
    '',
    'Open the full list under Admin → Inquiries.',
  ].join('\n');

  const result = await notifyOwner(
    { subject: 'New consulting inquiry', text, ...(email ? { replyTo: email } : {}) },
    { apiKey: Deno.env.get('LOVABLE_API_KEY'), idempotencyKey: `inquiry-${id}` },
  );
  console.log('owner notification', JSON.stringify(result));

  return json({ ok: true });
});
