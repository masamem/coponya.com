-- Applied to project fkevfvficgwnumkirpar on 2026-12-19.
--
-- 1) Newsletter signups. Visitors never touch the table: the public form calls
--    newsletter_subscribe(), which stores the address once (a repeat signup, or a
--    signup after unsubscribing, simply makes it active again) and never tells the caller
--    whether the address was already there. Only admins can read or change the list.
-- 2) Admin click reports: the most clicked coupons over the last N days, from the
--    /go click log (outbound_clicks).

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null check (email = lower(btrim(email)) and email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$' and char_length(email) <= 120),
  source text not null default 'footer' check (source ~ '^[a-z0-9-]{1,40}$'),
  status text not null default 'active' check (status in ('active', 'unsubscribed')),
  unsubscribed_at timestamptz
);
create unique index newsletter_subscribers_email_key on public.newsletter_subscribers (email);
create index newsletter_subscribers_created_idx on public.newsletter_subscribers (created_at desc);
alter table public.newsletter_subscribers enable row level security;
revoke all on public.newsletter_subscribers from anon, authenticated;
grant select, update (status, unsubscribed_at), delete on public.newsletter_subscribers to authenticated;
create policy "Admins read subscribers" on public.newsletter_subscribers for select to authenticated
  using (exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid())));
create policy "Admins update subscribers" on public.newsletter_subscribers for update to authenticated
  using (exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid())));
create policy "Admins delete subscribers" on public.newsletter_subscribers for delete to authenticated
  using (exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid())));

create function public.newsletter_subscribe(p_email text, p_source text default 'footer')
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_source text := case when coalesce(p_source, '') ~ '^[a-z0-9-]{1,40}$' then p_source else 'footer' end;
begin
  if v_email !~* '^[^\s@]+@[^\s@]+\.[^\s@]+$' or char_length(v_email) > 120 then
    raise exception 'invalid email' using errcode = '22023';
  end if;
  insert into public.newsletter_subscribers (email, source)
  values (v_email, v_source)
  on conflict (email) do update set status = 'active', unsubscribed_at = null;
end;
$$;
revoke execute on function public.newsletter_subscribe(text, text) from public;
grant execute on function public.newsletter_subscribe(text, text) to anon, authenticated;

-- Runs with the caller's rights, so outbound_clicks' admin-only select policy applies.
create function public.outbound_coupon_stats(p_days integer default 30)
returns table (coupon_id uuid, store_id uuid, clicks bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select oc.coupon_id, oc.store_id, count(*)::bigint
  from public.outbound_clicks oc
  where oc.coupon_id is not null
    and oc.created_at >= now() - make_interval(days => greatest(1, least(p_days, 365)))
  group by oc.coupon_id, oc.store_id
  order by 3 desc;
$$;
revoke execute on function public.outbound_coupon_stats(integer) from public;
grant execute on function public.outbound_coupon_stats(integer) to authenticated;
