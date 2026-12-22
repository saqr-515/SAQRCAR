create table if not exists admin_settings (
  id smallint primary key check (id = 1),
  password_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
