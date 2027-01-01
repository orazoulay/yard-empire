// @ts-check
// The seventh world: Holiday Islands. Fifty-two yards in thirteen districts of four, from the arrival bay to the
// airport city. Written in the short form of js/data/worlds/kit.js; laid out by js/data/worlds.js. Data only.
import { yards } from './kit.js';
const { S, C } = yards('w7');

export const W7 = {
  id: 7, key: 'w7', name: 'Holiday Islands', icon: '🏝️', belt: 'global', tint: 0xd6f0ee,
  pitch: 'A chain of islands that sells good days: beaches, hotels, marinas and parks, cruise liners in the port and airliners over the lagoon.',
  districts: [
    { name: 'Arrival Bay', yards: [
      S('palmgrove', 'Palm Grove', 'sawmill', 'palm fronds|🌴|log|6f9a4a', 'beach umbrellas|⛱️|cyl|f0c84a', 'Thatch loom|saw|1.3|2'),
      C('beachhuts', 'Beach Hut Works', 'carpentry', 2, 'beach huts|🛖|box|d9a85a|wood', 'Hut bench|workshop'),
      S('coconuts', 'Coconut Grove', 'farm', 'coconuts|🥥|rock|7a5a3a', 'coconut water|🥥|cyl|f4f1ea|plastic|cell', 'Coconut tap|refinery'),
      C('cocktails', 'Cocktail Bar', 'bakery', 2, 'cocktails|🍹|cyl|f08a5a|glass', 'Shaker line|fuelmix'),
    ] },
    { name: 'Surf Coast', yards: [
      S('balsa', 'Balsa Forest', 'sawmill', 'balsa logs|🪵|log|d9c09a', 'surfboards|🏄|box|3aa0c8|plastic', 'Board shaper|saw'),
      C('surfkits', 'Surf Shack', 'store', 2, 'surf kits|🌊|box|2f7fd6|plastic|giftset', 'Kit counter|giftcounter'),
      S('neoprene', 'Rubber Wells', 'oilfield', 'raw rubber|🛢️|cyl|2b2f36|barrel|crude', 'wetsuits|🤿|box|2b3550|plastic', 'Suit press|oven'),
      C('divesets', 'Dive Shop', 'engineplant', 2, 'dive sets|🤿|cyl|f2b134|metal|cell', 'Tank line|generator'),
    ] },
    { name: 'Souvenir Lane', yards: [
      S('shellcove', 'Shell Cove', 'shipyard', 'shells|🐚|rock|f0d8c8', 'shell necklaces|📿|ring|f6e6d6|plastic', 'Shell drill|cutter'),
      C('souvenirs', 'Souvenir Shop', 'store', 2, 'souvenir boxes|🎁|box|e23d3d|plastic|giftset', 'Gift counter|giftcounter'),
      S('claybeach', 'Clay Beach', 'quarry', 'beach clay|🟤|rock|b8704a', 'pottery|🏺|cyl|c8703a|stone', 'Pottery kiln|kiln'),
      C('vases', 'Gift Gallery', 'jewelry', 2, 'painted vases|🏺|cyl|3a7bd5|stone', 'Painting bench|jeweler'),
    ] },
    { name: 'Hotel Row', yards: [
      S('linenfarm', 'Linen Farm', 'farm', 'cotton|☁️|rock|f4f1ea', 'bed linen|🛏️|box|fbfaf5', 'Linen loom|cutter'),
      C('roomsets', 'Hotel Supply', 'boxworks', 2, 'room sets|🏨|box|e6dcc8|plastic|giftset', 'Room packer|giftcounter'),
      S('soapnuts', 'Soap Nut Grove', 'sawmill', 'soap nuts|🌰|rock|8a6a3a', 'guest soap|🧼|box|d6f0e0', 'Soap press|oven'),
      C('spakits', 'Spa Works', 'chemical', 2, 'spa kits|💆|cyl|a8e0d0|plastic', 'Spa mixer|fuelmix'),
    ] },
    { name: 'Island Kitchen', yards: [
      S('pineapples', 'Pineapple Farm', 'farm', 'pineapples|🍍|rock|e0b030', 'fruit platters|🍉|cyl|f0c84a', 'Fruit slicer|cutter'),
      C('buffet', 'Buffet Kitchen', 'bakery', 2, 'buffet trays|🍱|box|e6e0d0|metal', 'Buffet oven|oven'),
      S('lobsterbay', 'Lobster Bay', 'shipyard', 'lobsters|🦞|rock|d9452f', 'seafood plates|🍤|cyl|f2a08a', 'Steam kettle|reactor'),
      C('galadinners', 'Resort Restaurant', 'store', 2, 'gala dinners|🍽️|box|f4ecd8|plastic|giftset', 'Chef line|robotline'),
    ] },
    { name: 'Adventure Park', yards: [
      S('ropewalk', 'Rope Walk', 'farm', 'hemp|🌿|cyl|8a9a5a', 'climbing rope|🪢|ring|e0652f|wood', 'Rope twister|mill'),
      C('ziplines', 'Zipline Works', 'steelworks', 2, 'zipline kits|🧗|box|c0c6cc|metal', 'Pulley forge|forge'),
      S('cedar', 'Cedar Forest', 'sawmill', 'cedar logs|🪵|log|a5653a', 'kayaks|🛶|box|e0452f|plastic', 'Hull shaper|saw'),
      C('rafting', 'Raft Works', 'autofactory', 2, 'rafting sets|🚣|box|f2b134|plastic', 'Raft line|carline'),
    ] },
    { name: 'Marina', yards: [
      S('sailcloth', 'Sailcloth Mill', 'farm', 'canvas flax|🌾|cyl|d6d0b8', 'sails|⛵|box|fbfaf5', 'Sail loom|cutter'),
      C('sailboats', 'Sailboat Yard', 'shipyard', 2, 'sailboats|⛵|box|f2f4f6|plastic', 'Boat slip|stageline'),
      S('teak', 'Teak Forest', 'sawmill', 'teak logs|🪵|log|8a5a2a', 'deck planks|🟫|box|b5742f|wood', 'Plank saw|saw'),
      C('yachts', 'Yacht Yard', 'shipyard', 3, 'yachts|🛥️|box|eef2f6|plastic', 'Yacht hall|stageline'),
    ] },
    { name: 'Theme Park', yards: [
      S('popcornfarm', 'Popcorn Farm', 'farm', 'popping corn|🌽|cyl|f2c744', 'popcorn|🍿|box|f6e6a0', 'Popper|oven'),
      C('parksnacks', 'Snack Stands', 'store', 2, 'park snacks|🌭|box|e23d3d|plastic|giftset', 'Snack counter|giftcounter'),
      S('trackmine', 'Track Ore Mine', 'ironmine', 'track ore|🪨|rock|6a5a52', 'coaster rails|🎢|cyl|e0452f|metal', 'Rail bender|steelmill'),
      C('coasters', 'Ride Works', 'autofactory', 2, 'coaster cars|🎠|box|3a7bd5|metal|car', 'Ride line|carline'),
    ] },
    { name: 'Festival Grounds', yards: [
      S('saltpetre', 'Saltpetre Pit', 'quarry', 'saltpetre|⚪|rock|e6e2d6', 'fireworks|🎆|cyl|c8342f', 'Rocket roller|mill'),
      C('shows', 'Show Works', 'fuelworks', 2, 'firework shows|🎇|box|1d2a44|plastic', 'Show rig|fuelmix'),
      S('drumwood', 'Drum Wood Forest', 'sawmill', 'drum wood|🪵|log|7a4a2a', 'drums|🥁|cyl|c8452f|wood', 'Drum lathe|workshop'),
      C('stages', 'Stage Works', 'stagehall', 2, 'festival stages|🎪|box|8e5bd6|metal', 'Stage rig|stageline'),
    ] },
    { name: 'Cruise Port', yards: [
      S('hullore', 'Hull Ore Mine', 'ironmine', 'hull ore|🪨|rock|5a6068', 'hull plates|▬|box|8a96a2|metal|steel', 'Plate mill|steelmill'),
      C('cabins', 'Cruise Yard', 'shipyard', 2, 'cruise cabins|🛳️|box|f2f4f6|plastic|container', 'Cabin line|stageline'),
      S('bellbrass', 'Bell Brass Mine', 'goldmine', 'bell ore|🪨|rock|a88a4a', 'ship bells|🔔|cyl|d4a72c|gold', 'Bell foundry|goldsmelter'),
      C('bridges', 'Liner Fittings', 'advtech', 2, 'bridge consoles|🧭|box|2c3e50|metal', 'Console line|assembly'),
    ] },
    { name: 'Sky Tours', yards: [
      S('balloonsilk', 'Silk Farm', 'farm', 'balloon silk|🎈|rock|f0c8d8', 'balloon envelopes|🎈|cyl|e0457a', 'Envelope sewer|cutter'),
      C('balloons', 'Balloon Works', 'aircraft', 2, 'hot air balloons|🎈|cyl|f08a1f', 'Burner line|engineline'),
      S('avgas', 'Light Crude Wells', 'oilfield', 'light crude|🛢️|cyl|3a3a40|barrel|crude', 'aviation fuel|⛽|cyl|f5a623|barrel|fuel', 'Jet refinery|refinery'),
      C('seaplanes', 'Seaplane Works', 'aircraft', 2, 'seaplanes|🛩️|box|f2f4f6|metal|airfreight', 'Seaplane hangar|testbed'),
    ] },
    { name: 'Luxury Atoll', yards: [
      S('blackpearls', 'Black Pearl Lagoon', 'gemmine', 'black pearls|⚫|gem|3a3d50', 'pearl sets|📿|ring|4a4f6a|metal', 'Pearl bench|jeweler'),
      C('villas', 'Villa Works', 'carpentry', 2, 'villa suites|🏡|box|f2e6d0|wood', 'Villa bench|workshop'),
      S('coralgarden', 'Coral Garden', 'gemmine', 'coral|🪸|gem|f06a5a', 'coral jewellery|💍|ring|f08a7a|gold', 'Coral cutter|gemcutter'),
      C('honeymoons', 'Honeymoon House', 'worldhub', 2, 'honeymoon packages|💝|box|e0457a|plastic|giftset', 'Package desk|giftcounter'),
    ] },
    { name: 'Airport City', yards: [
      S('basalt', 'Black Rock Quarry', 'quarry', 'basalt|🪨|rock|4a4f57', 'runway slabs|🛬|box|6a7078|stone', 'Slab saw|cutter'),
      C('gates', 'Terminal Works', 'stagehall', 2, 'terminal gates|🛂|box|9fc8e0|glass', 'Gate line|stageline'),
      S('jetalloy', 'Jet Alloy Mine', 'goldmine', 'jet alloy ore|🔷|rock|6f8ab0', 'jet blades|🌀|box|c8ced6|metal', 'Blade forge|testbed'),
      C('airliners', 'Airliner Works', 'aircargo', 2, 'airliners|✈️|box|f2f4f6|metal|airfreight', 'Final assembly|payloadbay'),
    ] },
  ],
};
