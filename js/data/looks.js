// What makes one yard look different from the next: the ground it stands on, the fence around it, what
// its workers wear, the colours of its shop, the belt of its machines and what stands along its fences. Looks only: nothing here is
// read by the rules. Every yard has an entry of its own; one that is missing falls back to its location.

/**
 * Ground kinds are drawn in js/textures.js (`ground`); `scale` is how many metres one tile of the picture covers.
 * `laid` marks a floor somebody laid (stone, tile, asphalt, concrete): feet scuff it, they do not tread a track into it.
 * `tint` is the colour of such a floor when the company lays it in every yard (Floor styles of the credits store); a
 * yard's own floor is in the yard's own colour (js/data/areas.js), as it always was.
 */
export const GROUNDS = {
  soil: { scale: 9 }, chips: { scale: 8 }, furrows: { scale: 7 }, gravel: { scale: 6 }, cobble: { scale: 5, laid: true, tint: 0xd9cdb8 }, flags: { scale: 6, laid: true, tint: 0xcfc8b6 },
  sand: { scale: 9 }, rock: { scale: 9 }, tile: { scale: 4, laid: true, tint: 0xe4e6ea }, asphalt: { scale: 8, laid: true, tint: 0x8a9099 }, concrete: { scale: 7, laid: true, tint: 0xb4b8bc },
};
/** Fence kinds are built in js/area.js. */
export const FENCES = ['rail', 'picket', 'stone', 'brick', 'iron', 'mesh', 'glass'];
/** Hats are built in js/characters.js. */
export const HATS = ['hard', 'straw', 'chef', 'miner', 'cap'];

/** What the people who are only there to be looked at wear: the shops' customers (js/customers.js) and the crowd of the Workers' Park (js/sim/park.js). */
export const PEOPLE = {
  shirt: [0x4f7fd6, 0xd6604f, 0x8e5bd6, 0xe0a52f, 0x3aa39a, 0xd94f8a], pants: [0x3b4654, 0x5a4a3a, 0x2f3d5c],
  skin: [0xf1c8a0, 0xe0ac7e, 0xc68a5c, 0x9c6a43], hair: [0x3b2a1e, 0x6b4a2b, 0x1f1a17, 0xb5803f, 0xd9d2c4],
};
/** The scenery's greens of leaves, and its neon: the city's edge (js/gfx/cityedge.js) and the Workers' Park (js/sim/park.js). */
export const LEAVES = [0x4f9a3f, 0x5aa845, 0x6dbb4e];
export const NEON = [0xff5fa2, 0x4fe3ff, 0xffd84a, 0x6dff9a, 0xff8a4a];

/**
 * What a trade wears. shirt: a few shades, so that two workers of one yard are not copies; apron and
 * vest are optional; helmet is the colour of the hat.
 */
export const OUTFITS = {
  lumber:    { hat: 'hard',  helmet: 0xffd23f, shirt: [0xc8452f, 0xb53b3b, 0xd2603a], pants: 0x3f4a66, vest: null },                  // checked red, no vest
  carpenter: { hat: 'cap',   helmet: 0x6b4a2b, shirt: [0xe8dcc0, 0xd9cdb0, 0xf0e6d0], pants: 0x5a4632, apron: 0x8b5a2b, vest: null },
  quarry:    { hat: 'miner', helmet: 0xf2f2f2, shirt: [0x8d959e, 0x7c8590, 0x9aa3ad], pants: 0x4a4f57, vest: 0xff8a1f },
  farmer:    { hat: 'straw', helmet: 0xe3c765, shirt: [0x5a8fd6, 0x4f7fc4, 0x6fa3e0], pants: 0x3f5a8f, vest: null },                  // blue overalls
  baker:     { hat: 'chef',  helmet: 0xffffff, shirt: [0xffffff, 0xf4f1ea, 0xf9f6f0], pants: 0x9aa3ad, apron: 0xf4f1ea, vest: null },
  glazier:   { hat: 'cap',   helmet: 0x2f7fd6, shirt: [0x58b6d9, 0x4aa6cc, 0x6cc4e3], pants: 0x3d4652, apron: 0x3d4652, vest: null },
  miner:     { hat: 'miner', helmet: 0xffd23f, shirt: [0x6f5a4f, 0x7a6558, 0x5f4d44], pants: 0x3b3430, vest: 0xff8a1f },
  smith:     { hat: 'cap',   helmet: 0x2b2f36, shirt: [0x4a4f57, 0x565c66, 0x3f444c], pants: 0x2b2f36, apron: 0x6b4226, vest: null },
  rigger:    { hat: 'hard',  helmet: 0xe0452f, shirt: [0x2f6fd6, 0x2a62bd, 0x3a7ce0], pants: 0x2b3a55, vest: 0xffd23f },
  jeweller:  { hat: 'cap',   helmet: 0x8e5bd6, shirt: [0xefe6f7, 0xe3d6f0, 0xf6effb], pants: 0x4a3f66, apron: 0x4a3f66, vest: null },
  plant:     { hat: 'hard',  helmet: 0xf2f2f2, shirt: [0xff8a1f, 0xf07a14, 0xff9a3a], pants: 0x3d4652, vest: 0xd7ff3f },               // high-visibility
  lab:       { hat: 'cap',   helmet: 0xf2f2f2, shirt: [0xf2f5f8, 0xe6ecf2, 0xffffff], pants: 0x9fb0c2, vest: null },
  assembly:  { hat: 'cap',   helmet: 0x1f6f94, shirt: [0x2f8f83, 0x2a8076, 0x38a094], pants: 0x23404a, vest: null },
  clerk:     { hat: 'cap',   helmet: 0x8e2f3a, shirt: [0xf4ecd8, 0xe9dfc6, 0xfbf5e6], pants: 0x2b2f36, apron: 0x8e2f3a, vest: null },
  // the Space Industry
  fueler:    { hat: 'hard',  helmet: 0xffffff, shirt: [0xeef1f4, 0xe2e7ec, 0xf6f8fa], pants: 0x5a6470, vest: 0xff6a2a },               // white coveralls, an orange vest
  tester:    { hat: 'hard',  helmet: 0xff8a2b, shirt: [0x5f6b78, 0x56616d, 0x6a7784], pants: 0x2b2f36, vest: 0xffd23f },               // fireproof grey
  stager:    { hat: 'cap',   helmet: 0x2b5fae, shirt: [0x2b5fae, 0x2556a0, 0x3368bd], pants: 0x1d2a44, vest: null },                   // navy and blue
  cleanroom: { hat: 'cap',   helmet: 0xffffff, shirt: [0xffffff, 0xf2f5f9, 0xe9eef4], pants: 0xf2f5f9, vest: null },                   // gowned in white from cap to boots
};

/** The paint of a shop: counter, counter top, sign board and the stripe on it. Its body (`stand` below) is painted in them. */
const SHOP = {
  red:    { counter: 0xd63a2f, top: 0xb52d24, board: 0xffd23f, stripe: 0xff8a1f },
  green:  { counter: 0x3a8f55, top: 0x2f7545, board: 0xf4ecd8, stripe: 0x2f7545 },
  blue:   { counter: 0x2f7fd6, top: 0x2566b0, board: 0xf2f5f8, stripe: 0x2566b0 },
  cream:  { counter: 0xe9dcc0, top: 0xb5803f, board: 0x8b4a24, stripe: 0xe9dcc0 },
  slate:  { counter: 0x4a4f57, top: 0x2b2f36, board: 0xffd23f, stripe: 0x2b2f36 },
  violet: { counter: 0x7a52c7, top: 0x5a3a9c, board: 0xefe6f7, stripe: 0x5a3a9c },
  teal:   { counter: 0x2f8f83, top: 0x23706a, board: 0xf2f5f8, stripe: 0x23706a },
  wine:   { counter: 0x8e2f3a, top: 0x6f2430, board: 0xf4ecd8, stripe: 0xd9b25a },
  // the Space Industry
  fuel:     { counter: 0xe05a2b, top: 0xb8461f, board: 0xf2f4f6, stripe: 0x2b2f36 },
  graphite: { counter: 0x3c434c, top: 0x2b2f36, board: 0xff8a2b, stripe: 0xff8a2b },
  rocket:   { counter: 0xf2f4f6, top: 0xc8452c, board: 0x1d2a44, stripe: 0xc8452c },
  navy:     { counter: 0x1d2a44, top: 0x14203a, board: 0xd4a72c, stripe: 0xd4a72c },
};

/** The conveyor of a machine: its frame, the surface of the belt and the chevrons on it. */
const BELT = {
  town:       { frame: 0x3aa7d8, surface: '#1e6f94', chevron: 'rgba(255,255,255,0.22)' },
  city:       { frame: 0x4a4f57, surface: '#23272e', chevron: 'rgba(255,200,40,0.55)' },
  metropolis: { frame: 0x2f8f83, surface: '#1c4f4a', chevron: 'rgba(255,255,255,0.3)' },
  region:     { frame: 0x35506b, surface: '#1f3346', chevron: 'rgba(242,182,48,0.55)' },
  global:     { frame: 0x1f5f8a, surface: '#163a52', chevron: 'rgba(31,158,138,0.6)' },
  space:      { frame: 0x3a4252, surface: '#22262d', chevron: 'rgba(240,104,58,0.62)' },
};

/**
 * The body of a shop: what its counter is built like. Each is a model in js/gfx/shops.js, painted in the yard's SHOP colours.
 * No two yards that share a fence have the same one (tests/shops.test.mjs).
 */
export const SHOP_BODY = ['post', 'stall', 'masonry', 'front', 'weigh', 'depot', 'showcase', 'dock', 'showroom'];

const BY_LOCATION = {
  town:       { ground: 'soil', fence: 'rail', outfit: 'lumber', shop: 'red', stand: 'post' },
  city:       { ground: 'asphalt', fence: 'mesh', outfit: 'plant', shop: 'slate', stand: 'dock' },
  metropolis: { ground: 'concrete', fence: 'glass', outfit: 'assembly', shop: 'teal', stand: 'showroom' },
  region:     { ground: 'concrete', fence: 'mesh', outfit: 'rigger', shop: 'blue', stand: 'dock' },
  global:     { ground: 'concrete', fence: 'mesh', outfit: 'rigger', shop: 'blue', stand: 'dock' },
  space:      { ground: 'concrete', fence: 'mesh', outfit: 'fueler', shop: 'rocket', stand: 'dock' },
};

const BY_YARD = {
  sawmill:     { ground: 'chips',    fence: 'rail',   outfit: 'lumber',    shop: 'red',      stand: 'post' },
  carpentry:   { ground: 'flags',    fence: 'rail',   outfit: 'carpenter', shop: 'cream',    stand: 'front' },
  quarry:      { ground: 'gravel',   fence: 'stone',  outfit: 'quarry',    shop: 'slate',    stand: 'masonry' },
  farm:        { ground: 'furrows',  fence: 'picket', outfit: 'farmer',    shop: 'green',    stand: 'stall' },
  bakery:      { ground: 'cobble',   fence: 'brick',  outfit: 'baker',     shop: 'cream',    stand: 'front' },
  glassworks:  { ground: 'sand',     fence: 'rail',   outfit: 'glazier',   shop: 'blue',     stand: 'stall' },
  ironmine:    { ground: 'rock',     fence: 'stone',  outfit: 'miner',     shop: 'slate',    stand: 'weigh' },
  forge:       { ground: 'flags',    fence: 'iron',   outfit: 'smith',     shop: 'slate',    stand: 'masonry' },
  oilfield:    { ground: 'sand',     fence: 'mesh',   outfit: 'rigger',    shop: 'red',      stand: 'depot' },
  goldmine:    { ground: 'rock',     fence: 'stone',  outfit: 'miner',     shop: 'cream',    stand: 'masonry' },
  jewelry:     { ground: 'tile',     fence: 'iron',   outfit: 'jeweller',  shop: 'violet',   stand: 'showcase' },
  gemmine:     { ground: 'gravel',   fence: 'stone',  outfit: 'miner',     shop: 'violet',   stand: 'weigh' },
  powerplant:  { ground: 'asphalt',  fence: 'mesh',   outfit: 'plant',     shop: 'slate',    stand: 'dock' },
  steelworks:  { ground: 'flags',    fence: 'mesh',   outfit: 'smith',     shop: 'red',      stand: 'weigh' },
  chemical:    { ground: 'concrete', fence: 'mesh',   outfit: 'lab',       shop: 'blue',     stand: 'depot' },
  electronics: { ground: 'tile',     fence: 'mesh',   outfit: 'lab',       shop: 'teal',     stand: 'dock' },
  engineplant: { ground: 'concrete', fence: 'glass',  outfit: 'assembly',  shop: 'teal',     stand: 'weigh' },
  autofactory: { ground: 'asphalt',  fence: 'glass',  outfit: 'assembly',  shop: 'blue',     stand: 'showroom' },
  robotics:    { ground: 'tile',     fence: 'glass',  outfit: 'lab',       shop: 'teal',     stand: 'showcase' },
  store:       { ground: 'flags',    fence: 'glass',  outfit: 'clerk',     shop: 'wine',     stand: 'showroom' },
  port:        { ground: 'cobble',   fence: 'iron',   outfit: 'plant',     shop: 'blue',     stand: 'dock' },      // no shop and no workers: a harbour all the same
  shipyard:    { ground: 'concrete', fence: 'mesh',   outfit: 'rigger',    shop: 'blue',     stand: 'depot' },       // slate made the depot a black slab on the pale concrete; the Aircraft Factory's is red
  advtech:     { ground: 'tile',     fence: 'glass',  outfit: 'lab',       shop: 'violet',   stand: 'showcase' },
  aircraft:    { ground: 'asphalt',  fence: 'mesh',   outfit: 'plant',     shop: 'red',      stand: 'showroom' },
  boxworks:    { ground: 'concrete', fence: 'mesh',   outfit: 'rigger',    shop: 'blue',     stand: 'dock' },
  rail:        { ground: 'gravel',   fence: 'iron',   outfit: 'smith',     shop: 'red',      stand: 'depot' },
  aircargo:    { ground: 'asphalt',  fence: 'mesh',   outfit: 'plant',     shop: 'slate',    stand: 'weigh' },
  worldhub:    { ground: 'tile',     fence: 'glass',  outfit: 'clerk',     shop: 'teal',     stand: 'showcase' },
  // The Space Industry: a fuel depot in orange, a test range in graphite, a white and red stage hall, a navy and gold clean hall
  fuelworks:   { ground: 'concrete', fence: 'iron',   outfit: 'fueler',    shop: 'fuel',     stand: 'depot' },
  enginetest:  { ground: 'gravel',   fence: 'mesh',   outfit: 'tester',    shop: 'graphite', stand: 'dock' },
  stagehall:   { ground: 'flags',    fence: 'glass',  outfit: 'stager',    shop: 'rocket',   stand: 'showroom' },
  payloadhall: { ground: 'tile',     fence: 'glass',  outfit: 'cleanroom', shop: 'navy',     stand: 'showcase' },
};

/**
 * What dresses a yard: the things along its fences and the marks on its floor. Looks only. The things are sized and
 * placed in js/sim/dressing.js and drawn in js/gfx/props.js, under the names used here.
 *   hero    the big pieces that say what the yard is: each is built once, at the back of the yard, if it fits
 *   trade   the things of its trade: each stands at least once where there is room, some twice
 *   filler  small things for the room that is left
 *   verge   what grows or lies at the foot of the fence (the town only)
 *   floor   how the gates and the floor are marked: 'boards', 'slabs', 'paint' (factory lines) or 'plaza'
 *   line    the colour of the painted lines of 'paint' and 'plaza'
 *   tints   colours for a thing that comes in several, when the yard has its own: { kind: [colours] }
 */
const GRASS = ['tuft', 'tuft', 'flower', 'tuft'], STONES = ['pebble', 'pebble', 'tuft'];
const DRESS_BY_LOCATION = {
  town:       { hero: [], trade: ['crates', 'barrels', 'sacks'], filler: ['crate', 'barrel', 'stump'], verge: GRASS, floor: 'boards' },
  city:       { hero: [], trade: ['pallet', 'barrels', 'floodlight', 'bollards', 'hazardsign'], filler: ['crate', 'cones', 'barrel'], floor: 'paint', line: 0xf2b630 },
  metropolis: { hero: [], trade: ['planter', 'bollardlights', 'planttree', 'bench'], filler: ['pallet', 'litterbin', 'planter'], floor: 'plaza', line: 0x2f8f83 },
  region:     { hero: [], trade: ['pallet', 'crates', 'floodlight', 'bollards', 'handtruck'], filler: ['crate', 'barrel', 'cones'], floor: 'paint', line: 0xf2b630 },
  global:     { hero: [], trade: ['pallet', 'crates', 'floodlight', 'bollards', 'forklift'], filler: ['crate', 'barrel', 'cones'], floor: 'paint', line: 0x1f9e8a },
  space:      { hero: [], trade: ['gascyl', 'pallet', 'floodlight', 'bollards', 'hazardsign'], filler: ['crate', 'cones', 'bollards'], floor: 'paint', line: 0xe05a2b },
};
const DRESS = {
  sawmill:     { hero: ['timbershed'], trade: ['logdeck', 'sawhorse', 'plankstack', 'pennant', 'firewood', 'stumpaxe'], filler: ['stump', 'crates', 'barrel', 'toolrack', 'lantern'], verge: GRASS, floor: 'boards' },
  carpentry:   { hero: ['toolshed'], trade: ['workbench', 'timberrack', 'chairframes', 'plankstack', 'sawhorse'], filler: ['crates', 'barrel', 'stump', 'toolrack'], verge: GRASS, floor: 'boards' },
  quarry:      { hero: ['hoist'], trade: ['stoneblocks', 'wheelbarrow', 'lantern', 'brickpallet', 'toolrack', 'rocks'], filler: ['rocks', 'crate', 'barrel', 'stoneblocks'], verge: STONES, floor: 'slabs' },
  farm:        { hero: ['windpump'], trade: ['haybales', 'scarecrow', 'trough', 'lantern', 'vegcrates', 'churns', 'wheelbarrow'], filler: ['sacks', 'barrel', 'haybales', 'crate'], verge: ['tuft', 'flower', 'flower'], floor: 'boards' },
  bakery:      { hero: ['breadcart'], trade: ['cafetable', 'breadcrates', 'lantern', 'flowerbox', 'sacks', 'firewood', 'churns'], filler: ['barrel', 'crates', 'flowerbox', 'sacks'], verge: ['flower', 'tuft'], floor: 'slabs' },
  glassworks:  { hero: ['sandsilo'], trade: ['glassrack', 'sandheap', 'lantern', 'carboys', 'wheelbarrow', 'crates'], filler: ['barrel', 'crate', 'sandheap', 'carboys'], verge: ['tuft', 'pebble'], floor: 'boards' },
  ironmine:    { hero: ['minecart'], trade: ['pitprops', 'oreheap', 'lantern', 'toolrack', 'barrels'], filler: ['rocks', 'crate', 'lantern', 'pitprops'], verge: STONES, floor: 'slabs' },
  forge:       { hero: ['hearth'], trade: ['anvil', 'coalbin', 'barrack', 'quenchtub', 'toolrack'], filler: ['barrel', 'crates', 'anvil', 'coalbin'], verge: ['pebble'], floor: 'slabs' },
  oilfield:    { hero: ['bullettank'], trade: ['pipestack', 'valvetree', 'drumrack', 'windsock', 'floodlight', 'hazardsign'], filler: ['barrels', 'barrel', 'cones', 'pipestack'], verge: ['pebble', 'tuft'], floor: 'slabs',
                 tints: { barrel: [0x2e3238, 0xe0452f, 0x2e3238], barrels: [0x2e3238, 0xe0452f], drumrack: [0xe0452f, 0x2e3238] } },
  goldmine:    { hero: ['sluice'], trade: ['minecart', 'strongboxes', 'goldpans', 'lantern', 'pitprops'], filler: ['rocks', 'sacks', 'barrel', 'strongboxes'], verge: STONES, floor: 'slabs',
                 tints: { minecart: [0xd9b23c], oreheap: [0xd9b23c] } },
  jewelry:     { hero: ['gempost'], trade: ['displaycase', 'velvetrope', 'safe', 'topiary', 'bench', 'lampglobe'], filler: ['topiary', 'flowerbox', 'litterbin', 'displaycase'], verge: ['flower'], floor: 'slabs' },
  gemmine:     { hero: ['crystals'], trade: ['minecart', 'lantern', 'oreheap', 'crystals', 'crates'], filler: ['rocks', 'barrel', 'lantern', 'rocks'], verge: STONES, floor: 'slabs',
                 tints: { minecart: [0xb9a6ff], oreheap: [0x8f7fd6] } },
  powerplant:  { hero: ['transformer'], trade: ['switchgear', 'cabledrums', 'cellrack', 'pylon', 'floodlight', 'hazardsign', 'bollards'], filler: ['barrels', 'cones', 'pallet', 'cabledrums'], floor: 'paint', line: 0xf2b630,
                 tints: { barrels: [0xd94a36, 0xe0a52f] } },
  steelworks:  { hero: ['gantry', 'ventshed'], trade: ['coils', 'beams', 'slagbin', 'gascyl', 'floodlight', 'bollards'], filler: ['pallet', 'barrel', 'cones', 'beams'], floor: 'paint', line: 0xf2b630 },
  chemical:    { hero: ['tankfarm', 'piperack'], trade: ['totes', 'drumpallet', 'shower', 'windsock', 'floodlight', 'hazardsign'], filler: ['barrels', 'cones', 'bollards', 'totes'], floor: 'paint', line: 0xf2b630,
                 tints: { barrels: [0x3f7fc4, 0x4c9a5a] } },
  electronics: { hero: ['dishmast'], trade: ['servers', 'solar', 'acunit', 'partsbins', 'floodlight', 'handtruck', 'pallet'], filler: ['pallet', 'crate', 'bollards', 'cones'], floor: 'paint', line: 0xf2b630,
                 tints: { pallet: [0x3f7fc4, 0x8fa9c2, 0x2f6fd6], crate: [0x3f7fc4, 0x8fa9c2] } },
  engineplant: { hero: ['neongear'], trade: ['forklift', 'enginestand', 'toolchest', 'planter', 'bollardlights', 'planttree'], filler: ['pallet', 'planter', 'cones', 'litterbin'], floor: 'plaza', line: 0x2f8f83 },
  autofactory: { hero: ['neoncar'], trade: ['carbody', 'tyres', 'panelrack', 'chargepost', 'planter', 'cones'], filler: ['tyres', 'planter', 'bollardlights', 'planttree'], floor: 'plaza', line: 0x2f7fd6 },
  robotics:    { hero: ['neonbot'], trade: ['chargedock', 'dronepad', 'armcrate', 'servers', 'planter', 'bollardlights'], filler: ['planter', 'planttree', 'partsbins', 'litterbin'], floor: 'plaza', line: 0x25b8c9 },
  store:       { hero: ['kiosk'], trade: ['showcase', 'giftstack', 'bunting', 'bench', 'balloons', 'planttree', 'lampglobe'], filler: ['planter', 'litterbin', 'bench', 'giftstack', 'flowerbox'], floor: 'plaza', line: 0xc9a24a },
  // no big piece at the back: the Port's north fence runs under the Department Store's counter, and a tank or a mast
  // there read as the Store's own. Cargo along the fences instead, and the quay's crane is the Port's landmark.
  port:        { hero: [], trade: ['crates', 'pallet', 'barrels', 'drumrack', 'bollards', 'handtruck', 'forklift', 'floodlight'], filler: ['crate', 'barrel', 'pallet', 'crates'], floor: 'paint', line: 0xf2b630 },
  shipyard:    { hero: ['gantry'], trade: ['beams', 'coils', 'gascyl', 'cabledrums', 'toolchest', 'floodlight'], filler: ['pallet', 'barrel', 'cones', 'beams'], floor: 'paint', line: 0xf2b630 },
  advtech:     { hero: ['ventshed'], trade: ['servers', 'acunit', 'partsbins', 'solar', 'handtruck', 'lampglobe'], filler: ['pallet', 'crate', 'bollards', 'cones'], floor: 'paint', line: 0x25b8c9 },
  aircraft:    { hero: ['tankfarm', 'windsock'], trade: ['tyres', 'panelrack', 'toolchest', 'forklift', 'chargepost', 'floodlight'], filler: ['pallet', 'cones', 'bollards', 'barrels'], floor: 'paint', line: 0xf2b630 },
  // Global Logistics: steel boxes, rails, an apron and a hall of the world's goods
  boxworks:    { hero: ['gantry', 'pylon'], trade: ['beams', 'coils', 'pallet', 'forklift', 'floodlight'], filler: ['crate', 'cones', 'bollards'], floor: 'paint', line: 0x2f7fbf },
  rail:        { hero: ['piperack'], trade: ['cabledrums', 'pipestack', 'beams', 'handtruck', 'floodlight'], filler: ['pallet', 'crate', 'cones'], floor: 'paint', line: 0xd9822b },
  aircargo:    { hero: ['windsock', 'dishmast'], trade: ['totes', 'forklift', 'pallet', 'chargepost', 'floodlight'], filler: ['crate', 'cones', 'bollards'], floor: 'paint', line: 0xe0a020 },
  worldhub:    { hero: ['ventshed', 'dishmast'], trade: ['servers', 'partsbins', 'totes', 'solar', 'lampglobe'], filler: ['pallet', 'crate', 'bollards'], floor: 'paint', line: 0x1f9e8a },
  // The Space Industry: cold tanks and drums of fuel, a test range with engines on stands, a stage hall, a clean hall with its dish
  fuelworks:   { hero: ['tankfarm', 'bullettank'], trade: ['gascyl', 'drumrack', 'valvetree', 'shower', 'hazardsign', 'floodlight', 'windsock'], filler: ['barrels', 'cones', 'bollards'], floor: 'paint', line: 0xe05a2b,
                 tints: { barrel: [0xe05a2b, 0xf2f4f6], barrels: [0xe05a2b, 0xf2f4f6], drumrack: [0xf2f4f6, 0xe05a2b] } },
  enginetest:  { hero: ['gantry', 'transformer'], trade: ['enginestand', 'pipestack', 'gascyl', 'toolchest', 'hazardsign', 'floodlight'], filler: ['cones', 'barrel', 'pallet'], floor: 'paint', line: 0xff8a2b,
                 tints: { barrel: [0xff8a2b, 0x3c434c], pallet: [0x3c434c, 0xff8a2b] } },
  stagehall:   { hero: ['ventshed'], trade: ['beams', 'panelrack', 'forklift', 'cabledrums', 'toolchest', 'chargepost'], filler: ['pallet', 'crate', 'bollards'], floor: 'paint', line: 0x2b5fae,
                 tints: { pallet: [0x2b5fae, 0xf2f4f6], crate: [0x2b5fae, 0xc8452c] } },
  payloadhall: { hero: ['dishmast', 'ventshed'], trade: ['servers', 'acunit', 'partsbins', 'solar', 'shower', 'lampglobe'], filler: ['crate', 'bollardlights', 'cones'], floor: 'plaza', line: 0xd4a72c,
                 tints: { crate: [0x1d2a44, 0xd4a72c] } },
};

/**
 * The look of a yard.
 * @param area  { id, location }
 * @returns {{ ground: string, scale: number, fence: string, outfit: object, shop: object, shopBody: string, belt: object, dress: object }}
 */
export function lookOf(area) {
  const location = BY_LOCATION[area?.location] ? area.location : 'town';
  // A yard of a later world is dressed like a yard of the first (`like`), with a shop body and a belt of its own (js/data/worlds.js).
  const kit = BY_YARD[area?.id] ? area.id : area?.like;
  const pick = BY_YARD[kit] || BY_LOCATION[location];
  return {
    ground: pick.ground, scale: GROUNDS[pick.ground].scale, fence: pick.fence,
    outfit: OUTFITS[pick.outfit], outfitName: pick.outfit, shop: SHOP[pick.shop], shopName: pick.shop, shopBody: SHOP_BODY.includes(area?.stand) ? area.stand : pick.stand,
    belt: BELT[area?.belt] || BELT[location],
    dress: DRESS[kit] || DRESS_BY_LOCATION[location],
  };
}

/** What worker number `n` of a yard wears: the trade's outfit, in one of its shades. */
export function outfitFor(area, n = 0) {
  const o = lookOf(area).outfit;
  return { hat: o.hat, helmet: o.helmet, shirt: o.shirt[n % o.shirt.length], pants: o.pants, vest: o.vest ?? null, apron: o.apron ?? null };
}

// ------------------------------------------------------------------------------------------ the store's looks
/**
 * The belts and frames the credits store sells (Machine skins): the conveyor of every machine in one finish. Like
 * BELT above, with what makes a frame gold, chrome or neon: how metallic and how smooth it is, and for neon the colour
 * it glows in, a little by day and brighter after dark. The machine itself is not touched: what it is stays plain to see.
 */
export const SKINS = {
  gold:   { frame: 0xffc933, surface: '#d6a11e', chevron: 'rgba(255,247,205,0.95)', metalness: 0.5, roughness: 0.28, shine: 0.9 },
  chrome: { frame: 0xe6ecf2, surface: '#c3ccd6', chevron: 'rgba(44,56,70,0.8)', metalness: 0.75, roughness: 0.12, shine: 1.2 },
  neon:   { frame: 0x232838, surface: '#0d1017', chevron: 'rgba(70,255,222,1)', metalness: 0.4, roughness: 0.4, shine: 0.6, glow: 0x3cffd6 },
};

/**
 * What the choices of the store's looks are, by what the item does (tools/credits/catalog.json, "does"). The catalog
 * names and prices them; what each one looks or sounds like is in the game, under these ids. The catalog's check
 * refuses a choice that is not listed here, so nothing can be sold that the game cannot show. `null`: any id, because
 * the catalog itself carries what the choice is (its colours).
 */
export const STORE_LOOKS = {
  emblem: { '': ['star', 'gear', 'tree', 'hammer', 'bolt', 'gem'], colour: null },   // drawn in js/gfx/emblem.js
  pets: { '': ['cat', 'robodog', 'parrot'] },                                       // built in js/pets.js
  hat: { '': ['crown', 'cowboy', 'tophat'] },                                       // built in js/characters.js
  uniform: { '': null },                                                            // four colours a set, in the catalog
  truck_paint: { '': null },                                                        // one colour a paint, in the catalog
  skin: { '': Object.keys(SKINS) },
  floor: { '': Object.keys(GROUNDS).filter(id => GROUNDS[id].laid && GROUNDS[id].tint > 0) },   // the floors that are laid, each in a colour of its own
  shop: { '': SHOP_BODY },
  sale_fx: { '': ['confetti', 'fireworks', 'coins'] },                              // js/game/looks.js
  body: { '': ['robot', 'bear', 'alien'] },                                         // built in js/characters.js
  sky: { '': ['day', 'sunset', 'night', 'snow'] },                                  // js/sky.js
  decor: { '': ['fountain', 'statue', 'flags'] },                                   // built in js/gfx/decor.js
  music: { '': ['sunny', 'night', 'waltz'] },                                       // js/audio.js
};
/** The colours a choice of the catalog must carry, by what the item does and the set the choice belongs to. */
export const LOOK_COLOURS = { uniform: { '': ['shirt', 'pants', 'helmet', 'vest'] }, truck_paint: { '': ['paint'] }, emblem: { colour: ['colour'] } };

/**
 * The company's emblems, each one filled shape in a box of 24 by 24 (the path of an SVG): drawn white on the company's
 * colour, on the flag in every yard and on the trucks (js/gfx/emblem.js) and in the header of the Headquarters.
 */
export const EMBLEMS = {
  star: 'M12 2.6l2.85 6.05 6.55.85-4.8 4.6 1.2 6.6L12 17.45 6.2 20.7l1.2-6.6-4.8-4.6 6.55-.85z',
  gear: 'M10.3 2.5h3.4l.5 2.6 1.7.7 2.2-1.5 2.4 2.4-1.5 2.2.7 1.7 2.6.5v3.4l-2.6.5-.7 1.7 1.5 2.2-2.4 2.4-2.2-1.5-1.7.7-.5 2.6h-3.4l-.5-2.6-1.7-.7-2.2 1.5-2.4-2.4 1.5-2.2-.7-1.7-2.6-.5v-3.4l2.6-.5.7-1.7-1.5-2.2 2.4-2.4 2.2 1.5 1.7-.7zM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z',
  tree: 'M12 2.2l4.6 6h-2.4l4.3 5.6h-2.7l4.2 5.4h-6.3v2.6h-3.4v-2.6H4l4.2-5.4H5.5l4.3-5.6H7.4z',
  hammer: 'M4 4.2h11.2l4.3 2.9-4.3 2.9H13.6v11.6h-3.4V10H4z',
  bolt: 'M13.8 2.2L5.2 13.4h5.3L9.2 21.8l9.6-12h-5.6z',
  gem: 'M7.2 4h9.6l4.7 5.6L12 21 2.5 9.6z',
};
