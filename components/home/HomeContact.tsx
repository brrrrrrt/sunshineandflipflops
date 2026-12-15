'use client';

import { useEffect, useRef, useState } from 'react';
import { HEARD_FROM, SOURCE_KEY, type VisitSource } from '@/lib/tracking';

const TRIP_TYPES = ['All-Inclusive Escape', 'Disney / Parks', 'Caribbean', 'Wellness Retreat', 'Cruise', 'Not sure yet'];

type Status = 'idle' | 'sending' | 'ok' | 'err' | 'heard';

declare global {
  interface Window {
    sffTrack?: (name: string, params?: Record<string, unknown>) => void;
  }
}

function visitSource(): VisitSource {
  try {
    return JSON.parse(sessionStorage.getItem(SOURCE_KEY) || '{}') as VisitSource;
  } catch {
    return {};
  }
}

/**
 * Posts to /api/contact, which stores the note as a lead in Mary's Studio,
 * along with how they heard about her and where the visit came from.
 */
export default function HomeContact() {
  const empty = { name: '', email: '', trip_type: TRIP_TYPES[0], heard_about: '', message: '' };
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState<Status>('idle');

  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.heard_about) {
      setStatus('heard');
      document.querySelector<HTMLButtonElement>('#heardLabel + .dd .dd-btn')?.focus();
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, source: visitSource() }),
      });
      if (!res.ok) throw new Error('failed');
      window.sffTrack?.('generate_lead', { trip_type: form.trip_type, heard_about: form.heard_about });
      setStatus('ok');
      setForm(empty);
    } catch {
      setStatus('err');
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <label>
        Your name
        <input required autoComplete="name" value={form.name} onChange={set('name')} />
      </label>
      <label>
        Email
        <input type="email" required autoComplete="email" value={form.email} onChange={set('email')} />
      </label>
      <div className="full field">
        <span id="tripLabel">What kind of trip?</span>
        <Dropdown labelId="tripLabel" options={TRIP_TYPES} value={form.trip_type} onChange={(v) => setForm((f) => ({ ...f, trip_type: v }))} />
      </div>
      <div className="full field">
        <span id="heardLabel">How did you hear about me?</span>
        <Dropdown
          labelId="heardLabel"
          options={[...HEARD_FROM]}
          value={form.heard_about}
          placeholder="Choose one"
          invalid={status === 'heard'}
          onChange={(v) => {
            setForm((f) => ({ ...f, heard_about: v }));
            if (status === 'heard') setStatus('idle');
          }}
        />
      </div>
      <label className="full">
        Tell me a little about it
        <textarea required value={form.message} onChange={set('message')} />
      </label>
      <button className="pill" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending' : 'Send my note'} <span aria-hidden="true">&rarr;</span>
      </button>
      <div id="formMsg" role="status">
        {status === 'ok' && "Thank you. Your note just landed with me, and I'll reply personally, usually within a day."}
        {status === 'err' && 'Something went wrong. Please try again, or call me directly.'}
        {status === 'heard' && 'One more thing: please tell me how you heard about me.'}
      </div>
    </form>
  );
}

/** Custom, keyboard-accessible dropdown (listbox pattern) styled to match the site. */
function Dropdown({
  labelId,
  options,
  value,
  onChange,
  placeholder,
  invalid,
}: {
  labelId: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(Math.max(0, options.indexOf(value)));
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    list.current?.focus({ preventScroll: true });
    // Keep the whole list on screen, clear of the fixed booking bar on phones.
    list.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  const choose = (i: number) => {
    onChange(options[i]);
    setActive(i);
    setOpen(false);
    btn.current?.focus();
  };

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(options.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(options.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape' || e.key === 'Tab') { setOpen(false); if (e.key === 'Escape') btn.current?.focus(); }
  };

  const onBtnKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(0, options.indexOf(value))); setOpen(true); }
  };

  return (
    <div className={`dd${open ? ' open' : ''}${invalid ? ' invalid' : ''}`} ref={wrap}>
      <button
        type="button"
        ref={btn}
        className="dd-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={invalid || undefined}
        aria-labelledby={`${labelId} ddv-${labelId}`}
        onClick={() => { setActive(Math.max(0, options.indexOf(value))); setOpen((o) => !o); }}
        onKeyDown={onBtnKey}
      >
        <span id={`ddv-${labelId}`} className={value ? undefined : 'ph'}>{value || placeholder}</span>
        <i aria-hidden="true" />
      </button>
      <ul
        ref={list}
        className="dd-list"
        role="listbox"
        tabIndex={-1}
        aria-labelledby={labelId}
        aria-activedescendant={open ? `dd-${labelId}-${active}` : undefined}
        onKeyDown={onListKey}
        hidden={!open}
      >
        {options.map((o, i) => (
          <li
            key={o}
            id={`dd-${labelId}-${i}`}
            role="option"
            aria-selected={o === value}
            className={i === active ? 'on' : undefined}
            onPointerEnter={() => setActive(i)}
            onClick={() => choose(i)}
          >
            {o}
          </li>
        ))}
      </ul>
    </div>
  );
}
