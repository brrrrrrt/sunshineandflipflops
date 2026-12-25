import { unstable_cache } from 'next/cache';

/**
 * Talks to google/call-booking.gs, which runs in Mary's own Google account.
 * SERVER ONLY: the key must never reach the browser.
 */
export type BookInput = { start: string; name: string; email: string; phone: string; how: 'phone' | 'video'; notes: string };
export type BookResult = { ok: true; meet: string } | { error: string };

export function callCalendarReady(): boolean {
  return Boolean(process.env.CALL_SCRIPT_URL && process.env.CALL_SCRIPT_KEY);
}

async function ask<T>(body: object, timeoutMs: number): Promise<T> {
  const res = await fetch(process.env.CALL_SCRIPT_URL!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, key: process.env.CALL_SCRIPT_KEY }),
    signal: AbortSignal.timeout(timeoutMs),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`calendar ${res.status}`);
  return (await res.json()) as T;
}

// Shared for a minute so a busy booth doesn't query the calendar on every scan.
// A slot taken in that minute is still refused when booking.
const cachedSlots = unstable_cache(
  async () => {
    const r = await ask<{ slots?: string[]; minutes?: number }>({ action: 'slots' }, 15000);
    if (!r.slots) throw new Error('calendar refused');
    return { slots: r.slots, minutes: r.minutes ?? 30, at: Date.now() };
  },
  ['call-slots'],
  { revalidate: 60 },
);

export async function getSlots(fresh = false): Promise<string[]> {
  let data = fresh ? null : await cachedSlots();
  // The page cache may hand back an old copy while it refreshes. Skip that for times.
  if (!data || Date.now() - data.at > 5 * 60_000) {
    const r = await ask<{ slots?: string[] }>({ action: 'slots' }, 15000);
    if (!r.slots) throw new Error('calendar refused');
    data = { slots: r.slots, minutes: 30, at: Date.now() };
  }
  const soon = Date.now() + 60 * 60_000;
  return data.slots.filter((s) => Date.parse(s) > soon);
}

export function bookSlot(input: BookInput): Promise<BookResult> {
  return ask<BookResult>({ action: 'book', ...input }, 25000);
}

/**
 * Emails a website message to Mary through the same script. Resolves to whether
 * it was sent and never throws, so a mail problem can't lose a saved lead.
 */
export async function emailMary(m: { subject: string; replyTo: string; text: string }): Promise<boolean> {
  if (!callCalendarReady()) return false;
  try {
    const r = await ask<{ ok?: boolean; error?: string }>({ action: 'notify', ...m }, 10000);
    if (!r.ok) console.error('email', r.error);
    return Boolean(r.ok);
  } catch (e) {
    console.error('email', (e as Error).message);
    return false;
  }
}
