ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS fulfillment_type text NOT NULL DEFAULT 'delivery'
    CHECK (fulfillment_type IN ('dine_in', 'takeaway', 'delivery')),
  ADD COLUMN IF NOT EXISTS table_number integer,
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'pending'
    CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded'));

ALTER TABLE orders
  DROP CONSTRAINT IF EXISTS orders_table_number_check;

ALTER TABLE orders
  ADD CONSTRAINT orders_table_number_check
    CHECK (
      (fulfillment_type = 'dine_in' AND table_number IS NOT NULL AND table_number > 0)
      OR (fulfillment_type <> 'dine_in' AND table_number IS NULL)
    );

CREATE TABLE IF NOT EXISTS coupons (
  code text PRIMARY KEY,
  discount_type text NOT NULL CHECK (discount_type IN ('percent', 'flat')),
  discount_value numeric NOT NULL CHECK (discount_value > 0),
  min_order numeric NOT NULL DEFAULT 0 CHECK (min_order >= 0),
  label text NOT NULL,
  expires_at timestamptz,
  enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  banner_url text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  starts_at timestamptz,
  ends_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON coupons, offers TO anon, authenticated;
GRANT ALL ON coupons, offers TO service_role;

DROP POLICY IF EXISTS "Public read enabled coupons" ON coupons;
CREATE POLICY "Public read enabled coupons" ON coupons
  FOR SELECT TO anon, authenticated
  USING (enabled AND (expires_at IS NULL OR expires_at > now()));

DROP POLICY IF EXISTS "Public read enabled offers" ON offers;
CREATE POLICY "Public read enabled offers" ON offers
  FOR SELECT TO anon, authenticated
  USING (
    enabled
    AND (starts_at IS NULL OR starts_at <= now())
    AND (ends_at IS NULL OR ends_at > now())
  );

DROP POLICY IF EXISTS "Anyone can place an order" ON orders;
REVOKE INSERT ON orders FROM anon, authenticated;
DROP POLICY IF EXISTS "Order status readable by code" ON orders;
REVOKE SELECT ON orders FROM anon, authenticated;

DELETE FROM app_settings
WHERE key = 'admin_key' AND value = 'parsani-admin-2026';

INSERT INTO coupons (code, discount_type, discount_value, min_order, label)
VALUES
  ('PARSANI10', 'percent', 10, 199, '10% off orders above ₹199'),
  ('WELCOME50', 'flat', 50, 299, '₹50 off orders above ₹299'),
  ('FREEDEL', 'flat', 30, 149, '₹30 delivery credit above ₹149')
ON CONFLICT (code) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('parsani-media', 'parsani-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read Parsani media" ON storage.objects;
CREATE POLICY "Public read Parsani media" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'parsani-media');
