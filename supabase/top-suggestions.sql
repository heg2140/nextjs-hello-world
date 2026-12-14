-- Top-voted suggestions for the signed-out home page. Run once in the Free NYC
-- Supabase project: SQL Editor -> New query -> paste -> Run. Safe to run more
-- than once.
--
-- Signed-out visitors can't read the suggestions or votes tables directly.
-- This function returns only the public fields of the highest-scoring
-- suggestions, with vote totals, and never exposes who voted.

create or replace function public.top_suggestions(max_count int default 3)
returns table (
  id bigint,
  title text,
  activity_type text,
  neighborhood text,
  transit_directions text,
  score bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    s.id,
    s.title,
    s.activity_type,
    s.neighborhood,
    s.transit_directions,
    coalesce(sum(v.value), 0)::bigint as score
  from public.suggestions s
  left join public.votes v on v.suggestion_id = s.id
  group by s.id
  order by score desc, s.created_at desc
  limit least(greatest(max_count, 0), 10);
$$;

revoke all on function public.top_suggestions(int) from public;
grant execute on function public.top_suggestions(int) to anon, authenticated;
