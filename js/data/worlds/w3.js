// @ts-check
// The third world: Food Valley. Fifty-two yards in thirteen districts of four, from the fishing harbour to the
// gourmet quarter. Written in the short form of js/data/worlds/kit.js; laid out by js/data/worlds.js. Data only.
import { yards } from './kit.js';
const { S, C } = yards('w3');

export const W3 = {
  id: 3, key: 'w3', name: 'Food Valley', icon: '🍎', belt: 'town', tint: 0xdff0d0,
  pitch: 'A green valley that feeds the world: fishing harbours, orchards, dairies, vineyards and kitchens, down to the tables of the gourmet quarter.',
  districts: [
    { name: 'Harbour Catch', yards: [
      S('trawlers', 'Trawler Dock', 'shipyard', 'fresh fish|🐟|rock|8fb4c8', 'fish fillets|🍣|box|f2a08a', 'Filleting line|cutter|1.3|2'),
      C('cannery', 'Cannery', 'steelworks', 2, 'canned fish|🥫|cyl|c0c6cc|metal', 'Canning line|assembly'),
      S('saltworks', 'Sea Salt Works', 'glassworks', 'sea water|💧|cyl|6fb8e8|barrel|crude', 'sea salt|🧂|box|f6f3ea||flour', 'Salt pan|kiln'),
      C('spicehouse', 'Spice House', 'bakery', 2, 'spice mixes|🌶️|cyl|c8452f|plastic', 'Spice blender|mill'),
    ] },
    { name: 'Orchard Hills', yards: [
      S('appleorchard', 'Apple Orchard', 'farm', 'apples|🍎|rock|d94a3a', 'apple juice|🧃|cyl|e0b84a|barrel|fuel', 'Juice press|refinery'),
      C('ciderhouse', 'Cider House', 'bakery', 2, 'cider|🍾|cyl|c9a23a|glass', 'Cider vat|reactor'),
      S('olivegrove', 'Olive Grove', 'farm', 'olives|🫒|rock|6f8a3a', 'olive oil|🫙|cyl|b8b23a|glass', 'Oil press|mill'),
      C('dressings', 'Dressing Kitchen', 'chemical', 2, 'salad dressing|🥗|cyl|e6dc8a|plastic', 'Mixer|fuelmix'),
    ] },
    { name: 'Dairy Meadows', yards: [
      S('dairy', 'Dairy Farm', 'farm', 'raw milk|🥛|cyl|f4f1ea|barrel', 'milk bottles|🍼|cyl|fbfaf5|glass', 'Bottling line|generator'),
      C('creamery', 'Creamery', 'bakery', 2, 'cheese wheels|🧀|cyl|f2c14a', 'Cheese press|oven'),
      S('apiary', 'Apiary', 'farm', 'honeycomb|🍯|rock|e0a52f', 'honey jars|🐝|cyl|e8a81f|glass', 'Honey spinner|refinery'),
      C('granola', 'Granola Bakery', 'bakery', 2, 'granola bars|🍫|box|b98a4e||bread', 'Bar oven|oven'),
    ] },
    { name: 'Cocoa Coast', yards: [
      S('cocoafarm', 'Cocoa Farm', 'farm', 'cocoa pods|🌰|rock|8a4a2a', 'cocoa powder|🟫|box|6b3a22||flour', 'Cocoa mill|mill'),
      C('chocolatier', 'Chocolate Factory', 'jewelry', 2, 'chocolate bars|🍫|box|4a2a1a||bar', 'Conche|oven'),
      S('canefield', 'Cane Fields', 'farm', 'sugar cane|🎋|cyl|9bb35a', 'sugar|🍚|box|fbfaf5||flour', 'Sugar refinery|refinery'),
      C('candyworks', 'Candy Works', 'store', 2, 'candy|🍬|box|ff7ab0|plastic|giftset', 'Candy counter|giftcounter'),
    ] },
    { name: 'Grain Belt', yards: [
      S('cornfarm', 'Corn Farm', 'farm', 'corn|🌽|cyl|f2c744', 'cornmeal|🟡|box|f2d98a||flour', 'Corn mill|mill'),
      C('tortillas', 'Tortilla Bakery', 'bakery', 2, 'tortillas|🫓|cyl|e8cf9a', 'Griddle|oven'),
      S('ricepaddy', 'Rice Paddies', 'farm', 'rice plants|🌾|cyl|b9c46a', 'rice sacks|🍚|box|f1ead8||flour', 'Rice huller|mill'),
      C('noodles', 'Noodle House', 'electronics', 2, 'rice noodles|🍜|box|f4e6c0', 'Noodle line|carline'),
    ] },
    { name: 'Vineyards', yards: [
      S('vineyard', 'Vineyard', 'farm', 'grapes|🍇|rock|7a3f8f', 'grape juice|🧃|cyl|8e4a9f|barrel|fuel', 'Wine press|refinery'),
      C('winery', 'Winery', 'carpentry', 2, 'wine|🍷|cyl|6f1f3a|glass', 'Oak vats|reactor'),
      S('hopgarden', 'Hop Garden', 'farm', 'hops|🌿|cyl|6fa04a', 'malt|🌾|box|c9a05a||flour', 'Malt kiln|kiln'),
      C('brewery', 'Brewery', 'powerplant', 2, 'craft beer|🍺|cyl|e0a52f|barrel|fuel', 'Brew kettle|fuelmix'),
    ] },
    { name: 'Cold Chain', yards: [
      S('icehouse', 'Ice House', 'quarry', 'lake ice|🧊|rock|bfe6f2', 'ice blocks|🧊|box|d6f0f7|glass', 'Ice saw|cutter'),
      C('icecream', 'Ice Cream Works', 'chemical', 2, 'ice cream|🍦|cyl|f7d6e0|plastic', 'Churn|reactor'),
      S('peafields', 'Pea Fields', 'farm', 'green peas|🫛|rock|6fb04a', 'frozen vegetables|🥦|box|5fa04a|plastic', 'Blast freezer|generator'),
      C('readymeals', 'Ready Meal Kitchen', 'robotics', 2, 'ready meals|🍱|box|e6e0d0|plastic', 'Meal line|robotline'),
    ] },
    { name: 'Spice Market', yards: [
      S('chilifarm', 'Chili Farm', 'farm', 'chili peppers|🌶️|rock|d9342a', 'chili flakes|🔥|box|b82a1f||flour', 'Drying racks|kiln'),
      C('hotsauce', 'Hot Sauce Works', 'chemical', 2, 'hot sauce|🧪|cyl|e0452f|glass', 'Sauce kettle|reactor'),
      S('teagarden', 'Tea Garden', 'farm', 'tea leaves|🍃|cyl|5f9a4a', 'tea|🍵|box|7a9a4a', 'Tea roller|mill'),
      C('icedtea', 'Iced Tea Bottlers', 'powerplant', 2, 'iced tea|🥤|cyl|c98a3a|plastic|cell', 'Bottler|generator'),
    ] },
    { name: 'Coffee Highlands', yards: [
      S('coffeefarm', 'Coffee Farm', 'farm', 'coffee cherries|🍒|rock|c8342f', 'coffee beans|☕|box|5a3a22||flour', 'Roaster|oven'),
      C('capsules', 'Capsule Works', 'electronics', 2, 'espresso capsules|🟤|cyl|8a5a3a|metal|cell', 'Capsule line|assembly'),
      S('vanilla', 'Vanilla Grove', 'sawmill', 'vanilla pods|🌱|log|5a3a2a', 'vanilla extract|🧴|cyl|7a4a2a|glass', 'Extractor|refinery'),
      C('syrups', 'Syrup Kitchen', 'chemical', 2, 'syrups|🍯|cyl|d9822b|glass', 'Syrup kettle|fuelmix'),
    ] },
    { name: 'Ranch Lands', yards: [
      S('soyfarm', 'Soy Farm', 'farm', 'soybeans|🫘|rock|d9c88a', 'tofu|⬜|box|f4f0e0', 'Tofu press|cutter'),
      C('burgers', 'Veggie Burger Works', 'engineplant', 2, 'veggie burgers|🍔|cyl|b0703a', 'Patty line|engineline'),
      S('potatofarm', 'Potato Farm', 'farm', 'potatoes|🥔|rock|c9a66a', 'fries|🍟|box|f2c744', 'Fryer|oven'),
      C('snackboxes', 'Snack Box Works', 'boxworks', 2, 'snack boxes|🥡|box|e23d3d|plastic|giftset', 'Box packer|giftcounter'),
    ] },
    { name: 'Bakery Row', yards: [
      S('ryefarm', 'Rye Farm', 'farm', 'rye|🌾|cyl|b89a5a', 'rye flour|🌰|box|c9b48a||flour', 'Stone mill|mill'),
      C('pretzels', 'Pretzel Bakery', 'bakery', 2, 'pretzels|🥨|ring|b0703a|wood', 'Pretzel oven|oven'),
      S('berryfarm', 'Berry Farm', 'farm', 'berries|🫐|rock|4a4f9f', 'jam|🍓|cyl|c8344f|glass', 'Jam kettle|reactor'),
      C('pastries', 'Pastry Shop', 'jewelry', 2, 'pastries|🥐|box|e0b06a||bread', 'Pastry oven|oven'),
    ] },
    { name: 'Supermarket Strip', yards: [
      S('tomatofarm', 'Tomato Farm', 'farm', 'tomatoes|🍅|rock|e0452f', 'tomato sauce|🥫|cyl|c8342f|glass', 'Sauce cooker|reactor'),
      C('pizzeria', 'Pizza Works', 'store', 2, 'pizzas|🍕|cyl|e8b04a', 'Pizza oven|oven'),
      S('orangegrove', 'Orange Grove', 'farm', 'oranges|🍊|rock|f08a1f', 'orange juice|🧃|cyl|f5a623|plastic|cell', 'Juicer|refinery'),
      C('smoothies', 'Smoothie Bar', 'robotics', 2, 'smoothies|🥤|cyl|f06a8a|plastic|cell', 'Blender line|robotline'),
    ] },
    { name: 'Gourmet Quarter', yards: [
      S('truffles', 'Truffle Woods', 'sawmill', 'truffles|🍄|rock|4a3a2f', 'truffle oil|🫗|cyl|8a7a3a|glass', 'Infuser|refinery'),
      C('gourmet', 'Gourmet Kitchen', 'store', 2, 'gourmet meals|🍽️|box|f4ecd8|plastic|giftset', 'Chef line|giftcounter'),
      S('saffron', 'Saffron Fields', 'farm', 'saffron flowers|🌸|rock|9a5fd6', 'saffron|🟧|box|e0652f', 'Thread dryer|kiln'),
      C('tasting', 'Tasting House', 'worldhub', 2, 'tasting menus|👨‍🍳|box|1d2a44|plastic|giftset', 'Plating line|payloadbay'),
    ] },
  ],
};
