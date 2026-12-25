import { NextResponse } from 'next/server';
import { createPublicClient, hasSupabaseEnv } from '@/lib/supabase/public';
import { cleanSource } from '@/lib/source';
import { describeSource } from '@/lib/tracking';
import { bookSlot, callCalendarReady, emailMary } from '@/lib/call/calendar';
import { WANTS } from '@/lib/call/options';

const EMAIL_RE = /^[^@\s<>,;"]+@[^@\s<>,;"]+\.[^@\s<>,;"]+$/;
const LINK_RE = /https?:|www\.|[<>]/i;
const clamp = (v: unknown, n: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Books a call (with `start`) or asks Mary to call back (without). Both land in the Studio inbox. */
export async function POST(req: Request) {
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== req.headers.get('host')) return bad('denied', 403);
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') return bad('invalid');
  if (body.website) return NextResponse.json({ ok: true }); // hidden field: only bots fill it in

  const name = clamp(body.name, 100);
  const email = clamp(body.email, 200).toLowerCase();
  const phone = clamp(body.phone, 30);
  const digits = phone.replace(/\D/g, '');
  if (!name || LINK_RE.test(name)) return bad('name');
  if (!EMAIL_RE.test(email)) return bad('email');
  if (digits.length < 10 || digits.length > 15 || !/^[\d\s().+-]+$/.test(phone)) return bad('phone');

  const start = clamp(body.start, 40);
  if (start && !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(start)) return bad('time');
  const how = body.how === 'video' ? 'video' : 'phone';
  const wants = (Array.isArray(body.wants) ? body.wants : []).filter((w: unknown) => (WANTS as readonly unknown[]).includes(w)) as string[];
  const date = clamp(body.date, 60);
  const best = clamp(body.best, 120);
  const honeymoon = body.trip === 'honeymoon';
  const source = cleanSource(body.source);

  const details = [
    `Phone: ${phone}`,
    wants.length ? `Wants most: ${wants.join(', ')}` : '',
    date ? `${honeymoon ? 'Wedding date' : 'When they want to go'}: ${date}` : '',
    best ? `Best time to call: ${best}` : '',
  ].filter(Boolean);

  let meet = '';
  if (start) {
    if (!callCalendarReady()) return bad('calendar', 503);
    try {
      // The guest sees this text in the invitation, so it holds only what they typed.
      const r = await bookSlot({ start, name, email, phone, how, notes: details.join('\n') });
      if (!('ok' in r)) return bad(r.error, r.error === 'taken' || r.error === 'already' ? 409 : 503);
      meet = r.meet;
    } catch (e) {
      console.error('call book', (e as Error).message);
      return bad('calendar', 503);
    }
  }

  const when = start
    ? new Date(start).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    : '';
  const message = [
    start ? `Booked a ${how} call: ${when} Eastern. It is on your calendar.` : 'Asked you to call them back.',
    ...details,
  ].join('\n');

  // A booked call is already on her calendar. A callback request needs an email.
  const emailed = start
    ? Promise.resolve(false)
    : emailMary({
        subject: `Call back request from ${name}`,
        replyTo: email,
        text: [message, '', `Name: ${name}`, `Email: ${email}`].join('\n'),
      });

  if (hasSupabaseEnv()) {
    const sb = createPublicClient();
    const base = { name, email, trip_type: honeymoon ? 'Honeymoon' : 'Trip call', message, flagged: false, flag_reason: '' };
    let { error } = await sb.from('leads').insert({ ...base, source });
    // Tracking column missing (migration 0003 not applied): keep the source in the message.
    if (error) ({ error } = await sb.from('leads').insert({ ...base, message: `${message}\nArrived from: ${describeSource(source)}` }));
    if (error) {
      console.error('call lead', error.message);
      // Saved nowhere and not emailed: say it failed.
      if (!start && !(await emailed)) return bad('save', 500);
    }
  } else if (!start && process.env.NODE_ENV === 'production' && !(await emailed)) {
    console.error('call: Supabase is not configured, callback request not saved');
    return bad('save', 503);
  }
  await emailed;
  return NextResponse.json({ ok: true, meet });
}
