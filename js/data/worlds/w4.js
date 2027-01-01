// @ts-check
// The fourth world: Construction City. Fifty-two yards in thirteen districts of four, from the gravel pits to the
// skyline. Written in the short form of js/data/worlds/kit.js; laid out by js/data/worlds.js. Data only.
import { yards } from './kit.js';
const { S, C } = yards('w4');

export const W4 = {
  id: 4, key: 'w4', name: 'Construction City', icon: '🏗️', belt: 'city', tint: 0xe6e0d6,
  pitch: 'A city that is never finished: stone, timber, steel and glass become roads, homes and towers, one district after another.',
  districts: [
    { name: 'Gravel Pits', yards: [
      S('gravelpit', 'Gravel Pit', 'quarry', 'gravel|🪨|rock|9a9a94', 'crushed stone|⚫|box|8a8a86|stone|brick', 'Stone crusher|cutter|1.3|2'),
      C('asphalt', 'Asphalt Plant', 'oilfield', 2, 'asphalt|🛣️|box|2f3136|stone', 'Asphalt mixer|fuelmix'),
      S('limepit', 'Limestone Quarry', 'quarry', 'limestone|🪨|rock|d9d4c4', 'cement|🧱|box|b8b4aa||flour', 'Cement kiln|kiln'),
      C('blockworks', 'Block Works', 'forge', 2, 'concrete blocks|⬜|box|a8a8a4|stone|brick', 'Block press|cutter'),
    ] },
    { name: 'Timber Works', yards: [
      S('pineforest', 'Pine Forest', 'sawmill', 'pine logs|🌲|log|a5753a', 'timber beams|🪵|box|d9a85a|wood', 'Beam saw|saw'),
      C('trusses', 'Truss Shop', 'carpentry', 2, 'roof trusses|📐|box|c8964a|wood', 'Truss table|workshop'),
      S('bamboo', 'Bamboo Grove', 'sawmill', 'bamboo|🎋|log|8fae4a', 'scaffold poles|🥢|cyl|b8c46a|wood', 'Pole cutter|saw'),
      C('scaffolds', 'Scaffold Works', 'steelworks', 3, 'scaffolding|🪜|box|c0c6cc|metal', 'Clamp line|stageline'),
    ] },
    { name: 'Brick Lane', yards: [
      S('claypit', 'Red Clay Pit', 'quarry', 'red clay|🟤|rock|a8553a', 'roof tiles|🟥|box|b8452f|stone|brick', 'Tile kiln|kiln'),
      C('roofers', 'Roof Panel Works', 'forge', 2, 'roof panels|🏠|box|8e3a2a|stone', 'Panel press|cutter'),
      S('slatequarry', 'Slate Quarry', 'quarry', 'slate|◼️|rock|4a5058', 'paving slabs|⬛|box|5a6068|stone', 'Slab saw|cutter'),
      C('mosaics', 'Mosaic Studio', 'jewelry', 2, 'mosaic tiles|💠|box|3aa0c8|glass', 'Mosaic table|jeweler'),
    ] },
    { name: 'Steel Quarter', yards: [
      S('ironsands', 'Iron Sands', 'ironmine', 'iron sand|⚫|rock|4f4a48', 'rebar|➖|cyl|7a6a5f|metal', 'Rebar mill|steelmill'),
      C('frames', 'Frame Works', 'steelworks', 2, 'steel frames|🔲|box|6f7f8f|metal|steel', 'Frame welder|stageline'),
      S('zincmine', 'Zinc Mine', 'ironmine', 'zinc ore|🪨|rock|8f98a0', 'zinc sheets|◻️|box|c8d0d6|metal', 'Sheet roller|smelter'),
      C('gutters', 'Gutter Works', 'forge', 2, 'gutters|〰️|cyl|b0b8be|metal', 'Folding press|forge'),
    ] },
    { name: 'Glass Row', yards: [
      S('whitesands', 'White Sands', 'glassworks', 'white sand|⏳|rock|f0e8d0', 'window panes|🪟|box|bfe6f5|glass|glass', 'Float kiln|kiln'),
      C('windows', 'Window Works', 'electronics', 2, 'windows|🖼️|box|9fc8e0|glass', 'Glazing line|assembly'),
      S('gypsum', 'Gypsum Mine', 'quarry', 'gypsum|⚪|rock|ece8e0', 'plaster|🥣|box|f2efe8||flour', 'Plaster mill|mill'),
      C('drywall', 'Drywall Plant', 'chemical', 2, 'drywall|📄|box|e6e2d8', 'Board line|carline'),
    ] },
    { name: 'Pipe Yard', yards: [
      S('malachite', 'Malachite Mine', 'goldmine', 'malachite|🟢|rock|3a8f6a', 'copper pipes|🟠|cyl|d8824a|metal', 'Pipe drawer|goldsmelter'),
      C('plumbing', 'Plumbing Works', 'engineplant', 2, 'plumbing kits|🚰|box|c8703a|metal', 'Fitting line|engineline'),
      S('resinpit', 'Resin Works', 'oilfield', 'raw resin|🛢️|cyl|3a3a40|barrel|crude', 'plastic pipes|⚪|cyl|e8eef2|plastic', 'Extruder|refinery'),
      C('drains', 'Drain Works', 'chemical', 2, 'drain systems|🕳️|box|8d99a6|plastic', 'Moulding line|reactor'),
    ] },
    { name: 'Paint District', yards: [
      S('ochre', 'Ochre Pit', 'quarry', 'ochre|🟧|rock|c8823a', 'pigments|🎨|box|e0652f||flour', 'Pigment mill|mill'),
      C('paints', 'Paint Works', 'chemical', 2, 'paint cans|🪣|cyl|3a7bd5|metal|cell', 'Paint mixer|fuelmix'),
      S('flaxfield', 'Flax Fields', 'farm', 'flax|🌾|cyl|9ab0c8', 'varnish|🫙|cyl|b8823a|glass', 'Oil boiler|refinery'),
      C('finishes', 'Floor Finish Works', 'carpentry', 2, 'floor finish|✨|cyl|e0b84a|metal|cell', 'Finish line|generator'),
    ] },
    { name: 'Machine Park', yards: [
      S('scrapiron', 'Scrap Depot', 'rail', 'scrap iron|🔩|rock|6a6f76', 'gears|⚙️|ring|8d99a6|metal', 'Gear hobber|forge'),
      C('winches', 'Winch Works', 'engineplant', 2, 'winches|🧰|cyl|f2b134|metal|engine', 'Winch line|engineline'),
      S('chromemine', 'Chrome Mine', 'ironmine', 'chrome ore|🪨|rock|5f6a78', 'bearings|🔘|ring|d6dde4|metal', 'Bearing grinder|gemcutter'),
      C('cranehooks', 'Crane Works', 'steelworks', 2, 'crane hooks|🪝|box|f2b134|metal', 'Drop forge|steelmill'),
    ] },
    { name: 'Tower Works', yards: [
      S('granite', 'Granite Quarry', 'quarry', 'granite|🪨|rock|8a8f98', 'granite slabs|▫️|box|9aa0a8|stone', 'Wire saw|cutter'),
      C('cladding', 'Cladding Works', 'stagehall', 2, 'cladding panels|🏢|box|b8c0c8|stone', 'Polishing line|stageline'),
      S('alumine', 'Alumina Pit', 'quarry', 'alumina|🟤|rock|b0603a', 'window frames|🔳|box|cfd6dd|metal', 'Frame extruder|goldsmelter'),
      C('curtainwalls', 'Curtain Wall Works', 'advtech', 2, 'curtain walls|🌆|box|7fb8d6|glass|glass', 'Facade line|assembly'),
    ] },
    { name: 'Elevator Row', yards: [
      S('wirerope', 'Wire Rope Mill', 'rail', 'steel coil|🧵|rock|7a8088', 'wire rope|➰|ring|9aa4ae|metal', 'Rope strander|forge'),
      C('elevators', 'Elevator Works', 'autofactory', 2, 'elevator cars|🛗|box|c8ccd2|metal', 'Cabin line|carline'),
      S('rubbertrees', 'Rubber Trees', 'sawmill', 'rubber sap|🥛|cyl|f4f1ea|barrel', 'door seals|⚫|ring|2b2f36|plastic', 'Seal press|oven'),
      C('doors', 'Door Works', 'robotics', 2, 'revolving doors|🚪|cyl|9fc8e0|glass', 'Door line|robotline'),
    ] },
    { name: 'Garden Suburb', yards: [
      S('turffarm', 'Turf Farm', 'farm', 'turf|🌱|cyl|5fa04a', 'lawn rolls|🟩|cyl|4f9a3f', 'Turf cutter|cutter'),
      C('gardenkits', 'Garden Kit Works', 'boxworks', 2, 'garden kits|🧑‍🌾|box|6dbb4e|plastic|giftset', 'Kit packer|giftcounter'),
      S('nursery', 'Tree Nursery', 'sawmill', 'saplings|🌳|log|6b8a3a', 'street trees|🌲|cyl|3f8a3a', 'Root baller|workshop'),
      C('planters', 'Planter Works', 'carpentry', 2, 'planters|🪴|box|b5742f|wood', 'Planter bench|workshop'),
    ] },
    { name: 'Smart Homes', yards: [
      S('corkoaks', 'Cork Oaks', 'sawmill', 'cork bark|🟫|log|9a6a3a', 'insulation boards|🟨|box|c9a05a', 'Board press|oven'),
      C('wallpanels', 'Wall Panel Works', 'electronics', 2, 'wall panels|🧱|box|e6dcc8|plastic', 'Panel line|carline'),
      S('sandstone', 'Sandstone Quarry', 'quarry', 'sandstone|🟧|rock|d9b07a', 'hearth stones|🔥|box|c89a6a|stone|brick', 'Stone mason|cutter'),
      C('chimneys', 'Chimney Works', 'forge', 2, 'chimneys|🏭|cyl|a8553a|stone', 'Flue line|forge'),
    ] },
    { name: 'Skyline', yards: [
      S('marble', 'Marble Quarry', 'gemmine', 'marble|⚪|rock|eef0f2', 'marble tiles|◽|box|f4f6f8|stone', 'Marble saw|gemcutter'),
      C('columns', 'Column Works', 'jewelry', 2, 'marble columns|🏛️|cyl|f0f2f4|stone', 'Column lathe|jeweler'),
      S('titanmine', 'Rutile Mine', 'goldmine', 'rutile|🔷|rock|5f7fb0', 'spire sections|📡|cyl|aeb6c2|metal', 'Spire forge|testbed'),
      C('crowns', 'Tower Crown Works', 'payloadhall', 2, 'tower crowns|👑|box|d4a72c|gold', 'Crown hall|payloadbay'),
    ] },
  ],
};
