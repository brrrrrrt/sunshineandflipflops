const clamp = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n);

/** Where the visit came from, as sent by the site's tracking script. Only known keys, short strings. */
export function cleanSource(v: unknown): Record<string, string> | null {
  if (!v || typeof v !== 'object') return null;
  const out: Record<string, string> = {};
  for (const k of ['source', 'medium', 'campaign', 'content', 'referrer', 'landing']) {
    const val = clamp((v as Record<string, unknown>)[k], 200);
    if (val) out[k] = val;
  }
  return Object.keys(out).length ? out : null;
}
