-- Demo votes for FreeNYC. Run in the Supabase project:
-- SQL Editor -> New query -> paste -> Run.
--
-- Creates 25 demo voter accounts and has them vote on the existing
-- suggestions (mostly upvotes, with some activities more popular than
-- others). The accounts can't sign in: they have no password and use the
-- reserved .invalid domain. Every demo account and its votes can be removed
-- with supabase/demo-votes-remove.sql.
--
-- Safe to run more than once: existing demo accounts are reused and their
-- votes are re-rolled.

do $$
declare
  demo_count constant int := 25;
  i int;
  demo_email text;
begin
  for i in 1..demo_count loop
    demo_email := format('demo-voter-%s@demo.freenyc.invalid', lpad(i::text, 2, '0'));
    if not exists (select 1 from auth.users where email = demo_email) then
      insert into auth.users (
        instance_id, id, aud, role, email, encrypted_password,
        email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
        created_at, updated_at,
        confirmation_token, recovery_token, email_change_token_new, email_change
      ) values (
        '00000000-0000-0000-0000-000000000000', gen_random_uuid(),
        'authenticated', 'authenticated', demo_email, '',
        now(), '{"provider":"email","providers":["email"],"demo":true}',
        jsonb_build_object('full_name', format('Demo voter %s', i), 'demo', true),
        now(), now(),
        '', '', '', ''
      );
    end if;
  end loop;

  -- If profiles aren't created automatically for new accounts, add bare ones
  -- so votes that point at profiles still work.
  begin
    insert into public.profiles (id)
    select u.id from auth.users u
    where u.email like '%@demo.freenyc.invalid'
    on conflict (id) do nothing;
  exception when others then
    raise notice 'Skipped creating demo profiles: %', sqlerrm;
  end;
end $$;

-- Re-roll the demo votes. Each suggestion gets a random popularity, and each
-- demo voter votes on it with a chance that grows with that popularity;
-- about 85% of votes are upvotes.
delete from public.votes
where user_id in (select id from auth.users where email like '%@demo.freenyc.invalid');

with demo_users as (
  select id from auth.users where email like '%@demo.freenyc.invalid'
),
popularity as materialized (
  select s.id as suggestion_id, random() as appeal from public.suggestions s
)
insert into public.votes (suggestion_id, user_id, value)
select p.suggestion_id, d.id, case when random() < 0.85 then 1 else -1 end
from popularity p
cross join demo_users d
where random() < 0.1 + 0.55 * p.appeal
on conflict (suggestion_id, user_id) do nothing;

-- Summary: how many demo votes were added.
select count(*) as demo_votes
from public.votes
where user_id in (select id from auth.users where email like '%@demo.freenyc.invalid');
