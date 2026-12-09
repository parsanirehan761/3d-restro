export type CategoryId =
  | 'burgers'
  | 'pizza'
  | 'sandwiches'
  | 'puffs'
  | 'drinks'
  | 'cold-coffee'
  | 'hot-coffee'
  | 'sauces'
  | 'fries'
  | 'wraps'
  | 'international';

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
  image: string;
}

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  price: number;
  originalPrice?: number;
  description: string;
  image: string;
  vegetarian: true;
  bestseller?: boolean;
  newArrival?: boolean;
  sizes?: ('Regular' | 'Medium' | 'Large')[];
  suggested?: boolean;
  spicy?: boolean;
}

export interface Combo {
  id: string;
  name: string;
  items: string;
  price: number;
  originalPrice: number;
  image: string;
  tag?: string;
}

const px = (id: number, file?: string) =>
  `https://images.pexels.com/photos/${id}/${file ?? `pexels-photo-${id}.jpeg`}?auto=compress&cs=tinysrgb&w=900`;

export const CATEGORIES: Category[] = [
  { id: 'burgers', name: 'Burgers', description: 'Juicy stacked veg patties with bold sauces.', image: px(1556698) },
  { id: 'pizza', name: 'Pizza', description: 'Hand-stretched dough, molten cheese, fresh toppings.', image: px(1552635) },
  { id: 'sandwiches', name: 'Sandwiches', description: 'Grilled, toasted and triple-decker classics.', image: px(37853683) },
  { id: 'puffs', name: 'Veg Puffs', description: 'Flaky golden pastry with spiced veg filling.', image: px(441486) },
  { id: 'drinks', name: 'Cold Drinks', description: 'Chilled colas, mojitos and fresh lime sodas.', image: px(15205136) },
  { id: 'cold-coffee', name: 'Cold Coffee', description: 'Ice-blended coffee classics and frappes.', image: px(4869290) },
  { id: 'hot-coffee', name: 'Hot Coffee', description: 'Espresso bar classics, brewed fresh.', image: px(4913342) },
  { id: 'sauces', name: 'Sauces & Dips', description: 'House-made dips to level up every bite.', image: px(5899677) },
  { id: 'fries', name: 'Fries & Sides', description: 'Crispy fries, wedges, nachos and nuggets.', image: px(39799203) },
  { id: 'wraps', name: 'Wraps & Rolls', description: 'Grilled wraps stuffed with global flavours.', image: px(13292526, 'pexels-photo-13292526.png') },
  { id: 'international', name: 'International Specials', description: 'Vegetarian favourites from around the world.', image: px(6400006) },
];

const burgerImgs = [1556698, 11022623, 28902885, 28376179, 11401287, 6111947];
const pizzaImgs = [1458426, 1552642, 5175513, 31596394, 20300404, 359216, 11975887, 6493112, 33592998];
const sandwichImgs = [14410236, 37853683, 29699515, 9240536, 35054704, 29614926, 14110995];
const puffImgs = [441486, 30666864, 36756, 36774514, 33608771, 17104937];
const friesImgs = [39799203, 39034199, 31806278, 32611524, 7479383, 15114546, 13062441, 7159284, 20150374, 6400006];
const drinkImgs = [4113632, 15205136, 33469209, 8880727, 4113667, 8880742, 4113686, 15205154];
const coldCoffeeImgs = [4869290, 38426418, 35229818, 33542190, 9838373, 17497892, 37464365, 37604037];
const hotCoffeeImgs = [6747870, 459489, 4913342, 31139336, 19252265, 11385490, 39537967, 2128026, 111159];
const sauceImgs = [5899670, 5899671, 5899677, 5899675, 17878229, 34318136, 32909266, 3622479];
const wrapImgs = [13292526, 14774690, 29306505, 40262789, 6416559, 5175629];
const intlImgs = [6400006, 13062441, 29173118, 789327, 8376574, 30254375, 25639530, 34719708, 3013817];

const pick = (arr: number[], i: number) => px(arr[i % arr.length]);

type RawProduct = Omit<Product, 'vegetarian'>;

const RAW_PRODUCTS: RawProduct[] = [
  // ---------- BURGERS ----------
  { id: 'b1', name: 'Classic Veg Burger', category: 'burgers', price: 79, description: 'Crispy veg patty, fresh lettuce, tomato and our signature sauce in a toasted sesame bun.', image: pick(burgerImgs, 0), bestseller: true },
  { id: 'b2', name: 'Aloo Tikki Burger', category: 'burgers', price: 89, description: 'Masala aloo tikki with tangy chutneys, onion and crunchy lettuce.', image: pick(burgerImgs, 1) },
  { id: 'b3', name: 'Cheese Veg Burger', category: 'burgers', price: 109, description: 'Veg patty topped with a slice of melted cheese and creamy mayo.', image: pick(burgerImgs, 2), bestseller: true },
  { id: 'b4', name: 'Double Cheese Burger', category: 'burgers', price: 139, description: 'Double cheese slices, double patty, double the indulgence.', image: pick(burgerImgs, 3) },
  { id: 'b5', name: 'Crispy Veg Burger', category: 'burgers', price: 119, description: 'Crunchy golden crumb patty with lettuce and herb mayo.', image: pick(burgerImgs, 4) },
  { id: 'b6', name: 'Paneer Tikka Burger', category: 'burgers', price: 149, description: 'Char-grilled paneer tikka with mint mayo and pickled onion.', image: pick(burgerImgs, 5), bestseller: true },
  { id: 'b7', name: 'Mexican Veg Burger', category: 'burgers', price: 159, description: 'Salsa, jalapeños, cheese and crunchy veg patty with a smoky kick.', image: pick(burgerImgs, 0), spicy: true },
  { id: 'b8', name: 'Peri Peri Veg Burger', category: 'burgers', price: 139, description: 'Fiery peri peri sauce, crispy patty and cooling mayo.', image: pick(burgerImgs, 1), spicy: true },
  { id: 'b9', name: 'Mushroom Cheese Burger', category: 'burgers', price: 169, description: 'Sautéed mushrooms, garlic butter and molten cheese.', image: pick(burgerImgs, 2), newArrival: true },
  { id: 'b10', name: 'BBQ Veg Burger', category: 'burgers', price: 159, description: 'Smoky barbecue glaze, onion rings and cheese on a veg patty.', image: pick(burgerImgs, 3) },
  { id: 'b11', name: 'Spicy Schezwan Burger', category: 'burgers', price: 129, description: 'Schezwan chutney, crispy patty and crunchy veggies.', image: pick(burgerImgs, 4), spicy: true },
  { id: 'b12', name: 'Premium Loaded Veg Burger', category: 'burgers', price: 189, originalPrice: 219, description: 'Everything at once — cheese, patty, veggies, sauces, loaded to the max.', image: pick(burgerImgs, 5), bestseller: true },

  // ---------- PIZZA ----------
  { id: 'p1', name: 'Classic Margherita', category: 'pizza', price: 129, description: 'Tomato sauce and 100% mozzarella on hand-tossed base.', image: pick(pizzaImgs, 3), sizes: ['Regular', 'Medium', 'Large'], bestseller: true },
  { id: 'p2', name: 'Double Cheese Margherita', category: 'pizza', price: 169, description: 'Twice the mozzarella for serious cheese pulls.', image: pick(pizzaImgs, 0), sizes: ['Regular', 'Medium', 'Large'] },
  { id: 'p3', name: 'Farmhouse Pizza', category: 'pizza', price: 199, description: 'Loaded garden veggies — capsicum, onion, tomato, corn.', image: pick(pizzaImgs, 1), sizes: ['Regular', 'Medium', 'Large'], bestseller: true },
  { id: 'p4', name: 'Veggie Delight Pizza', category: 'pizza', price: 179, description: 'A rainbow of crunchy vegetables over tangy sauce.', image: pick(pizzaImgs, 2), sizes: ['Regular', 'Medium', 'Large'] },
  { id: 'p5', name: 'Paneer Tikka Pizza', category: 'pizza', price: 219, description: 'Smoky paneer tikka chunks, onion and mint drizzle.', image: pick(pizzaImgs, 4), sizes: ['Regular', 'Medium', 'Large'], bestseller: true },
  { id: 'p6', name: 'Mexican Green Wave', category: 'pizza', price: 199, description: 'Jalapeños, salsa and herbs with a spicy wave of flavour.', image: pick(pizzaImgs, 5), sizes: ['Regular', 'Medium', 'Large'], spicy: true },
  { id: 'p7', name: 'Peri Peri Pizza', category: 'pizza', price: 209, description: 'Peri peri sprinkled over cheese, onion and capsicum.', image: pick(pizzaImgs, 6), sizes: ['Regular', 'Medium', 'Large'], spicy: true },
  { id: 'p8', name: 'Mushroom Pizza', category: 'pizza', price: 189, description: 'Garlic sautéed mushrooms with oregano and mozzarella.', image: pick(pizzaImgs, 7), sizes: ['Regular', 'Medium', 'Large'] },
  { id: 'p9', name: 'Capsicum & Onion Pizza', category: 'pizza', price: 149, description: 'The timeless crunchy duo over tangy tomato sauce.', image: pick(pizzaImgs, 8), sizes: ['Regular', 'Medium', 'Large'] },
  { id: 'p10', name: 'Corn & Cheese Pizza', category: 'pizza', price: 169, description: 'Sweet golden corn with a blanket of cheese.', image: pick(pizzaImgs, 0), sizes: ['Regular', 'Medium', 'Large'] },
  { id: 'p11', name: 'Supreme Veg Pizza', category: 'pizza', price: 249, description: 'Every veg topping we have, on one supreme base.', image: pick(pizzaImgs, 1), sizes: ['Regular', 'Medium', 'Large'] },
  { id: 'p12', name: 'Four Cheese Pizza', category: 'pizza', price: 269, description: 'Mozzarella, cheddar, parmesan and cheese spread blend.', image: pick(pizzaImgs, 2), sizes: ['Regular', 'Medium', 'Large'], newArrival: true },

  // ---------- SANDWICHES ----------
  { id: 's1', name: 'Classic Veg Sandwich', category: 'sandwiches', price: 69, description: 'Cucumber, tomato, onion and green chutney on soft bread.', image: pick(sandwichImgs, 0) },
  { id: 's2', name: 'Grilled Veg Sandwich', category: 'sandwiches', price: 89, description: 'Grilled crisp outside, loaded veggies inside.', image: pick(sandwichImgs, 1), bestseller: true },
  { id: 's3', name: 'Cheese Sandwich', category: 'sandwiches', price: 109, description: 'Generous grated cheese melted between buttered bread.', image: pick(sandwichImgs, 2) },
  { id: 's4', name: 'Bombay Masala Sandwich', category: 'sandwiches', price: 99, description: 'Street-style masala toast with spicy green chutney.', image: pick(sandwichImgs, 3), spicy: true },
  { id: 's5', name: 'Corn Cheese Sandwich', category: 'sandwiches', price: 119, description: 'Creamy sweet corn and cheese filling, toasted golden.', image: pick(sandwichImgs, 4), bestseller: true },
  { id: 's6', name: 'Paneer Tikka Sandwich', category: 'sandwiches', price: 139, description: 'Tandoori paneer with onion and mint mayo.', image: pick(sandwichImgs, 5) },
  { id: 's7', name: 'Club Veg Sandwich', category: 'sandwiches', price: 149, description: 'Triple-layered club sandwich with veggies and cheese.', image: pick(sandwichImgs, 6) },
  { id: 's8', name: 'Mexican Sandwich', category: 'sandwiches', price: 139, description: 'Salsa, jalapeños and cheese with a smoky chipotle mayo.', image: pick(sandwichImgs, 0), spicy: true },
  { id: 's9', name: 'Mushroom Cheese Sandwich', category: 'sandwiches', price: 149, description: 'Garlic mushrooms with melted cheese on toasted sourdough-style bread.', image: pick(sandwichImgs, 1) },
  { id: 's10', name: 'Peri Peri Sandwich', category: 'sandwiches', price: 129, description: 'Peri peri spice rub, crunchy veggies and mayo.', image: pick(sandwichImgs, 2), spicy: true },
  { id: 's11', name: 'Triple Decker Veg Sandwich', category: 'sandwiches', price: 169, description: 'Three storeys of grilled bread, veggies and sauces.', image: pick(sandwichImgs, 3) },

  // ---------- PUFFS ----------
  { id: 'v1', name: 'Classic Veg Puff', category: 'puffs', price: 25, description: 'The bakery favourite — spiced veg filling in flaky pastry.', image: pick(puffImgs, 0), bestseller: true },
  { id: 'v2', name: 'Masala Veg Puff', category: 'puffs', price: 30, description: 'Extra masala kick in the classic puff.', image: pick(puffImgs, 1), spicy: true },
  { id: 'v3', name: 'Cheese Veg Puff', category: 'puffs', price: 40, description: 'Molten cheese and veg in a golden crust.', image: pick(puffImgs, 2) },
  { id: 'v4', name: 'Paneer Puff', category: 'puffs', price: 45, description: 'Crumbed paneer masala inside buttery pastry.', image: pick(puffImgs, 3), bestseller: true },
  { id: 'v5', name: 'Corn Cheese Puff', category: 'puffs', price: 45, description: 'Sweet corn and creamy cheese filling.', image: pick(puffImgs, 4) },
  { id: 'v6', name: 'Mexican Veg Puff', category: 'puffs', price: 50, description: 'Salsa-spiced filling with a gentle heat.', image: pick(puffImgs, 5), spicy: true },
  { id: 'v7', name: 'Mushroom Puff', category: 'puffs', price: 50, description: 'Garlic butter mushrooms baked into pastry.', image: pick(puffImgs, 0) },
  { id: 'v8', name: 'Pizza Puff', category: 'puffs', price: 45, description: 'Pizza sauce, cheese and veggies in a hand pie.', image: pick(puffImgs, 1) },
  { id: 'v9', name: 'Spinach Corn Puff', category: 'puffs', price: 45, description: 'Creamed spinach and corn in a crisp shell.', image: pick(puffImgs, 2), newArrival: true },
  { id: 'v10', name: 'Tandoori Paneer Puff', category: 'puffs', price: 55, description: 'Tandoori marinated paneer, smoky and rich.', image: pick(puffImgs, 3), spicy: true },

  // ---------- FRIES & SIDES ----------
  { id: 'f1', name: 'Classic Salted Fries', category: 'fries', price: 79, description: 'Golden, crispy, perfectly salted. The original.', image: pick(friesImgs, 4), bestseller: true },
  { id: 'f2', name: 'Peri Peri Fries', category: 'fries', price: 99, description: 'Fries tossed in fiery peri peri seasoning.', image: pick(friesImgs, 0), spicy: true, bestseller: true },
  { id: 'f3', name: 'Masala Fries', category: 'fries', price: 89, description: 'Indian masala dusted crispy fries.', image: pick(friesImgs, 1), spicy: true },
  { id: 'f4', name: 'Cheese Fries', category: 'fries', price: 129, description: 'Warm cheese sauce poured over hot fries.', image: pick(friesImgs, 2) },
  { id: 'f5', name: 'Loaded Cheese Fries', category: 'fries', price: 149, originalPrice: 179, description: 'Double cheese, jalapeños, herbs — fully loaded.', image: pick(friesImgs, 3) },
  { id: 'f6', name: 'Potato Wedges', category: 'fries', price: 109, description: 'Thick-cut seasoned wedges with skin on.', image: pick(friesImgs, 5) },
  { id: 'f7', name: 'Garlic Bread', category: 'fries', price: 99, description: 'Toasted baguette with garlic herb butter.', image: pick(friesImgs, 6), bestseller: true },
  { id: 'f8', name: 'Cheese Garlic Bread', category: 'fries', price: 129, description: 'Garlic bread taken up a notch with melted cheese.', image: pick(friesImgs, 7), bestseller: true },
  { id: 'f9', name: 'Cheesy Nachos', category: 'fries', price: 139, description: 'Crunchy tortillas with warm cheese dip.', image: pick(friesImgs, 9) },
  { id: 'f10', name: 'Mexican Nachos', category: 'fries', price: 159, description: 'Nachos loaded with salsa, cheese and jalapeños.', image: pick(friesImgs, 9), spicy: true },
  { id: 'f11', name: 'Veg Nuggets', category: 'fries', price: 99, description: 'Bite-sized crunchy veg nuggets with dip.', image: pick(friesImgs, 8) },
  { id: 'f12', name: 'Mozzarella Sticks', category: 'fries', price: 139, description: 'Golden crumbed sticks with molten centres.', image: pick(friesImgs, 2) },

  // ---------- COLD DRINKS ----------
  { id: 'd1', name: 'Coca-Cola', category: 'drinks', price: 40, description: 'Chilled classic cola, 250 ml serving.', image: pick(drinkImgs, 0) },
  { id: 'd2', name: 'Pepsi', category: 'drinks', price: 40, description: 'Chilled cola served over ice.', image: pick(drinkImgs, 1) },
  { id: 'd3', name: 'Sprite', category: 'drinks', price: 40, description: 'Crisp lemon-lime refreshment.', image: pick(drinkImgs, 2) },
  { id: 'd4', name: 'Thums Up', category: 'drinks', price: 40, description: 'Strong fizzy cola, extra chilled.', image: pick(drinkImgs, 3) },
  { id: 'd5', name: 'Fanta', category: 'drinks', price: 40, description: 'Sweet orange fizz.', image: pick(drinkImgs, 4) },
  { id: 'd6', name: 'Limca', category: 'drinks', price: 40, description: 'Lemony lime fizz — the desi refresher.', image: pick(drinkImgs, 5) },
  { id: 'd7', name: 'Mountain Dew', category: 'drinks', price: 40, description: 'Citrus charged cool drink.', image: pick(drinkImgs, 6) },
  { id: 'd8', name: '7UP', category: 'drinks', price: 40, description: 'Light lemon-lime sparkle.', image: pick(drinkImgs, 7) },
  { id: 'd9', name: 'Appy Fizz', category: 'drinks', price: 35, description: 'Sparkling apple drink.', image: pick(drinkImgs, 2) },
  { id: 'd10', name: 'Sprite Mojito', category: 'drinks', price: 89, description: 'Sprite with mint, lime and crushed ice.', image: pick(drinkImgs, 4), newArrival: true },
  { id: 'd11', name: 'Fresh Lime Soda', category: 'drinks', price: 69, description: 'Sweet, salted or mixed — made fresh.', image: pick(drinkImgs, 5) },
  { id: 'd12', name: 'Lemon Iced Tea', category: 'drinks', price: 89, description: 'Brewed iced tea with a lemon punch.', image: pick(drinkImgs, 6) },

  // ---------- COLD COFFEE ----------
  { id: 'c1', name: 'Classic Cold Coffee', category: 'cold-coffee', price: 99, description: 'Blended milk, coffee and ice. Smooth and creamy.', image: pick(coldCoffeeImgs, 0), bestseller: true },
  { id: 'c2', name: 'Chocolate Cold Coffee', category: 'cold-coffee', price: 119, description: 'Cold coffee with rich chocolate syrup.', image: pick(coldCoffeeImgs, 1) },
  { id: 'c3', name: 'Oreo Cold Coffee', category: 'cold-coffee', price: 139, description: 'Blended with crushed Oreo cookies and cream.', image: pick(coldCoffeeImgs, 2), bestseller: true },
  { id: 'c4', name: 'Hazelnut Cold Coffee', category: 'cold-coffee', price: 149, description: 'Nutty hazelnut syrup over iced coffee.', image: pick(coldCoffeeImgs, 3) },
  { id: 'c5', name: 'Caramel Cold Coffee', category: 'cold-coffee', price: 139, description: 'Buttery caramel swirl in chilled coffee.', image: pick(coldCoffeeImgs, 4) },
  { id: 'c6', name: 'Mocha Cold Coffee', category: 'cold-coffee', price: 149, description: 'Coffee and chocolate in perfect balance.', image: pick(coldCoffeeImgs, 5) },
  { id: 'c7', name: 'Vanilla Cold Coffee', category: 'cold-coffee', price: 119, description: 'Smooth vanilla bean creaminess.', image: pick(coldCoffeeImgs, 6) },
  { id: 'c8', name: 'Iced Americano', category: 'cold-coffee', price: 119, description: 'Espresso over ice and cold water. Bold and clean.', image: pick(coldCoffeeImgs, 7) },
  { id: 'c9', name: 'Vietnamese Iced Coffee', category: 'cold-coffee', price: 149, description: 'Strong drip coffee with condensed milk over ice.', image: pick(coldCoffeeImgs, 1), newArrival: true },
  { id: 'c10', name: 'Frappe', category: 'cold-coffee', price: 159, description: 'Foamy ice-blended coffee topped with cream.', image: pick(coldCoffeeImgs, 3) },
  { id: 'c11', name: 'Coffee Milkshake', category: 'cold-coffee', price: 149, description: 'Thick milkshake with a coffee hit.', image: pick(coldCoffeeImgs, 4) },

  // ---------- HOT COFFEE ----------
  { id: 'h1', name: 'Espresso', category: 'hot-coffee', price: 79, description: 'A short, intense shot of freshly pulled espresso.', image: pick(hotCoffeeImgs, 0) },
  { id: 'h2', name: 'Americano', category: 'hot-coffee', price: 99, description: 'Espresso lengthened with hot water.', image: pick(hotCoffeeImgs, 1) },
  { id: 'h3', name: 'Cappuccino', category: 'hot-coffee', price: 119, description: 'Espresso, steamed milk and velvet foam.', image: pick(hotCoffeeImgs, 2), bestseller: true },
  { id: 'h4', name: 'Cafe Latte', category: 'hot-coffee', price: 129, description: 'Smooth espresso with plenty of steamed milk.', image: pick(hotCoffeeImgs, 3), bestseller: true },
  { id: 'h5', name: 'Mocha', category: 'hot-coffee', price: 139, description: 'Espresso, chocolate and milk with whipped top.', image: pick(hotCoffeeImgs, 4) },
  { id: 'h6', name: 'Hot Chocolate', category: 'hot-coffee', price: 129, description: 'Rich drinking chocolate with steamed milk.', image: pick(hotCoffeeImgs, 5) },
  { id: 'h7', name: 'Caramel Latte', category: 'hot-coffee', price: 149, description: 'Latte sweetened with caramel syrup.', image: pick(hotCoffeeImgs, 6) },
  { id: 'h8', name: 'Vanilla Latte', category: 'hot-coffee', price: 139, description: 'Classic latte with fragrant vanilla.', image: pick(hotCoffeeImgs, 7) },
  { id: 'h9', name: 'Flat White', category: 'hot-coffee', price: 129, description: 'Double shot espresso with silky microfoam.', image: pick(hotCoffeeImgs, 8) },
  { id: 'h10', name: 'Classic Filter Coffee', category: 'hot-coffee', price: 79, description: 'South Indian filter coffee, frothy and strong.', image: pick(hotCoffeeImgs, 0) },

  // ---------- SAUCES & DIPS ----------
  { id: 'sa1', name: 'Tomato Ketchup', category: 'sauces', price: 20, description: 'Classic tangy tomato dip, 30 g sachet.', image: pick(sauceImgs, 0) },
  { id: 'sa2', name: 'Green Chutney', category: 'sauces', price: 20, description: 'Coriander-mint chutney with a zesty kick.', image: pick(sauceImgs, 1), spicy: true },
  { id: 'sa3', name: 'Mint Mayo', category: 'sauces', price: 30, description: 'Creamy mayo blended with fresh mint.', image: pick(sauceImgs, 2) },
  { id: 'sa4', name: 'Classic Mayonnaise', category: 'sauces', price: 30, description: 'Rich, thick, eggless mayo.', image: pick(sauceImgs, 3) },
  { id: 'sa5', name: 'Garlic Mayo', category: 'sauces', price: 35, description: 'Mayo with a bold roasted garlic punch.', image: pick(sauceImgs, 4) },
  { id: 'sa6', name: 'Tandoori Mayo', category: 'sauces', price: 35, description: 'Smoky tandoori spice whipped into mayo.', image: pick(sauceImgs, 5), spicy: true },
  { id: 'sa7', name: 'Peri Peri Dip', category: 'sauces', price: 35, description: 'Fiery African-style chilli dip.', image: pick(sauceImgs, 6), spicy: true },
  { id: 'sa8', name: 'Chipotle Sauce', category: 'sauces', price: 40, description: 'Smoky chipotle pepper cream sauce.', image: pick(sauceImgs, 7), spicy: true },
  { id: 'sa9', name: 'BBQ Sauce', category: 'sauces', price: 40, description: 'Sweet and smoky barbecue glaze.', image: pick(sauceImgs, 0) },
  { id: 'sa10', name: 'Schezwan Sauce', category: 'sauces', price: 30, description: 'Indo-Chinese garlic chilli heat.', image: pick(sauceImgs, 1), spicy: true },
  { id: 'sa11', name: 'Cheese Dip', category: 'sauces', price: 45, description: 'Warm, pourable molten cheese dip.', image: pick(sauceImgs, 2), bestseller: true },
  { id: 'sa12', name: 'Mustard Sauce', category: 'sauces', price: 35, description: 'Sharp yellow mustard with a vinegar tang.', image: pick(sauceImgs, 3) },
  { id: 'sa13', name: 'Thousand Island Dressing', category: 'sauces', price: 40, description: 'Creamy, sweet and tangy salad dressing.', image: pick(sauceImgs, 4) },

  // ---------- WRAPS & ROLLS ----------
  { id: 'w1', name: 'Classic Veg Wrap', category: 'wraps', price: 99, description: 'Crunchy veggies, sauces and patty in a soft tortilla.', image: pick(wrapImgs, 0) },
  { id: 'w2', name: 'Paneer Tikka Wrap', category: 'wraps', price: 139, description: 'Tandoori paneer, onion and mint mayo, grilled.', image: pick(wrapImgs, 1), bestseller: true },
  { id: 'w3', name: 'Mexican Veg Wrap', category: 'wraps', price: 129, description: 'Salsa, beans-style filling, cheese and jalapeños.', image: pick(wrapImgs, 2), spicy: true },
  { id: 'w4', name: 'Peri Peri Paneer Wrap', category: 'wraps', price: 149, description: 'Paneer tossed in peri peri with crunchy slaw.', image: pick(wrapImgs, 3), spicy: true },
  { id: 'w5', name: 'Schezwan Veg Roll', category: 'wraps', price: 99, description: 'Schezwan noodles and veg rolled in a flaky roti.', image: pick(wrapImgs, 4), spicy: true },
  { id: 'w6', name: 'Cheese Corn Roll', category: 'wraps', price: 119, description: 'Creamy cheese and corn wrapped and toasted.', image: pick(wrapImgs, 5) },
  { id: 'w7', name: 'Falafel Wrap', category: 'wraps', price: 149, description: 'Crisp falafel, hummus, pickles and tahini.', image: pick(wrapImgs, 0), newArrival: true },
  { id: 'w8', name: 'Mediterranean Veg Wrap', category: 'wraps', price: 159, description: 'Grilled veg, feta-style cheese and olives.', image: pick(wrapImgs, 1) },

  // ---------- INTERNATIONAL SPECIALS ----------
  { id: 'i1', name: 'Italian Margherita Pizza', category: 'international', price: 229, description: 'Thin Roman-style base, San Marzano-style sauce, fior di latte mozzarella.', image: pick(intlImgs, 0), suggested: true },
  { id: 'i2', name: 'Italian Garlic Bread', category: 'international', price: 119, description: 'Focaccia-style garlic bread with olive oil and rosemary.', image: pick(intlImgs, 1), suggested: true },
  { id: 'i3', name: 'Mexican Quesadilla', category: 'international', price: 179, description: 'Grilled tortilla packed with cheese, peppers and onion. Served with salsa.', image: pick(intlImgs, 2), suggested: true },
  { id: 'i4', name: 'Mexican Burrito', category: 'international', price: 199, description: 'Large flour tortilla with rice, beans, cheese and salsa.', image: pick(wrapImgs, 2), suggested: true },
  { id: 'i5', name: 'Mexican Loaded Nachos', category: 'international', price: 189, description: 'A full platter — nachos, cheese sauce, salsa, jalapeños, sour cream.', image: pick(intlImgs, 0), suggested: true },
  { id: 'i6', name: 'American Veg Slider', category: 'international', price: 149, description: 'Two mini burgers with cheese, pickles and secret sauce.', image: pick(burgerImgs, 0), suggested: true },
  { id: 'i7', name: 'American Cheese Fries', category: 'international', price: 159, description: 'Diner-style fries drowned in cheddar sauce.', image: pick(friesImgs, 2), suggested: true },
  { id: 'i8', name: 'Lebanese Falafel Wrap', category: 'international', price: 169, description: 'Street-style falafel with tahini, tomato and pickles.', image: pick(wrapImgs, 0), suggested: true },
  { id: 'i9', name: 'Mediterranean Hummus Platter', category: 'international', price: 189, description: 'Silky hummus with olive oil, warm pita and crudités.', image: pick(sauceImgs, 1), suggested: true },
  { id: 'i10', name: 'Turkish Veg Pita', category: 'international', price: 169, description: 'Stuffed pita with grilled veg, herbs and garlic sauce.', image: pick(intlImgs, 2), suggested: true },
  { id: 'i11', name: 'Korean Gochujang Veg Burger', category: 'international', price: 189, description: 'Sweet-spicy gochujang glaze, crispy patty, slaw.', image: pick(burgerImgs, 1), suggested: true, spicy: true },
  { id: 'i12', name: 'Japanese Veg Sushi Roll', category: 'international', price: 219, description: 'Cucumber, avocado and pickled veg maki with soy and wasabi.', image: pick(intlImgs, 3), suggested: true },
  { id: 'i13', name: 'Thai Sweet Chilli Veg Wrap', category: 'international', price: 159, description: 'Sweet chilli glaze, crunchy veg and coriander.', image: pick(wrapImgs, 1), suggested: true, spicy: true },
  { id: 'i14', name: 'Greek Veg Sandwich', category: 'international', price: 159, description: 'Olives, tomatoes, cucumber and herbed cheese on rustic bread.', image: pick(sandwichImgs, 0), suggested: true },
  { id: 'i15', name: 'French Fries', category: 'international', price: 99, description: 'Pommes frites — thin, twice-cooked, perfectly salted.', image: pick(friesImgs, 4), suggested: true },
  { id: 'i16', name: 'Belgian Waffle', category: 'international', price: 149, description: 'Deep-pocket waffle with chocolate hazelnut spread.', image: pick(intlImgs, 5), suggested: true },
  { id: 'i17', name: 'Churros with Chocolate Dip', category: 'international', price: 139, description: 'Cinnamon-sugar churros with warm chocolate sauce.', image: pick(intlImgs, 6), suggested: true },
];

export const PRODUCTS: Product[] = RAW_PRODUCTS.map((p) => ({
  ...p,
  vegetarian: true as const,
}));

export const SIZE_UPCHARGES: Record<'Regular' | 'Medium' | 'Large', number> = {
  Regular: 0,
  Medium: 50,
  Large: 100,
};

export interface AddonOption {
  id: string;
  label: string;
  price: number;
  categories?: CategoryId[];
}

export const ADDON_OPTIONS: AddonOption[] = [
  { id: 'extra-cheese', label: 'Extra Molten Cheese', price: 30, categories: ['burgers', 'pizza', 'sandwiches', 'fries', 'wraps', 'international'] },
  { id: 'peri-peri-dust', label: 'Peri Peri Dust', price: 20, categories: ['burgers', 'fries', 'puffs', 'wraps'] },
  { id: 'jalapenos', label: 'Pickled Jalapeños', price: 25, categories: ['burgers', 'pizza', 'sandwiches', 'fries', 'wraps', 'international'] },
  { id: 'mint-mayo', label: 'Mint Mayo Dip', price: 20 },
  { id: 'double-patty', label: 'Extra Crispy Veg Patty', price: 50, categories: ['burgers'] },
  { id: 'espresso-shot', label: 'Extra Espresso Shot', price: 35, categories: ['cold-coffee', 'hot-coffee'] },
  { id: 'whipped-cream', label: 'Whipped Cream Top', price: 25, categories: ['cold-coffee', 'hot-coffee'] },
];

export const CONTACT = {
  phone: '+91 98765 43210',
  whatsapp: '919876543210',
  email: 'hello@parsanifastfood.in',
  address: 'Shop 12, Main Market Road, Parsani, Gujarat 380001',
  hours: [
    { days: 'Monday – Friday', time: '11:00 AM – 11:00 PM' },
    { days: 'Saturday – Sunday', time: '10:00 AM – 12:00 AM' },
  ],
};

export const COMBOS: Combo[] = [
  { id: 'combo1', name: 'BURGER COMBO', items: 'Veg Burger + Fries + Cold Drink', price: 179, originalPrice: 198, image: pick(burgerImgs, 0), tag: 'Save 10%' },
  { id: 'combo2', name: 'PIZZA PARTY', items: 'Medium Pizza + Garlic Bread + Cold Drink', price: 299, originalPrice: 328, image: pick(pizzaImgs, 1), tag: 'Save ₹29' },
  { id: 'combo3', name: 'COFFEE BREAK', items: 'Cold Coffee + Veg Sandwich', price: 149, originalPrice: 188, image: pick(coldCoffeeImgs, 0), tag: 'Save ₹39' },
  { id: 'combo4', name: 'PUFF SPECIAL', items: '2 Veg Puffs + Cold Drink', price: 89, originalPrice: 90, image: pick(puffImgs, 0), tag: 'Value Pick' },
  { id: 'combo5', name: 'FAMILY FEAST', items: '2 Large Veg Pizzas + Fries + 2 Cold Drinks', price: 599, originalPrice: 698, image: pick(pizzaImgs, 3), tag: 'Save ₹99' },
];

export const COUPONS: Record<string, { type: 'percent' | 'flat'; value: number; minOrder: number; label: string }> = {
  PARSANI10: { type: 'percent', value: 10, minOrder: 199, label: '10% off orders above ₹199' },
  WELCOME50: { type: 'flat', value: 50, minOrder: 299, label: '₹50 off orders above ₹299' },
  FREEDEL: { type: 'flat', value: 30, minOrder: 149, label: '₹30 delivery credit above ₹149' },
};

export const TAX_RATE = 0.05;
export const DELIVERY_FEE = 30;
export const FREE_DELIVERY_ABOVE = 499;

export const bestsellers = () => PRODUCTS.filter((p) => p.bestseller);
export const newArrivals = () => PRODUCTS.filter((p) => p.newArrival);
export const byCategory = (id: CategoryId) => PRODUCTS.filter((p) => p.category === id);
export const byId = (id: string) => PRODUCTS.find((p) => p.id === id);
export const categoryName = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.name ?? id;
