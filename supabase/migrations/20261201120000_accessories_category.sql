-- Save Slot · extra shop category "Accessoires" (applied via SQL on 2026-12-01)
insert into public.product_categories (slug, name, sort) values ('accessoires', 'Accessoires', 3)
on conflict (slug) do nothing;
update public.product_categories set sort = 4 where slug = 'retro';
