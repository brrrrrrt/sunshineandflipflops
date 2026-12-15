import { NextResponse } from 'next/server';
import { createPublicClient, hasSupabaseEnv } from '@/lib/supabase/public';
import { detectSalesLead } from '@/lib/spam';
import { describeSource } from '@/lib/tracking';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const clamp = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n);

/** Where the visit came from, as sent by the site's tracking script. Only known keys, short strings. */
function cleanSource(v: unknown): Record<string, string> | null {
  if (!v || typeof v !== 'object') return null;
  const out: Record<string, string> = {};
  for (const k of ['source', 'medium', 'campaign', 'content', 'referrer', 'landing']) {
    const val = clamp((v as Record<string, unknown>)[k], 200);
    if (val) out[k] = val;
  }
  return Object.keys(out).length ? out : null;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const name = clamp(body.name, 200);
  const email = clamp(body.email, 200);
  const trip_type = clamp(body.trip_type, 120);
  const message = clamp(body.message, 5000);
  const heard_about = clamp(body.heard_about, 120) || null;
  const source = cleanSource(body.source);

  if (!name || !email || !message) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'Invalid email' }, { status: 400 });
  }

  const { flagged, reason } = detectSalesLead({ name, email, message, trip_type });

  // In local/dev without Supabase configured, accept the submission so the
  // form still works; the lead simply isn't persisted.
  if (!hasSupabaseEnv()) {
    return NextResponse.json({ ok: true, stored: false });
  }

  const sb = createPublicClient();
  const base = { name, email, trip_type, message, flagged, flag_reason: reason };
  let { error } = await sb.from('leads').insert({ ...base, heard_about, source });

  // If the tracking columns aren't in the database yet (migration 0003 not applied),
  // never lose the lead: save it without them and keep the answers in the message.
  if (error && /heard_about|source|column/i.test(`${error.message} ${error.code}`)) {
    const extra = `\n\n---\nHeard about Mary: ${heard_about ?? 'not given'}\nArrived from: ${describeSource(source)}`;
    ({ error } = await sb.from('leads').insert({ ...base, message: message + extra }));
  }

  if (error) {
    return NextResponse.json({ error: 'Could not save your message' }, { status: 500 });
  }
  return NextResponse.json({ ok: true, stored: true });
}
