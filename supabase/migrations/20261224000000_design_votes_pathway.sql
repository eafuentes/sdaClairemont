-- Add Pathway (the DiscipleSHIFT design) to the homepage vote.
--
-- The design column only accepts the designs on the review switch. Run this in the
-- Supabase SQL editor before sending the Pathway link, or a vote for it is refused.
-- Votes already cast are kept.

alter table public.design_votes drop constraint if exists design_votes_design_check;

alter table public.design_votes
  add constraint design_votes_design_check
  check (design in ('paper', 'ink', 'poster', 'harbor', 'current', 'daylight', 'pathway'));
