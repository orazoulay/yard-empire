// @ts-check
// The eighth world: Silicon Valley. Fifty-two yards in thirteen districts of four, from the sand hills to the
// quantum park. Written in the short form of js/data/worlds/kit.js; laid out by js/data/worlds.js. Data only.
import { yards } from './kit.js';
const { S, C } = yards('w8');

export const W8 = {
  id: 8, key: 'w8', name: 'Silicon Valley', icon: '💻', belt: 'metropolis', tint: 0xdde6f4,
  pitch: 'Sand becomes chips, chips become phones, servers and robots, and at the far end of the valley a hall builds quantum computers.',
  districts: [
    { name: 'Sand Hills', yards: [
      S('silicaquarry', 'Silica Quarry', 'glassworks', 'silica sand|⏳|rock|efe6d0', 'silicon ingots|🔘|cyl|5a6270|metal', 'Crystal puller|kiln|1.3|2'),
      C('waferfab', 'Wafer Works', 'electronics', 2, 'chip wafers|💿|cyl|9aa8c8|metal', 'Wafer saw|cutter'),
      S('copperpit', 'Copper Pit', 'ironmine', 'copper ore|🟠|rock|b8683a', 'copper foil|🟧|box|e0823a|metal', 'Foil roller|smelter'),
      C('boards', 'Board Works', 'electronics', 2, 'circuit boards|🟩|box|2f8f55||circuit', 'Etching line|assembly'),
    ] },
    { name: 'Chip Row', yards: [
      S('galliummine', 'Gallium Mine', 'gemmine', 'gallium|🔹|gem|8fa8e0', 'photomasks|🔳|box|3d4652|glass', 'Mask writer|gemcutter'),
      C('chipfab', 'Chip Fab', 'advtech', 2, 'logic chips|🧠|box|2c3e50||circuit', 'Lithography line|assembly'),
      S('germanium', 'Germanium Pit', 'goldmine', 'germanium|🪨|rock|8a90a0', 'memory cells|▪️|box|4a5568|metal', 'Cell furnace|goldsmelter'),
      C('memoryfab', 'Memory Fab', 'electronics', 2, 'memory chips|💾|box|1f6f94||circuit', 'Stacking line|assembly'),
    ] },
    { name: 'Display Park', yards: [
      S('indium', 'Indium Mine', 'goldmine', 'indium ore|🪨|rock|9a9ab0', 'clear film|🎞️|box|d6f0fa|glass', 'Film coater|goldsmelter'),
      C('screens', 'Screen Works', 'electronics', 2, 'displays|🖥️|box|2b2f36|glass|glass', 'Screen line|carline'),
      S('phosphor', 'Phosphor Pit', 'gemmine', 'phosphor|🟢|gem|7fe08a', 'light dies|💡|box|f0f08a|glass', 'Die cutter|gemcutter'),
      C('panels', 'Panel Works', 'powerplant', 2, 'light panels|🔆|box|fbf6c0|glass|glass', 'Panel line|generator'),
    ] },
    { name: 'Battery Belt', yards: [
      S('lithiumflats', 'Lithium Flats', 'glassworks', 'lithium brine|💧|cyl|a0d6e0|barrel|crude', 'lithium cells|🔋|cyl|3aa39a|metal|cell', 'Cell winder|generator'),
      C('packs', 'Pack Works', 'powerplant', 2, 'power packs|🔋|box|2f8f83|metal', 'Pack line|assembly'),
      S('cobaltmine', 'Cobalt Mine', 'ironmine', 'cobalt ore|🔵|rock|3a5fb0', 'cathodes|➕|box|4a6fd0|metal|bar', 'Cathode kiln|smelter'),
      C('fastchargers', 'Fast Charger Works', 'electronics', 2, 'fast chargers|⚡|box|f2f4f6|plastic', 'Charger line|carline'),
    ] },
    { name: 'Gadget Lane', yards: [
      S('polymer', 'Polymer Wells', 'oilfield', 'polymer|🛢️|cyl|3a3a40|barrel|crude', 'phone shells|📱|box|2b2f36|plastic', 'Shell moulder|refinery'),
      C('phones', 'Phone Works', 'robotics', 2, 'smartphones|📱|box|1d2a44|glass', 'Phone line|robotline'),
      S('toughsand', 'Tough Glass Sands', 'glassworks', 'tough sand|⏳|rock|e6dcc0', 'touch glass|🪟|box|bfe6f5|glass|glass', 'Tempering kiln|kiln'),
      C('tablets', 'Tablet Works', 'robotics', 2, 'tablets|📲|box|c8d0d8|glass', 'Tablet line|robotline'),
    ] },
    { name: 'Sound Street', yards: [
      S('magnetite', 'Lodestone Mine', 'ironmine', 'magnetite|🧲|rock|3d4048', 'speaker magnets|🧲|ring|5a606a|metal', 'Magnet press|forge'),
      C('speakers', 'Speaker Works', 'carpentry', 2, 'speakers|🔊|box|2b2f36|wood', 'Cabinet bench|workshop'),
      S('foamworks', 'Foam Works', 'chemical', 'foam resin|🫧|cyl|e6e0d0|barrel', 'ear cushions|⚫|ring|3a3d44|plastic', 'Foam mould|oven'),
      C('headphones', 'Headphone Works', 'electronics', 2, 'headphones|🎧|ring|c8343f|plastic', 'Headphone line|assembly'),
    ] },
    { name: 'Camera Court', yards: [
      S('fluorite', 'Fluorite Mine', 'gemmine', 'fluorite|💎|gem|a0e0d0', 'camera lenses|🔭|cyl|9fd0e6|glass', 'Lens polisher|gemcutter'),
      C('cameras', 'Camera Works', 'jewelry', 2, 'cameras|📷|box|2b2f36|metal', 'Camera bench|jeweler'),
      S('sensorsands', 'Sensor Sands', 'glassworks', 'pure sand|⏳|rock|f4ecd8', 'image sensors|🎞️|box|6a52c7||circuit', 'Sensor fab|kiln'),
      C('drones', 'Drone Works', 'aircraft', 2, 'camera drones|🛸|box|dfe6ee|plastic', 'Drone line|engineline'),
    ] },
    { name: 'Server Farm', yards: [
      S('bauxite', 'Red Earth Pit', 'quarry', 'bauxite|🟤|rock|a5533a', 'server racks|🗄️|box|3d4652|metal', 'Rack press|steelmill'),
      C('servers', 'Server Works', 'electronics', 2, 'servers|🖥️|box|2c3e50|metal', 'Server line|assembly'),
      S('coolant', 'Coolant Wells', 'oilfield', 'coolant|🧊|cyl|6fc8e8|barrel|crude', 'cooling loops|➰|ring|3aa0c8|metal', 'Loop bender|refinery'),
      C('datapods', 'Data Hall', 'advtech', 2, 'data pods|📦|box|1f5f8a|metal|container', 'Pod hall|stageline'),
    ] },
    { name: 'Network Ridge', yards: [
      S('puresilica', 'Fibre Sands', 'glassworks', 'fibre sand|⏳|rock|f0eee0', 'optical fibre|〰️|ring|bfe6f5|glass', 'Fibre tower|kiln'),
      C('cables', 'Fibre Cable Works', 'rail', 2, 'fibre cables|🧵|cyl|f2b134|plastic', 'Cable armourer|mill'),
      S('beryllium', 'Beryllium Mine', 'goldmine', 'beryllium ore|🪨|rock|8ab0a0', 'antennas|📡|cyl|d6dde4|metal', 'Antenna press|goldsmelter'),
      C('towers', 'Tower Works', 'steelworks', 2, 'cell towers|🗼|box|c0c6cc|metal|steel', 'Mast line|stageline'),
    ] },
    { name: 'Robot Row', yards: [
      S('neodymium', 'Neodymium Mine', 'ironmine', 'neodymium ore|🪨|rock|7a6f98', 'servos|⚙️|cyl|5a606a|metal|engine', 'Servo winder|forge'),
      C('arms', 'Arm Works', 'robotics', 2, 'robot arms|🦾|box|f2b134|metal', 'Arm line|robotline'),
      S('lasercrystal', 'Laser Crystal Mine', 'gemmine', 'laser crystal|🔴|gem|e0455a', 'range finders|📍|cyl|3d4652|metal', 'Laser bench|gemcutter'),
      C('rovers', 'Rover Works', 'autofactory', 2, 'delivery robots|🤖|box|f2f4f6|plastic|robot', 'Rover line|carline'),
    ] },
    { name: 'Game Street', yards: [
      S('softresin', 'Soft Resin Wells', 'oilfield', 'soft resin|🛢️|cyl|4a4a55|barrel|crude', 'controllers|🎮|box|3a3d44|plastic', 'Pad moulder|refinery'),
      C('consoles', 'Console Works', 'electronics', 2, 'game consoles|🕹️|box|f2f4f6|plastic', 'Console line|assembly'),
      S('visorsand', 'Visor Sands', 'glassworks', 'visor sand|⏳|rock|e0dcd0', 'visor lenses|👓|cyl|a0c8f0|glass', 'Visor kiln|kiln'),
      C('headsets', 'Headset Works', 'robotics', 2, 'vision headsets|🥽|box|2b2f36|plastic', 'Headset line|robotline'),
    ] },
    { name: 'Thinking Campus', yards: [
      S('rareearths', 'Rare Earth Mine', 'goldmine', 'rare earths|🪨|rock|8a7a9a', 'accelerator chips|🟪|box|6a3fb0||circuit', 'Accelerator fab|goldsmelter'),
      C('clusters', 'Cluster Works', 'advtech', 2, 'compute clusters|🧮|box|2c3e50|metal', 'Cluster line|assembly'),
      S('labdiamond', 'Diamond Film Lab', 'gemmine', 'lab diamond|💠|gem|d6f0fa', 'heat spreaders|◻️|box|e6f4fa|glass', 'Film grower|gemcutter'),
      C('supercomputers', 'Supercomputer Hall', 'stagehall', 2, 'supercomputers|🏛️|box|1d2a44|metal', 'Machine hall|stageline'),
    ] },
    { name: 'Quantum Park', yards: [
      S('coldhelium', 'Cold Helium Wells', 'oilfield', 'cold helium|❄️|cyl|c8d6e8|barrel', 'cryostats|🧊|cyl|d6dde4|metal', 'Cryo plant|refinery'),
      C('qubits', 'Qubit Lab', 'advtech', 2, 'qubit chips|⚛️|box|d4a72c|gold|circuit', 'Qubit bench|assembly'),
      S('niobium', 'Niobium Pit', 'ironmine', 'niobium ore|🪨|rock|6a7a98', 'quantum wiring|➰|ring|9aa8d0|metal', 'Wire furnace|smelter'),
      C('quantum', 'Quantum Works', 'payloadhall', 2, 'quantum computers|🌌|cyl|f2f4f6|gold', 'Quantum hall|payloadbay'),
    ] },
  ],
};
