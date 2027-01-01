// @ts-check
// The fifth world: Health District. Fifty-two yards in thirteen districts of four, from the herb gardens to the
// research park. Written in the short form of js/data/worlds/kit.js; laid out by js/data/worlds.js. Data only.
import { yards } from './kit.js';
const { S, C } = yards('w5');

export const W5 = {
  id: 5, key: 'w5', name: 'Health District', icon: '⚕️', belt: 'metropolis', tint: 0xe2f1f4,
  pitch: 'A district that keeps the world well: herbs and bandages first, then medicines, instruments and scanners, up to the robots of the research park.',
  districts: [
    { name: 'Herb Gardens', yards: [
      S('herbgarden', 'Herb Garden', 'farm', 'medicinal herbs|🌿|cyl|5f9a4a', 'herb extract|🧪|cyl|7ab04a|glass', 'Herb press|mill|1.3|2'),
      C('remedies', 'Remedy House', 'bakery', 2, 'herbal remedies|🍵|box|a8c46a', 'Remedy bench|workshop'),
      S('aloefarm', 'Aloe Farm', 'farm', 'aloe leaves|🪴|cyl|4fa06a', 'aloe gel|💚|cyl|8fd6a0|plastic', 'Gel press|refinery'),
      C('ointments', 'Ointment Works', 'chemical', 2, 'ointments|🧴|cyl|f2efe8|plastic', 'Ointment mixer|fuelmix'),
    ] },
    { name: 'Clean Cotton', yards: [
      S('cottonfield', 'Cotton Field', 'farm', 'raw cotton|☁️|rock|f4f1ea', 'cotton gauze|🩹|box|fbfaf5', 'Gauze loom|cutter'),
      C('bandages', 'Bandage Works', 'boxworks', 2, 'bandages|🩹|cyl|f4ecd8', 'Roll winder|mill'),
      S('latexgrove', 'Latex Grove', 'sawmill', 'latex sap|🥛|cyl|f4f1ea|barrel', 'medical gloves|🧤|box|6fb8e8|plastic', 'Glove dipper|oven'),
      C('firstaid', 'First Aid Works', 'store', 2, 'first aid kits|⛑️|box|e23d3d|plastic|giftset', 'Kit packer|giftcounter'),
    ] },
    { name: 'Glass Labs', yards: [
      S('quartzpit', 'Quartz Sands', 'glassworks', 'quartz sand|⏳|rock|efe6d0', 'test tubes|🧪|cyl|bfe6f5|glass', 'Tube drawer|kiln'),
      C('labglass', 'Lab Glass Works', 'electronics', 2, 'lab kits|🔬|box|9fd0e6|glass', 'Lab line|assembly'),
      S('saltsprings', 'Salt Springs', 'glassworks', 'brine|💧|cyl|8fc8e8|barrel|crude', 'saline bags|💧|box|d6f0f7|plastic', 'Saline filler|generator'),
      C('dripsets', 'Drip Set Works', 'chemical', 2, 'drip sets|💉|box|c8e6f0|plastic', 'Tubing line|reactor'),
    ] },
    { name: 'Pharma Row', yards: [
      S('willowgrove', 'Willow Grove', 'sawmill', 'willow bark|🌳|log|8a7a5a', 'aspirin powder|⚪|box|f6f3ea||flour', 'Bark mill|mill'),
      C('tabletpress', 'Tablet Press', 'chemical', 2, 'pain tablets|💊|cyl|f2f2f2|plastic', 'Tablet press|reactor'),
      S('culturefarm', 'Culture Farm', 'bakery', 'culture broth|🧫|cyl|d9c88a|barrel', 'antibiotics|🧫|box|e6dc8a', 'Fermenter|reactor'),
      C('capsules', 'Pill Works', 'robotics', 2, 'capsules|💊|cyl|e0452f|plastic|cell', 'Capsule filler|robotline'),
    ] },
    { name: 'Vitamin Valley', yards: [
      S('citrusgrove', 'Citrus Grove', 'farm', 'lemons|🍋|rock|f2d43a', 'vitamin c|🟡|box|f5c84a||flour', 'Citrus dryer|kiln'),
      C('vitamins', 'Vitamin Works', 'boxworks', 2, 'multivitamins|🌈|cyl|f08a1f|plastic|cell', 'Bottle line|generator'),
      S('fishfarm', 'Fish Farm', 'shipyard', 'cod|🐟|rock|9fb8c8', 'fish oil|🫙|cyl|e0b84a|glass', 'Oil press|refinery'),
      C('softgels', 'Softgel Works', 'chemical', 2, 'omega softgels|🟠|cyl|f0a030|plastic|cell', 'Softgel line|fuelmix'),
    ] },
    { name: 'Steel Instruments', yards: [
      S('finesteel', 'Fine Ore Mine', 'ironmine', 'fine ore|🪨|rock|6a6f78', 'surgical steel|▫️|box|d6dde4|metal|bar', 'Clean smelter|smelter'),
      C('scalpels', 'Instrument Works', 'forge', 2, 'scalpels|🔪|box|c8d0d8|metal|tool', 'Instrument forge|forge'),
      S('silvermine', 'Silver Vein', 'goldmine', 'silver ore|🪨|rock|a8b0b8', 'silver wire|➰|ring|e0e4e8|metal', 'Wire drawer|goldsmelter'),
      C('syringes', 'Needle Works', 'electronics', 2, 'syringes|💉|cyl|e6eef2|plastic', 'Needle line|assembly'),
    ] },
    { name: 'Optics Lane', yards: [
      S('opticrystal', 'Crystal Mine', 'gemmine', 'optical crystal|💎|gem|bfe0f5', 'lenses|🔍|cyl|d6f0fa|glass', 'Lens grinder|gemcutter'),
      C('eyewear', 'Eyewear Works', 'jewelry', 2, 'glasses|👓|box|2b2f36|plastic', 'Frame bench|jeweler'),
      S('silicasprings', 'Silica Springs', 'glassworks', 'silica gel|🫧|rock|d6eef2', 'contact lenses|👁️|cyl|9fd6e6|glass', 'Lens moulder|kiln'),
      C('microscopes', 'Microscope Works', 'advtech', 2, 'microscopes|🔬|box|3d4652|metal', 'Optics line|assembly'),
    ] },
    { name: 'Dental Row', yards: [
      S('kaolinpit', 'Kaolin Pit', 'quarry', 'kaolin|⚪|rock|ece8e0', 'dental ceramic|🦷|box|fbfaf5|stone', 'Ceramic kiln|kiln'),
      C('crownlab', 'Crown Lab', 'jewelry', 2, 'dental crowns|🦷|box|f4f0e0|stone', 'Crown mill|gemcutter'),
      S('mintfarm', 'Mint Farm', 'farm', 'mint|🌱|cyl|4fb07a', 'toothpaste|🪥|cyl|7fd6c0|plastic', 'Paste mixer|fuelmix'),
      C('dentalkits', 'Dental Kit Works', 'store', 2, 'dental kits|😁|box|3aa0c8|plastic|giftset', 'Kit counter|giftcounter'),
    ] },
    { name: 'Mobility Works', yards: [
      S('alloymine', 'Alloy Mine', 'ironmine', 'alloy ore|🪨|rock|7a8590', 'light tubes|➖|cyl|c8d0d6|metal', 'Tube mill|steelmill'),
      C('wheelchairs', 'Wheelchair Works', 'autofactory', 2, 'wheelchairs|🦽|box|3a7bd5|metal', 'Chair line|carline'),
      S('graphitepit', 'Graphite Pit', 'quarry', 'graphite|⚫|rock|3a3d44', 'carbon fibre|🕸️|box|2b2f36|plastic', 'Fibre oven|oven'),
      C('prosthetics', 'Prosthetics Lab', 'robotics', 2, 'prosthetic limbs|🦿|cyl|aeb6c2|metal', 'Limb line|robotline'),
    ] },
    { name: 'Diagnostics Park', yards: [
      S('platinummine', 'Platinum Mine', 'goldmine', 'platinum ore|🪨|rock|9aa4b0', 'sensor chips|🔲|box|2f8f83||circuit', 'Sensor fab|goldsmelter'),
      C('monitors', 'Monitor Works', 'electronics', 2, 'heart monitors|💓|box|dfe6ee|plastic', 'Monitor line|assembly'),
      S('heliumwells', 'Helium Wells', 'oilfield', 'helium|🎈|cyl|c8d6e8|barrel', 'magnet coolant|❄️|cyl|8fc8f0|metal|cell', 'Chiller|refinery'),
      C('scanners', 'Scanner Works', 'advtech', 2, 'body scanners|🩻|cyl|e8eef2|plastic', 'Scanner hall|stageline'),
    ] },
    { name: 'Bio Labs', yards: [
      S('algaeponds', 'Algae Lagoon', 'farm', 'algae|🟢|cyl|3f9a5a', 'growth medium|🧫|cyl|a8d66a|glass', 'Medium cooker|reactor'),
      C('celllab', 'Cell Lab', 'chemical', 2, 'cell cultures|🦠|cyl|e6a0c8|glass', 'Incubator|reactor'),
      S('yeastfarm', 'Yeast Farm', 'bakery', 'yeast|🍞|rock|e0cf9a', 'enzymes|⚗️|cyl|c8a0e0|glass', 'Enzyme still|refinery'),
      C('vaccines', 'Vaccine Works', 'fuelworks', 2, 'vaccines|💉|cyl|9fd0f0|glass', 'Vial filler|fuelmix'),
    ] },
    { name: 'Hospital Supply', yards: [
      S('linenfields', 'Linen Fields', 'farm', 'linen flax|🌾|cyl|b8c8d8', 'hospital linen|🛏️|box|eef2f6', 'Linen loom|cutter'),
      C('beds', 'Bed Works', 'steelworks', 2, 'hospital beds|🛏️|box|c8d6e0|metal', 'Bed line|stageline'),
      S('airplant', 'Air Plant', 'powerplant', 'liquid air|💨|cyl|bfe0f0|barrel', 'oxygen tanks|🫁|cyl|3aa0c8|metal|cell', 'Air separator|generator'),
      C('ventilators', 'Ventilator Works', 'engineplant', 2, 'ventilators|🌬️|box|dfe6ee|plastic|engine', 'Ventilator line|engineline'),
    ] },
    { name: 'Research Park', yards: [
      S('genebank', 'Gene Bank', 'gemmine', 'dna samples|🧬|gem|9a6fe0', 'gene kits|🧬|box|7a52c7|plastic', 'Sequencer|gemcutter'),
      C('therapies', 'Therapy Lab', 'advtech', 2, 'gene therapies|✨|cyl|c8a0f0|glass', 'Therapy line|reactor'),
      S('titaniummine', 'Titanium Mine', 'goldmine', 'titanium ore|🔷|rock|6f8ab0', 'implants|🦴|cyl|c8ced6|metal', 'Implant forge|testbed'),
      C('surgeons', 'Surgical Robot Works', 'payloadhall', 2, 'surgical robots|🤖|box|f2f4f6|plastic|robot', 'Robot hall|payloadbay'),
    ] },
  ],
};
