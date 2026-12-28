-- SAQRCAR site settings managed from the Dashboard: branches, phone
-- numbers, and the hero availability line. Idempotent; the seed only runs
-- when no settings row exists, so Dashboard edits are never overwritten.

create table if not exists site_settings (
  id smallint primary key check (id = 1),
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into site_settings (id, payload)
values (
  1,
  '{"branches":[{"nameAr":"رام الله · الفرع الرئيسي","nameEn":"Ramallah · Main Branch"},{"nameAr":"غزة · فرع الجلاء","nameEn":"Gaza · Al-Jalaa Branch"},{"nameAr":"نابلس · فرع رفيديا","nameEn":"Nablus · Rafidia Branch"}],"phoneNumbers":["+972 595 059 323"],"heroStatAr":"+150 سيارة جاهزة للتسليم الفوري","heroStatEn":"+150 Cars Ready for Immediate Delivery"}'::jsonb
)
on conflict (id) do nothing;
