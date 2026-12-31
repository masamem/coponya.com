-- Welcome email for newsletter subscribers, sent once per address through Resend
-- (Vault secret "resend_api_key", already used by private.notify_new_submission()).
-- Off until private.newsletter_settings.welcome_enabled is true.
-- Undo: drop trigger newsletter_welcome on public.newsletter_subscribers;
--       drop function private.newsletter_welcome(), private.send_welcome_email(text, uuid),
--         private.welcome_email_html(uuid), private.welcome_coupons(), public.newsletter_unsubscribe(uuid);
--       drop table private.newsletter_settings;
--       alter table public.newsletter_subscribers drop column unsubscribe_token, drop column welcome_sent_at;
alter table public.newsletter_subscribers
  add column unsubscribe_token uuid not null default gen_random_uuid(),
  add column welcome_sent_at timestamptz;
create unique index newsletter_subscribers_token_key on public.newsletter_subscribers (unsubscribe_token);

create table private.newsletter_settings (
  id boolean primary key default true check (id),
  welcome_enabled boolean not null default false,
  -- Resend's free plan has a daily limit that contact form notices share, and strangers' addresses can be typed in.
  daily_limit integer not null default 50
);
insert into private.newsletter_settings default values;
revoke all on private.newsletter_settings from public, anon, authenticated;

-- Three live, checked codes: the approved ones first, then the biggest percentages, so an ended coupon is replaced by itself.
create function private.welcome_coupons()
returns table (n bigint, coupon_id uuid, store text, path text, discount text, code text)
language sql stable security definer set search_path = '' as $$
  with live as (
    select distinct on (s.id) c.id, s.name, c.discount, c.code,
      coalesce(array_position(array['7daf6f00-60a4-45d6-9828-89e81a6be1e1','ec285f58-00e9-4f85-b8df-3a1c1be20b29','63a19342-fb77-4105-84b8-536f3f993a49']::uuid[], c.id), 99) as pick,
      substring(c.discount from '^(\d+)%$')::int as pct
    from public.coupons c join public.stores s on s.id = c.store_id
    where s.active and c.published and coalesce(c.code, '') <> '' and c.verified_at is not null
      and (c.expires_at is null or c.expires_at::date >= (now() at time zone 'Asia/Riyadh')::date)
      and c.discount ~ '^\d+%$' and s.name ~ '^[A-Za-z0-9][A-Za-z0-9 ]* - '
    order by s.id, pick, pct desc
  )
  select row_number() over (order by pick, pct desc, name), id,
    split_part(name, ' - ', 2),
    '/stores/' || replace(lower(split_part(name, ' - ', 1)), ' ', '-'),
    discount, code
  from live order by 1 limit 3
$$;

create function private.welcome_email_html(p_token uuid)
returns text language plpgsql stable security definer set search_path = '' as $fn$
declare
  site constant text := 'https://coponya.com';
  f constant text := 'font-family:''Segoe UI'',Tahoma,Arial,sans-serif;';
  c record; main text := ''; more text := '';
begin
  for c in select * from private.welcome_coupons() order by n loop
    if c.n = 1 then
      main := '<div style="font-size:34px;font-weight:bold;line-height:1.3;color:#146B5B">خصم ' || private.html_escape(c.discount) || '</div>'
        || '<div style="padding-top:4px;font-size:16px;line-height:1.7">من ' || private.html_escape(c.store) || '</div>'
        || '<div dir="ltr" style="margin:16px auto 0;max-width:260px;padding:13px 10px;border:2px dashed #F59B52;border-radius:13px;background:#ffffff;font-size:26px;font-weight:bold;letter-spacing:3px">' || private.html_escape(c.code) || '</div>'
        || case when c.coupon_id = '7daf6f00-60a4-45d6-9828-89e81a6be1e1' then '<div style="padding-top:12px;color:#5C6965;font-size:14px;line-height:1.7">على كل المنتجات، وبدون حد أدنى للطلب</div>' else '' end
        || '<a href="' || site || c.path || '" style="display:inline-block;margin-top:16px;padding:13px 30px;border-radius:13px;background:#146B5B;color:#ffffff;font-size:16px;font-weight:bold;text-decoration:none">تسوّق الآن</a>';
    else
      more := more || '<tr><td style="padding:0 0 10px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e3ebe7;border-radius:14px"><tr>'
        || '<td align="right" style="' || f || 'padding:14px 16px;color:#1E2A28;font-size:15px;line-height:1.7"><strong>خصم ' || private.html_escape(c.discount) || '</strong><br><a href="' || site || c.path || '" style="color:#146B5B">' || private.html_escape(c.store) || '</a></td>'
        || '<td align="left" width="120" style="padding:14px 16px"><span dir="ltr" style="' || f || 'display:inline-block;padding:8px 14px;border:1px dashed #F59B52;border-radius:10px;background:#FFF0E3;color:#1E2A28;font-size:16px;font-weight:bold;letter-spacing:1px">' || private.html_escape(c.code) || '</span></td></tr></table></td></tr>';
    end if;
  end loop;
  if main = '' then return null; end if; -- the card promises a code in every email
  return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>أهلاً بك في كوبونيا</title></head>'
    || '<body style="margin:0;padding:0;background:#eef5f1"><div style="display:none;max-height:0;overflow:hidden">انسخ الكود والصقه عند الدفع.</div>'
    || '<table role="presentation" dir="rtl" width="100%" cellpadding="0" cellspacing="0" style="background:#eef5f1"><tr><td align="center" style="padding:24px 12px">'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:22px">'
    || '<tr><td align="center" style="padding:28px 24px 8px"><a href="' || site || '"><img src="' || site || '/brand/coponya-logo-email.png" width="150" alt="كوبونيا" style="display:block;border:0;height:auto"></a></td></tr>'
    || '<tr><td align="center" style="' || f || 'padding:12px 24px 0;color:#1E2A28"><h1 style="margin:0;font-size:25px;line-height:1.5">أهلاً بك في كوبونيا</h1><p style="margin:8px 0 0;color:#5C6965;font-size:16px;line-height:1.8">شكراً لاشتراكك. هذا أول كود لك:</p></td></tr>'
    || '<tr><td style="padding:20px 24px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#E8F1ED;border-radius:18px"><tr><td align="center" style="' || f || 'padding:24px 18px;color:#1E2A28">' || main || '</td></tr></table></td></tr>'
    || case when more <> '' then '<tr><td style="' || f || 'padding:26px 24px 12px;color:#1E2A28;font-size:17px;font-weight:bold">أكواد أخرى لك</td></tr><tr><td style="padding:0 24px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' || more || '</table></td></tr>' else '' end
    || '<tr><td align="center" style="' || f || 'padding:14px 24px 28px;color:#5C6965;font-size:14px;line-height:1.9">انسخ الكود، والصقه في صفحة الدفع، وتأكد من ظهور الخصم قبل إتمام الطلب.<br><a href="' || site || '/coupons" style="color:#146B5B;font-weight:bold">شاهد كل الكوبونات</a></td></tr></table>'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px"><tr><td align="center" style="' || f || 'padding:18px 24px;color:#5C6965;font-size:13px;line-height:1.9">وصلتك هذه الرسالة لأنك اشتركت في نشرة كوبونيا.<br><a href="' || site || '/unsubscribe?t=' || p_token || '" style="color:#5C6965">إلغاء الاشتراك</a> · <a href="mailto:info@coponya.com" style="color:#5C6965">info@coponya.com</a></td></tr></table>'
    || '</td></tr></table></body></html>';
end $fn$;

create function private.send_welcome_email(p_email text, p_token uuid)
returns bigint language plpgsql security definer set search_path = '' as $$
declare api_key text; html text; link text := 'https://coponya.com/unsubscribe?t=' || p_token;
begin
  select decrypted_secret into api_key from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  html := private.welcome_email_html(p_token);
  if api_key is null or html is null then return null; end if;
  return net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Authorization', 'Bearer ' || api_key, 'Content-Type', 'application/json'),
    body := jsonb_build_object('from', 'كوبونيا <info@coponya.com>', 'to', jsonb_build_array(p_email),
      'subject', 'أهلاً بك في كوبونيا، وهذا أول كود لك', 'html', html,
      'headers', jsonb_build_object('List-Unsubscribe', '<' || link || '>', 'List-Unsubscribe-Post', 'List-Unsubscribe=One-Click')));
end $$;

create function private.newsletter_welcome()
returns trigger language plpgsql security definer set search_path = '' as $$
declare cfg private.newsletter_settings;
begin
  select * into cfg from private.newsletter_settings;
  if not coalesce(cfg.welcome_enabled, false) then return new; end if;
  if (select count(*) from public.newsletter_subscribers where welcome_sent_at > now() - interval '24 hours') >= cfg.daily_limit then return new; end if;
  if private.send_welcome_email(new.email, new.unsubscribe_token) is not null then
    update public.newsletter_subscribers set welcome_sent_at = now() where id = new.id;
  end if;
  return new;
exception when others then
  return new; -- a signup must never fail because email failed
end $$;
-- Insert only: signing up again (an update) never sends a second email.
create trigger newsletter_welcome after insert on public.newsletter_subscribers
  for each row execute function private.newsletter_welcome();

-- Called by /unsubscribe. Says nothing about whether the token exists.
create function public.newsletter_unsubscribe(p_token uuid)
returns void language sql security definer set search_path = '' as $$
  update public.newsletter_subscribers set status = 'unsubscribed', unsubscribed_at = now()
  where unsubscribe_token = p_token and status = 'active';
$$;
revoke execute on function public.newsletter_unsubscribe(uuid) from public;
grant execute on function public.newsletter_unsubscribe(uuid) to anon, authenticated;
revoke execute on function private.welcome_coupons(), private.welcome_email_html(uuid), private.send_welcome_email(text, uuid), private.newsletter_welcome() from public, anon, authenticated;
