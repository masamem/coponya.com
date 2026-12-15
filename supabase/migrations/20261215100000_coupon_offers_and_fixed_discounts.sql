-- Coupons can now be:
--   * an offer with no code (code is NULL): the shopper only follows the store's affiliate link;
--   * a fixed-amount discount such as "10 ريال" as well as a percent such as "10%";
--   * an offer with no discount figure at all (discount = '').
-- code stays UNIQUE: several code-less offers are allowed because NULLs never collide.
alter table public.coupons alter column code drop not null;
alter table public.coupons drop constraint coupons_code_check;
alter table public.coupons add constraint coupons_code_check
  check (code is null or (length(code) between 1 and 80 and code !~ '[[:space:]]'));
alter table public.coupons drop constraint coupons_discount_check;
alter table public.coupons add constraint coupons_discount_check
  check (
    discount = ''
    or (discount ~ '^(100|[0-9]{1,2})(\.[0-9]{1,2})?%$' and replace(discount, '%', '')::numeric <= 100)
    or discount ~ '^[0-9]{1,5}(\.[0-9]{1,2})? ريال$'
  );
