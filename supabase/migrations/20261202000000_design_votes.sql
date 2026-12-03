-- Homepage design vote, for the pastors' review.
--
-- Anyone with the review link can add a vote (insert only). Nobody can read,
-- change or delete votes through the public key: there is no select, update or
-- delete policy, so Row Level Security refuses them. Read results in the Supabase
-- dashboard (SQL editor) with the queries at the bottom of this file.

create table if not exists public.design_votes (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  voter_id uuid not null,
  -- Keep in step with HOME_DESIGNS in src/content/direction.ts.
  design text not null
    check (design in ('paper', 'ink', 'poster', 'harbor', 'current', 'daylight')),
  name text check (char_length(name) <= 80),
  comment text check (char_length(comment) <= 1000),
  device text check (device in ('phone', 'tablet', 'desktop'))
);

alter table public.design_votes enable row level security;

drop policy if exists "Anyone can cast a design vote" on public.design_votes;
create policy "Anyone can cast a design vote"
  on public.design_votes
  for insert
  to anon, authenticated
  with check (true);

revoke all on public.design_votes from anon, authenticated;
grant insert on public.design_votes to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Results (run in the SQL editor; not part of the migration)
-- ---------------------------------------------------------------------------
--
-- The vote is open to anyone with the review link, so it is a straw poll, not a
-- ballot: someone determined could vote twice from a private window. The second
-- query shows names and times, which makes that easy to spot in a small group.
--
-- Tally: each browser's latest vote counts once.
--
--   select design, count(*) as votes
--   from (
--     select distinct on (voter_id) voter_id, design
--     from public.design_votes
--     order by voter_id, created_at desc
--   ) latest
--   group by design
--   order by votes desc;
--
-- Every vote with names and comments, newest first:
--
--   select created_at, name, design, device, comment
--   from public.design_votes
--   order by created_at desc;
