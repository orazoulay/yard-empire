// @ts-check
// The sixth world: Fashion Avenue. Fifty-two yards in thirteen districts of four, from the cotton farms to the
// grand mall. Written in the short form of js/data/worlds/kit.js; laid out by js/data/worlds.js. Data only.
import { yards } from './kit.js';
const { S, C } = yards('w6');

export const W6 = {
  id: 6, key: 'w6', name: 'Fashion Avenue', icon: '👗', belt: 'city', tint: 0xf4dfe8,
  pitch: 'Thread, dye and leather at one end of the avenue, perfume, watches and couture at the other, and a grand mall where it all ends up.',
  districts: [
    { name: 'Cotton Country', yards: [
      S('cottonfarm', 'Cotton Farm', 'farm', 'cotton bolls|☁️|rock|f4f1ea', 'cotton thread|🧵|cyl|fbfaf5', 'Spinning frame|mill|1.3|2'),
      C('weaving', 'Weaving Mill', 'carpentry', 2, 'cotton cloth|🧶|box|eee6d6', 'Power loom|workshop'),
      S('indigo', 'Indigo Fields', 'farm', 'indigo leaves|🌿|cyl|3f5fa0', 'blue dye|🔵|cyl|2f4fb0|barrel|fuel', 'Dye vat|refinery'),
      C('denim', 'Denim Mill', 'steelworks', 2, 'denim|👖|box|3a5a9a', 'Denim loom|cutter'),
    ] },
    { name: 'Wool Hills', yards: [
      S('sheepranch', 'Sheep Ranch', 'farm', 'fleece|🐑|rock|efe8d8', 'wool yarn|🧶|cyl|e6dcc0', 'Carding mill|mill'),
      C('knitting', 'Knitting Mill', 'boxworks', 2, 'sweaters|🧥|box|c8452f', 'Knitting line|carline'),
      S('alpacas', 'Alpaca Ranch', 'farm', 'alpaca fibre|🦙|rock|c9a67a', 'soft yarn|🧶|cyl|d9b98a', 'Soft spinner|mill'),
      C('scarves', 'Scarf Works', 'bakery', 2, 'scarves|🧣|box|8e5bd6', 'Scarf loom|workshop'),
    ] },
    { name: 'Silk Road', yards: [
      S('mulberry', 'Mulberry Grove', 'sawmill', 'cocoons|🐛|rock|f2ead0', 'silk thread|🪡|cyl|f6e6b0', 'Silk reel|saw'),
      C('silkmill', 'Silk Mill', 'jewelry', 2, 'silk fabric|🎀|box|e8a0c0', 'Silk loom|jeweler'),
      S('fineflax', 'Flax Meadow', 'farm', 'fine flax|🌾|cyl|c8d0b0', 'lace|🕸️|box|fbfaf5', 'Lace frame|cutter'),
      C('gloves', 'Glove Works', 'store', 2, 'evening gloves|🧤|box|2b2f36', 'Glove bench|giftcounter'),
    ] },
    { name: 'Leather Lane', yards: [
      S('tannery', 'Tannery', 'farm', 'hides|🐄|rock|8a5a3a', 'leather|🟫|box|9a6238', 'Tanning drum|oven'),
      C('shoes', 'Shoe Works', 'carpentry', 2, 'leather shoes|👞|box|6b4226', 'Shoe last|workshop'),
      S('corkforest', 'Cork Forest', 'sawmill', 'cork|🪵|log|b08a5a', 'shoe soles|👣|box|d9c09a', 'Sole press|saw'),
      C('sneakers', 'Sneaker Works', 'robotics', 2, 'sneakers|👟|box|f2f4f6|plastic', 'Sneaker line|robotline'),
    ] },
    { name: 'Button Row', yards: [
      S('shellbeach', 'Shell Beach', 'shipyard', 'sea shells|🐚|rock|f0d8c8', 'pearl buttons|⚪|ring|f6f0e6|plastic', 'Button cutter|cutter'),
      C('shirts', 'Shirt Works', 'boxworks', 2, 'dress shirts|👔|box|dfe9f5', 'Sewing line|carline'),
      S('brassmine', 'Brass Mine', 'ironmine', 'brass ore|🪨|rock|a88a4a', 'zippers|🤐|box|d4a72c|metal', 'Zip stamper|forge'),
      C('jackets', 'Jacket Works', 'engineplant', 2, 'jackets|🧥|box|4a3a2a', 'Jacket line|engineline'),
    ] },
    { name: 'Dye Works', yards: [
      S('madder', 'Madder Fields', 'farm', 'madder root|🌱|cyl|a83a3a', 'red dye|🔴|cyl|c8342f|barrel|fuel', 'Root boiler|refinery'),
      C('prints', 'Print Works', 'chemical', 2, 'printed fabric|🌺|box|e0652f', 'Print rollers|reactor'),
      S('walnuts', 'Walnut Grove', 'sawmill', 'walnut husks|🌰|rock|6b4a2a', 'brown dye|🟤|cyl|7a4a2a|barrel|fuel', 'Husk boiler|refinery'),
      C('carpets', 'Carpet Mill', 'carpentry', 3, 'carpets|🧶|cyl|a8553a', 'Carpet loom|workshop'),
    ] },
    { name: 'Hat District', yards: [
      S('strawfields', 'Straw Fields', 'farm', 'straw|🌾|cyl|e3c765', 'straw braid|➰|ring|e8d08a|wood', 'Braider|mill'),
      C('sunhats', 'Hat Works', 'bakery', 2, 'sun hats|👒|cyl|f0dc9a', 'Hat block|oven'),
      S('rabbitry', 'Angora Farm', 'farm', 'angora wool|🐇|rock|f2efe8', 'felt|⬜|box|8a8f98', 'Felting press|cutter'),
      C('fedoras', 'Milliner', 'jewelry', 2, 'fedoras|🎩|cyl|3a3d44', 'Steam block|jeweler'),
    ] },
    { name: 'Jewel Arcade', yards: [
      S('pearlfarm', 'Pearl Farm', 'shipyard', 'oysters|🦪|rock|9aa4a8', 'pearls|⚪|gem|f6f0e6', 'Pearl sorter|gemcutter'),
      C('necklaces', 'Necklace Works', 'jewelry', 2, 'pearl necklaces|📿|ring|f6f0e6|metal', 'Stringing bench|jeweler'),
      S('ambercoast', 'Amber Coast', 'gemmine', 'amber|🟠|gem|e08a1f', 'amber beads|🟡|gem|f0a030', 'Bead lathe|gemcutter'),
      C('bracelets', 'Bracelet Works', 'jewelry', 2, 'bracelets|💫|ring|d4a72c|gold', 'Bracelet bench|jeweler'),
    ] },
    { name: 'Perfume Quarter', yards: [
      S('rosefields', 'Rose Fields', 'farm', 'rose petals|🌹|rock|e0457a', 'rose oil|🌹|cyl|f08ab0|glass', 'Rose still|refinery'),
      C('perfumery', 'Perfumery', 'chemical', 2, 'perfume|🧴|cyl|f0c8e0|glass', 'Blending organ|fuelmix'),
      S('lavender', 'Lavender Fields', 'farm', 'lavender|🪻|cyl|8e6fd6', 'lavender oil|💜|cyl|a88ae0|glass', 'Lavender still|refinery'),
      C('soaps', 'Soap Works', 'bakery', 2, 'luxury soap|🧼|box|d6c8f0', 'Soap press|oven'),
    ] },
    { name: 'Cosmetics Row', yards: [
      S('beeswax', 'Beeswax Farm', 'farm', 'beeswax|🐝|rock|e8b84a', 'lip balm|💋|cyl|f0a0a0|plastic', 'Balm pourer|kiln'),
      C('lipsticks', 'Lipstick Works', 'electronics', 2, 'lipsticks|💄|cyl|c8343f|metal|cell', 'Lipstick line|assembly'),
      S('micamine', 'Mica Mine', 'gemmine', 'mica|✨|gem|d6c8e8', 'shimmer powder|🌟|box|e8d6f0||flour', 'Shimmer mill|mill'),
      C('makeup', 'Makeup Works', 'store', 2, 'makeup palettes|🎨|box|2b2f36|plastic|giftset', 'Palette counter|giftcounter'),
    ] },
    { name: 'Watch Street', yards: [
      S('watchsteel', 'Watch Steel Mine', 'ironmine', 'watch ore|🪨|rock|6f7780', 'watch cases|⭕|ring|c8d0d8|metal', 'Case press|steelmill'),
      C('watches', 'Watch Works', 'electronics', 2, 'wrist watches|⌚|cyl|d6dde4|metal', 'Movement line|assembly'),
      S('sapphires', 'Sapphire Mine', 'gemmine', 'sapphires|🔷|gem|3a6fe0', 'watch glass|🔵|cyl|9fc8f5|glass', 'Glass cutter|gemcutter'),
      C('chronometers', 'Chronometer Atelier', 'jewelry', 2, 'luxury watches|🕰️|cyl|d4a72c|gold', 'Watchmaker bench|jeweler'),
    ] },
    { name: 'Designer Row', yards: [
      S('cashmere', 'Cashmere Ranch', 'farm', 'cashmere|🐐|rock|d9c8b0', 'cashmere cloth|🧣|box|c8b49a', 'Fine loom|cutter'),
      C('tailors', 'Tailor House', 'store', 2, 'suits|🤵|box|2b3550', 'Cutting table|workshop'),
      S('glassbeads', 'Bead Glassworks', 'glassworks', 'glass beads|🔮|rock|a0d0f0', 'sequins|✨|box|f0c84a|gold', 'Sequin punch|kiln'),
      C('gowns', 'Gown Atelier', 'jewelry', 2, 'evening gowns|👗|box|8e2f5a', 'Gown bench|jeweler'),
    ] },
    { name: 'The Grand Mall', yards: [
      S('goldthread', 'Gold Dust Mine', 'goldmine', 'gold dust|✨|rock|c9a227', 'gold thread|🪙|cyl|ffd23f|gold', 'Thread drawer|goldsmelter'),
      C('couture', 'Couture House', 'stagehall', 2, 'couture dresses|👑|box|f2e6d0', 'Couture line|stageline'),
      S('diamondmine', 'Diamond Mine', 'gemmine', 'rough diamonds|💎|gem|d6f0fa', 'cut diamonds|💠|gem|f0fbff', 'Diamond wheel|gemcutter'),
      C('flagship', 'Flagship Store', 'worldhub', 2, 'designer collections|🛍️|box|1d2a44|plastic|giftset', 'Showroom|payloadbay'),
    ] },
  ],
};
