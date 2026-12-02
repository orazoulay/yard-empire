// @ts-check
// The building site: what a company that has opened every yard builds next. Data only; the rules are in
// js/sim/company.js (the part headed "the building site") and tests/construction.test.mjs.
//
// A build goes up in stages. Each stage needs goods, and takes them where goods are sold: at the shops.
// So a build may only ask for goods that reach a shop. In a finished company planks, iron bars, steel,
// plastic, circuits and engines never do: the next factory or a truck takes every one. Of glass, gems, rings, bricks,
// chairs and cars a surplus does, and of bread and gift sets, which no machine used before Global Logistics
// (SITE.surplus). tests/construction.test.mjs fails for a build that asks for any other good, and
// tests/simulate-site.test.mjs measures every good a build asks for in four finished companies, from Trucking alone to
// every manager fully trained: at least 5 a minute must reach the shops in each, or, of a good a truck carries,
// the site while a stage asks for it (SITE.surplus below).
// A stage may not ask for a good together with something made of it (glass and cars, rings and gift sets): the truck
// that waits for the stage would stop the yard the stage waits for. tests/construction.test.mjs fails for such a stage.
// Tools and power cells are not on the list. The builds asked for them until 18 November 2026, after a measurement
// in one company only, the one with the fastest trucks; in every other the trucks take them all, and the house
// stood still at "200 tools". Glass took the tools' place, and the foundations are of bricks alone.
//
// minutes: finishing pays this many minutes of the company's reference income (Company.goalRef, the figure
// the daily goals are priced with), and never less than SITE.floor times what the goods given sell for.
// done: what the card says when the stage is finished.
// shape: how it is drawn (js/sim/site.js works out the blocks, js/site.js draws them). at: where the middle of the
// building stands on the plot, from the plot's north-west corner; floor: the height of one floor; adds: what a
// finished stage adds to the picture, so the building grows with the stages.

export const SITE = {
  yards: 20,     // the site opens when this many yards are open: the yards up to the Department Store
  floor: 1.5,    // a build pays at least this many times the normal price of the goods it was given
  none: 0.5,     // fewer than this many of a good a minute at the shops counts as "none reaches the shops"
  // Goods a machine uses, of which more is made than the machines and trucks take: a surplus reaches the shops.
  // The least measured a minute over the four finished companies of tests/simulate.test.mjs, with nobody playing:
  // glass 34, gems 34, rings 17 (the game in a browser gave 28, 45 and 18).
  // Bricks, chairs and cars have been materials of the region since November 2026 (the Shipyard and the Aircraft
  // Factory), so they are on this list for the builds to keep asking for them. The region's machines take every chair
  // and every car that is made, and with every manager nearly all the glass and gems; so, by the owner's rule of
  // 20 November 2026, a running build comes first: while a stage asks for one of these goods no truck takes it, it
  // stays at the shops for the site (Company.routeHeld), and the yards that need it stand still. The rule was first
  // for the trucks into the region alone; the surplus above was measured in companies that own every route, and one
  // that owned the ring truck to the Department Store and not the gold truck to the Jewelry had no ring left for the
  // tower's lobby, so the owner widened it to every truck the same day.
  // tests/simulate-site.test.mjs measures what reaches the site with a stage running that asks for it: 24 to 85 a
  // minute of each, in the four companies (rings 20 to 31 without the gold truck). With no build running the trucks
  // take them; at the shops only bread, rings and gift sets are measured then.
  // Bread and gift sets have been materials of Global Logistics since 26 November 2026 (the Rail Terminal and the World
  // Hub), whose trucks take all that is left of them, so they are on this list too: the same rule keeps them for a stage
  // that asks for them, and the same test measures them at the site.
  surplus: ['glass', 'gem', 'ring', 'brick', 'chair', 'car', 'bread', 'giftset'],
  // What is left comes first (2 December 2026; Company.siteLook). With Global Logistics a held truck stops nearly
  // everything a company earns, and of some goods plenty is left at the shops with every truck running (thirty bricks
  // a minute in a finished company). So when a stage begins to ask for a good its trucks carry on for `trySeconds`,
  // and wait after them only if fewer than `left` a minute of it reached the shops. A good that does not make its
  // trucks wait is looked at again every `trySeconds`, and they wait once fewer than `leftLow` a minute are left.
  // `left` is about the least a build was given of a good while every truck waited (24 a minute, above).
  left: 20, leftLow: 15, trySeconds: 120,
  // The plot, east of the Department Store. The camera looks north, so ground south of a yard is behind it.
  plot: { minX: 92, maxX: 116, minZ: 99, maxZ: 123 },
  // The way in: an opening in the east fence of the Department Store (the fence stands at x) and one opposite it in the
  // plot's own fence, at this z, between the tower's lot and the house's. half: half the width of the opening.
  gate: { yard: 'store', side: 'e', x: 90, at: 110, half: 2.2 },
  // The Workers' Park (the fourth build): a plot of its own south of the site's, towards the sea. It lies east of the
  // coast row (x 92 and more, the yards end at 90), clear of the Metropolis's street (which ends at z 125) and of the
  // beach (the sand begins at 151 at the nearest). The world keeps it clear of trees and buildings, as the site's plot.
  park: { minX: 92, maxX: 116, minZ: 127, maxZ: 149 },
};

export const BUILDS = [
  { id: 'house', name: 'Family House', minutes: 20, xp: 1500,
    pitch: 'A brick house with a garden: the first home of the new quarter.',
    shape: { at: [5.5, 17], width: 7, depth: 6, floors: 2, floor: 1.3, roof: 'pitched', wall: 0xf0e2c4, roofColor: 0xb5533c },
    stages: [
      { name: 'Foundation', done: 'The foundation is laid', needs: [['brick', 600]], adds: ['slab'] },
      { name: 'Walls and windows', done: 'The walls are up', needs: [['brick', 900], ['glass', 250]], adds: ['walls', 'windows'] },
      { name: 'Fittings and furniture', done: 'The house is furnished', needs: [['glass', 200], ['chair', 300]], adds: ['roof', 'door', 'garden', 'lights'] },
    ] },
  { id: 'block', name: 'Apartment Block', minutes: 60, xp: 4000,
    pitch: 'Five floors of flats, with furniture and a car park.',
    shape: { at: [17, 15], width: 9, depth: 7, floors: 5, floor: 1.15, roof: 'flat', wall: 0xd9c7a8, roofColor: 0x6b7078 },
    stages: [
      { name: 'Foundation', done: 'The foundation is laid', needs: [['brick', 2500]], adds: ['slab'] },
      { name: 'Walls and windows', done: 'The walls are up', needs: [['brick', 4000], ['glass', 1200]], adds: ['walls', 'windows'] },
      { name: 'Flats', done: 'The flats are fitted out', needs: [['chair', 1500], ['glass', 800]], adds: ['lights', 'balconies'] },
      { name: 'Moving in', done: 'The first families moved in', needs: [['bread', 1000], ['car', 60]], adds: ['roof', 'door', 'parking'] },
    ] },
  { id: 'tower', name: 'Office Tower', minutes: 180, xp: 10000,
    pitch: 'Twelve floors behind a glass front, and the tallest thing your company has made.',
    shape: { at: [12, 5.5], width: 8, depth: 8, floors: 12, floor: 0.95, roof: 'crown', wall: 0x3f4b57, roofColor: 0x2f3944 },
    stages: [
      { name: 'Foundation', done: 'The foundation is laid', needs: [['brick', 6000]], adds: ['slab'] },
      { name: 'Glass front', done: 'The glass front is in', needs: [['brick', 3000], ['glass', 5000]], adds: ['walls', 'glass'] },
      { name: 'Offices', done: 'The offices are fitted out', needs: [['chair', 4000], ['glass', 2500]], adds: ['lights'] },
      { name: 'Lobby', done: 'The lobby shines', needs: [['ring', 600], ['gem', 400]], adds: ['lobby'] },
      { name: 'Opening day', done: 'The tower is open', needs: [['car', 300], ['giftset', 200]], adds: ['roof', 'antenna', 'plaza'] },
    ] },
  // Not a building: a park, drawn by its own shape (js/sim/park.js, parkParts). What it starts is worker motivation
  // (MOTIVATION below, js/sim/motivation.js): the meter runs from the moment this build is finished.
  { id: 'park', name: "Workers' Park", minutes: 240, xp: 15000,
    pitch: 'A stage, food stalls and a lawn by the sea, where the workers get their spirits back.',
    shape: { kind: 'park' },
    stages: [
      { name: 'Ground and paths', done: 'The lawn is laid', needs: [['brick', 5000]], adds: ['lawn', 'fence', 'gate'] },
      { name: 'Stage and seats', done: 'The stage stands', needs: [['chair', 5000], ['glass', 3000]], adds: ['stage', 'benches'] },
      { name: 'Food stalls', done: 'The stalls are open', needs: [['bread', 3000], ['giftset', 300]], adds: ['stalls', 'barbecue'] },
      { name: 'Opening night', done: 'The park is open', needs: [['gem', 600], ['car', 300]], adds: ['masts', 'lamps', 'parking', 'flowers'] },
    ] },
];

/**
 * Worker motivation (docs/superpowers/specs/2026-11-21-worker-motivation-design.md): one meter for the company, from 0
 * to 100, that runs once the Workers' Park is finished. Rules in js/sim/motivation.js.
 * life: seconds of work that empty a full meter. keen, worn: from `keen` up the workers are keen, under `worn` they are
 * worn out. keenPace: the pace of keen workers; floor: the pace at zero (it falls in a straight line from 1 at `worn`).
 * priceMemory: seconds the income meter for the activities' price remembers; a minute without sales moves it under 5%.
 * An activity adds points, or fills the meter and holds it full for `hold` seconds of work; it costs `minutes` of income.
 */
export const MOTIVATION = {
  life: 7200, keen: 80, worn: 50, keenPace: 1.1, floor: 0.5, priceMemory: 1200,
  activities: [
    { id: 'barbecue', name: 'Barbecue', adds: 25, minutes: 2.3 },
    { id: 'concert', name: 'Concert', adds: 50, minutes: 5.5 },
    { id: 'festival', name: 'Festival', fills: true, hold: 5400, minutes: 10.2 },
  ],
};
