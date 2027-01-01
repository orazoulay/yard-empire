// @ts-check
// The tenth world: Space Colonies. Fifty-two yards in thirteen districts of four, from the orbital dock to New
// Earth. Written in the short form of js/data/worlds/kit.js; laid out by js/data/worlds.js. Data only.
import { yards } from './kit.js';
const { S, C } = yards('w10');

export const W10 = {
  id: 10, key: 'w10', name: 'Space Colonies', icon: '🚀', belt: 'space', tint: 0xe2e0f2,
  pitch: 'The last frontier of the company: an orbital dock, a moon base, a Mars colony and the yards that build the ships to a new Earth.',
  districts: [
    { name: 'Orbital Dock', yards: [
      S('debrisnet', 'Debris Net', 'rail', 'space debris|🛰️|rock|8a909a', 'salvaged alloy|▬|box|aeb6c2|metal|bar', 'Orbital smelter|smelter|1.3|2'),
      C('trusses', 'Truss Works', 'steelworks', 2, 'station trusses|🏗️|box|c8ced6|metal|steel', 'Truss welder|stageline'),
      S('solarfilm', 'Solar Film Works', 'glassworks', 'solar film|🎞️|rock|3a4fa0', 'solar sails|⛵|box|d4a72c|gold', 'Sail coater|kiln'),
      C('arrays', 'Array Works', 'powerplant', 2, 'orbital arrays|🛰️|box|1f3f8a|glass|glass', 'Array line|generator'),
    ] },
    { name: 'Moon Base', yards: [
      S('regolith', 'Regolith Pit', 'quarry', 'regolith|🌑|rock|9a9aa0', 'moon bricks|🧱|box|b0b0b8|stone|brick', 'Sinter oven|kiln'),
      C('domes', 'Dome Works', 'stagehall', 2, 'dome segments|⛺|box|d6dde4|glass', 'Dome line|stageline'),
      S('moonice', 'Polar Ice Mine', 'gemmine', 'moon ice|🧊|gem|bfe6f5', 'water tanks|💧|cyl|6fb8e8|metal|cell', 'Ice melter|generator'),
      C('lifesupport', 'Life Support Works', 'chemical', 2, 'life support units|🫁|box|e8eef2|plastic', 'Scrubber line|reactor'),
    ] },
    { name: 'Lunar Works', yards: [
      S('heliumthree', 'Helium Field', 'oilfield', 'helium three|🎈|cyl|c8d6f0|barrel', 'fusion fuel|⚛️|cyl|8fa8f0|metal|cell', 'Isotope plant|refinery'),
      C('lunarreactors', 'Lunar Reactor Works', 'fuelworks', 2, 'lunar reactors|☢️|cyl|e8eef2|metal', 'Reactor line|reactor'),
      S('ilmenite', 'Titanium Crater', 'ironmine', 'ilmenite|🪨|rock|4a4f5f', 'titanium beams|➖|box|aeb6c2|metal|steel', 'Beam mill|steelmill'),
      C('moonrovers', 'Moon Rover Works', 'autofactory', 2, 'moon rovers|🚙|box|f2f4f6|metal|car', 'Rover line|carline'),
    ] },
    { name: 'Space Farm', yards: [
      S('hydrofarm', 'Hydro Farm', 'farm', 'space lettuce|🥬|cyl|6fc06a', 'salad packs|🥗|box|8fd68a|plastic', 'Pack sealer|cutter'),
      C('galley', 'Galley', 'bakery', 2, 'astronaut meals|🍱|box|e6e0d0|plastic', 'Galley oven|oven'),
      S('algaetanks', 'Algae Tanks', 'farm', 'spirulina|🟢|cyl|2f8f6a', 'protein bars|🍫|box|4a7a4a||bread', 'Bar press|mill'),
      C('oxygen', 'Oxygen Garden', 'chemical', 2, 'oxygen candles|🕯️|cyl|f2f4f6|metal|cell', 'Candle press|fuelmix'),
    ] },
    { name: 'Asteroid Belt', yards: [
      S('ironasteroid', 'Iron Asteroid', 'ironmine', 'asteroid iron|☄️|rock|5a5058', 'star steel|▬|box|8a96b0|metal|steel', 'Zero-g mill|steelmill'),
      C('hullrings', 'Hull Foundry', 'steelworks', 2, 'hull rings|⭕|ring|aeb6c2|metal', 'Ring roller|forge'),
      S('platasteroid', 'Platinum Asteroid', 'goldmine', 'asteroid platinum|☄️|rock|b0b8c8', 'platinum bars|🥈|box|e0e4ea|metal|gold', 'Platinum furnace|goldsmelter'),
      C('fuelcells', 'Fuel Cell Works', 'electronics', 2, 'hydrogen cells|🔋|box|2f8f83|metal', 'Cell line|assembly'),
    ] },
    { name: 'Suit Works', yards: [
      S('fabriclab', 'Fabric Lab', 'chemical', 'aramid fibre|🧵|cyl|e6dc8a', 'suit fabric|⬜|box|f2f4f6', 'Suit loom|cutter'),
      C('suits', 'Suit Works', 'boxworks', 2, 'space suits|🧑‍🚀|box|f2f4f6|plastic', 'Suit line|robotline'),
      S('goldglass', 'Visor Works', 'glassworks', 'gold glass|🟡|rock|d4a72c', 'visors|🥽|cyl|e0b84a|glass', 'Visor kiln|kiln'),
      C('helmets', 'Helmet Works', 'robotics', 2, 'helmets|⛑️|cyl|f2f4f6|plastic', 'Helmet line|robotline'),
    ] },
    { name: 'Mars Landing', yards: [
      S('reddust', 'Red Dust Pit', 'quarry', 'mars dust|🔴|rock|b8553a', 'red concrete|🟥|box|a8553a|stone|brick', 'Dust press|cutter'),
      C('habitats', 'Habitat Works', 'stagehall', 2, 'habitat modules|🏠|cyl|f2f4f6|metal', 'Habitat hall|stageline'),
      S('dryice', 'Dry Ice Field', 'gemmine', 'dry ice|🧊|gem|e6f0f5', 'methane|🔥|cyl|6fb8e8|barrel|rocketfuel', 'Methane reactor|reactor'),
      C('returnfuel', 'Mars Fuel Works', 'fuelworks', 2, 'return fuel|⛽|cyl|e05a2b|barrel|rocketfuel', 'Fuel mixer|fuelmix'),
    ] },
    { name: 'Mars Colony', yards: [
      S('marssalts', 'Salt Flats', 'glassworks', 'martian salts|🧂|rock|d9b08a', 'breathing air|💨|cyl|9fd6f0|metal|cell', 'Air cracker|generator'),
      C('airlocks', 'Airlock Works', 'steelworks', 2, 'airlocks|🚪|box|c8ced6|metal', 'Airlock line|stageline'),
      S('greenhouse', 'Mars Greenhouse', 'farm', 'mars potatoes|🥔|rock|c9a66a', 'colony rations|🥫|box|e0652f|plastic', 'Ration cooker|oven'),
      C('feasts', 'Canteen Works', 'store', 2, 'feast boxes|🎉|box|c8452c|plastic|giftset', 'Feast counter|giftcounter'),
    ] },
    { name: 'Ring Yards', yards: [
      S('ringice', 'Ring Harvester', 'gemmine', 'ring ice|💠|gem|d6f0fa', 'reaction mass|💧|cyl|8fc8f0|barrel|fuel', 'Mass refinery|refinery'),
      C('tankers', 'Tanker Works', 'shipyard', 2, 'fuel tankers|🛢️|cyl|f2f4f6|metal|rocketstage', 'Tanker slip|stageline'),
      S('carbonmoon', 'Carbon Moon', 'quarry', 'carbon rock|⚫|rock|2f3238', 'nanotube cable|🧵|ring|3d4048|metal', 'Tube spinner|mill'),
      C('elevators', 'Sky Elevator Works', 'aircargo', 2, 'space elevators|🗼|cyl|aeb6c2|metal', 'Climber line|engineline'),
    ] },
    { name: 'Engine Row', yards: [
      S('xenon', 'Xenon Wells', 'oilfield', 'xenon|💜|cyl|a88ae0|barrel', 'ion fuel|🔮|cyl|8e6fd6|metal|cell', 'Ion plant|refinery'),
      C('iondrives', 'Ion Drive Works', 'enginetest', 2, 'ion drives|🌀|cyl|4a525c|metal|rocketengine', 'Drive stand|testbed'),
      S('antimatter', 'Antimatter Trap', 'gemmine', 'antiprotons|✴️|gem|f06ae0', 'antimatter cells|🔆|cyl|e0a0f0|glass', 'Trap bench|gemcutter'),
      C('stardrives', 'Star Drive Lab', 'enginetest', 2, 'star drives|🌠|cyl|f2f4f6|metal|rocketengine', 'Star stand|testbed'),
    ] },
    { name: 'Jupiter Station', yards: [
      S('gasscoop', 'Gas Scoop', 'oilfield', 'jovian gas|🪐|cyl|e0b88a|barrel', 'deuterium tanks|🧪|cyl|d9dde2|metal|cell', 'Gas splitter|refinery'),
      C('torches', 'Torch Works', 'fuelworks', 2, 'fusion torches|🔦|cyl|ff8a2b|metal|rocketengine', 'Torch stand|testbed'),
      S('europa', 'Europa Drill', 'gemmine', 'europa ice|🧊|gem|c8e6f5', 'ocean samples|🌊|cyl|3a8fc8|glass', 'Sample bench|gemcutter'),
      C('cultures', 'Bio Lab', 'advtech', 2, 'alien cultures|🦠|cyl|7fe08a|glass', 'Culture bench|reactor'),
    ] },
    { name: 'Shipyard Prime', yards: [
      S('nickeliron', 'Alloy Asteroid', 'ironmine', 'nickel iron|☄️|rock|6a6f7a', 'ship frames|🔲|box|8a96a2|metal|steel', 'Frame mill|steelmill'),
      C('freighters', 'Freighter Yard', 'stagehall', 2, 'star freighters|🚀|cyl|f2f4f6|metal|rocketstage', 'Freighter hall|stageline'),
      S('comet', 'Crystal Comet', 'gemmine', 'comet crystal|☄️|gem|a0e0f5', 'nav cores|🧭|box|1d2a44|gold|circuit', 'Core cutter|gemcutter'),
      C('shipbridges', 'Bridge Works', 'advtech', 2, 'ship bridges|🎛️|box|2c3e50|metal', 'Bridge line|assembly'),
    ] },
    { name: 'New Earth', yards: [
      S('seedvault', 'Seed Vault', 'farm', 'seed stock|🌱|rock|6fa04a', 'terraform seeds|🌍|box|3f9a5a|plastic', 'Seed coater|mill'),
      C('biospheres', 'Biosphere Works', 'worldhub', 2, 'biospheres|🔮|cyl|7fd6c0|glass', 'Sphere hall|payloadbay'),
      S('starforge', 'Star Forge', 'goldmine', 'star metal|🌟|rock|e0b84a', 'colony cores|💛|box|d4a72c|gold|payload', 'Core forge|goldsmelter'),
      C('colonyships', 'Colony Ship Hall', 'payloadhall', 2, 'colony ships|🛸|cyl|f2f4f6|metal|rocketstage', 'Colony hall|payloadbay'),
    ] },
  ],
};
