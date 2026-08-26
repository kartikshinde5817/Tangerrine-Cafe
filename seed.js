'use strict';

/* ------------------------------------------------------------------
   Tangerrine — menu seed
   Transcribed from the cafe's printed menu cards.
   Edit prices/items from the Admin panel, not here (this file only
   seeds a brand-new data.json on first run).
   ------------------------------------------------------------------ */

const CATEGORIES = [
  { id: 'espresso',   name: 'Espresso Bar',      group: 'Coffee Specialities', art: 'espresso-machine' },
  { id: 'signature',  name: 'Signature',         group: 'Coffee Specialities', art: 'beans', note: 'House pours you will not find anywhere else' },
  { id: 'iced',       name: 'Iced Bar',          group: 'Coffee Specialities', art: 'iced-glass' },
  { id: 'shakes',     name: 'Shakes',            group: 'Cold',  art: 'shake' },
  { id: 'coolers',    name: 'Crafted Coolers',   group: 'Cold',  art: 'iced-glass' },
  { id: 'bloom',      name: 'Bloom',             group: 'Cold',  art: 'lavender', note: 'Loose leaf infusions' },
  { id: 'eggs',       name: 'Eggs',              group: 'Kitchen', art: 'eggs' },
  { id: 'breakfast',  name: 'All day Breakfast', group: 'Kitchen', art: 'bowl' },
  { id: 'opentoast',  name: 'Open Toast',        group: 'Kitchen', art: 'toast', note: 'Served with house salad' },
  { id: 'smallplates',name: 'Small Plates',      group: 'Kitchen', art: 'fries' },
  { id: 'bigbites',   name: 'Big Bites',         group: 'Kitchen', art: 'prawn' },
  { id: 'sandwiches', name: 'Sandwiches',        group: 'Kitchen', art: 'sandwich', note: 'On focaccia. Sourdough +\u20B920' },
  { id: 'burgers',    name: 'Burgers',           group: 'Kitchen', art: 'burger', note: 'Served with house salad & potato wedges' },
  { id: 'salads',     name: 'Salads',            group: 'Kitchen', art: 'salad' },
  { id: 'bigplates',  name: 'Big Plates',        group: 'Kitchen', art: 'steak', note: 'Served with rice and veggies' },
  { id: 'pastas',     name: 'Pastas',            group: 'Kitchen', art: 'pasta' },
  { id: 'sweettoast', name: 'Sweet Toast',       group: 'Sweet', art: 'frenchtoast', note: 'Ask for eggless options' },
  { id: 'dessert',    name: 'Dessert',           group: 'Sweet', art: 'cake' }
];

// Shared add-on sets
const PASTA_ADDONS = [
  { label: 'Assorted Veggies', price: 80 },
  { label: 'Mushrooms', price: 80 },
  { label: 'Parmesan', price: 90 },
  { label: 'Roasted Chicken', price: 105 },
  { label: 'Prawns', price: 200 }
];
const SALAD_ADDONS = [
  { label: 'Paneer', price: 80 },
  { label: 'Chicken', price: 105 },
  { label: 'Prawns', price: 200 }
];
const SHAKE_ADDONS = [
  { label: 'Caramel', price: 0 },
  { label: 'Hazelnut', price: 0 },
  { label: 'Vanilla', price: 0 },
  { label: 'Oat milk', price: 0 },
  { label: 'Extra single shot', price: 35 }
];
const PASTA_SHAPE = {
  name: 'Choice of pasta', required: true,
  choices: [{ label: 'Penne', price: 0 }, { label: 'Spaghetti', price: 0 }]
};
const BREAD_CHOICE = {
  name: 'Choice of bread', required: true,
  choices: [{ label: 'Focaccia', price: 0 }, { label: 'Sourdough', price: 20 }]
};
const TEMP_CHOICE = {
  name: 'Hot or iced', required: true,
  choices: [{ label: 'Hot', price: 0 }, { label: 'Iced', price: 0 }]
};

// One photo per dish, downloaded into public/img so the menu still works
// when the cafe Wi-Fi has no internet. Owners can override any of these with
// their own photo from the Admin panel (Menu -> Edit -> Photo link).
const DISH_PHOTO = {
  i001: { src: 'img/i001.jpg', credit: 'Free making espresso shot photo (rawpixel)' },
  i002: { src: 'img/i002.jpg', credit: 'Free cold Americano coffee ice (rawpixel)' },
  i003: { src: 'img/i003.jpg', credit: 'Coffee Cappuccino (stocksnap)' },
  i004: { src: 'img/i004.jpg', credit: 'Cappuccino Coffee (wikimedia)' },
  i005: { src: 'img/i005.jpg', credit: 'Coffee Caffe (stocksnap)' },
  i006: { src: 'img/i006.jpg', credit: 'Free flat white coffee, latte (rawpixel)' },
  i007: { src: 'img/i007.jpg', credit: 'Free latte macchiato drink photo (rawpixel)' },
  i008: { src: 'img/i008.jpg', credit: 'Flat lay mocha coffee (rawpixel)' },
  i009: { src: 'img/i009.jpg', credit: 'Black Coffee (stocksnap)' },
  i010: { src: 'img/i010.jpg', credit: 'Cortado - LOAM 2023-08-22 (wikimedia)' },
  i011: { src: 'img/i011.jpg', credit: 'Hot Chocolate (stocksnap)' },
  i012: { src: 'img/i012.jpg', credit: 'Maple latte jpg (wikimedia)' },
  i013: { src: 'img/i013.jpg', credit: 'Cappuccino red mug leaf-like foam (rawpixel)' },
  i014: { src: 'img/i014.jpg', credit: 'iced americano (rawpixel)' },
  i015: { src: 'img/i015.jpg', credit: 'Es kopi susu Pangkalpinang 22 Juni 2018 (wikimedia)' },
  i016: { src: 'img/i016.jpg', credit: 'Still Items (stocksnap)' },
  i017: { src: 'img/i017.jpg', credit: 'Homemade Cold Coffee(Indian Style)- Kolkata (wikimedia)' },
  i018: { src: 'img/i018.jpg', credit: 'CÀ PHÊ SỮA PHA PHIN (wikimedia)' },
  i019: { src: 'img/i019.jpg', credit: 'Vietnamese Salted Coffee & Xin chao\'s coconut Coffee - Xin Chao, Eastbourne 2026-08-14 (w' },
  i020: { src: 'img/i020.jpg', credit: 'Free chocolate drink glass image (rawpixel)' },
  i021: { src: 'img/i021.jpg', credit: 'Biscoff Shake - The Vurger Co., Brighton (wikimedia)' },
  i022: { src: 'img/i022.jpg', credit: 'Milkshake toppings - M&Ms and crushed almonds (wikimedia)' },
  i023: { src: 'img/i023.jpg', credit: '스모어 카라멜쿠키 프라페 1 (wikimedia)' },
  i024: { src: 'img/i024.jpg', credit: 'Iced Tea with Lemon, First Watch, Melbourne, Florida (wikimedia)' },
  i025: { src: 'img/i025.jpg', credit: 'Summer Cocktail (stocksnap)' },
  i026: { src: 'img/i026.jpg', credit: 'Hibiscus tea (wikimedia)' },
  i027: { src: 'img/i027.jpg', credit: 'chamomile tea (rawpixel)' },
  i028: { src: 'img/i028.jpg', credit: 'Kashmiri Kahwa (66719) (wikimedia)' },
  i029: { src: 'img/i029.jpg', credit: 'english breakfast plate (rawpixel)' },
  i030: { src: 'img/i030.jpg', credit: 'Indian Omelette Odisha (wikimedia)' },
  i031: { src: 'img/i031.jpg', credit: 'omelette plate (rawpixel)' },
  i032: { src: 'img/i032.jpg', credit: 'Woman holding aquamarine plate omelette (rawpixel)' },
  i033: { src: 'img/i033.jpg', credit: 'Nutritious breakfast (rawpixel)' },
  i034: { src: 'img/i034.jpg', credit: 'Spicy egg bhurji @ the eggfactory (wikimedia)' },
  i035: { src: 'img/i035.jpg', credit: 'Scrambled eggs on bread (rawpixel)' },
  i036: { src: 'img/i036.jpg', credit: 'sunny side up egg (rawpixel)' },
  i037: { src: 'img/i037.jpg', credit: 'Free poached eggs spinach brioché (rawpixel)' },
  i038: { src: 'img/i038.jpg', credit: 'Original public domain image Wikimedia (rawpixel)' },
  i039: { src: 'img/i039.jpg', credit: 'Banana Smoothie (rawpixel)' },
  i040: { src: 'img/i040.jpg', credit: 'Fruit Smoothie (stocksnap)' },
  i041: { src: 'img/i041.jpg', credit: 'Avocado Toast (stocksnap)' },
  i042: { src: 'img/i042.jpg', credit: 'Mushroom on Toast - The Canopy 2025-06-08 (wikimedia)' },
  i043: { src: 'img/i043.jpg', credit: 'Hand holding plate BBQ chicken (rawpixel)' },
  i044: { src: 'img/i044.jpg', credit: 'hummus toast (rawpixel)' },
  i045: { src: 'img/i045.jpg', credit: 'Free fried egg toast bread (rawpixel)' },
  i046: { src: 'img/i046.jpg', credit: 'Burrata with tomato (rawpixel)' },
  i047: { src: 'img/i047.jpg', credit: 'French Fries (stocksnap)' },
  i048: { src: 'img/i048.jpg', credit: 'Fries (Peri Peri) 2026 (wikimedia)' },
  i049: { src: 'img/i049.jpg', credit: 'Cheese Fries (wikimedia)' },
  i050: { src: 'img/i050.jpg', credit: 'Truffle fries with parmesan (wikimedia)' },
  i051: { src: 'img/i051.jpg', credit: 'Crispy golden potato wedges on a baking tray ready for serving at home (wikimedia)' },
  i052: { src: 'img/i052.jpg', credit: 'Free close garlic bread image (rawpixel)' },
  i053: { src: 'img/i053.jpg', credit: 'Garlic Cheese Bombs (wikimedia)' },
  i054: { src: 'img/i054.jpg', credit: 'Sautéed mushrooms, served in puff pastry with a garlic & mozzarella cheese sauce (wikimedi' },
  i055: { src: 'img/i055.jpg', credit: 'Crispy Chicken Strips - FotoosVanRobin (wikimedia)' },
  i056: { src: 'img/i056.jpg', credit: 'prawns dish (rawpixel)' },
  i057: { src: 'img/i057.jpg', credit: 'Free grilled prawn image (rawpixel)' },
  i058: { src: 'img/i058.jpg', credit: 'Grilled Cheese Sandwich (rawpixel)' },
  i059: { src: 'img/i059.jpg', credit: 'Free fresh mozzarella tomato image (rawpixel)' },
  i060: { src: 'img/i060.jpg', credit: 'Paneer Makhani Sandwich (wikimedia)' },
  i061: { src: 'img/i061.jpg', credit: 'Grilled Chicken Sandwich from McDonald\'s Dongzhimenwai Store (20191222163031) (wikimedia)' },
  i062: { src: 'img/i062.jpg', credit: 'Roll, mixed greens, and chicken pesto tea sandwich - Boston, MA (wikimedia)' },
  i063: { src: 'img/i063.jpg', credit: 'Fancy Veggie Burger and Fries - Joe\'s Burger House 2024-07-07 (wikimedia)' },
  i064: { src: 'img/i064.jpg', credit: 'Fried fish sandwich cabbage coleslaw (rawpixel)' },
  i065: { src: 'img/i065.jpg', credit: 'chicken sandwich burger (rawpixel)' },
  i066: { src: 'img/i066.jpg', credit: 'Free caesar salad image (rawpixel)' },
  i067: { src: 'img/i067.jpg', credit: 'Avocado Salad (rawpixel)' },
  i068: { src: 'img/i068.jpg', credit: 'Skewered paneer (wikimedia)' },
  i069: { src: 'img/i069.jpg', credit: 'Grilled chicken 3 sauces (rawpixel)' },
  i070: { src: 'img/i070.jpg', credit: 'pan fried chicken (rawpixel)' },
  i071: { src: 'img/i071.jpg', credit: 'Chicken breast spinach potato gnocchi (rawpixel)' },
  i072: { src: 'img/i072.jpg', credit: 'macaroni cheese (rawpixel)' },
  i073: { src: 'img/i073.jpg', credit: 'Spaghetti aglio e olio KB (wikimedia)' },
  i074: { src: 'img/i074.jpg', credit: 'Pasta and Prawns (rawpixel)' },
  i075: { src: 'img/i075.jpg', credit: 'Free Italian pasta image (rawpixel)' },
  i076: { src: 'img/i076.jpg', credit: 'pasta tomato cheese (rawpixel)' },
  i077: { src: 'img/i077.jpg', credit: 'Penne Arrabbiata (wikimedia)' },
  i078: { src: 'img/i078.jpg', credit: 'Pesto Pasta (rawpixel)' },
  i079: { src: 'img/i079.jpg', credit: 'french toast apple (rawpixel)' },
  i080: { src: 'img/i080.jpg', credit: 'waffle covered powdered sugar waffles (rawpixel)' },
  i081: { src: 'img/i081.jpg', credit: 'French Toast with Nutella - Snais\'s Cafe 2025-11-26 (wikimedia)' },
  i082: { src: 'img/i082.jpg', credit: 'Chocolate Cake Slice image (rawpixel)' },
  i083: { src: 'img/i083.jpg', credit: 'Dolce Tiramisù monoporzione (wikimedia)' },
};

/* name, price, desc, veg, art, options[], addons[] */
const ITEMS = [
  // ---------- Espresso Bar ----------
  ['espresso','Espresso',160,'',true,'espresso-cup'],
  ['espresso','Americano',190,'',true,'espresso-cup'],
  ['espresso','Cappuccino',215,'',true,'latte-cup'],
  ['espresso','Babyccino',180,'Warm frothed milk, no coffee',true,'latte-cup'],
  ['espresso','Latte',215,'',true,'latte-cup'],
  ['espresso','Flat White',225,'',true,'latte-cup'],
  ['espresso','Macchiato',165,'',true,'espresso-cup'],
  ['espresso','Mocha',235,'',true,'latte-cup'],
  ['espresso','Long Black',160,'',true,'espresso-cup'],
  ['espresso','Cortado',160,'',true,'espresso-cup'],
  ['espresso','Dark Chocolate Mocha',240,'House special',true,'latte-cup'],

  // ---------- Signature ----------
  ['signature','Tangerrine Coffee',225,'Single shot coffee, maple syrup & oat milk',true,'beans',[TEMP_CHOICE]],
  ['signature','Gloomy Myst',230,'Aromatic spices, jaggery & oat milk',true,'beans',[TEMP_CHOICE]],

  // ---------- Iced Bar ----------
  ['iced','Iced Americano',190,'',true,'iced-glass'],
  ['iced','Iced Latte',215,'',true,'iced-glass'],
  ['iced','Iced Mocha',235,'',true,'iced-glass'],
  ['iced','Classic Cold Coffee',215,'',true,'iced-glass'],
  ['iced','Spanish Iced Latte',300,'',true,'iced-glass'],
  ['iced','Coconut Espresso',200,'',true,'iced-glass'],

  // ---------- Shakes ----------
  ['shakes','Nutella Shake',300,'',true,'shake',[],SHAKE_ADDONS],
  ['shakes','Lotus Biscoff Shake',310,'',true,'shake',[],SHAKE_ADDONS],
  ['shakes','Vanilla Shake',280,'',true,'shake',[],SHAKE_ADDONS],
  ['shakes','Coffee Caramel Shake',290,'',true,'shake',[],SHAKE_ADDONS],

  // ---------- Crafted Coolers ----------
  ['coolers','Peach Ice Tea',225,'',true,'iced-glass'],
  ['coolers','Classic Mint Lemonade',225,'',true,'iced-glass'],

  // ---------- Bloom ----------
  ['bloom','Rose Hibiscus',200,'',true,'lavender'],
  ['bloom','Camomile, Mint, Lavender',200,'',true,'lavender'],
  ['bloom','Kashmiri Kahwa',215,'',true,'lavender'],

  // ---------- Eggs ----------
  ['eggs','Full English Breakfast',450,'Chicken sausage, hash brown, baked beans, choice of eggs, sourdough & hot coffee',false,'eggs',
    [{ name:'Choice of eggs', required:true, choices:[{label:'Sunny side up',price:0},{label:'Scrambled',price:0},{label:'Omelette',price:0}] }]],
  ['eggs','Masala Omelette',200,'Spiced onion & tomato masala',false,'eggs'],
  ['eggs','Cheese Omelette',200,'Soft omelette with melted cheese',false,'eggs'],
  ['eggs','Creamy Mushroom Omelette',240,'Omelette filled with creamy mushrooms',false,'eggs'],
  ['eggs','Creamy Smoked Chicken Omelette',250,'Creamy chicken in omelette',false,'eggs'],
  ['eggs','Indian Style Scrambled Eggs',180,'Onion, tomato & mild spices',false,'eggs'],
  ['eggs','Truffle Oil Scrambled Eggs',260,'Creamy eggs with truffle oil',false,'eggs'],
  ['eggs','Sunny Side Up',140,'Runny yolk eggs',false,'eggs'],
  ['eggs','Turkish Eggs',250,'Sunny side up eggs in garlic sauce, topped with chilli oil & zaatar',false,'eggs'],

  // ---------- All day Breakfast ----------
  ['breakfast','Greek Yogurt Bowl',250,'In-house greek yogurt topped with granola & fresh fruits',true,'bowl'],
  ['breakfast','Avocado & Banana Smoothie',230,'',true,'shake'],
  ['breakfast','Breakfast Smoothie',230,'',true,'shake'],

  // ---------- Open Toast ----------
  ['opentoast','Avocado Toast',300,'Creamy avocado & feta on toast',true,'toast'],
  ['opentoast','Creamy Mushroom Toast',280,'Buttery mushrooms in creamy sauce',true,'toast'],
  ['opentoast','Smoked Chicken Toast',300,'Smoked chicken on toast',false,'toast'],
  ['opentoast','Hummus & Mushroom Toast',300,'Sauteed mushrooms on hummus spread',true,'toast'],
  ['opentoast','Truffle Egg Toast',280,'Creamy truffle scrambled eggs on toast',false,'toast'],
  ['opentoast','Creamy Burrata Pesto Toast',300,'Olive oil toasted cherry tomatoes, burrata & pesto sauce on toast',true,'toast'],

  // ---------- Small Plates ----------
  ['smallplates','Salted Fries',180,'Golden crispy, lightly salted',true,'fries',[],[{label:'Feta',price:45}]],
  ['smallplates','Peri Peri Fries',200,'Fries with peri peri spice',true,'fries',[],[{label:'Feta',price:45}]],
  ['smallplates','Cheesy Fries',225,'Cheese sauce on fries',true,'fries',[],[{label:'Feta',price:45}]],
  ['smallplates','Truffle Parmesan Fries',250,'Truffle oil & shaved parmesan on fries',true,'fries',[],[{label:'Feta',price:45}]],
  ['smallplates','Potato Wedges',235,'Thick cut potatoes',true,'fries',
    [{ name:'Seasoning', required:true, choices:[{label:'Salted',price:0},{label:'Peri peri',price:10}] }],
    [{label:'Feta',price:45}]],
  ['smallplates','Garlic Bread',215,'Toasted bread with garlic & herbs',true,'garlicbread'],
  ['smallplates','Cheese Garlic Bread',245,'Garlic bread topped with melted cheese',true,'garlicbread'],

  // ---------- Big Bites ----------
  ['bigbites','Butter Garlic Mushroom',250,'Sauteed mushrooms with garlic & herbs',true,'mushroom'],
  ['bigbites','Chicken Peri Peri Strips',320,'Fried chicken with peri peri seasoning',false,'chicken'],
  ['bigbites','Creamy Prawns',380,'Sauteed prawns in creamy sauce',false,'prawn'],
  ['bigbites','Butter Garlic Prawns',360,'Sauteed prawns in garlic sauce',false,'prawn'],

  // ---------- Sandwiches ----------
  ['sandwiches','Grilled Veg Cheddar',280,'Veggies & melted cheddar',true,'sandwich',[BREAD_CHOICE]],
  ['sandwiches','Roasted Tomato & Mozzarella',270,'Tomato, mozzarella & pesto sauce',true,'sandwich',[BREAD_CHOICE]],
  ['sandwiches','Paneer Pesto',290,'Sauteed paneer in pesto sauce, roasted tomatoes',true,'sandwich',[BREAD_CHOICE]],
  ['sandwiches','Smoky Chicken',330,'Spicy chicken with melted cheese',false,'sandwich',[BREAD_CHOICE]],
  ['sandwiches','Chicken Pesto',330,'Roasted chicken in pesto & tomatoes',false,'sandwich',[BREAD_CHOICE]],

  // ---------- Burgers ----------
  ['burgers','Veggie Burger',300,'Crispy veggie patty with cocktail sauce',true,'burger'],
  ['burgers','Crispy Chicken Burger',350,'Fried chicken with cocktail sauce',false,'burger'],
  ['burgers','Grilled Chicken Burger',350,'Grilled chicken with cheese sauce',false,'burger'],

  // ---------- Salads ----------
  ['salads','Caesar Salad',350,'Romaine, parmesan, croutons & caesar dressing',true,'salad',[],SALAD_ADDONS],
  ['salads','Avocado Salad',340,'Fresh avocados, greens & dressing',true,'salad',[],SALAD_ADDONS],

  // ---------- Big Plates ----------
  ['bigplates','Cottage Cheese Steak',450,'Pan-seared paneer with pesto & coriander sauce',true,'steak'],
  ['bigplates','Chipotle Chicken',480,'Grilled chicken in chilli chipotle sauce',false,'steak'],
  ['bigplates','Pan Fried Chicken',480,'Roasted chicken with spicy sauce & spaghetti',false,'steak'],
  ['bigplates','Grilled Chicken',480,'Grilled chicken with creamy coconut sauce',false,'steak'],

  // ---------- Pastas ----------
  ['pastas','Three Cheese Pasta',450,'Creamy three cheese sauce',true,'pasta',[PASTA_SHAPE],PASTA_ADDONS],
  ['pastas','Classic Aglio e Olio',400,'Olive oil, garlic & herb butter',true,'pasta',[PASTA_SHAPE],PASTA_ADDONS],
  ['pastas','Aglio e Olio',415,'Olive oil & garlic, your choice of topping',false,'pasta',
    [PASTA_SHAPE,{ name:'Topping', required:true, choices:[{label:'Mushrooms',price:0},{label:'Prawns',price:35}] }],PASTA_ADDONS],
  ['pastas','Alfredo',400,'Creamy white sauce',false,'pasta',
    [PASTA_SHAPE,{ name:'Choice of protein', required:true, choices:[{label:'Veg',price:0},{label:'Chicken',price:25}] }],PASTA_ADDONS],
  ['pastas','Spicy Tomato Burrata',450,'Spicy tomato sauce with fresh burrata',true,'pasta',[PASTA_SHAPE],PASTA_ADDONS],
  ['pastas','Arrabbiata Pasta',400,'Red sauce',true,'pasta',[PASTA_SHAPE],PASTA_ADDONS],
  ['pastas','Classic Pesto',400,'Basil pesto sauce',false,'pasta',
    [PASTA_SHAPE,{ name:'Choice of protein', required:true, choices:[{label:'Veg',price:0},{label:'Chicken',price:25}] }],PASTA_ADDONS],

  // ---------- Sweet Toast ----------
  ['sweettoast','Apple & Maple',325,'Brioche with fresh apple & maple syrup',true,'frenchtoast',[],[{label:'Vanilla Ice Cream',price:35}]],
  ['sweettoast','Lotus Biscoff',330,'Brioche with Biscoff & caramelised banana',true,'frenchtoast',[],[{label:'Vanilla Ice Cream',price:35}]],
  ['sweettoast','Nutella French Toast',330,'Thick French toast topped with Nutella',true,'frenchtoast',[],[{label:'Vanilla Ice Cream',price:35}]],

  // ---------- Dessert ----------
  ['dessert','Rich Chocolate Pastry',250,'Chocolate sponge layered with velvety chocolate cream',true,'cake'],
  ['dessert','Tiramisu',350,'Espresso sponge, mascarpone & cocoa dust',true,'cake']
];

function buildMenu() {
  return ITEMS.map((row, i) => {
    const [category, name, price, desc, veg, art, options, addons] = row;
    const id = 'i' + String(i + 1).padStart(3, '0');
    const photo = DISH_PHOTO[id];
    return {
      id,
      category, name, price,
      desc: desc || '',
      veg: !!veg,
      art: art || 'plate',
      image: photo ? photo.src : '',
      options: options || [],
      addons: addons || [],
      available: true,
      sort: i
    };
  });
}

const DEFAULT_SETTINGS = {
  cafeName: 'Tangerrine',
  tagline: 'Coffee, plants & long mornings',
  address: 'Pune, Maharashtra',
  phone: '',
  upiId: '',
  sessionMinutes: 30,
  taxPercent: 5,
  taxLabel: 'GST',
  serviceChargePercent: 0,
  tableCount: 16,
  // how long finished orders are kept before being cleared out. 0 = forever.
  retentionMonths: 6,
  currency: '\u20B9',
  acceptingOrders: true,
  closedMessage: 'The kitchen is closed right now. Please check with our team.'
};

module.exports = { CATEGORIES, buildMenu, DEFAULT_SETTINGS };
