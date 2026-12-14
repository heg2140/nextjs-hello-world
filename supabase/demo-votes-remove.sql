-- Removes every demo voter account created by supabase/demo-votes.sql, along
-- with their votes, saves and profiles. Real accounts and votes are untouched.
-- Run in the Supabase project: SQL Editor -> New query -> paste -> Run.

delete from public.votes
where user_id in (select id from auth.users where email like '%@demo.freenyc.invalid');

delete from public.saved_suggestions
where user_id in (select id from auth.users where email like '%@demo.freenyc.invalid');

do $$
begin
  delete from public.profiles
  where id in (select id from auth.users where email like '%@demo.freenyc.invalid');
exception when undefined_table then
  null;
end $$;

delete from auth.users where email like '%@demo.freenyc.invalid';
