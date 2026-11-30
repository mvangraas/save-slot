-- Save Slot · tech & gaming webshop
-- Adds brand, sale price, labels and sales counts to products; discount codes; discounts on
-- orders; and broadens the repair catalogue to phones, tablets, laptops and consoles.

-- ---------------------------------------------------------------- products
create type public.product_badge as enum ('new', 'popular', 'sale');

alter table public.products
  add column brand text check (char_length(brand) <= 60),
  add column compare_at_cents integer check (compare_at_cents between 0 and 10000000),
  add column badge public.product_badge,
  add column featured boolean not null default false,
  add column sold_count integer not null default 0 check (sold_count >= 0);

-- search that also matches the brand (search_text stays for compatibility)
alter table public.products
  add column search_all text generated always as
    (lower(name || ' ' || coalesce(brand, '') || ' ' || description)) stored;
create index products_search_all_trgm_idx on public.products using gin (search_all extensions.gin_trgm_ops);
create index products_brand_idx on public.products (lower(brand));
create index products_featured_idx on public.products (featured) where featured;

-- ---------------------------------------------------------------- discount codes
create type public.discount_kind as enum ('percent', 'fixed');

create table public.discount_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9-]{3,30}$'),
  kind public.discount_kind not null,
  -- percent: 1..100, fixed: cents
  value integer not null check (value > 0),
  min_order_cents integer not null default 0 check (min_order_cents >= 0),
  starts_at timestamptz,
  ends_at timestamptz,
  max_uses integer check (max_uses > 0),
  uses integer not null default 0 check (uses >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint discount_percent_range check (kind <> 'percent' or value <= 100),
  constraint discount_dates check (ends_at is null or starts_at is null or ends_at > starts_at)
);
create trigger discount_codes_updated_at before update on public.discount_codes
  for each row execute function public.set_updated_at();
alter table public.discount_codes enable row level security;
revoke all on public.discount_codes from anon, authenticated;
-- no policies: only server code (service role) reads and writes discount codes

alter table public.orders
  add column discount_code text,
  add column discount_cents integer not null default 0 check (discount_cents >= 0);

-- Paid: take stock, count sales and count the discount use — once.
create or replace function public.mark_order_paid(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders;
  shortage text[] := '{}';
  item record;
  current_stock integer;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then
    return jsonb_build_object('alreadyPaid', false, 'shortage', 'order not found');
  end if;
  if o.paid_at is not null then
    return jsonb_build_object('alreadyPaid', true, 'shortage', null);
  end if;
  for item in
    select oi.product_id, oi.name, oi.quantity
    from public.order_items oi
    where oi.order_id = p_order_id
  loop
    current_stock := null;
    if item.product_id is not null then
      select stock into current_stock from public.products where id = item.product_id for update;
    end if;
    if current_stock is null or current_stock < item.quantity then
      shortage := shortage || item.name;
    end if;
    if current_stock is not null then
      update public.products
      set stock = greatest(0, stock - item.quantity),
          sold_count = sold_count + item.quantity
      where id = item.product_id;
    end if;
  end loop;
  if o.discount_code is not null then
    update public.discount_codes set uses = uses + 1 where code = o.discount_code;
  end if;
  update public.orders
  set status = 'paid',
      paid_at = now(),
      needs_attention = case when cardinality(shortage) > 0
        then 'Onvoldoende voorraad voor: ' || array_to_string(shortage, ', ') end
  where id = p_order_id;
  return jsonb_build_object(
    'alreadyPaid', false,
    'shortage', case when cardinality(shortage) > 0
      then 'Onvoldoende voorraad voor: ' || array_to_string(shortage, ', ') end
  );
end;
$$;
revoke execute on function public.mark_order_paid(uuid) from public, anon, authenticated;
grant execute on function public.mark_order_paid(uuid) to service_role;

-- ---------------------------------------------------------------- categories (structure only)
insert into public.product_categories (slug, name, sort) values
  ('apple', 'Apple', 0),
  ('gaming', 'Gaming', 1),
  ('consoles', 'Spelcomputers', 2),
  ('retro', 'Retro & Game Boy', 3)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------- repair catalogue
alter table public.repair_devices add column device_group text not null default 'retro'
  check (device_group in ('phone', 'tablet', 'laptop', 'console', 'retro'));
alter table public.repair_issues add column applies_to text[];  -- device slugs; null = all

insert into public.repair_devices (slug, name, sort, device_group) values
  ('iphone', 'iPhone', 0, 'phone'),
  ('samsung', 'Samsung Galaxy', 1, 'phone'),
  ('ipad', 'iPad', 2, 'tablet'),
  ('macbook', 'MacBook', 3, 'laptop'),
  ('playstation', 'PlayStation', 4, 'console'),
  ('xbox', 'Xbox', 5, 'console'),
  ('nintendo-switch', 'Nintendo Switch', 6, 'console')
on conflict (slug) do nothing;

update public.repair_devices set sort = sort + 10, device_group = 'retro',
  name = case slug
    when 'game-boy' then 'Game Boy (origineel, DMG)'
    when 'cartridge' then 'Game Boy-cartridge'
    else name end
where slug in ('game-boy', 'game-boy-pocket', 'game-boy-light', 'game-boy-color', 'cartridge');

insert into public.repair_issues (slug, name, description, sort) values
  ('charging-port', 'Oplaadpoort repareren', 'Laadt niet of alleen in één stand, losse of vuile poort.', 2),
  ('water-damage', 'Waterschade', 'Apparaat nat geworden of gaat niet meer aan na vocht.', 3),
  ('hdmi', 'HDMI-poort repareren', 'Geen beeld op de tv, beschadigde of losse HDMI-poort.', 4),
  ('controller', 'Controller repareren', 'Drift, knoppen of triggers die niet werken, laadproblemen.', 5)
on conflict (slug) do nothing;

update public.repair_issues as i set name = v.name, description = v.description, sort = v.sort,
  applies_to = v.applies_to
from (values
  ('screen', 'Scherm vervangen', 'Gebarsten, gekrast of zwart scherm, strepen of geen beeld.', 0,
    array['iphone','samsung','ipad','macbook','nintendo-switch','game-boy','game-boy-pocket','game-boy-light','game-boy-color']),
  ('battery', 'Batterij vervangen', 'Batterij loopt snel leeg, zwelt op of het apparaat gaat niet aan.', 1,
    array['iphone','samsung','ipad','macbook','nintendo-switch','game-boy','game-boy-pocket','game-boy-light','game-boy-color']),
  ('charging-port', 'Oplaadpoort repareren', 'Laadt niet of alleen in één stand, losse of vuile poort.', 2,
    array['iphone','samsung','ipad','macbook','nintendo-switch']),
  ('water-damage', 'Waterschade', 'Apparaat nat geworden of gaat niet meer aan na vocht.', 3,
    array['iphone','samsung','ipad','macbook','nintendo-switch']),
  ('hdmi', 'HDMI-poort repareren', 'Geen beeld op de tv, beschadigde of losse HDMI-poort.', 4,
    array['playstation','xbox','nintendo-switch']),
  ('controller', 'Controller repareren', 'Drift, knoppen of triggers die niet werken, laadproblemen.', 5,
    array['playstation','xbox','nintendo-switch']),
  ('buttons', 'Knoppen', 'Plakkende, slecht reagerende of ontbrekende knoppen.', 6,
    array['game-boy','game-boy-pocket','game-boy-light','game-boy-color']),
  ('sound', 'Geluid', 'Geen geluid, krakende speaker of kapotte koptelefoonaansluiting.', 7,
    array['game-boy','game-boy-pocket','game-boy-light','game-boy-color']),
  ('connector', 'Cartridgeslot of linkpoort', 'Spellen laden niet goed, beschadigde connector of linkpoort.', 8,
    array['game-boy','game-boy-pocket','game-boy-light','game-boy-color']),
  ('save-battery', 'Save-batterij cartridge', 'Opgeslagen spellen verdwijnen: de batterij in de cartridge is leeg.', 9,
    array['cartridge']),
  ('software', 'Spel start niet', 'Vastlopers, glitches of een cartridge die niet opstart.', 10,
    array['cartridge']),
  ('other', 'Overige reparaties', 'Beschrijf het probleem, dan kijken we ernaar.', 11, null::text[])
) as v(slug, name, description, sort, applies_to)
where i.slug = v.slug;
