'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SITE } from '@/lib/site';
import { visitSource } from '@/lib/tracking';
import { WANTS } from '@/lib/call/options';
import type { Trip } from './CallPage';

// Keeps the number on one line.
const PHONE = SITE.phone.replace(' ', '\u00a0').replace('-', '\u2011');

const EASTERN = 'America/New_York';
const DAYS_SHOWN = 14;

type Step = 'time' | 'details' | 'done';

const ERRORS: Record<string, string> = {
  name: 'Please check your name.',
  email: 'That email doesn’t look right. Please check it.',
  phone: 'Please enter a phone number with area code.',
  already: 'You already have a call booked. Check your email for the invitation, or call me to change it.',
};
const CALL_ME = `That didn’t go through. Please try again, or call me at ${SITE.phone}.`;

export default function CallBooker({ trip }: { trip: Trip }) {
  const honeymoon = trip === 'honeymoon';
  const [slots, setSlots] = useState<string[] | null | undefined>(undefined); // undefined = loading, null = unavailable
  const [zone, setZone] = useState(EASTERN);
  const [day, setDay] = useState('');
  const [slot, setSlot] = useState(''); // '' on the details step = "have Mary call me"
  const [step, setStep] = useState<Step>('time');
  const [allDays, setAllDays] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [how, setHow] = useState<'phone' | 'video'>('phone');
  const [wants, setWants] = useState<string[]>([]);
  const [form, setForm] = useState({ name: '', phone: '', email: '', date: '', best: '', website: '' });
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const load = useCallback(async (fresh = false) => {
    try {
      const r = await fetch(`/api/call/slots${fresh ? '?fresh' : ''}`);
      const j = (await r.json()) as { slots: string[] | null };
      setSlots(j.slots);
    } catch {
      setSlots(null);
    }
  }, []);

  useEffect(() => {
    setZone(Intl.DateTimeFormat().resolvedOptions().timeZone || EASTERN);
    load();
  }, [load]);

  // After each step, bring the new step into view and tell screen readers.
  useEffect(() => {
    if (!moved.current) return;
    top.current?.scrollIntoView({ block: 'start' });
    heading.current?.focus({ preventScroll: true });
  }, [step]);
  const go = (s: Step) => {
    moved.current = true;
    setError('');
    setStep(s);
  };

  const fmt = useCallback(
    (iso: string, o: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleString('en-US', { timeZone: zone, ...o }),
    [zone],
  );
  const days = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const s of slots ?? []) {
      const k = fmt(s, { year: 'numeric', month: '2-digit', day: '2-digit' });
      m.set(k, [...(m.get(k) ?? []), s]);
    }
    return m;
  }, [slots, fmt]);
  const dayKeys = [...days.keys()];
  const current = days.has(day) ? day : dayKeys[0];
  const time = (iso: string) => fmt(iso, { hour: 'numeric', minute: '2-digit' }).replace(' ', '\u00a0');
  const long = (iso: string) => fmt(iso, { weekday: 'long', month: 'long', day: 'numeric' }).replace(/ (\d+)$/, '\u00a0$1');
  const zoneName = slots?.length
    ? (new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'longGeneric' })
        .formatToParts(new Date(slots[0]))
        .find((p) => p.type === 'timeZoneName')?.value ?? zone)
    : '';

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    setError('');
    setSending(true);
    try {
      const res = await fetch('/api/call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, start: slot, how, wants, trip, source: visitSource() }),
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.ok) {
        window.sffTrack?.('generate_lead', { kind: slot ? 'call_booked' : 'callback', trip });
        go('done');
      } else if (j.error === 'taken') {
        setSlot('');
        go('time');
        setError('Someone just took that time. Here is what’s still open.');
        setSlots(undefined);
        load(true);
      } else {
        setError(ERRORS[j.error ?? ''] ?? CALL_ME);
      }
    } catch {
      setError(CALL_ME);
    } finally {
      setSending(false);
    }
  }

  const none = slots === null || (slots && !slots.length);
  const callback = (
    <button type="button" className="link" onClick={() => { setSlot(''); go('details'); }}>
      {none ? 'Have Mary call you' : 'None of these work? Have Mary call you'}
    </button>
  );

  return (
    <div className="booker" ref={top}>
      {step === 'time' && (
        <section aria-labelledby="pick">
          <h2 id="pick" ref={heading} tabIndex={-1}>{none ? 'Two ways to set it up' : 'Pick a time'}</h2>
          {error && <p className="err" role="alert">{error}</p>}

          {slots === undefined && (
            <div className="loading" role="status">
              <span className="sr">Finding open times</span>
              <i /><i /><i /><i /><i /><i />
            </div>
          )}

          {none && (
            <div className="backup">
              <button type="button" className="go" onClick={() => { setSlot(''); go('details'); }}>Have Mary call you</button>
              <a className="go plain" href={SITE.bookingUrl} target="_blank" rel="noopener noreferrer">Pick a time on Google Calendar</a>
            </div>
          )}

          {slots && slots.length > 0 && (
            <>
              <div className={`days${allDays ? ' all' : ''}`} role="group" aria-label="Day">
                {(allDays ? dayKeys : dayKeys.slice(0, DAYS_SHOWN)).map((k) => {
                  const s = days.get(k)![0];
                  return (
                    <button key={k} type="button" aria-pressed={k === current} aria-label={long(s)} onClick={() => setDay(k)}>
                      <span>{fmt(s, { weekday: 'short' })}</span>
                      <b>{fmt(s, { day: 'numeric' })}</b>
                      <span>{fmt(s, { month: 'short' })}</span>
                    </button>
                  );
                })}
              </div>
              {!allDays && dayKeys.length > DAYS_SHOWN && (
                <button type="button" className="link more" onClick={() => setAllDays(true)}>See more days</button>
              )}
              <h3 aria-live="polite">{long(days.get(current)![0])}</h3>
              <div className="times">
                {days.get(current)!.map((s) => (
                  <button key={s} type="button" onClick={() => { setSlot(s); go('details'); }}>{time(s)}</button>
                ))}
              </div>
              <p className="zone">Times are in {zoneName}.</p>
              {callback}
            </>
          )}
        </section>
      )}

      {step === 'details' && (
        <section aria-labelledby="who">
          <button type="button" className="link back" onClick={() => go('time')}>{slot ? 'Change the time' : 'Back'}</button>
          {slot ? (
            <h2 id="who" ref={heading} tabIndex={-1}>{long(slot)} at {time(slot)}</h2>
          ) : (
            <h2 id="who" ref={heading} tabIndex={-1}>Have Mary call you</h2>
          )}
          <form onSubmit={submit}>
            <label>
              {honeymoon ? 'Your names' : 'Your name'}
              <input required autoComplete="name" maxLength={100} value={form.name} onChange={set('name')} />
            </label>
            <label>
              Phone
              <input required type="tel" autoComplete="tel" inputMode="tel" maxLength={30} value={form.phone} onChange={set('phone')} />
            </label>
            <label>
              Email
              <input required type="email" autoComplete="email" inputMode="email" autoCapitalize="none" maxLength={200} value={form.email} onChange={set('email')} />
            </label>
            {slot ? (
              <fieldset>
                <legend>How should we talk?</legend>
                <div className="chips two">
                  <button type="button" aria-pressed={how === 'phone'} onClick={() => setHow('phone')}>Phone</button>
                  <button type="button" aria-pressed={how === 'video'} onClick={() => setHow('video')}>Video</button>
                </div>
              </fieldset>
            ) : (
              <label>
                Best day and time to call
                <input required maxLength={120} value={form.best} onChange={set('best')} />
              </label>
            )}
            <fieldset>
              <legend>What do you want most? <em>Optional</em></legend>
              <div className="chips">
                {WANTS.map((w) => (
                  <button key={w} type="button" aria-pressed={wants.includes(w)}
                    onClick={() => setWants((x) => (x.includes(w) ? x.filter((y) => y !== w) : [...x, w]))}>
                    {!honeymoon && w === 'Surprise us' ? 'Surprise me' : w}
                  </button>
                ))}
              </div>
            </fieldset>
            <label>
              <span>{honeymoon ? 'Wedding date' : 'When do you want to go?'} <em>Optional</em></span>
              <input maxLength={60} value={form.date} onChange={set('date')} />
            </label>
            <label className="hp" aria-hidden="true">
              Website
              <input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
            </label>
            {error && <p className="err" role="alert">{error}</p>}
            <button className="go" type="submit" disabled={sending}>
              {sending ? 'One moment' : slot ? 'Book this call' : 'Ask Mary to call'}
            </button>
          </form>
        </section>
      )}

      {step === 'done' && (
        <section className="done" aria-labelledby="ok">
          <h2 id="ok" ref={heading} tabIndex={-1}>{slot ? 'You’re booked.' : 'Got it.'}</h2>
          {slot ? (
            <>
              <p className="big">{long(slot)} at {time(slot)}</p>
              <p>
                {how === 'phone' ? `I’ll call you at ${form.phone}.` : 'It’s a video call. The link is in your invitation.'}{' '}
                The calendar invitation is on its way to {form.email}.
              </p>
              <p>If something comes up, call me at <a href={SITE.phoneHref}>{PHONE}</a> and we’ll move it.</p>
            </>
          ) : (
            <p>I’ll call you at {form.phone}. My number is <a href={SITE.phoneHref}>{PHONE}</a>, so you’ll know it’s me.</p>
          )}
          <p className="sig">Mary</p>
        </section>
      )}
    </div>
  );
}
