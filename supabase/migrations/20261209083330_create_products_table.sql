/*
# Create products and categories tables for PARSANI FAST FOOD

1. New Tables
- `categories` (id text pk, name, description, image, sort_order)
- `products` (id text pk, name, category_id fk, price, original_price, description, image, vegetarian, bestseller, new_arrival, spicy, suggested, sizes, in_stock)
- `combos` (id text pk, name, items, price, original_price, image, tag)

2. Security
- Enable RLS on all catalog tables.
- Public read access (SELECT) for anon & authenticated.
- Full access (ALL) for service_role (admin).
*/

CREATE TABLE IF NOT EXISTS categories (
  id text PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL,
  image text NOT NULL,
  sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
  id text PRIMARY KEY,
  name text NOT NULL,
  category text NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  price numeric NOT NULL,
  original_price numeric,
  description text NOT NULL,
  image text NOT NULL,
  vegetarian boolean NOT NULL DEFAULT true,
  bestseller boolean NOT NULL DEFAULT false,
  new_arrival boolean NOT NULL DEFAULT false,
  spicy boolean NOT NULL DEFAULT false,
  suggested boolean NOT NULL DEFAULT false,
  sizes jsonb,
  in_stock boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS combos (
  id text PRIMARY KEY,
  name text NOT NULL,
  items text NOT NULL,
  price numeric NOT NULL,
  original_price numeric NOT NULL,
  image text NOT NULL,
  tag text
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE combos ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON categories, products, combos TO anon, authenticated;
GRANT ALL ON categories, products, combos TO service_role;

DROP POLICY IF EXISTS "Public read categories" ON categories;
CREATE POLICY "Public read categories" ON categories FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read products" ON products;
CREATE POLICY "Public read products" ON products FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read combos" ON combos;
CREATE POLICY "Public read combos" ON combos FOR SELECT TO anon, authenticated USING (true);

-- Seed Categories
INSERT INTO categories (id, name, description, image, sort_order) VALUES
  ('burgers', 'Burgers', 'Juicy stacked veg patties with bold sauces.', 'https://images.pexels.com/photos/1556698/pexels-photo-1556698.jpeg?auto=compress&cs=tinysrgb&w=900', 1),
  ('pizza', 'Pizza', 'Hand-stretched dough, molten cheese, fresh toppings.', 'https://images.pexels.com/photos/1552635/pexels-photo-1552635.jpeg?auto=compress&cs=tinysrgb&w=900', 2),
  ('sandwiches', 'Sandwiches', 'Grilled, toasted and triple-decker classics.', 'https://images.pexels.com/photos/37853683/pexels-photo-37853683.jpeg?auto=compress&cs=tinysrgb&w=900', 3),
  ('puffs', 'Veg Puffs', 'Flaky golden pastry with spiced veg filling.', 'https://images.pexels.com/photos/441486/pexels-photo-441486.jpeg?auto=compress&cs=tinysrgb&w=900', 4),
  ('drinks', 'Cold Drinks', 'Chilled colas, mojitos and fresh lime sodas.', 'https://images.pexels.com/photos/15205136/pexels-photo-15205136.jpeg?auto=compress&cs=tinysrgb&w=900', 5),
  ('cold-coffee', 'Cold Coffee', 'Ice-blended coffee classics and frappes.', 'https://images.pexels.com/photos/4869290/pexels-photo-4869290.jpeg?auto=compress&cs=tinysrgb&w=900', 6),
  ('hot-coffee', 'Hot Coffee', 'Espresso bar classics, brewed fresh.', 'https://images.pexels.com/photos/4913342/pexels-photo-4913342.jpeg?auto=compress&cs=tinysrgb&w=900', 7),
  ('sauces', 'Sauces & Dips', 'House-made dips to level up every bite.', 'https://images.pexels.com/photos/5899677/pexels-photo-5899677.jpeg?auto=compress&cs=tinysrgb&w=900', 8),
  ('fries', 'Fries & Sides', 'Crispy fries, wedges, nachos and nuggets.', 'https://images.pexels.com/photos/39799203/pexels-photo-39799203.jpeg?auto=compress&cs=tinysrgb&w=900', 9),
  ('wraps', 'Wraps & Rolls', 'Grilled wraps stuffed with global flavours.', 'https://images.pexels.com/photos/13292526/pexels-photo-13292526.png?auto=compress&cs=tinysrgb&w=900', 10),
  ('international', 'International Specials', 'Vegetarian favourites from around the world.', 'https://images.pexels.com/photos/6400006/pexels-photo-6400006.jpeg?auto=compress&cs=tinysrgb&w=900', 11)
ON CONFLICT (id) DO NOTHING;

-- Seed Products (128 items)
INSERT INTO products (id, name, category, price, original_price, description, image, vegetarian, bestseller, new_arrival, spicy, suggested, sizes) VALUES
  ('b1', 'Classic Veg Burger', 'burgers', 79, NULL, 'Crispy veg patty, fresh lettuce, tomato and our signature sauce in a toasted sesame bun.', 'https://images.pexels.com/photos/1556698/pexels-photo-1556698.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('b2', 'Aloo Tikki Burger', 'burgers', 89, NULL, 'Masala aloo tikki with tangy chutneys, onion and crunchy lettuce.', 'https://images.pexels.com/photos/11022623/pexels-photo-11022623.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('b3', 'Cheese Veg Burger', 'burgers', 109, NULL, 'Veg patty topped with a slice of melted cheese and creamy mayo.', 'https://images.pexels.com/photos/28902885/pexels-photo-28902885.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('b4', 'Double Cheese Burger', 'burgers', 139, NULL, 'Double cheese slices, double patty, double the indulgence.', 'https://images.pexels.com/photos/28376179/pexels-photo-28376179.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('b5', 'Crispy Veg Burger', 'burgers', 119, NULL, 'Crunchy golden crumb patty with lettuce and herb mayo.', 'https://images.pexels.com/photos/11401287/pexels-photo-11401287.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('b6', 'Paneer Tikka Burger', 'burgers', 149, NULL, 'Char-grilled paneer tikka with mint mayo and pickled onion.', 'https://images.pexels.com/photos/6111947/pexels-photo-6111947.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('b7', 'Mexican Veg Burger', 'burgers', 159, NULL, 'Salsa, jalapeños, cheese and crunchy veg patty with a smoky kick.', 'https://images.pexels.com/photos/1556698/pexels-photo-1556698.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('b8', 'Peri Peri Veg Burger', 'burgers', 139, NULL, 'Fiery peri peri sauce, crispy patty and cooling mayo.', 'https://images.pexels.com/photos/11022623/pexels-photo-11022623.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('b9', 'Mushroom Cheese Burger', 'burgers', 169, NULL, 'Sautéed mushrooms, garlic butter and molten cheese.', 'https://images.pexels.com/photos/28902885/pexels-photo-28902885.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, true, false, false, NULL),
  ('b10', 'BBQ Veg Burger', 'burgers', 159, NULL, 'Smoky barbecue glaze, onion rings and cheese on a veg patty.', 'https://images.pexels.com/photos/28376179/pexels-photo-28376179.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('b11', 'Spicy Schezwan Burger', 'burgers', 129, NULL, 'Schezwan chutney, crispy patty and crunchy veggies.', 'https://images.pexels.com/photos/11401287/pexels-photo-11401287.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('b12', 'Premium Loaded Veg Burger', 'burgers', 189, 219, 'Everything at once — cheese, patty, veggies, sauces, loaded to the max.', 'https://images.pexels.com/photos/6111947/pexels-photo-6111947.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('p1', 'Classic Margherita', 'pizza', 129, NULL, 'Tomato sauce and 100% mozzarella on hand-tossed base.', 'https://images.pexels.com/photos/31596394/pexels-photo-31596394.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, '["Regular","Medium","Large"]'::jsonb),
  ('p2', 'Double Cheese Margherita', 'pizza', 169, NULL, 'Twice the mozzarella for serious cheese pulls.', 'https://images.pexels.com/photos/1458426/pexels-photo-1458426.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, '["Regular","Medium","Large"]'::jsonb),
  ('p3', 'Farmhouse Pizza', 'pizza', 199, NULL, 'Loaded garden veggies — capsicum, onion, tomato, corn.', 'https://images.pexels.com/photos/1552642/pexels-photo-1552642.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, '["Regular","Medium","Large"]'::jsonb),
  ('p4', 'Veggie Delight Pizza', 'pizza', 179, NULL, 'A rainbow of crunchy vegetables over tangy sauce.', 'https://images.pexels.com/photos/5175513/pexels-photo-5175513.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, '["Regular","Medium","Large"]'::jsonb),
  ('p5', 'Paneer Tikka Pizza', 'pizza', 219, NULL, 'Smoky paneer tikka chunks, onion and mint drizzle.', 'https://images.pexels.com/photos/20300404/pexels-photo-20300404.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, '["Regular","Medium","Large"]'::jsonb),
  ('p6', 'Mexican Green Wave', 'pizza', 199, NULL, 'Jalapeños, salsa and herbs with a spicy wave of flavour.', 'https://images.pexels.com/photos/359216/pexels-photo-359216.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, '["Regular","Medium","Large"]'::jsonb),
  ('p7', 'Peri Peri Pizza', 'pizza', 209, NULL, 'Peri peri sprinkled over cheese, onion and capsicum.', 'https://images.pexels.com/photos/11975887/pexels-photo-11975887.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, '["Regular","Medium","Large"]'::jsonb),
  ('p8', 'Mushroom Pizza', 'pizza', 189, NULL, 'Garlic sautéed mushrooms with oregano and mozzarella.', 'https://images.pexels.com/photos/6493112/pexels-photo-6493112.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, '["Regular","Medium","Large"]'::jsonb),
  ('p9', 'Capsicum & Onion Pizza', 'pizza', 149, NULL, 'The timeless crunchy duo over tangy tomato sauce.', 'https://images.pexels.com/photos/33592998/pexels-photo-33592998.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, '["Regular","Medium","Large"]'::jsonb),
  ('p10', 'Corn & Cheese Pizza', 'pizza', 169, NULL, 'Sweet golden corn with a blanket of cheese.', 'https://images.pexels.com/photos/1458426/pexels-photo-1458426.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, '["Regular","Medium","Large"]'::jsonb),
  ('p11', 'Supreme Veg Pizza', 'pizza', 249, NULL, 'Every veg topping we have, on one supreme base.', 'https://images.pexels.com/photos/1552642/pexels-photo-1552642.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, '["Regular","Medium","Large"]'::jsonb),
  ('p12', 'Four Cheese Pizza', 'pizza', 269, NULL, 'Mozzarella, cheddar, parmesan and cheese spread blend.', 'https://images.pexels.com/photos/5175513/pexels-photo-5175513.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, true, false, false, '["Regular","Medium","Large"]'::jsonb),
  ('s1', 'Classic Veg Sandwich', 'sandwiches', 69, NULL, 'Cucumber, tomato, onion and green chutney on soft bread.', 'https://images.pexels.com/photos/14410236/pexels-photo-14410236.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('s2', 'Grilled Veg Sandwich', 'sandwiches', 89, NULL, 'Grilled crisp outside, loaded veggies inside.', 'https://images.pexels.com/photos/37853683/pexels-photo-37853683.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('s3', 'Cheese Sandwich', 'sandwiches', 109, NULL, 'Generous grated cheese melted between buttered bread.', 'https://images.pexels.com/photos/29699515/pexels-photo-29699515.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('s4', 'Bombay Masala Sandwich', 'sandwiches', 99, NULL, 'Street-style masala toast with spicy green chutney.', 'https://images.pexels.com/photos/9240536/pexels-photo-9240536.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('s5', 'Corn Cheese Sandwich', 'sandwiches', 119, NULL, 'Creamy sweet corn and cheese filling, toasted golden.', 'https://images.pexels.com/photos/35054704/pexels-photo-35054704.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('s6', 'Paneer Tikka Sandwich', 'sandwiches', 139, NULL, 'Tandoori paneer with onion and mint mayo.', 'https://images.pexels.com/photos/29614926/pexels-photo-29614926.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('s7', 'Club Veg Sandwich', 'sandwiches', 149, NULL, 'Triple-layered club sandwich with veggies and cheese.', 'https://images.pexels.com/photos/14110995/pexels-photo-14110995.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('s8', 'Mexican Sandwich', 'sandwiches', 139, NULL, 'Salsa, jalapeños and cheese with a smoky chipotle mayo.', 'https://images.pexels.com/photos/14410236/pexels-photo-14410236.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('s9', 'Mushroom Cheese Sandwich', 'sandwiches', 149, NULL, 'Garlic mushrooms with melted cheese on toasted sourdough-style bread.', 'https://images.pexels.com/photos/37853683/pexels-photo-37853683.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('s10', 'Peri Peri Sandwich', 'sandwiches', 129, NULL, 'Peri peri spice rub, crunchy veggies and mayo.', 'https://images.pexels.com/photos/29699515/pexels-photo-29699515.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('s11', 'Triple Decker Veg Sandwich', 'sandwiches', 169, NULL, 'Three storeys of grilled bread, veggies and sauces.', 'https://images.pexels.com/photos/9240536/pexels-photo-9240536.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('v1', 'Classic Veg Puff', 'puffs', 25, NULL, 'The bakery favourite — spiced veg filling in flaky pastry.', 'https://images.pexels.com/photos/441486/pexels-photo-441486.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('v2', 'Masala Veg Puff', 'puffs', 30, NULL, 'Extra masala kick in the classic puff.', 'https://images.pexels.com/photos/30666864/pexels-photo-30666864.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('v3', 'Cheese Veg Puff', 'puffs', 40, NULL, 'Molten cheese and veg in a golden crust.', 'https://images.pexels.com/photos/36756/pexels-photo-36756.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('v4', 'Paneer Puff', 'puffs', 45, NULL, 'Crumbed paneer masala inside buttery pastry.', 'https://images.pexels.com/photos/36774514/pexels-photo-36774514.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('v5', 'Corn Cheese Puff', 'puffs', 45, NULL, 'Sweet corn and creamy cheese filling.', 'https://images.pexels.com/photos/33608771/pexels-photo-33608771.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('v6', 'Mexican Veg Puff', 'puffs', 50, NULL, 'Salsa-spiced filling with a gentle heat.', 'https://images.pexels.com/photos/17104937/pexels-photo-17104937.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('v7', 'Mushroom Puff', 'puffs', 50, NULL, 'Garlic butter mushrooms baked into pastry.', 'https://images.pexels.com/photos/441486/pexels-photo-441486.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('v8', 'Pizza Puff', 'puffs', 45, NULL, 'Pizza sauce, cheese and veggies in a hand pie.', 'https://images.pexels.com/photos/30666864/pexels-photo-30666864.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('v9', 'Spinach Corn Puff', 'puffs', 45, NULL, 'Creamed spinach and corn in a crisp shell.', 'https://images.pexels.com/photos/36756/pexels-photo-36756.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, true, false, false, NULL),
  ('v10', 'Tandoori Paneer Puff', 'puffs', 55, NULL, 'Tandoori marinated paneer, smoky and rich.', 'https://images.pexels.com/photos/36774514/pexels-photo-36774514.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('f1', 'Classic Salted Fries', 'fries', 79, NULL, 'Golden, crispy, perfectly salted. The original.', 'https://images.pexels.com/photos/7479383/pexels-photo-7479383.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('f2', 'Peri Peri Fries', 'fries', 99, NULL, 'Fries tossed in fiery peri peri seasoning.', 'https://images.pexels.com/photos/39799203/pexels-photo-39799203.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, true, false, NULL),
  ('f3', 'Masala Fries', 'fries', 89, NULL, 'Indian masala dusted crispy fries.', 'https://images.pexels.com/photos/39034199/pexels-photo-39034199.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('f4', 'Cheese Fries', 'fries', 129, NULL, 'Warm cheese sauce poured over hot fries.', 'https://images.pexels.com/photos/31806278/pexels-photo-31806278.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('f5', 'Loaded Cheese Fries', 'fries', 149, 179, 'Double cheese, jalapeños, herbs — fully loaded.', 'https://images.pexels.com/photos/32611524/pexels-photo-32611524.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('f6', 'Potato Wedges', 'fries', 109, NULL, 'Thick-cut seasoned wedges with skin on.', 'https://images.pexels.com/photos/15114546/pexels-photo-15114546.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('f7', 'Garlic Bread', 'fries', 99, NULL, 'Toasted baguette with garlic herb butter.', 'https://images.pexels.com/photos/13062441/pexels-photo-13062441.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('f8', 'Cheese Garlic Bread', 'fries', 129, NULL, 'Garlic bread taken up a notch with melted cheese.', 'https://images.pexels.com/photos/7159284/pexels-photo-7159284.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('f9', 'Cheesy Nachos', 'fries', 139, NULL, 'Crunchy tortillas with warm cheese dip.', 'https://images.pexels.com/photos/6400006/pexels-photo-6400006.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('f10', 'Mexican Nachos', 'fries', 159, NULL, 'Nachos loaded with salsa, cheese and jalapeños.', 'https://images.pexels.com/photos/6400006/pexels-photo-6400006.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('f11', 'Veg Nuggets', 'fries', 99, NULL, 'Bite-sized crunchy veg nuggets with dip.', 'https://images.pexels.com/photos/20150374/pexels-photo-20150374.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('f12', 'Mozzarella Sticks', 'fries', 139, NULL, 'Golden crumbed sticks with molten centres.', 'https://images.pexels.com/photos/31806278/pexels-photo-31806278.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('d1', 'Coca-Cola', 'drinks', 40, NULL, 'Chilled classic cola, 250 ml serving.', 'https://images.pexels.com/photos/4113632/pexels-photo-4113632.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('d2', 'Pepsi', 'drinks', 40, NULL, 'Chilled cola served over ice.', 'https://images.pexels.com/photos/15205136/pexels-photo-15205136.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('d3', 'Sprite', 'drinks', 40, NULL, 'Crisp lemon-lime refreshment.', 'https://images.pexels.com/photos/33469209/pexels-photo-33469209.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('d4', 'Thums Up', 'drinks', 40, NULL, 'Strong fizzy cola, extra chilled.', 'https://images.pexels.com/photos/8880727/pexels-photo-8880727.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('d5', 'Fanta', 'drinks', 40, NULL, 'Sweet orange fizz.', 'https://images.pexels.com/photos/4113667/pexels-photo-4113667.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('d6', 'Limca', 'drinks', 40, NULL, 'Lemony lime fizz — the desi refresher.', 'https://images.pexels.com/photos/8880742/pexels-photo-8880742.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('d7', 'Mountain Dew', 'drinks', 40, NULL, 'Citrus charged cool drink.', 'https://images.pexels.com/photos/4113686/pexels-photo-4113686.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('d8', '7UP', 'drinks', 40, NULL, 'Light lemon-lime sparkle.', 'https://images.pexels.com/photos/15205154/pexels-photo-15205154.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('d9', 'Appy Fizz', 'drinks', 35, NULL, 'Sparkling apple drink.', 'https://images.pexels.com/photos/33469209/pexels-photo-33469209.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('d10', 'Sprite Mojito', 'drinks', 89, NULL, 'Sprite with mint, lime and crushed ice.', 'https://images.pexels.com/photos/4113667/pexels-photo-4113667.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, true, false, false, NULL),
  ('d11', 'Fresh Lime Soda', 'drinks', 69, NULL, 'Sweet, salted or mixed — made fresh.', 'https://images.pexels.com/photos/8880742/pexels-photo-8880742.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('d12', 'Lemon Iced Tea', 'drinks', 89, NULL, 'Brewed iced tea with a lemon punch.', 'https://images.pexels.com/photos/4113686/pexels-photo-4113686.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('c1', 'Classic Cold Coffee', 'cold-coffee', 99, NULL, 'Blended milk, coffee and ice. Smooth and creamy.', 'https://images.pexels.com/photos/4869290/pexels-photo-4869290.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('c2', 'Chocolate Cold Coffee', 'cold-coffee', 119, NULL, 'Cold coffee with rich chocolate syrup.', 'https://images.pexels.com/photos/38426418/pexels-photo-38426418.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('c3', 'Oreo Cold Coffee', 'cold-coffee', 139, NULL, 'Blended with crushed Oreo cookies and cream.', 'https://images.pexels.com/photos/35229818/pexels-photo-35229818.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('c4', 'Hazelnut Cold Coffee', 'cold-coffee', 149, NULL, 'Nutty hazelnut syrup over iced coffee.', 'https://images.pexels.com/photos/33542190/pexels-photo-33542190.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('c5', 'Caramel Cold Coffee', 'cold-coffee', 139, NULL, 'Buttery caramel swirl in chilled coffee.', 'https://images.pexels.com/photos/9838373/pexels-photo-9838373.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('c6', 'Mocha Cold Coffee', 'cold-coffee', 149, NULL, 'Coffee and chocolate in perfect balance.', 'https://images.pexels.com/photos/17497892/pexels-photo-17497892.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('c7', 'Vanilla Cold Coffee', 'cold-coffee', 119, NULL, 'Smooth vanilla bean creaminess.', 'https://images.pexels.com/photos/37464365/pexels-photo-37464365.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('c8', 'Iced Americano', 'cold-coffee', 119, NULL, 'Espresso over ice and cold water. Bold and clean.', 'https://images.pexels.com/photos/37604037/pexels-photo-37604037.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('c9', 'Vietnamese Iced Coffee', 'cold-coffee', 149, NULL, 'Strong drip coffee with condensed milk over ice.', 'https://images.pexels.com/photos/38426418/pexels-photo-38426418.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, true, false, false, NULL),
  ('c10', 'Frappe', 'cold-coffee', 159, NULL, 'Foamy ice-blended coffee topped with cream.', 'https://images.pexels.com/photos/33542190/pexels-photo-33542190.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('c11', 'Coffee Milkshake', 'cold-coffee', 149, NULL, 'Thick milkshake with a coffee hit.', 'https://images.pexels.com/photos/9838373/pexels-photo-9838373.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('h1', 'Espresso', 'hot-coffee', 79, NULL, 'A short, intense shot of freshly pulled espresso.', 'https://images.pexels.com/photos/6747870/pexels-photo-6747870.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('h2', 'Americano', 'hot-coffee', 99, NULL, 'Espresso lengthened with hot water.', 'https://images.pexels.com/photos/459489/pexels-photo-459489.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('h3', 'Cappuccino', 'hot-coffee', 119, NULL, 'Espresso, steamed milk and velvet foam.', 'https://images.pexels.com/photos/4913342/pexels-photo-4913342.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('h4', 'Cafe Latte', 'hot-coffee', 129, NULL, 'Smooth espresso with plenty of steamed milk.', 'https://images.pexels.com/photos/31139336/pexels-photo-31139336.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('h5', 'Mocha', 'hot-coffee', 139, NULL, 'Espresso, chocolate and milk with whipped top.', 'https://images.pexels.com/photos/19252265/pexels-photo-19252265.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('h6', 'Hot Chocolate', 'hot-coffee', 129, NULL, 'Rich drinking chocolate with steamed milk.', 'https://images.pexels.com/photos/11385490/pexels-photo-11385490.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('h7', 'Caramel Latte', 'hot-coffee', 149, NULL, 'Latte sweetened with caramel syrup.', 'https://images.pexels.com/photos/39537967/pexels-photo-39537967.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('h8', 'Vanilla Latte', 'hot-coffee', 139, NULL, 'Classic latte with fragrant vanilla.', 'https://images.pexels.com/photos/2128026/pexels-photo-2128026.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('h9', 'Flat White', 'hot-coffee', 129, NULL, 'Double shot espresso with silky microfoam.', 'https://images.pexels.com/photos/111159/pexels-photo-111159.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('h10', 'Classic Filter Coffee', 'hot-coffee', 79, NULL, 'South Indian filter coffee, frothy and strong.', 'https://images.pexels.com/photos/6747870/pexels-photo-6747870.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('sa1', 'Tomato Ketchup', 'sauces', 20, NULL, 'Classic tangy tomato dip, 30 g sachet.', 'https://images.pexels.com/photos/5899670/pexels-photo-5899670.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('sa2', 'Green Chutney', 'sauces', 20, NULL, 'Coriander-mint chutney with a zesty kick.', 'https://images.pexels.com/photos/5899671/pexels-photo-5899671.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('sa3', 'Mint Mayo', 'sauces', 30, NULL, 'Creamy mayo blended with fresh mint.', 'https://images.pexels.com/photos/5899677/pexels-photo-5899677.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('sa4', 'Classic Mayonnaise', 'sauces', 30, NULL, 'Rich, thick, eggless mayo.', 'https://images.pexels.com/photos/5899675/pexels-photo-5899675.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('sa5', 'Garlic Mayo', 'sauces', 35, NULL, 'Mayo with a bold roasted garlic punch.', 'https://images.pexels.com/photos/17878229/pexels-photo-17878229.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('sa6', 'Tandoori Mayo', 'sauces', 35, NULL, 'Smoky tandoori spice whipped into mayo.', 'https://images.pexels.com/photos/34318136/pexels-photo-34318136.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('sa7', 'Peri Peri Dip', 'sauces', 35, NULL, 'Fiery African-style chilli dip.', 'https://images.pexels.com/photos/32909266/pexels-photo-32909266.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('sa8', 'Chipotle Sauce', 'sauces', 40, NULL, 'Smoky chipotle pepper cream sauce.', 'https://images.pexels.com/photos/3622479/pexels-photo-3622479.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('sa9', 'BBQ Sauce', 'sauces', 40, NULL, 'Sweet and smoky barbecue glaze.', 'https://images.pexels.com/photos/5899670/pexels-photo-5899670.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('sa10', 'Schezwan Sauce', 'sauces', 30, NULL, 'Indo-Chinese garlic chilli heat.', 'https://images.pexels.com/photos/5899671/pexels-photo-5899671.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('sa11', 'Cheese Dip', 'sauces', 45, NULL, 'Warm, pourable molten cheese dip.', 'https://images.pexels.com/photos/5899677/pexels-photo-5899677.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('sa12', 'Mustard Sauce', 'sauces', 35, NULL, 'Sharp yellow mustard with a vinegar tang.', 'https://images.pexels.com/photos/5899675/pexels-photo-5899675.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('sa13', 'Thousand Island Dressing', 'sauces', 40, NULL, 'Creamy, sweet and tangy salad dressing.', 'https://images.pexels.com/photos/17878229/pexels-photo-17878229.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('w1', 'Classic Veg Wrap', 'wraps', 99, NULL, 'Crunchy veggies, sauces and patty in a soft tortilla.', 'https://images.pexels.com/photos/13292526/pexels-photo-13292526.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('w2', 'Paneer Tikka Wrap', 'wraps', 139, NULL, 'Tandoori paneer, onion and mint mayo, grilled.', 'https://images.pexels.com/photos/14774690/pexels-photo-14774690.jpeg?auto=compress&cs=tinysrgb&w=900', true, true, false, false, false, NULL),
  ('w3', 'Mexican Veg Wrap', 'wraps', 129, NULL, 'Salsa, beans-style filling, cheese and jalapeños.', 'https://images.pexels.com/photos/29306505/pexels-photo-29306505.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('w4', 'Peri Peri Paneer Wrap', 'wraps', 149, NULL, 'Paneer tossed in peri peri with crunchy slaw.', 'https://images.pexels.com/photos/40262789/pexels-photo-40262789.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('w5', 'Schezwan Veg Roll', 'wraps', 99, NULL, 'Schezwan noodles and veg rolled in a flaky roti.', 'https://images.pexels.com/photos/6416559/pexels-photo-6416559.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, false, NULL),
  ('w6', 'Cheese Corn Roll', 'wraps', 119, NULL, 'Creamy cheese and corn wrapped and toasted.', 'https://images.pexels.com/photos/5175629/pexels-photo-5175629.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('w7', 'Falafel Wrap', 'wraps', 149, NULL, 'Crisp falafel, hummus, pickles and tahini.', 'https://images.pexels.com/photos/13292526/pexels-photo-13292526.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, true, false, false, NULL),
  ('w8', 'Mediterranean Veg Wrap', 'wraps', 159, NULL, 'Grilled veg, feta-style cheese and olives.', 'https://images.pexels.com/photos/14774690/pexels-photo-14774690.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, false, NULL),
  ('i1', 'Italian Margherita Pizza', 'international', 229, NULL, 'Thin Roman-style base, San Marzano-style sauce, fior di latte mozzarella.', 'https://images.pexels.com/photos/6400006/pexels-photo-6400006.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, true, NULL),
  ('i2', 'Italian Garlic Bread', 'international', 119, NULL, 'Focaccia-style garlic bread with olive oil and rosemary.', 'https://images.pexels.com/photos/13062441/pexels-photo-13062441.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, true, NULL),
  ('i3', 'Mexican Quesadilla', 'international', 179, NULL, 'Grilled tortilla packed with cheese, peppers and onion. Served with salsa.', 'https://images.pexels.com/photos/29173118/pexels-photo-29173118.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, true, NULL),
  ('i4', 'Mexican Burrito', 'international', 199, NULL, 'Large flour tortilla with rice, beans, cheese and salsa.', 'https://images.pexels.com/photos/29306505/pexels-photo-29306505.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, true, NULL),
  ('i5', 'Mexican Loaded Nachos', 'international', 189, NULL, 'A full platter — nachos, cheese sauce, salsa, jalapeños, sour cream.', 'https://images.pexels.com/photos/6400006/pexels-photo-6400006.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, true, NULL),
  ('i6', 'American Veg Slider', 'international', 149, NULL, 'Two mini burgers with cheese, pickles and secret sauce.', 'https://images.pexels.com/photos/1556698/pexels-photo-1556698.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, true, NULL),
  ('i7', 'American Cheese Fries', 'international', 159, NULL, 'Diner-style fries drowned in cheddar sauce.', 'https://images.pexels.com/photos/31806278/pexels-photo-31806278.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, true, NULL),
  ('i8', 'Lebanese Falafel Wrap', 'international', 169, NULL, 'Street-style falafel with tahini, tomato and pickles.', 'https://images.pexels.com/photos/13292526/pexels-photo-13292526.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, true, NULL),
  ('i9', 'Mediterranean Hummus Platter', 'international', 189, NULL, 'Silky hummus with olive oil, warm pita and crudités.', 'https://images.pexels.com/photos/5899671/pexels-photo-5899671.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, true, NULL),
  ('i10', 'Turkish Veg Pita', 'international', 169, NULL, 'Stuffed pita with grilled veg, herbs and garlic sauce.', 'https://images.pexels.com/photos/29173118/pexels-photo-29173118.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, true, NULL),
  ('i11', 'Korean Gochujang Veg Burger', 'international', 189, NULL, 'Sweet-spicy gochujang glaze, crispy patty, slaw.', 'https://images.pexels.com/photos/11022623/pexels-photo-11022623.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, true, NULL),
  ('i12', 'Japanese Veg Sushi Roll', 'international', 219, NULL, 'Cucumber, avocado and pickled veg maki with soy and wasabi.', 'https://images.pexels.com/photos/789327/pexels-photo-789327.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, true, NULL),
  ('i13', 'Thai Sweet Chilli Veg Wrap', 'international', 159, NULL, 'Sweet chilli glaze, crunchy veg and coriander.', 'https://images.pexels.com/photos/14774690/pexels-photo-14774690.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, true, true, NULL),
  ('i14', 'Greek Veg Sandwich', 'international', 159, NULL, 'Olives, tomatoes, cucumber and herbed cheese on rustic bread.', 'https://images.pexels.com/photos/14410236/pexels-photo-14410236.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, true, NULL),
  ('i15', 'French Fries', 'international', 99, NULL, 'Pommes frites — thin, twice-cooked, perfectly salted.', 'https://images.pexels.com/photos/7479383/pexels-photo-7479383.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, true, NULL),
  ('i16', 'Belgian Waffle', 'international', 149, NULL, 'Deep-pocket waffle with chocolate hazelnut spread.', 'https://images.pexels.com/photos/30254375/pexels-photo-30254375.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, true, NULL),
  ('i17', 'Churros with Chocolate Dip', 'international', 139, NULL, 'Cinnamon-sugar churros with warm chocolate sauce.', 'https://images.pexels.com/photos/25639530/pexels-photo-25639530.jpeg?auto=compress&cs=tinysrgb&w=900', true, false, false, false, true, NULL)
ON CONFLICT (id) DO NOTHING;

-- Seed Combos
INSERT INTO combos (id, name, items, price, original_price, image, tag) VALUES
  ('combo1', 'BURGER COMBO', 'Veg Burger + Fries + Cold Drink', 179, 198, 'https://images.pexels.com/photos/1556698/pexels-photo-1556698.jpeg?auto=compress&cs=tinysrgb&w=900', 'Save 10%'),
  ('combo2', 'PIZZA PARTY', 'Medium Pizza + Garlic Bread + Cold Drink', 299, 328, 'https://images.pexels.com/photos/1552642/pexels-photo-1552642.jpeg?auto=compress&cs=tinysrgb&w=900', 'Save ₹29'),
  ('combo3', 'COFFEE BREAK', 'Cold Coffee + Veg Sandwich', 149, 188, 'https://images.pexels.com/photos/4869290/pexels-photo-4869290.jpeg?auto=compress&cs=tinysrgb&w=900', 'Save ₹39'),
  ('combo4', 'PUFF SPECIAL', '2 Veg Puffs + Cold Drink', 89, 90, 'https://images.pexels.com/photos/441486/pexels-photo-441486.jpeg?auto=compress&cs=tinysrgb&w=900', 'Value Pick'),
  ('combo5', 'FAMILY FEAST', '2 Large Veg Pizzas + Fries + 2 Cold Drinks', 599, 698, 'https://images.pexels.com/photos/31596394/pexels-photo-31596394.jpeg?auto=compress&cs=tinysrgb&w=900', 'Save ₹99')
ON CONFLICT (id) DO NOTHING;
