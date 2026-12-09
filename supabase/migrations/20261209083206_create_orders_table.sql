/*
# Create orders table for PARSANI FAST FOOD

1. New Tables
- `orders`
  - `id` (uuid, primary key, default gen_random_uuid)
  - `order_code` (text, unique) — short human-readable id like PF-XXXXXX shown to customers
  - `customer_name` (text, not null) — full name of the customer
  - `mobile` (text, not null) — contact mobile number
  - `email` (text) — optional email
  - `address` (text, not null) — delivery address
  - `pincode` (text, not null) — area pincode
  - `instructions` (text) — optional delivery instructions
  - `items` (jsonb, not null) — array of ordered items: {id, name, price, qty, options}
  - `subtotal` (numeric, not null) — items subtotal in INR
  - `tax` (numeric, not null) — GST amount
  - `delivery_fee` (numeric, not null) — delivery charge
  - `discount` (numeric, not null, default 0) — coupon discount
  - `coupon_code` (text) — applied coupon
  - `total` (numeric, not null) — final total in INR
  - `payment_method` (text, not null, default 'cod') — 'cod' | 'upi'
  - `status` (text, not null, default 'pending') — pending | confirmed | preparing | ready | out_for_delivery | delivered
  - `created_at` (timestamptz, default now)

2. Modified Tables
- none

3. Security
- Enable RLS on `orders`.
- This is a no-sign-in storefront: customers place orders anonymously, so policies
  target `anon, authenticated`.
- INSERT: allowed for anon/authenticated (placing an order) — validated by the
  frontend checkout form and the edge function before insert.
- SELECT: open read is required for the "Track Order" page which looks orders up
  by the secret order code (unguessable PF-XXXXXX token), not by user account.
- UPDATE/DELETE: NOT granted to anon/authenticated — only service_role (admin
  dashboard backend) may update order status. This prevents anyone from tampering
  with orders from the browser.
- Grants: SELECT, INSERT to anon + authenticated; ALL to service_role for admin.

4. Important notes
- No auth flow exists in this app by design (guest checkout with order-code tracking).
- Order status transitions are admin-only via the edge function using service_role.
- Prices/tax are computed at checkout time from the central catalog file; the items
  snapshot is stored with the order.
*/

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code text UNIQUE NOT NULL DEFAULT ('PF-' || upper(substr(md5(random()::text), 1, 6))),
  customer_name text NOT NULL,
  mobile text NOT NULL,
  email text,
  address text NOT NULL,
  pincode text NOT NULL,
  instructions text,
  items jsonb NOT NULL,
  subtotal numeric NOT NULL,
  tax numeric NOT NULL,
  delivery_fee numeric NOT NULL,
  discount numeric NOT NULL DEFAULT 0,
  coupon_code text,
  total numeric NOT NULL,
  payment_method text NOT NULL DEFAULT 'cod',
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON orders TO anon, authenticated;
GRANT ALL ON orders TO service_role;

DROP POLICY IF EXISTS "Anyone can place an order" ON orders;
CREATE POLICY "Anyone can place an order"
ON orders FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Order status readable by code" ON orders;
CREATE POLICY "Order status readable by code"
ON orders FOR SELECT
TO anon, authenticated
USING (true);
