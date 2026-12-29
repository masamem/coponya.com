-- "فعال / غير فعال" answers from the coupon window. One row per browser per coupon: p_voter is a
-- random id the browser makes for that coupon, so a changed answer replaces the first one and
-- nothing identifies the visitor. The public only calls log_coupon_vote(); admins read the counts.
-- Undo: drop function public.log_coupon_vote(uuid, boolean, uuid), public.coupon_vote_stats(integer);
--       drop table public.coupon_votes;
create table public.coupon_votes (
  coupon_id uuid not null references public.coupons(id) on delete cascade,
  voter uuid not null,
  worked boolean not null,
  created_at timestamptz not null default now(),
  primary key (coupon_id, voter)
);
alter table public.coupon_votes enable row level security;
revoke all on public.coupon_votes from anon, authenticated;
grant select on public.coupon_votes to authenticated;
create policy "Admins read coupon votes" on public.coupon_votes for select to authenticated
  using (exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid())));
create index coupon_votes_created_idx on public.coupon_votes (created_at desc);

create function public.log_coupon_vote(p_coupon_id uuid, p_worked boolean, p_voter uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.coupon_votes (coupon_id, voter, worked)
  select c.id, p_voter, p_worked
  from public.coupons c
  join public.stores s on s.id = c.store_id and s.active
  where c.id = p_coupon_id and c.published and p_worked is not null and p_voter is not null
  on conflict (coupon_id, voter) do update set worked = excluded.worked, created_at = now();
$$;
revoke execute on function public.log_coupon_vote(uuid, boolean, uuid) from public;
grant execute on function public.log_coupon_vote(uuid, boolean, uuid) to anon, authenticated;

-- Runs with the caller's rights, so the select policy above limits it to admins.
create function public.coupon_vote_stats(p_days integer default 30)
returns table (coupon_id uuid, worked bigint, failed bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select v.coupon_id, count(*) filter (where v.worked), count(*) filter (where not v.worked)
  from public.coupon_votes v
  where v.created_at >= now() - make_interval(days => greatest(1, least(p_days, 365)))
  group by v.coupon_id;
$$;
revoke execute on function public.coupon_vote_stats(integer) from public, anon;
grant execute on function public.coupon_vote_stats(integer) to authenticated;
