/*
# Create app_settings table for admin configuration

1. New Tables
- `app_settings`
  - `key` (text, primary key) — setting name, e.g. 'admin_key'
  - `value` (text, not null) — setting value
  - `updated_at` (timestamptz, default now)

2. Security
- Enable RLS on `app_settings`.
- NO policies added: the Data API (anon/authenticated) cannot read or write it.
- Only service_role (edge functions) can read it — used to verify the admin
  dashboard passphrase server-side without exposing it in frontend code.
- Grants: only service_role.

3. Important notes
- Seeded with an initial admin passphrase 'parsani-admin-2026' for the owner.
  It can be changed at any time by updating this row.
*/

CREATE TABLE IF NOT EXISTS app_settings (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

GRANT ALL ON app_settings TO service_role;

INSERT INTO app_settings (key, value)
VALUES ('admin_key', 'parsani-admin-2026')
ON CONFLICT (key) DO NOTHING;
