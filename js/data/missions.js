// @ts-check
// The spaceport of the Space Industry: the missions a company launches, one after the other. Data only; the rules are in
// js/sim/spaceport.js and tests/space.test.mjs (docs/superpowers/specs/2026-12-07-space-industry-design.md).
//
// A mission is built in stages, like a build of the building site (js/data/builds.js), and asks only for the four rocket
// parts. They reach the pad at the shops, and while a stage asks for one, its yard makes one more for the pad for every
// one a truck takes (SITE.shift a minute at most, with what the shops give). minutes: a launch pays at least this many
// minutes of the company's reference income (Company.goalRef), and never less than SITE.floor times what the parts that
// came from the shops sell for: those are paid their price as they come, and the launch pays the rest. xp: the experience a launch gives. adds: what a finished stage adds to the rocket on the pad.
//
// Measured on 7 December 2026 with the month simulator, every stage played step by step, three active players a hundredth
// of walking skill apart (docs/business/ECONOMY_DESIGN.md, "The Space Industry: stage 5, part two"): the spaceport opens
// on day 3 or 4, the deep space probe is being built on day 45, and Industry Legend comes during the asteroid mission.
// The first numbers stood. tests/space.test.mjs holds their shape.

export const SPACE = {
  opensWith: 'payloadhall',   // the spaceport opens with the last yard of the Space Industry
  // The plot, south of the Payload Hall, on the island's south shore, facing the open sea (the yard's fence is at z 253).
  plot: { minX: -12, maxX: 12, minZ: 257, maxZ: 281 },
};

const P = (name, done, needs, adds) => ({ name, done, needs, adds });
export const MISSIONS = [
  { id: 'satellite', name: 'Communications satellite', minutes: 30, xp: 4000, done: 'The satellite is in orbit',
    pitch: 'A small rocket that puts a satellite in orbit: your company\'s first step into space.',
    stages: [P('Fuel', 'The tanks are full', [['rocketfuel', 700]], ['base']), P('Engines', 'The engines are in', [['rocketfuel', 700], ['rocketengine', 700]], ['engines']),
      P('First stage', 'The first stage stands', [['rocketengine', 700], ['rocketstage', 700]], ['stage1']), P('Satellite', 'The satellite is on top', [['payload', 700]], ['nose'])] },
  { id: 'telescope', name: 'Space telescope', minutes: 60, xp: 6000, done: 'The telescope sees the far stars',
    pitch: 'A telescope above the clouds, which needs a bigger rocket and a steady hand.',
    stages: [P('Fuel', 'The tanks are full', [['rocketfuel', 1150]], ['base']), P('Engines', 'The engines are in', [['rocketfuel', 1150], ['rocketengine', 1150]], ['engines']),
      P('First stage', 'The first stage stands', [['rocketstage', 1150]], ['stage1']), P('Second stage', 'The second stage stands', [['rocketstage', 1150], ['payload', 1150]], ['stage2']),
      P('Telescope', 'The telescope is on top', [['payload', 1150]], ['nose'])] },
  { id: 'station', name: 'Space station', minutes: 120, xp: 9000, done: 'The station is open for crews',
    pitch: 'The first part of a station where people live and work in orbit.',
    stages: [P('Fuel and engines', 'The engines are fuelled', [['rocketfuel', 2300], ['rocketengine', 2300]], ['base', 'engines']), P('More engines', 'The boosters are in', [['rocketengine', 2300]], ['boosters']),
      P('First stage', 'The first stage stands', [['rocketengine', 2300], ['rocketstage', 2300]], ['stage1']), P('Second stage', 'The second stage stands', [['rocketstage', 2300], ['payload', 2300]], ['stage2']),
      P('Station module', 'The module is on top', [['payload', 2300]], ['nose'])] },
  { id: 'lander', name: 'Moon lander', minutes: 180, xp: 12000, done: 'The lander stands on the Moon',
    pitch: 'A lander that sets down on the Moon and sends back pictures.',
    stages: [P('Fuel', 'The tanks are full', [['rocketfuel', 2900]], ['base']), P('Engines', 'The engines are in', [['rocketfuel', 2900], ['rocketengine', 2900]], ['engines']),
      P('Boosters', 'The boosters are in', [['rocketengine', 2900], ['rocketstage', 2900]], ['boosters']), P('First stage', 'The first stage stands', [['rocketstage', 2900]], ['stage1']),
      P('Second stage', 'The second stage stands', [['rocketstage', 2900], ['payload', 2900]], ['stage2']), P('Lander', 'The lander is on top', [['payload', 2900]], ['nose'])] },
  { id: 'moonbase', name: 'Moon base', minutes: 240, xp: 16000, done: 'The base on the Moon is open',
    pitch: 'Homes, labs and a landing field on the Moon, sent up in the biggest rocket yet.',
    stages: [P('Fuel and engines', 'The engines are fuelled', [['rocketfuel', 3850], ['rocketengine', 3850]], ['base', 'engines']), P('Boosters', 'The boosters are in', [['rocketengine', 3850], ['rocketstage', 3850]], ['boosters']),
      P('First stage', 'The first stage stands', [['rocketstage', 3850]], ['stage1']), P('Second stage', 'The second stage stands', [['rocketstage', 3850], ['payload', 3850]], ['stage2']),
      P('Base modules', 'The modules are packed', [['payload', 3850]], ['fairing']), P('Supplies', 'The supplies are aboard', [['rocketfuel', 3850], ['payload', 3850]], ['nose'])] },
  { id: 'asteroid', name: 'Asteroid mining', minutes: 300, xp: 20000, done: 'The first ore comes home from an asteroid',
    pitch: 'A ship that catches an asteroid and mines it for metals no mine on Earth has.',
    stages: [P('Fuel', 'The tanks are full', [['rocketfuel', 4800]], ['base']), P('Engines', 'The engines are in', [['rocketfuel', 4800], ['rocketengine', 4800]], ['engines']),
      P('Boosters', 'The boosters are in', [['rocketengine', 4800]], ['boosters']), P('First stage', 'The first stage stands', [['rocketengine', 4800], ['rocketstage', 4800]], ['stage1']),
      P('Second stage', 'The second stage stands', [['rocketstage', 4800], ['payload', 4800]], ['stage2']), P('Mining ship', 'The mining ship is on top', [['payload', 4800]], ['nose'])] },
  { id: 'mars', name: 'Mars mission', minutes: 360, xp: 25000, done: 'The crew has landed on Mars',
    pitch: 'People on Mars: the longest journey your company will make, and the heaviest rocket.',
    stages: [P('Fuel and engines', 'The engines are fuelled', [['rocketfuel', 6250], ['rocketengine', 6250]], ['base', 'engines']), P('Boosters', 'The boosters are in', [['rocketengine', 6250]], ['boosters']),
      P('First stage', 'The first stage stands', [['rocketengine', 6250], ['rocketstage', 6250]], ['stage1']), P('Second stage', 'The second stage stands', [['rocketstage', 6250]], ['stage2']),
      P('Crew ship', 'The crew ship is ready', [['rocketstage', 6250], ['payload', 6250]], ['fairing']), P('Crew', 'The crew is aboard', [['payload', 6250]], ['nose'])] },
  { id: 'probe', name: 'Deep space probe', minutes: 480, xp: 30000, done: 'The probe has left the Sun behind',
    pitch: 'A probe that flies past every planet and out of the Sun\'s reach, carrying a message from your company.',
    stages: [P('Fuel', 'The tanks are full', [['rocketfuel', 7700]], ['base']), P('Engines', 'The engines are in', [['rocketfuel', 7700], ['rocketengine', 7700]], ['engines']),
      P('Boosters', 'The boosters are in', [['rocketengine', 7700], ['rocketstage', 7700]], ['boosters']), P('First stage', 'The first stage stands', [['rocketstage', 7700]], ['stage1']),
      P('Second stage', 'The second stage stands', [['rocketstage', 7700], ['payload', 7700]], ['stage2']), P('Probe', 'The probe is on top', [['payload', 7700]], ['nose'])] },
];
