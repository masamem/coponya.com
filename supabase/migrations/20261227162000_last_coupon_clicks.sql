-- Public time of the last "show coupon" click per published coupon, for "آخر نقرة قبل ..." on store
-- pages. Only the minute is exposed: no counts, no visitor data. Plain store-link hits are left out
-- because crawlers follow those. Undo: drop function public.last_coupon_clicks();
create or replace function public.last_coupon_clicks()
returns table (coupon_id uuid, last_click_at timestamptz)
language sql
stable
security definer
set search_path to ''
as $$
  select oc.coupon_id, date_trunc('minute', max(oc.created_at))
  from public.outbound_clicks oc
  join public.coupons c on c.id = oc.coupon_id and c.published
  join public.stores s on s.id = oc.store_id and s.active
  where oc.source = 'coupon' and oc.created_at >= now() - interval '30 days'
  group by oc.coupon_id;
$$;
revoke all on function public.last_coupon_clicks() from public;
grant execute on function public.last_coupon_clicks() to anon, authenticated;
