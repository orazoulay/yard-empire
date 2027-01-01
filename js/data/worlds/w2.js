// @ts-check
// The second world: the Energy Coast. Fifty-two yards in thirteen districts of four, laid out by js/data/worlds.js as
// the first world's yards are: a snake through four columns, so every yard touches the one before it. Data only.
//
// Every yard is one of the two kinds Lumber Town is made of. A `source` yard has a pile of raw material of its own; a
// `chain` yard works on the good of the yard before it, which its workers fetch next door. No yard needs a truck and no
// good is a material of two machines, so opening a yard never starves another (docs/business/WORLDS.md).
import { box, cyl, rock, gem, ring, log, source, chain } from './kit.js';

export const W2 = {
  id: 2, key: 'w2', name: 'Energy Coast', icon: '⚡', belt: 'global', tint: 0xcfe8ee,
  pitch: 'A windy shore across the ocean, where everything that makes, stores and carries power is built: from driftwood pellets to the coils of a fusion reactor.',
  districts: [
    { name: 'Driftwood Bay', yards: [
      source('w2driftyard', 'Driftwood Yard', 'sawmill', ['w2drift', 'driftwood', '🪵', log(0x9c8a6e)], ['w2pellet', 'wood pellets', '🟤', box(0xb98a4e, 'wood', [0.5, 0.3, 0.36], 'flour')], ['Pellet press', 'saw', 0x2f8f83, 0x23706a, 1.3, 2]),
      chain('w2charcoal', 'Charcoal Kilns', 'bakery', 2, ['w2coal', 'charcoal', '⚫', box(0x2b2f36, 'stone', [0.5, 0.26, 0.34], 'brick')], ['Charcoal kiln', 'kiln', 0x6b5a4f, 0xe07b1f, 2.2]),
      source('w2reedmarsh', 'Reed Marsh', 'farm', ['w2reed', 'reeds', '🌾', cyl(0x9bb35a, null, 0.14, 0.8), 'field'], ['w2bale', 'biomass bales', '🟩', box(0xa8b04a, null, [0.56, 0.36, 0.4])], ['Baler', 'mill', 0xe9dcc0, 0x3a8f55, 1.5]),
      chain('w2biogas', 'Biogas Works', 'oilfield', 2, ['w2gas', 'biogas canisters', '🧪', cyl(0x58e06a, 'barrel', 0.2, 0.5, 'fuel')], ['Digester', 'refinery', 0xd9dde2, 0x58e06a, 2.3]),
    ] },
    { name: 'Copper Hills', yards: [
      source('w2coppermine', 'Copper Mine', 'ironmine', ['w2cuore', 'copper ore', '🟠', rock(0xb8683a), 'heap', 'mound'], ['w2copper', 'copper bars', '🟧', box(0xd8824a, 'metal', [0.58, 0.16, 0.26], 'bar')], ['Copper smelter', 'smelter', 0x5a4a42, 0xe0762f, 1.8]),
      chain('w2wireworks', 'Wire Works', 'forge', 2, ['w2wire', 'copper wire', '🧵', ring(0xd8824a)], ['Wire drawer', 'forge', 0x4a4f57, 0xd8824a, 2.3]),
      source('w2bauxite', 'Bauxite Pit', 'quarry', ['w2baux', 'bauxite', '🟤', rock(0xa5533a), 'heap', 'mound'], ['w2alu', 'aluminium', '⬜', box(0xcfd6dd, 'metal', [0.58, 0.16, 0.26], 'bar')], ['Aluminium smelter', 'goldsmelter', 0x59606a, 0xcfd6dd, 1.9]),
      chain('w2cableworks', 'Cable Works', 'steelworks', 2, ['w2cable', 'cable drums', '🧶', cyl(0x3b6ea5, 'plastic', 0.24, 0.36)], ['Cable line', 'steelmill', 0x39404a, 0x3b6ea5, 2.4]),
    ] },
    { name: 'Wind Ridge', yards: [
      source('w2fibreworks', 'Glass Fibre Works', 'glassworks', ['w2sand', 'silica sand', '⏳', rock(0xe9d8a6, 0.28)], ['w2fibre', 'glass fibre', '🧻', cyl(0xf2f4f6, null, 0.2, 0.4)], ['Fibre kiln', 'kiln', 0x4a90b8, 0x2f6687, 1.7]),
      chain('w2bladeworks', 'Blade Works', 'aircraft', 2, ['w2blade', 'turbine blades', '🪶', box(0xf2f4f7, 'plastic', [1.0, 0.1, 0.3])], ['Blade mould', 'carline', 0xdfe6ee, 0x3aa0ff, 2.4]),
      source('w2magnetmine', 'Magnetite Mine', 'ironmine', ['w2magore', 'magnetite', '🪨', rock(0x3c3f46), 'heap', 'mound'], ['w2magnet', 'magnets', '🧲', box(0xc8342f, 'metal', [0.4, 0.16, 0.3])], ['Magnet press', 'forge', 0x4a4f57, 0xc8342f, 1.9]),
      chain('w2generators', 'Generator Hall', 'engineplant', 2, ['w2gen', 'generators', '⚙️', cyl(0x8d99a6, 'metal', 0.24, 0.36, 'engine')], ['Winding line', 'engineline', 0x4a5560, 0x58e06a, 2.5]),
    ] },
    { name: 'Solar Flats', yards: [
      source('w2quartzpit', 'Quartz Pit', 'gemmine', ['w2quartz', 'quartz', '🔮', gem(0xe6e0f5, 0.3), 'heap', 'mound'], ['w2silicon', 'silicon', '◼️', box(0x56606e, 'metal', [0.5, 0.18, 0.3], 'steel')], ['Arc furnace', 'smelter', 0x4b4f57, 0x9fe3ff, 1.9]),
      chain('w2waferfab', 'Wafer Fab', 'electronics', 2, ['w2wafer', 'wafers', '💿', cyl(0x7a8fd6, 'glass', 0.26, 0.06)], ['Wafer saw', 'gemcutter', 0x7a52c7, 0x9fe3ff, 2.3]),
      source('w2silvermine', 'Silver Mine', 'goldmine', ['w2agore', 'silver ore', '⚪', rock(0xb9bec6), 'heap', 'mound'], ['w2silver', 'silver', '🥈', box(0xe3e7ec, 'gold', [0.58, 0.18, 0.28], 'gold')], ['Silver smelter', 'goldsmelter', 0x5d6470, 0xe3e7ec, 2.0]),
      chain('w2solarworks', 'Solar Works', 'advtech', 2, ['w2panel', 'solar panels', '🟦', box(0x1f3f8a, 'glass', [0.8, 0.07, 0.6], 'glass')], ['Panel line', 'assembly', 0x2c3e50, 0x2f7fd6, 2.5]),
    ] },
    { name: 'Salt Pans', yards: [
      source('w2brinepools', 'Brine Pools', 'oilfield', ['w2brine', 'brine', '💧', cyl(0x9fd8e8, 'barrel', 0.22, 0.5, 'crude'), 'heap', 'derrick'], ['w2lithium', 'lithium salt', '🧂', box(0xf3efe2, null, [0.5, 0.3, 0.36], 'flour')], ['Evaporator', 'refinery', 0xd9dde2, 0x4fc0cf, 1.8]),
      chain('w2cellworks', 'Cell Works', 'powerplant', 2, ['w2cell', 'battery cells', '🔋', cyl(0x3aa0ff, 'plastic', 0.17, 0.5, 'cell')], ['Cell line', 'generator', 0x3d4652, 0x3aa0ff, 2.3]),
      source('w2graphite', 'Graphite Quarry', 'quarry', ['w2graph', 'graphite', '⬛', rock(0x3a3d44), 'heap', 'mound'], ['w2anode', 'anodes', '➖', box(0x2f333a, 'stone', [0.6, 0.07, 0.44], 'circuit')], ['Anode press', 'cutter', 0x7f8a94, 0x2f333a, 1.8]),
      chain('w2packworks', 'Battery Works', 'robotics', 2, ['w2pack', 'battery packs', '🔌', box(0x23404a, 'plastic', [0.6, 0.3, 0.4])], ['Pack line', 'robotline', 0xdfe6ee, 0x58e06a, 2.5]),
    ] },
    { name: 'Hydrogen Harbour', yards: [
      source('w2seawater', 'Seawater Intake', 'shipyard', ['w2water', 'seawater', '🌊', cyl(0x4fa8d8, 'barrel', 0.22, 0.5, 'crude'), 'heap', 'derrick'], ['w2hydro', 'hydrogen tanks', '🫧', cyl(0xdfe9f2, 'metal', 0.2, 0.6)], ['Electrolyser', 'reactor', 0xe8eef2, 0x4fc0cf, 1.9]),
      chain('w2fuelcells', 'Fuel Cell Plant', 'chemical', 2, ['w2fcell', 'fuel cells', '🔳', box(0x7d8a98, 'metal', [0.46, 0.34, 0.34], 'plastic')], ['Stack press', 'assembly', 0x2c3e50, 0xdfe9f2, 2.4]),
      source('w2algae', 'Algae Ponds', 'farm', ['w2alga', 'algae', '🦠', cyl(0x3a9a55, null, 0.2, 0.3), 'field'], ['w2biofuel', 'biofuel', '🛢️', cyl(0x8ac34a, 'barrel', 0.22, 0.5, 'fuel')], ['Biofuel still', 'refinery', 0xd9dde2, 0x8ac34a, 1.9]),
      chain('w2jetfuel', 'Green Jet Fuel', 'fuelworks', 2, ['w2jet', 'green jet fuel', '✈️', cyl(0xe8f2c8, 'barrel', 0.22, 0.5, 'fuel')], ['Hydrotreater', 'fuelmix', 0xd9e2ea, 0x8ac34a, 2.5]),
    ] },
    { name: 'Geothermal Springs', yards: [
      source('w2basalt', 'Basalt Quarry', 'quarry', ['w2basaltrock', 'basalt', '🪨', rock(0x4a4d55)], ['w2wool', 'rock wool', '🟨', box(0xd9c46a, null, [0.6, 0.3, 0.4])], ['Wool spinner', 'cutter', 0x7f8a94, 0xd9c46a, 1.8]),
      chain('w2boilers', 'Boiler Works', 'forge', 2, ['w2boiler', 'boilers', '♨️', cyl(0xb8553a, 'metal', 0.26, 0.5)], ['Boiler shop', 'forge', 0x5a5f68, 0xe07b1f, 2.5]),
      source('w2claypit', 'Clay Pit', 'glassworks', ['w2clay', 'clay', '🟫', rock(0xa8674a)], ['w2insul', 'insulators', '🏺', cyl(0xf2ede4, 'stone', 0.18, 0.4)], ['Insulator kiln', 'oven', 0xc97b4a, 0x8e4b2a, 1.9]),
      chain('w2transformers', 'Transformer Works', 'steelworks', 2, ['w2trafo', 'transformers', '🔲', box(0x6f7f8f, 'metal', [0.5, 0.44, 0.4])], ['Transformer line', 'steelmill', 0x39404a, 0xffd23f, 2.6]),
    ] },
    { name: 'Grid Town', yards: [
      source('w2scrapyard', 'Scrap Yard', 'rail', ['w2scrap', 'scrap steel', '🔩', rock(0x7a8088)], ['w2beam', 'steel beams', '🏗️', box(0x6f7f8f, 'metal', [1.0, 0.14, 0.2], 'steel')], ['Beam mill', 'steelmill', 0x39404a, 0xff7a1a, 1.9]),
      chain('w2pylons', 'Pylon Works', 'boxworks', 3, ['w2pylon', 'pylons', '🗼', cyl(0x9aa4ae, 'metal', 0.14, 0.9)], ['Lattice welder', 'stageline', 0xf2f4f6, 0x2b5fae, 2.6]),
      source('w2rubbergrove', 'Rubber Grove', 'sawmill', ['w2latex', 'latex', '🥛', cyl(0xf4f1ea, 'barrel', 0.2, 0.4)], ['w2rubber', 'rubber', '⚫', box(0x2b2f36, 'plastic', [0.5, 0.2, 0.4])], ['Vulcaniser', 'oven', 0x4a4f57, 0xc8452f, 1.9]),
      chain('w2hvcable', 'High-Voltage Cable', 'aircargo', 2, ['w2hvc', 'power cables', '➰', ring(0x2b2f36, 0.24, 'plastic')], ['Cable sheather', 'carline', 0x2b3440, 0xffd23f, 2.5]),
    ] },
    { name: 'Tidal Reach', yards: [
      source('w2titanium', 'Titanium Sands', 'glassworks', ['w2tisand', 'black sand', '⚫', rock(0x33363d, 0.28)], ['w2titan', 'titanium', '🔘', box(0xaeb6c2, 'metal', [0.58, 0.16, 0.26], 'bar')], ['Titanium furnace', 'smelter', 0x4b4f57, 0xaeb6c2, 2.0]),
      chain('w2rotors', 'Rotor Works', 'shipyard', 2, ['w2rotor', 'tidal rotors', '🌀', ring(0xaeb6c2, 0.26)], ['Rotor lathe', 'engineline', 0x35506b, 0xf2b134, 2.5]),
      source('w2kelpfarm', 'Kelp Farm', 'farm', ['w2kelp', 'kelp', '🌿', cyl(0x4a7a3a, null, 0.14, 0.8), 'field'], ['w2resin', 'bio resin', '🍯', cyl(0xe0a52f, 'barrel', 0.2, 0.4)], ['Resin cooker', 'reactor', 0xe8eef2, 0xe0a52f, 2.0]),
      chain('w2buoys', 'Buoy Works', 'boxworks', 2, ['w2buoy', 'wave buoys', '🛟', ring(0xff8a1f, 0.28, 'plastic')], ['Buoy mould', 'giftcounter', 0xf2e6d0, 0xff8a1f, 2.5]),
    ] },
    { name: 'Mirror Desert', yards: [
      source('w2dunes', 'Dune Glassworks', 'glassworks', ['w2dune', 'desert sand', '🏜️', rock(0xe6c98a, 0.28)], ['w2mirror', 'mirror glass', '🪞', box(0xcfe8f5, 'glass', [0.7, 0.07, 0.7], 'glass')], ['Mirror kiln', 'kiln', 0x4a90b8, 0xcfe8f5, 1.9]),
      chain('w2heliostats', 'Heliostat Works', 'stagehall', 2, ['w2helio', 'heliostats', '☀️', box(0xdfe9f2, 'metal', [0.7, 0.3, 0.5])], ['Heliostat line', 'stageline', 0xf2f4f6, 0xffb020, 2.6]),
      source('w2saltmine', 'Salt Mine', 'ironmine', ['w2rocksalt', 'rock salt', '🧊', rock(0xf0f0ee), 'heap', 'mound'], ['w2msalt', 'molten salt', '🟥', cyl(0xff7043, 'barrel', 0.22, 0.5, 'fuel')], ['Salt melter', 'smelter', 0x4b4f57, 0xff7043, 2.0]),
      chain('w2heatstore', 'Heat Storage', 'fuelworks', 2, ['w2tank', 'heat tanks', '🛢️', cyl(0xd9e2ea, 'metal', 0.3, 0.7)], ['Tank builder', 'fuelmix', 0xd9e2ea, 0xff7043, 2.6]),
    ] },
    { name: 'Charge City', yards: [
      source('w2nickelmine', 'Nickel Mine', 'ironmine', ['w2niore', 'nickel ore', '🟢', rock(0x6f8a6a), 'heap', 'mound'], ['w2nickel', 'nickel', '🪙', box(0xbfc8b8, 'metal', [0.58, 0.18, 0.28], 'gold')], ['Nickel refinery', 'goldsmelter', 0x4d5a4a, 0xbfc8b8, 2.0]),
      chain('w2chargers', 'Charger Works', 'autofactory', 2, ['w2charger', 'chargers', '🔌', box(0x2f8f83, 'plastic', [0.3, 0.6, 0.3])], ['Charger line', 'robotline', 0xdfe6ee, 0x2f8f83, 2.5]),
      source('w2rareearth', 'Rare Earth Pit', 'gemmine', ['w2reore', 'rare earths', '🟣', rock(0x8a6fb0), 'heap', 'mound'], ['w2neo', 'power magnets', '🧲', box(0x8e5bd6, 'metal', [0.4, 0.16, 0.3])], ['Magnet sinter', 'gemcutter', 0x7a52c7, 0x5a3aa0, 2.0]),
      chain('w2motors', 'Motor Works', 'engineplant', 2, ['w2motor', 'electric motors', '⚙️', cyl(0x3aa0ff, 'metal', 0.24, 0.36, 'engine')], ['Motor line', 'engineline', 0x4a5560, 0x3aa0ff, 2.6]),
    ] },
    { name: 'Smart Grid Park', yards: [
      source('w2gallium', 'Gallium Works', 'gemmine', ['w2gaore', 'gallium ore', '💠', gem(0x7fd6e8, 0.3), 'heap', 'mound'], ['w2pchip', 'power chips', '🧠', box(0x7d4bd6, 'plastic', [0.42, 0.08, 0.42], 'circuit')], ['Chip furnace', 'gemcutter', 0x7a52c7, 0x7fd6e8, 2.1]),
      chain('w2inverters', 'Inverter Works', 'electronics', 2, ['w2inv', 'inverters', '🎛️', box(0xe8eef2, 'plastic', [0.5, 0.36, 0.3])], ['Inverter line', 'assembly', 0x2c3e50, 0x1fa35a, 2.6]),
      source('w2recycling', 'Recycling Yard', 'rail', ['w2ewaste', 'e-waste', '📟', rock(0x5a6470)], ['w2recmetal', 'recovered metals', '♻️', box(0x9aa4ae, 'metal', [0.5, 0.3, 0.36])], ['Shredder', 'cutter', 0x7f8a94, 0x1fa35a, 2.0]),
      chain('w2meters', 'Smart Meter Works', 'worldhub', 2, ['w2meter', 'smart meters', '📊', box(0xf2f4f6, 'plastic', [0.34, 0.48, 0.2])], ['Meter line', 'giftcounter', 0xf2e6d0, 0x1f9e8a, 2.6]),
    ] },
    { name: 'Fusion Point', yards: [
      source('w2heavywater', 'Heavy Water Plant', 'oilfield', ['w2lakewater', 'lake water', '💧', cyl(0x6fb8e8, 'barrel', 0.22, 0.5, 'crude'), 'heap', 'derrick'], ['w2deut', 'deuterium', '⚗️', cyl(0xb9a6ff, 'glass', 0.18, 0.5)], ['Distillation tower', 'reactor', 0xe8eef2, 0xb9a6ff, 2.2]),
      chain('w2fuellab', 'Fusion Fuel Lab', 'payloadhall', 2, ['w2fpellet', 'fuel pellets', '🔆', gem(0xffe37a, 0.2)], ['Pellet lab', 'payloadbay', 0x1d2a44, 0xd4a72c, 2.6]),
      source('w2niobium', 'Niobium Mine', 'goldmine', ['w2nbore', 'niobium ore', '🔷', rock(0x5f7fb0), 'heap', 'mound'], ['w2super', 'superconductors', '🧊', box(0x9fd8e8, 'metal', [0.6, 0.12, 0.2], 'bar')], ['Cryo wire line', 'testbed', 0x4a525c, 0x9fd8e8, 2.2]),
      chain('w2coils', 'Fusion Coil Hall', 'stagehall', 2, ['w2coil', 'fusion coils', '💫', ring(0x9fd8e8, 0.3)], ['Coil winder', 'payloadbay', 0x1d2a44, 0x9fd8e8, 2.8]),
    ] },
  ],
};
