// The bridge over the strait, from the Aircraft Factory's gate to the Container Works (js/data/areas.js: the gate's
// `bridge` is its length). A road bridge: an asphalt deck between two kerbs, white rails from one stone pier head to
// the next, a lamp on every pier and a coloured board where it lands. The deck is as wide as the door anyone walks
// through and a little more (doorOf, js/data/areas.js), so nobody steps off its edge: js/game/movement.js keeps the
// player on the door's rectangle. Everything that stands on the bridge stands in the half metre beside that door;
// on the door itself there is only paint, and at night the lamps' light.
//
// The deck's top is the height of the yards' ground and its underside lies under the water, so of a pier only its head
// shows, in the line of the rails; the pier itself goes down into the sea under the deck.
//
// Four meshes: what is low (deck, kerbs, piers, rails), what is tall (the lamps' posts, the board), the lamps' glass,
// which glows after dark with every other lamp (GLOW), and their light on the deck, drawn at night only (LIGHT).
import * as THREE from 'three';
import { box } from '../world.js';
import { bake } from '../engine/bake.js';
import { blockPart, merge } from '../models.js';
import { shiningMaterial, lightPatches, lightMaterial } from './lamps.js';

/** wide: across the deck; deck: how thick; rail: the top of the rails; pier: from one pier to the next; lamp: the height of a lamp's glass. */
export const BRIDGE = { wide: 5, deck: 0.4, rail: 0.8, pier: 7, lamp: 2.5 };
const TOP = 0.02;      // the top of the deck
const KERB = 0.16;     // the top of the kerbs
const EDGE = BRIDGE.wide / 2 - 0.01;   // the outer face of whatever stands on the deck: a hair inside the deck's own side
const C = { joint: 0x4d5158, line: 0xf4f1e6, dash: 0xf2c84b, kerb: 0xa9adb0, stone: 0xb6ad9c, cap: 0x8f887c, rail: 0xf1f2ee, iron: 0x3a3f46, glass: 0xfff1c2, pool: 0xffd9a0, board: 0x1f9e8a, band: 0xf2b134 };

let shine = null, light = null;   // the lamps' glass and their light: one material each, made with the first bridge

/**
 * @param from  { x, z }: the middle of the gate in the fence the bridge leaves from
 * @param to    { x, z }: where it lands, straight across (the same x, or the same z)
 */
export function buildBridge(from, to) {
  const g = new THREE.Group(), alongZ = Math.abs(to.z - from.z) >= Math.abs(to.x - from.x);
  const len = alongZ ? Math.abs(to.z - from.z) : Math.abs(to.x - from.x), mid = { x: (from.x + to.x) / 2, z: (from.z + to.z) / 2 };
  const way = Math.sign(alongZ ? to.z - from.z : to.x - from.x) || 1;   // `z` below runs from the gate (-len / 2) to the landing (len / 2)
  /** Where a point x across the deck and z along it lies in the world. */
  const at = (x, z) => (alongZ ? [mid.x + x, mid.z + way * z] : [mid.x + way * z, mid.z + x]);
  const low = new THREE.Group(), tall = new THREE.Group();
  /** A block w across, h high and d along the bridge, its middle at (x, y, z). */
  const block = (into, w, h, d, color, x, y, z) => {
    const m = alongZ ? box(w, h, d, color) : box(d, h, w, color), [wx, wz] = at(x, z);
    m.position.set(wx, y, wz); into.add(m); return m;
  };
  const part = (...a) => block(low, ...a), up = (...a) => block(tall, ...a);

  part(BRIDGE.wide, BRIDGE.deck, len, 0x70757d, 0, -BRIDGE.deck / 2 + 0.02, 0);   // its top is level with the yards' ground
  for (const side of [-1, 1]) part(0.4, KERB - 0.01, len - 0.04, C.kerb, side * (EDGE - 0.2), (KERB + 0.01) / 2, 0);

  // The piers stand evenly, the same distance from either end. Each goes down into the water under the deck and shows
  // as a stone head on either kerb, with a coping.
  const piers = [], count = Math.max(1, Math.floor((len - 6) / BRIDGE.pier) + 1), first = -(count - 1) * BRIDGE.pier / 2;
  for (let i = 0; i < count; i++) piers.push(first + i * BRIDGE.pier);
  for (const z of piers) {
    part(BRIDGE.wide - 0.4, 2.3, 1.1, C.stone, 0, TOP - BRIDGE.deck - 1.15, z);
    for (const side of [-1, 1]) {
      part(0.38, 0.92 - KERB, 0.9, C.stone, side * (EDGE - 0.19), (0.92 + KERB) / 2, z);
      part(0.44, 0.07, 0.96, C.cap, side * (EDGE - 0.21), 0.955, z);
    }
    part(3.8, 0.012, 0.12, C.joint, 0, TOP + 0.006, z);   // the joint in the road over a pier
  }
  // Paint on the road: a white line along either edge, the gutter beside it, and yellow dashes down the middle, between the joints.
  for (const side of [-1, 1]) {
    part(0.08, 0.012, len - 0.8, C.line, side * 1.92, TOP + 0.006, 0);
    part(0.12, 0.012, len - 0.04, C.joint, side * (EDGE - 0.46), TOP + 0.006, 0);   // the gutter at the kerb's foot: a dark line that sets the kerb off the road at any hour
  }
  for (let k = Math.ceil((-len / 2 + 0.9 - first) / 1.75); first + k * 1.75 <= len / 2 - 0.9; k++) if (k % 4) part(0.12, 0.012, 1, C.dash, 0, TOP + 0.006, first + k * 1.75);

  // The rails: a top rail and a middle rail from end to end, through the pier heads, on a post every metre and three
  // quarters or so. They begin half a metre from the gate, clear of where its leaves come to rest.
  const z0 = -len / 2 + 0.5, z1 = len / 2 - 0.15, stops = [z0, ...piers.filter(z => z > z0 + 0.6 && z < z1 - 0.6), z1], line = EDGE - 0.19;
  for (const side of [-1, 1]) {
    part(0.13, 0.09, z1 - z0, C.rail, side * line, BRIDGE.rail - 0.045, (z0 + z1) / 2);   // thick enough to throw a shadow the shadow map can hold (3 cm a texel)
    part(0.08, 0.07, z1 - z0, C.rail, side * line, 0.45, (z0 + z1) / 2);
    for (const z of [z0, z1]) part(0.16, 0.9 - KERB, 0.16, C.rail, side * line, (0.9 + KERB) / 2, z);
    for (let i = 0; i + 1 < stops.length; i++) {
      const n = Math.max(1, Math.round((stops[i + 1] - stops[i]) / 1.75));
      for (let k = 1; k < n; k++) part(0.1, BRIDGE.rail - 0.05 - KERB, 0.1, C.rail, side * line, (BRIDGE.rail - 0.05 + KERB) / 2, stops[i] + (stops[i + 1] - stops[i]) * k / n);
    }
  }

  // A lamp on every pier, on one side and then the other: an iron post on the pier's head and a block of glass on top.
  const lamps = piers.map((z, i) => ({ side: i % 2 ? 1 : -1, z }));
  for (const l of lamps) {
    const x = l.side * (EDGE - 0.21);
    up(0.3, 0.08, 0.3, C.iron, x, 1.03, l.z);
    up(0.11, BRIDGE.lamp - 0.2 - 1.07, 0.11, C.iron, x, (BRIDGE.lamp - 0.2 + 1.07) / 2, l.z);
    up(0.24, 0.05, 0.24, C.iron, x, BRIDGE.lamp - 0.175, l.z);
    up(0.2, 0.05, 0.2, C.iron, x, BRIDGE.lamp + 0.175, l.z);
  }
  // The board where the bridge lands, on the side its last lamp is not: the colours of Global Logistics, no words. It
  // faces south, to the camera, whichever way the bridge runs.
  const side = lamps.length ? -lamps[lamps.length - 1].side : 1, zb = len / 2 - 1;
  up(0.09, 1.5 - KERB, 0.09, C.iron, side * (EDGE - 0.2), (1.5 + KERB) / 2, zb);
  const [bx, bz] = alongZ ? at(side * (EDGE - 0.28), zb) : at(side * (EDGE - 0.2), zb);
  for (const [w, h, d, color, y] of [[0.54, 1.1, 0.07, C.board, 2.01], [0.56, 0.22, 0.09, C.band, 1.8], [0.56, 0.07, 0.09, C.line, 2.36]]) {
    const m = box(w, h, d, color); m.position.set(bx, y, bz); tall.add(m);
  }

  // It never moves: one shape for what is low and one for what is tall
  for (const [group, name] of [[low, 'bridge-low'], [tall, 'bridge-tall']]) {
    bake(group);
    for (const m of [...group.children]) { m.name = name; g.add(m); }
  }
  if (lamps.length) {
    const glass = new THREE.Mesh(merge(lamps.map(l => { const [x, z] = at(l.side * (EDGE - 0.21), l.z); return blockPart(0.34, 0.3, 0.34, C.glass, [x, BRIDGE.lamp, z]); })), shine ||= shiningMaterial(0.3));
    glass.name = 'bridge-lamps'; g.add(glass);
    // their light on the deck: one see-through patch under each, no wider than the deck and no longer than the bridge
    const pool = new THREE.Mesh(lightPatches(lamps.map(l => {
      const [x, z] = at(0, l.z), along = Math.min(6.5, 2 * (len / 2 - Math.abs(l.z)));
      return { kind: 'pool', size: alongZ ? BRIDGE.wide : along, d: alongZ ? along : BRIDGE.wide, color: C.pool, at: [x, TOP + 0.02, z] };
    })), light ||= lightMaterial(0.5));
    pool.renderOrder = 3; pool.name = 'bridge-light'; g.add(pool);
  }
  return g;
}
