-- ============================================================
-- Lead tracking (Dec 2026): how the visitor heard about Mary, and where the
-- visit came from (utm tags on a bio or post link, the referring site, and
-- the landing page). Both are optional; older leads simply leave them empty.
-- Safe to run more than once.
-- ============================================================
alter table public.leads add column if not exists heard_about text;
alter table public.leads add column if not exists source jsonb;

create index if not exists leads_heard_about_idx on public.leads(heard_about);
