// @ts-check
// The ninth world: Frozen North. Fifty-two yards in thirteen districts of four, from the ice harbour to the deep
// bore. Written in the short form of js/data/worlds/kit.js; laid out by js/data/worlds.js. Data only.
import { yards } from './kit.js';
const { S, C } = yards('w9');

export const W9 = {
  id: 9, key: 'w9', name: 'Frozen North', icon: '❄️', belt: 'region', tint: 0xe8f2fa,
  pitch: 'Ice, wind and what lies under them: deep mines, gas fields and diamond pipes, kept alive by icebreakers and a bore to the heat below.',
  districts: [
    { name: 'Ice Harbour', yards: [
      S('icefishing', 'Ice Fishing Camp', 'shipyard', 'arctic cod|🐟|rock|9fb8c8', 'smoked fish|🐠|box|c8823a', 'Smokehouse|oven|1.3|2'),
      C('rations', 'Provision Works', 'boxworks', 2, 'ration packs|🥫|box|6a7a5a|plastic|giftset', 'Ration packer|giftcounter'),
      S('kelpbeds', 'Kelp Beds', 'farm', 'kelp|🌿|cyl|3f7a5a', 'kelp cakes|🟢|box|5a8a4a', 'Kelp press|mill'),
      C('stew', 'Stew Kitchen', 'bakery', 2, 'hot stew|🍲|cyl|b0603a|metal', 'Stew kettle|reactor'),
    ] },
    { name: 'Timber Line', yards: [
      S('spruce', 'Spruce Forest', 'sawmill', 'spruce logs|🌲|log|8a6a3a', 'cabin logs|🪵|box|b98a4e|wood', 'Log planer|saw'),
      C('cabins', 'Cabin Works', 'carpentry', 2, 'cabin kits|🏠|box|9c6b3c|wood', 'Cabin bench|workshop'),
      S('birch', 'Birch Stand', 'sawmill', 'birch logs|🪵|log|e6dcc8', 'sled runners|〰️|box|d9c8a0|wood', 'Steam bender|saw'),
      C('sleds', 'Sled Works', 'carpentry', 2, 'sleds|🛷|box|c8452f|wood', 'Sled bench|workshop'),
    ] },
    { name: 'Wool Camp', yards: [
      S('muskox', 'Musk Ox Ranch', 'farm', 'musk ox wool|🐂|rock|6b5a4a', 'thermal cloth|🧶|box|8a7a6a', 'Thermal loom|cutter'),
      C('parkas', 'Parka Works', 'boxworks', 2, 'parkas|🧥|box|e0652f', 'Parka line|carline'),
      S('downfarm', 'Down Farm', 'farm', 'goose down|🪶|rock|f6f3ea', 'down filling|☁️|box|fbfaf5', 'Down sorter|mill'),
      C('sleepingbags', 'Sleeping Bag Works', 'store', 2, 'sleeping bags|🛌|cyl|3a7bd5', 'Quilting line|engineline'),
    ] },
    { name: 'Coal Seam', yards: [
      S('coalmine', 'Coal Mine', 'ironmine', 'coal|⚫|rock|2b2d33', 'coke|◼️|box|3d4048|stone', 'Coke oven|oven'),
      C('stoves', 'Stove Works', 'forge', 2, 'iron stoves|🔥|box|3a3d44|metal', 'Stove forge|forge'),
      S('peatbog', 'Peat Bog', 'farm', 'peat|🟫|rock|5a4030', 'peat bricks|🧱|box|6b4a32||brick', 'Brick press|cutter'),
      C('heatcells', 'Heat Plant', 'powerplant', 2, 'heat cells|♨️|cyl|e0652f|metal|cell', 'Heat packer|generator'),
    ] },
    { name: 'Deep Iron', yards: [
      S('deepiron', 'Deep Iron Mine', 'ironmine', 'deep ore|🪨|rock|5a4a48', 'iron billets|▬|box|7a8088|metal|bar', 'Deep smelter|smelter'),
      C('drillbits', 'Drill Works', 'forge', 2, 'drill bits|🔩|cyl|9aa4ae|metal|tool', 'Bit forge|forge'),
      S('tungsten', 'Tungsten Mine', 'ironmine', 'tungsten ore|🪨|rock|6a7078', 'tungsten rods|➖|cyl|8a9098|metal', 'Rod sinter|steelmill'),
      C('borers', 'Bore Works', 'engineplant', 2, 'tunnel borers|🚇|cyl|f2b134|metal|engine', 'Borer line|engineline'),
    ] },
    { name: 'Gas Fields', yards: [
      S('gaswells', 'Gas Wells', 'oilfield', 'natural gas|💨|cyl|c8d6e0|barrel', 'gas tanks|🛢️|cyl|f2f4f6|metal|cell', 'Gas chiller|refinery'),
      C('gasmodules', 'Gas Terminal', 'chemical', 2, 'gas modules|🏗️|box|d9dde2|metal|container', 'Module line|stageline'),
      S('condensate', 'Condensate Wells', 'oilfield', 'condensate|🛢️|cyl|3a3a40|barrel|crude', 'arctic diesel|⛽|cyl|4a90d0|barrel|fuel', 'Winter refinery|refinery'),
      C('generators', 'Generator Works', 'powerplant', 2, 'polar generators|🔌|box|3d4652|metal|engine', 'Generator line|generator'),
    ] },
    { name: 'Nickel Ridge', yards: [
      S('nickelmine', 'Arctic Nickel Mine', 'ironmine', 'nickel ore|🪨|rock|7a8a80', 'nickel plates|▫️|box|b8c0b8|metal|steel', 'Plate smelter|smelter'),
      C('icehulls', 'Hull Works', 'steelworks', 2, 'ice hulls|🚢|box|c8452f|metal|steel', 'Hull press|steelmill'),
      S('palladium', 'Palladium Mine', 'goldmine', 'palladium ore|🪨|rock|9aa0a8', 'catalysts|🕸️|cyl|d6dde4|metal', 'Catalyst kiln|goldsmelter'),
      C('exhausts', 'Exhaust Works', 'engineplant', 2, 'clean exhausts|🌫️|cyl|8a96a2|metal|engine', 'Exhaust line|engineline'),
    ] },
    { name: 'Ice Road', yards: [
      S('coldrubber', 'Rubber Depot', 'rail', 'cold rubber|⚫|rock|2b2f36', 'snow tyres|🛞|ring|2b2f36|plastic', 'Tyre press|oven'),
      C('icetrucks', 'Truck Works', 'autofactory', 2, 'ice trucks|🚚|box|e0652f|metal|car', 'Truck line|carline'),
      S('tracksteel', 'Track Steel Mine', 'ironmine', 'track ore|🪨|rock|5f6670', 'snow tracks|⛓️|box|5a606a|metal', 'Track forge|forge'),
      C('snowcats', 'Snowcat Works', 'autofactory', 2, 'snowcats|🚜|box|f2b134|metal|car', 'Snowcat line|carline'),
    ] },
    { name: 'Diamond Pipe', yards: [
      S('kimberlite', 'Diamond Pipe', 'gemmine', 'kimberlite|💎|gem|a0c8e0', 'industrial diamonds|💠|gem|d6f0fa', 'Diamond sorter|gemcutter'),
      C('blades', 'Diamond Blade Works', 'forge', 2, 'diamond blades|⚙️|ring|c8d0d8|metal', 'Blade press|forge'),
      S('garnets', 'Garnet Mine', 'gemmine', 'garnets|🔴|gem|a82a3a', 'abrasives|🟥|box|b84a4a||flour', 'Grit mill|mill'),
      C('polishers', 'Polisher Works', 'jewelry', 2, 'polishing wheels|🔘|cyl|e6dcc8', 'Wheel bench|jeweler'),
    ] },
    { name: 'Icebreaker Yard', yards: [
      S('plateore', 'Plate Ore Mine', 'ironmine', 'plate ore|🪨|rock|4a5058', 'armour plate|▬|box|6f7f8f|metal|steel', 'Armour mill|steelmill'),
      C('bows', 'Icebreaker Yard', 'shipyard', 2, 'icebreaker bows|🚢|box|c8342f|metal', 'Bow slip|stageline'),
      S('uranium', 'Uranium Mine', 'goldmine', 'uranium ore|🟡|rock|8a9a3a', 'reactor rods|🟢|cyl|7fd66a|metal|cell', 'Rod press|goldsmelter'),
      C('shipreactors', 'Ship Reactor Works', 'fuelworks', 2, 'ship reactors|☢️|cyl|e8eef2|metal', 'Reactor hall|reactor'),
    ] },
    { name: 'Research Station', yards: [
      S('icecores', 'Ice Core Site', 'gemmine', 'ice cores|🧊|gem|bfe6f5', 'climate samples|🧪|cyl|9fd0e6|glass', 'Core saw|gemcutter'),
      C('datadrives', 'Lab Station', 'advtech', 2, 'data drives|💽|box|2c3e50|metal', 'Lab line|assembly'),
      S('auroraglass', 'Aurora Glassworks', 'glassworks', 'aurora sand|🌌|rock|a0e0c8', 'sky lenses|🔭|cyl|9fe0d0|glass', 'Lens kiln|kiln'),
      C('telescopes', 'Observatory Works', 'stagehall', 2, 'telescopes|🔭|cyl|f2f4f6|metal', 'Telescope hall|stageline'),
    ] },
    { name: 'Polar Port', yards: [
      S('krill', 'Krill Fleet', 'shipyard', 'krill|🦐|rock|f08a7a', 'krill oil|🫙|cyl|e0452f|glass', 'Oil press|refinery'),
      C('polarcapsules', 'Polar Pharma', 'chemical', 2, 'polar capsules|💊|cyl|c8343f|plastic|cell', 'Capsule line|fuelmix'),
      S('glacier', 'Glacier Springs', 'quarry', 'glacier ice|🧊|rock|d6f0fa', 'glacier water|💧|cyl|bfe6f5|glass', 'Melt plant|generator'),
      C('premiumwater', 'Bottling Hall', 'worldhub', 2, 'premium water|🍶|cyl|9fd6f0|glass', 'Bottling line|robotline'),
    ] },
    { name: 'The Deep Bore', yards: [
      S('mantle', 'Mantle Shaft', 'goldmine', 'mantle rock|🌋|rock|8a3a2a', 'rare metals|🥇|box|c9a227|gold|gold', 'Deep furnace|goldsmelter'),
      C('superalloys', 'Alloy Hall', 'steelworks', 2, 'super alloys|🔶|box|e0a04a|metal|steel', 'Alloy mill|steelmill'),
      S('steambore', 'Geothermal Bore', 'oilfield', 'deep steam|♨️|cyl|f0e0d0|barrel', 'steam cores|🔥|cyl|e0652f|metal|cell', 'Core press|testbed'),
      C('polarplants', 'Polar Power Hall', 'payloadhall', 2, 'polar power plants|🏭|box|f2f4f6|metal', 'Power hall|payloadbay'),
    ] },
  ],
};
