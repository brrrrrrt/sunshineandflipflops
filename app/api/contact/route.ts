import { NextResponse } from 'next/server';
import { createPublicClient, hasSupabaseEnv } from '@/lib/supabase/public';
import { detectSalesLead } from '@/lib/spam';
import { describeSource } from '@/lib/tracking';
import { cleanSource } from '@/lib/source';
import { emailMary } from '@/lib/call/calendar';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const clamp = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n);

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
  const sendEmail = () =>
    emailMary({
      subject: `${flagged ? 'Possible sales pitch' : 'Website message'} from ${name}`,
      replyTo: email,
      text: [
        message,
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        trip_type ? `Trip: ${trip_type}` : '',
        heard_about ? `Heard about you: ${heard_about}` : '',
        '',
        'Reply to this email to answer them.',
      ].join('\n'),
    });

  // Without Supabase configured, accept the submission in local dev only. On the
  // live site, say it failed so the visitor calls or emails instead.
  if (!hasSupabaseEnv()) {
    if (process.env.NODE_ENV === 'production') {
      if (await sendEmail()) return NextResponse.json({ ok: true, stored: false });
      console.error('contact: Supabase is not configured, message not saved');
      return NextResponse.json({ error: 'Could not save your message' }, { status: 503 });
    }
    return NextResponse.json({ ok: true, stored: false });
  }

  const emailed = sendEmail();
  const sb = createPublicClient();
  const base = { name, email, trip_type, message, flagged, flag_reason: reason };
  let { error } = await sb.from('leads').insert({ ...base, heard_about, source });

  // If the tracking columns aren't in the database yet (migration 0003 not applied),
  // never lose the lead: save it without them and keep the answers in the message.
  if (error && /heard_about|source|column/i.test(`${error.message} ${error.code}`)) {
    const extra = `\n\n---\nHeard about Mary: ${heard_about ?? 'not given'}\nArrived from: ${describeSource(source)}`;
    ({ error } = await sb.from('leads').insert({ ...base, message: message + extra }));
  }

  const sent = await emailed;
  if (error) console.error('contact lead', error.message);
  if (error && !sent) {
    return NextResponse.json({ error: 'Could not save your message' }, { status: 500 });
  }
  return NextResponse.json({ ok: true, stored: !error });
}
