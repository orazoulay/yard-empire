// @ts-check
// The ground of the spaceport, in the toy blocks of the yards: the pad's plot (drawn once the spaceport opens) and the
// lawn east of it, south of the Space Industry's yards, which the island holds whether the spaceport is open or not.
// What stands on the pad itself (the launch table, the service tower and the rocket) is js/rocket.js's.
//
// Everything here is still. It is built from the parts kit's blocks and rods in shared surfaces and joined with bake():
// the plot into the Pad's one group, the lawn a yard's width at a time (so the part out of sight is not drawn) into a
// mesh of each surface, the small things in meshes that throw no shadow, and what shines after dark into one more.
//
// Nothing on the lawn hides a yard: the camera looks north and down (SIGHT in js/sim/site.js, 17 up for every 11.5
// back), so a thing south of the yards' fence reaches no higher than that line, measured from 0.4 m inside the fence,
// and never over 8 m; tall things stand furthest south. lawnThings() lists each thing's footprint and height for the
// check in tests/spaceport-world.test.mjs. Nobody walks on the lawn or the plot.
import * as THREE from 'three';
import { bake } from '../engine/bake.js';
import { box, lit as glowAfterDark } from '../world.js';
import { SPACE } from '../data/missions.js';
import { LEAVES } from '../data/looks.js';
import { PAD_AT } from '../sim/rocket.js';
import { block, rod, part, GEO, INK } from './kit.js';
import { BALL } from './shapes.js';
import { shiningMaterial } from './lamps.js';

/** The rocket's paint: a white with a little sheen, and a glossy red for the noses (js/rocket.js uses them too). */
export const BODY = { roughness: 0.42, envMapIntensity: 0.6 };
export const GLOSS = { roughness: 0.22, metalness: 0.25, envMapIntensity: 1.0 };
export const C = {
  concrete: 0xd3cfc7, pad: 0xe2ded6, scorch: 0x6f6a64, trench: 0x34373c, joint: 0xa9a59d, fence: 0xd7dbe0, rail: 0xb9c0c8,
  red: 0xd8432e, white: 0xf3f4f2, navy: 0x1d2a44, steel: 0xb5bcc4, dark: 0x2f343b, glass: 0x2c4a66, asphalt: 0x5b6068,
  bowl: 0x9098a1, heart: 0x6f7780, kerb: 0xc4c2bb, yellow: 0xf2b630, orange: 0xe8742c, blue: 0x2f6fd6, trunk: 0x6b4a2f, gold: 0xd4a72c,
  lamp: 0xfff1c2, warm: 0xffd27a, beacon: 0xff4a3a, cool: 0xd6ecf7,
};

const plot = SPACE.plot;
/** The road from the pad's east gate along the lawn: its middle line and half its width. */
export const ROAD = { z: PAD_AT.z + 1.5, half: 2.1, x0: plot.maxX, x1: 84 };
/** Where the lawn is: east of the pad's plot and south of the Space Industry's yards' fence, to the island's edge. */
export const LAWN = { minX: plot.maxX, maxX: 90, minZ: plot.minZ - 4, maxZ: plot.maxZ };
/** The yards' south fence, north of the lawn: what the line of sight is measured from. */
const FENCE_Z = plot.minZ - 4;
const SIGHT = { slope: 17 / 11.5, inside: 0.4, top: 8 };
/** The most a thing whose north edge is at z may reach up, south of the yards' fence. */
export const sightTop = z => Math.min(SIGHT.top, SIGHT.slope * (z - FENCE_Z + SIGHT.inside));

// ------------------------------------------------------------------------------------------ drawing
let STILL = null, SMALL = null, LIT = null;   // where the parts of the thing being drawn go
const things = [];                           // [name, minX, maxX, minZ, maxZ, top]: what the lawn holds, for the check
/** A part that throws no shadow: paint, a lamp's glass, small things. */
const quiet = m => { m.castShadow = false; return m; };
/** A part that shines after dark in its own colour. */
const shine = m => { quiet(m); LIT.add(m); return m; };

/** The pieces of a lawn thing go into STILL; note its footprint and height (in the world). */
function thing(name, draw) {
  const g = new THREE.Group();
  STILL.add(g);
  draw(g);
  g.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(g);
  things.push([name, b.min.x, b.max.x, b.min.z, b.max.z, b.max.y]);
}

/** A tree: a trunk and two balls of leaves. */
function tree(g, x, z, s = 1, k = 0) {
  rod(g, 0.14 * s, 1.2 * s, C.trunk, x, 0.6 * s, z, 'y', undefined, 6);
  const leaf = (r, y, dx, c) => { const m = part(g, BALL, c, x + dx, y, z, { flatShading: true }); m.scale.setScalar(r); return m; };
  leaf(1.0 * s, 1.85 * s, 0, LEAVES[k % 3]);
  leaf(0.7 * s, 2.55 * s, 0.15 * s, LEAVES[(k + 1) % 3]);
}
/** A street lamp facing `face` (+1: its arm to the south). */
function lamp(g, x, z, face = 1) {
  rod(g, 0.07, 4.2, C.dark, x, 2.1, z, 'y', undefined, 6);
  block(g, 0.08, 0.08, 0.9, C.dark, x, 4.15, z + face * 0.4);
  quiet(block(g, 0.4, 0.12, 0.5, C.dark, x, 4.12, z + face * 0.85));
  shine(box(0.32, 0.05, 0.4, C.lamp, { map: null })).position.set(x, 4.05, z + face * 0.85);
}
/** A floodlight mast: a lattice of four legs, a platform and a bank of lamps turned toward (tx, tz). */
function floodMast(g, x, z, h, tx, tz) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(g, 0.12, h, 0.12, C.steel, x + sx * 0.35, h / 2, z + sz * 0.35);
  for (let y = 1.5; y < h - 0.5; y += 1.5) for (const s of [-1, 1]) { quiet(block(g, 0.8, 0.06, 0.06, C.steel, x, y, z + s * 0.35)); quiet(block(g, 0.06, 0.06, 0.8, C.steel, x + s * 0.35, y, z)); }
  block(g, 1.2, 0.1, 1.2, C.dark, x, h, z);
  const head = new THREE.Group(); head.position.set(x, h + 0.55, z); head.rotation.y = Math.atan2(tx - x, tz - z); g.add(head);
  block(head, 1.5, 0.9, 0.25, C.dark, 0, 0, 0);
  for (const dx of [-0.45, 0, 0.45]) for (const dy of [-0.2, 0.2]) { const m = box(0.36, 0.3, 0.04, C.lamp, { map: null }); m.position.set(dx, dy, 0.14); head.add(m); }
  head.updateMatrixWorld(true);
  for (const m of [...head.children].slice(1)) { m.applyMatrix4(head.matrix); shine(m); }   // the lamps leave the head for the glowing mesh
}
/** A red and white mast, `h` high, with a beacon on its top. */
function stripedMast(g, x, z, h, r = 0.09) {
  const band = h / 8;
  for (let i = 0; i < 8; i++) rod(g, r, band, i % 2 ? C.white : C.red, x, band * (i + 0.5), z, 'y', undefined, 8);
  shine(box(r * 3, r * 3, r * 3, C.beacon, { map: null, round: r * 1.4 })).position.set(x, h + r * 1.5, z);
}
/** A display rocket on a plinth: white body, a red nose and four red fins, in the toy look of the pad's. */
function displayRocket(g, x, z, h, r) {
  block(g, r * 3.2, 0.4, r * 3.2, C.kerb, x, 0.2, z, { round: 0.06 });
  const y0 = 0.4, body = (h - y0) * 0.72, hn = h - y0 - body, y1 = y0 + body;
  rod(g, r, body, C.white, x, y0 + body / 2, z, 'y', BODY, 16);
  rod(g, r * 1.02, body * 0.08, C.dark, x, y0 + body * 0.04, z, 'y', BODY, 16);
  rod(g, r * 1.02, body * 0.06, C.red, x, y0 + body * 0.62, z, 'y', BODY, 16);
  rod(g, r * 0.55, hn * 0.55, C.red, x, y1 + hn * 0.275, z, 'y', GLOSS, 16, r);
  rod(g, 0.001, hn * 0.45, C.red, x, y1 + hn * 0.775, z, 'y', GLOSS, 16, r * 0.55);
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + k * Math.PI / 2, f = block(g, r * 0.9, body * 0.2, 0.07, C.red, x + Math.cos(a) * r * 1.3, y0 + body * 0.11, z + Math.sin(a) * r * 1.3);
    f.rotation.y = -a;
  }
}
/** A toy car parked facing `turn`. */
function car(g, x, z, color, turn = 0) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = turn; g.add(c);
  block(c, 1.9, 0.45, 0.95, color, 0, 0.42, 0, { round: 0.12 });
  block(c, 1.0, 0.38, 0.85, color, -0.1, 0.8, 0, { round: 0.1 });
  quiet(block(c, 1.04, 0.24, 0.87, C.glass, -0.1, 0.82, 0, { round: 0.06 }));
  for (const sx of [-0.6, 0.6]) for (const sz of [-0.42, 0.42]) quiet(rod(c, 0.2, 0.14, INK.rubber, sx, 0.2, sz, 'z', undefined, 10));
}

/** A pipe lying on low blocks along the ground, through points [x, z] that turn at right angles. */
function groundPipe(g, pts, color, y = 0.3) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], len = Math.hypot(bx - ax, bz - az);
    if (len < 0.05) continue;
    quiet(rod(g, 0.12, len + 0.12, color, (ax + bx) / 2, y, (az + bz) / 2, ax === bx ? 'z' : 'x', undefined, 8));
  }
}

// ------------------------------------------------------------------------------------------ the pad's plot
/**
 * The parts of the plot that never change, under `g`, in the world's own coordinates: the apron with its joints, the
 * round pad with its yellow ring and scorch, the flame trench running south, the fence with a gate at the east where
 * the road comes in, the launch control tower in the north-east corner, two round cold tanks piped to the table, a
 * water tower, floodlight masts and four striped lightning masts.
 */
export function buildPlot(g) {
  const p = plot, cx = (p.minX + p.maxX) / 2, cz = (p.minZ + p.maxZ) / 2, w = p.maxX - p.minX, d = p.maxZ - p.minZ, X = PAD_AT.x, Z = PAD_AT.z;
  const glow = new THREE.Group(); g.add(glow);
  STILL = g; LIT = glow;
  block(g, w, 0.06, d, C.concrete, cx, 0.03, cz, { map: null });                                       // the apron
  for (let x = p.minX + 4; x < p.maxX - 1; x += 4) quiet(block(g, 0.06, 0.01, d - 0.4, C.joint, x, 0.065, cz, { map: null }));
  for (let z = p.minZ + 4; z < p.maxZ - 1; z += 4) quiet(block(g, w - 0.4, 0.01, 0.06, C.joint, cx, 0.066, z, { map: null }));
  // the way in from the gate: darker paving from the east fence to the pad
  quiet(block(g, p.maxX - X - 6, 0.012, ROAD.half * 2, C.asphalt, (p.maxX + X + 6) / 2, 0.068, ROAD.z, { map: null }));
  // the round pad: raised a little, a yellow ring around it, the scorch where the flames strike
  rod(g, 6.6, 0.14, C.pad, X, 0.07, Z, 'y', undefined, 40);
  quiet(part(g, GEO.ring(6.2, 0.07, 48), C.yellow, X, 0.15, Z)).rotation.x = Math.PI / 2;
  quiet(rod(g, 4.6, 0.012, C.scorch, X, 0.146, Z, 'y', undefined, 32));
  quiet(rod(g, 3.2, 0.012, 0x56524d, X, 0.15, Z, 'y', undefined, 28));
  // the flame trench, south of the table: a dark channel between two low walls, opening out on scorched ground
  quiet(block(g, 3.2, 0.02, 7.6, C.trench, X, 0.158, Z + 6.9, { map: null }));
  for (const s of [-1, 1]) block(g, 0.35, 0.45, 7.6, C.kerb, X + s * 1.78, 0.225, Z + 6.9, { round: 0.05 });
  quiet(block(g, 5.5, 0.012, 1.6, C.scorch, X, 0.07, p.maxZ - 0.9, { map: null }));
  // the fence: pale posts every three metres with red caps, two rails, and the gate on the east side where the road comes in
  const gate = z => z > ROAD.z - ROAD.half - 0.2 && z < ROAD.z + ROAD.half + 0.2;
  const post = (x, z) => { block(g, 0.14, 1.6, 0.14, C.fence, x, 0.8, z); quiet(block(g, 0.17, 0.12, 0.17, C.red, x, 1.66, z)); };
  for (let x = p.minX; x <= p.maxX + 0.01; x += 3) { post(x, p.minZ); post(x, p.maxZ); }
  for (let z = p.minZ + 3; z < p.maxZ - 0.01; z += 3) { post(p.minX, z); if (!gate(z)) post(p.maxX, z); }
  for (const y of [0.7, 1.35]) {
    quiet(block(g, w, 0.07, 0.05, C.rail, cx, y, p.minZ)); quiet(block(g, w, 0.07, 0.05, C.rail, cx, y, p.maxZ));
    quiet(block(g, 0.05, 0.07, d, C.rail, p.minX, y, cz));
    const n0 = ROAD.z - ROAD.half - 0.3, s0 = ROAD.z + ROAD.half + 0.3;   // the east side, either side of the gate
    quiet(block(g, 0.05, 0.07, n0 - p.minZ, C.rail, p.maxX, y, (p.minZ + n0) / 2));
    quiet(block(g, 0.05, 0.07, p.maxZ - s0, C.rail, p.maxX, y, (p.maxZ + s0) / 2));
  }
  for (const s of [-1, 1]) {   // the gate's two posts and its striped boom, raised
    const z = ROAD.z + s * (ROAD.half + 0.3);
    block(g, 0.3, 1.9, 0.3, C.white, p.maxX, 0.95, z, { round: 0.04 });
    quiet(block(g, 0.34, 0.2, 0.34, C.red, p.maxX, 1.95, z));
  }
  block(g, 0.5, 0.9, 0.5, C.yellow, p.maxX + 0.2, 0.45, ROAD.z + ROAD.half + 0.95, { round: 0.05 });   // the barrier, its boom raised
  for (let i = 0; i < 6; i++) quiet(block(g, 0.12, 0.7, 0.12, i % 2 ? C.white : C.red, p.maxX + 0.2, 1.25 + i * 0.7, ROAD.z + ROAD.half + 0.95));
  // the launch control tower in the north-east corner: a white base, a red band, a glazed room on top with a balcony, a dish
  const bx = p.maxX - 4, bz = p.minZ + 2.8;
  block(g, 6.2, 2.8, 3.4, C.white, bx, 1.4, bz, { round: 0.08 });
  block(g, 6.3, 0.35, 3.5, C.red, bx, 2.6, bz);
  shine(box(5.4, 0.5, 0.04, C.glass, { map: null })).position.set(bx, 1.55, bz + 1.72);
  block(g, 1.0, 1.7, 0.06, C.navy, bx - 2.2, 0.85, bz + 1.71);
  block(g, 3.6, 2.0, 2.6, C.white, bx + 0.6, 3.8, bz - 0.2, { round: 0.08 });
  shine(box(3.3, 0.85, 0.04, C.glass, { map: null })).position.set(bx + 0.6, 4.0, bz + 1.12);
  for (const s of [-1, 1]) shine(box(0.04, 0.85, 2.2, C.glass, { map: null })).position.set(bx + 0.6 + s * 1.82, 4.0, bz - 0.2);
  block(g, 4.2, 0.18, 3.2, C.navy, bx + 0.6, 4.88, bz - 0.2);
  quiet(block(g, 4.0, 0.08, 0.06, C.steel, bx + 0.6, 3.3, bz + 1.45));   // the balcony's rail
  quiet(block(g, 4.0, 0.06, 0.5, C.steel, bx + 0.6, 2.85, bz + 1.25));
  rod(g, 0.08, 1.2, C.steel, bx - 0.6, 5.5, bz - 0.8, 'y', undefined, 6);
  rod(g, 0.75, 0.2, C.white, bx - 0.6, 6.15, bz - 0.8, 'y', undefined, 16, 0.25).rotation.z = 0.5;   // the dish, turned to the pad and the sky
  rod(g, 0.03, 1.8, C.dark, bx + 2.3, 5.85, bz - 1.2, 'y', undefined, 4);
  // two round cold tanks in the south-east corner on legs, an orange or a blue belt each, piped along the ground to a
  // junction box under the table's corner
  const box0 = [X + 3.2, Z + 3.2];
  block(g, 0.9, 0.6, 0.9, C.dark, box0[0], 0.3, box0[1]);
  for (const [tx, tz, r, c, zl] of [[5.4, p.maxZ - 3.8, 1.6, C.orange, Z + 4.5], [9.7, Z + 4.9, 1.15, C.blue, Z + 3.9]]) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(g, 0.16, r + 0.4, 0.16, C.steel, tx + sx * r * 0.62, (r + 0.4) / 2, tz + sz * r * 0.62);
    part(g, GEO.ball(r, 20), C.white, tx, r + 0.9, tz);
    quiet(part(g, GEO.ring(r, 0.07, 28), c, tx, r + 0.9, tz)).rotation.x = Math.PI / 2;
    quiet(rod(g, 0.09, 1.1, C.steel, tx, 2 * r + 1.35, tz, 'y', undefined, 6));
    groundPipe(g, [[tx, tz], [tx, zl], [box0[0], zl], [box0[0], box0[1]]], c);
  }
  // the water tower in the south-west corner, which floods the pad at liftoff
  const wx = p.minX + 3.2, wz = p.maxZ - 3.4;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(g, 0.18, 5.2, 0.18, C.steel, wx + sx * 1.0, 2.6, wz + sz * 1.0);
  for (const y of [1.8, 3.6]) { for (const s of [-1, 1]) { quiet(block(g, 2.1, 0.08, 0.08, C.steel, wx, y, wz + s * 1.0)); quiet(block(g, 0.08, 0.08, 2.1, C.steel, wx + s * 1.0, y, wz)); } }
  rod(g, 1.45, 1.9, C.white, wx, 6.15, wz, 'y', undefined, 20);
  rod(g, 1.47, 0.3, C.red, wx, 6.5, wz, 'y', undefined, 20);
  part(g, GEO.dome(1.45, 20), C.white, wx, 7.1, wz).scale.y = 0.35;
  // floodlights on two masts, turned to the rocket
  floodMast(g, p.minX + 2.2, p.minZ + 3.0, 6.8, X, Z);
  floodMast(g, p.maxX - 2.0, p.maxZ - 1.6, 6.6, X, Z);
  // the four lightning masts that guard the pad, striped red and white
  for (const [mx, mz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) stripedMast(g, X + mx * 8.5, Z + mz * 7.5, 13);
  // the sign at the gate: the spaceport's own colours
  block(g, 2.6, 1.0, 0.12, C.navy, p.maxX + 1.6, 1.6, ROAD.z - ROAD.half - 1.0, { round: 0.04 });
  quiet(block(g, 2.3, 0.12, 0.13, C.gold, p.maxX + 1.6, 1.85, ROAD.z - ROAD.half - 1.0));
  quiet(block(g, 2.3, 0.12, 0.13, C.red, p.maxX + 1.6, 1.4, ROAD.z - ROAD.half - 1.0));
  for (const s of [-1, 1]) rod(g, 0.06, 1.1, C.steel, p.maxX + 1.6 + s * 1.1, 0.55, ROAD.z - ROAD.half - 1.0, 'y', undefined, 6);
  STILL = LIT = null;
  finish(g, glow);
}

/** Join what was drawn under `root` and give what shines after dark (under `lit`) its glowing material. */
function finish(root, lit) {
  if (lit) {
    root.remove(lit);
    bake(lit);
    const meshes = [];
    lit.traverse(o => { if (o.isMesh) meshes.push(o); });
    for (const m of meshes) {
      m.updateWorldMatrix(true, false); m.matrix.copy(m.matrixWorld); m.matrixAutoUpdate = false;
      if (m.geometry.attributes.color) m.material = glowing();          // joined: every corner shines in its own colour
      else glowAfterDark(m, m.material.color.getHex(), 0.35);          // one alone: a glowing twin of its own surface
      m.castShadow = false; m.name = 'spaceport-lit';
    }
    for (const m of meshes) { m.removeFromParent(); root.add(m); }
  }
  bake(root);
}
let shined = null;
/** The one material of what shines after dark here, each part in its own colour (js/sky.js turns it up at night). */
const glowing = () => (shined ||= shiningMaterial(0.35));

// ------------------------------------------------------------------------------------------ the lawn
/** The lawn is joined a yard's width at a time: where each stretch begins. */
const STRETCHES = [plot.maxX, 38, 64];

/**
 * What stands on the lawn east of the pad: the road from the pad's gate with its lamps and trees, a grandstand facing
 * the pad, a car park, a tank farm with its pipeline to the pad, a tracking dish, a visitors' centre with a garden of
 * rockets, and floodlight masts at the plot's corners.
 * @returns a group of joined meshes, in the world's own coordinates
 */
export function buildLawn() {
  const out = new THREE.Group(); out.name = 'spaceport-lawn';
  things.length = 0;
  const stretches = STRETCHES.map(() => ({ still: new THREE.Group(), lit: new THREE.Group() }));
  const at = x => { let i = 0; while (i + 1 < STRETCHES.length && x >= STRETCHES[i + 1]) i++; const s = stretches[i]; STILL = s.still; LIT = s.lit; };
  const Z = ROAD.z, H = ROAD.half, PIPE_Z = Z - H - 1.4;
  /** Ground the big things stand on: no tree or lamp goes there. */
  const taken = [[16.5, 23.5, 256.5, 267.2], [28.5, 37, 256.5, 267.2], [39, 64, 256, 268], [46, 55, 277, 285], [67, 90, 256, 268.5], [13.5, 16, 261, 263.5], [13.5, 16, 278, 280]];
  const free = (x, z, r = 1.2) => !taken.some(([a, b, c, d]) => x + r > a && x - r < b && z + r > c && z - r < d);

  // the road: asphalt with kerbs and a dashed line, in pieces along the stretches; a turning circle at its end
  for (let i = 0; i < STRETCHES.length; i++) {
    const x0 = Math.max(STRETCHES[i], ROAD.x0), x1 = Math.min(STRETCHES[i + 1] ?? ROAD.x1, ROAD.x1);
    if (x1 <= x0) continue;
    at(x0 + 0.1);
    quiet(block(STILL, x1 - x0, 0.03, H * 2, C.asphalt, (x0 + x1) / 2, 0.015, Z, { map: null }));
    for (const s of [-1, 1]) quiet(block(STILL, x1 - x0, 0.12, 0.22, C.kerb, (x0 + x1) / 2, 0.06, Z + s * (H + 0.11)));
    for (let x = x0 + 1; x + 1.4 < x1; x += 3) quiet(block(STILL, 1.4, 0.01, 0.12, C.white, x + 0.7, 0.035, Z, { map: null }));
  }
  at(ROAD.x1);
  quiet(rod(STILL, 4.2, 0.03, C.asphalt, ROAD.x1 + 1.5, 0.015, Z, 'y', undefined, 28));
  quiet(rod(STILL, 1.6, 0.18, LEAVES[0], ROAD.x1 + 1.5, 0.09, Z, 'y', undefined, 16));
  at(ROAD.x1); thing('roundabout tree', g => tree(g, ROAD.x1 + 1.5, Z, 0.8, 1));

  // lamps along the road's south side, trees between them, and trees along its north side where nothing stands
  for (let x = 16; x < ROAD.x1 - 1; x += 8) { at(x); thing('lamp', g => lamp(g, x, Z + H + 0.6, -1)); }
  for (let x = 20, k = 0; x < ROAD.x1; x += 8, k++) {
    const z = Z + H + 3.2 + (k % 2) * 1.6;
    if (free(x, z, 1.1)) { at(x); thing('tree', g => tree(g, x, z, 0.95 + (k % 3) * 0.12, k)); }
  }
  for (let x = 19, k = 0; x < 88; x += 5.5, k++) {
    const tx = x + (k % 2) * 1.2, tz = plot.maxZ - 0.6 - (k % 3) * 0.5;
    if (free(tx, tz, 0.9)) { at(tx); thing('shore tree', g => tree(g, tx, tz, 0.75 + (k % 2) * 0.2, k + 1)); }
  }

  // a grandstand facing the pad: five tiers rising to the east under a red canopy, flags along its top
  at(20);
  thing('grandstand', g => {
    const x0 = 17.5, z0 = 257.2, z1 = 266.6, mid = (z0 + z1) / 2, len = z1 - z0;
    for (let i = 0; i < 5; i++) {
      block(g, 1.1, 0.35 + i * 0.4, len, i % 2 ? C.white : C.blue, x0 + i * 1.1, (0.35 + i * 0.4) / 2, mid, { round: 0.04 });
      quiet(block(g, 0.12, 0.08, len, C.navy, x0 + i * 1.1 - 0.35, 0.39 + i * 0.4, mid));
    }
    block(g, 0.35, 2.7, len, C.navy, x0 + 5.3, 1.35, mid);
    for (const z of [z0 + 0.3, mid, z1 - 0.3]) block(g, 0.16, 3.6, 0.16, C.steel, x0 + 5.2, 1.8, z);
    const roof = block(g, 3.6, 0.16, len + 0.6, C.red, x0 + 3.6, 3.45, mid); roof.rotation.z = 0.16;
    for (let i = 0; i < 4; i++) {
      const z = z0 + 1 + i * (len - 2) / 3;
      quiet(rod(g, 0.03, 1.1, C.steel, x0 + 5.3, 4.1, z, 'y', undefined, 4));
      quiet(block(g, 0.04, 0.42, 0.7, [C.red, C.gold, C.blue, C.white][i], x0 + 5.3, 4.4, z + 0.36));
    }
  });
  // the car park by the grandstand: bays and a row of toy cars
  at(30);
  thing('car park', g => {
    quiet(block(g, 7.2, 0.03, 9.6, C.asphalt, 32.6, 0.016, 261.9, { map: null }));
    for (let i = 0; i <= 4; i++) quiet(block(g, 2.6, 0.01, 0.1, C.white, 30.4, 0.035, 257.6 + i * 2.15, { map: null }));
    for (let i = 0; i <= 4; i++) quiet(block(g, 2.6, 0.01, 0.1, C.white, 34.8, 0.035, 257.6 + i * 2.15, { map: null }));
    [[30.4, 258.7, 0xe23d3d], [30.4, 263.0, 0xf2c230], [34.8, 260.8, 0x3d7be2], [34.8, 265.1, 0xf0f0f0]].forEach(([x, z, c], i) => car(g, x, z, c, i < 2 ? 0 : Math.PI));
  });

  // the tank farm south of the Engine Test Works: two round tanks and two lying ones inside a low wall, a pump house,
  // and the pipeline that runs along the road to the pad
  at(45);
  const farm = { x0: 39.5, x1: 63.5, z0: 256.5, z1: 267.4 };
  thing('tank farm wall', g => {
    const { x0, x1, z0, z1 } = farm;
    for (const z of [z0, z1]) block(g, x1 - x0, 0.45, 0.3, C.kerb, (x0 + x1) / 2, 0.225, z, { round: 0.05 });
    for (const x of [x0, x1]) block(g, 0.3, 0.45, z1 - z0, C.kerb, x, 0.225, (z0 + z1) / 2, { round: 0.05 });
  });
  for (const [tx, tz, r] of [[44.5, 262.6, 2.5], [51.5, 262.6, 2.5]]) {
    thing('round tank', g => {
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; block(g, 0.2, r + 0.5, 0.2, C.steel, tx + Math.cos(a) * r * 0.7, (r + 0.5) / 2, tz + Math.sin(a) * r * 0.7); }
      part(g, GEO.ball(r, 22), C.white, tx, r + 0.95, tz);
      quiet(part(g, GEO.ring(r, 0.09, 32), C.orange, tx, r + 0.95, tz)).rotation.x = Math.PI / 2;
      quiet(rod(g, 0.12, 0.9, C.steel, tx + 0.8, 2 * r + 0.95, tz - 0.6, 'y', undefined, 6));
    });
  }
  for (const tz of [259.6, 264.4]) {
    thing('lying tank', g => {
      rod(g, 1.15, 6.4, C.white, 59.0, 1.75, tz, 'x', undefined, 18);
      for (const s of [-1, 1]) part(g, GEO.ball(1.15, 14), C.white, 59.0 + s * 3.2, 1.75, tz).scale.x = 0.45;
      quiet(rod(g, 1.17, 0.25, C.blue, 59.0, 1.75, tz, 'x', undefined, 18));
      for (const s of [-1, 1]) block(g, 0.5, 0.75, 1.9, C.kerb, 59.0 + s * 2.2, 0.375, tz);
    });
  }
  thing('pump house', g => {   // its window lit after dark
    block(g, 3.2, 2.2, 2.2, C.white, 56.0, 1.1, 262.0, { round: 0.06 });
    block(g, 3.4, 0.2, 2.4, C.orange, 56.0, 2.3, 262.0);
    shine(box(1.6, 0.5, 0.04, C.glass, { map: null })).position.set(56.0, 1.4, 263.12);
  });
  thing('tank farm pipes', g => {   // from the tanks south over the wall to the pipeline by the road
    for (const [x, c, dz] of [[48.0, C.orange, -0.25], [55.0, C.blue, 0.25]]) {
      const end = PIPE_Z + dz;
      rod(g, 0.16, end - 262.6, c, x, 0.8, (262.6 + end) / 2, 'z', undefined, 8);
    }
  });
  // the pipeline's two lines along the road on their sleepers, a stretch at a time so that each stretch draws its own
  for (const [x0, x1] of [[plot.maxX, 38], [38, 55.2]]) {
    at(x0 + 0.1);
    for (let x = x0 + 1.5; x < x1; x += 3) quiet(block(STILL, 0.25, 0.64, 1.1, C.kerb, x, 0.32, PIPE_Z));
    for (const [dz, c, xe] of [[-0.25, C.orange, 48.16], [0.25, C.blue, 55.16]]) {
      const e = Math.min(x1, xe);
      if (e <= x0) continue;
      rod(STILL, 0.16, e - x0, c, (x0 + e) / 2, 0.8, PIPE_Z + dz, 'x', undefined, 8);
    }
  }
  // the tracking dish south of the road: a pedestal, a turntable and a yoke holding the bowl by its hub, tilted 40° up
  // from the ground toward the west-south-west, over the pad and the sea; a white rim round a darker grey bowl, and
  // three struts meeting at a feed horn raised over its middle. Not turned straight south: the camera looks down from
  // the south at about the same angle, and a bowl facing it shows a flat round face (a clock); seen from the side it
  // shows its depth, its back and the horn standing off it.
  at(52);
  thing('tracking dish', g => {
    const x = 50.0, z = 280.2, axle = 4.0;
    block(g, 2.4, 0.5, 2.4, C.kerb, x, 0.25, z, { round: 0.06 });
    rod(g, 0.5, 2.2, C.white, x, 1.6, z, 'y', undefined, 12, 0.7);
    rod(g, 0.75, 0.25, C.dark, x, 2.82, z, 'y', undefined, 16);                  // the turntable
    const head = new THREE.Group(); head.position.set(x, 0, z); head.rotation.y = -1.15; g.add(head);   // the bowl's face to the west-south-west
    block(head, 2.2, 0.3, 0.9, C.white, 0, 3.08, 0, { round: 0.05 });            // the yoke's foot
    for (const s of [-1, 1]) block(head, 0.28, 1.2, 0.7, C.white, s * 0.96, 3.75, 0, { round: 0.05 });   // its arms, up to the axle
    rod(head, 0.16, 2.3, C.steel, 0, axle, 0, 'x', undefined, 8);                // the axle through them
    const dish = new THREE.Group(); dish.position.set(0, axle, 0); dish.rotation.x = 50 * Math.PI / 180; head.add(dish);   // 40° up from the ground
    rod(dish, 0.6, 0.4, C.white, 0, 0.1, 0, 'y', undefined, 14);                 // the hub, on the axle
    rod(dish, 2.4, 0.7, C.white, 0, 0.55, 0, 'y', undefined, 24, 0.7);           // the bowl's back
    rod(dish, 2.52, 0.1, C.red, 0, 0.84, 0, 'y', undefined, 24);                 // a red edge under the rim
    rod(dish, 2.02, 0.04, C.bowl, 0, 0.92, 0, 'y', undefined, 24);               // the bowl's face, darker than its white rim
    rod(dish, 0.95, 0.04, C.heart, 0, 0.94, 0, 'y', undefined, 16);              // and darker still at its heart
    for (const a of [0, 2.094, 4.189]) {
      const arm = new THREE.Group(); arm.rotation.y = a + 0.5; dish.add(arm);
      rod(arm, 0.05, 2.38, C.dark, 0.95, 1.64, 0, 'y', undefined, 6).rotation.z = 0.925;   // from the rim (1.9 out) up to the horn
    }
    rod(dish, 0.2, 0.55, C.dark, 0, 2.6, 0, 'y', undefined, 10, 0.3);            // the feed horn
    rod(dish, 0.2, 0.12, C.red, 0, 2.93, 0, 'y', undefined, 10);
  });

  // the visitors' centre south of the Rocket Fuel Plant: a low white hall with a glazed front and a red band, a
  // garden of display rockets before it, flags, and the car park at the road's end
  at(75);
  thing('visitors centre', g => {
    const x = 74.0, z = 260.6;
    block(g, 11.0, 2.8, 6.0, C.white, x, 1.4, z, { round: 0.1 });
    block(g, 11.2, 0.4, 6.2, C.red, x, 2.6, z);
    block(g, 9.0, 0.6, 4.0, C.navy, x + 0.6, 3.1, z - 0.4, { round: 0.06 });
    rod(g, 1.2, 0.4, C.gold, x - 3.4, 3.05, z - 0.4, 'y', undefined, 20);   // the round gold emblem on its roof
    quiet(rod(g, 0.9, 0.42, C.navy, x - 3.4, 3.05, z - 0.4, 'y', undefined, 20));
    block(g, 2.0, 2.0, 0.3, C.navy, x - 1.0, 1.0, z + 3.05);
  });
  at(75);
  for (const dx of [-4.2, -2.6, 1.6, 3.2]) shine(box(1.3, 1.3, 0.04, C.glass, { map: null })).position.set(74.0 + dx, 1.3, 263.62);
  at(75);
  thing('rocket garden', g => {
    displayRocket(g, 67.0, 266.0, 6.4, 0.42);
    displayRocket(g, 71.5, 266.4, 7.4, 0.5);
    displayRocket(g, 76.0, 266.0, 5.4, 0.36);
    for (const [fx, c] of [[79.5, C.red], [81.0, C.gold], [82.5, C.blue]]) {
      quiet(rod(g, 0.04, 4.6, C.steel, fx, 2.3, 266.6, 'y', undefined, 4));
      quiet(block(g, 0.04, 0.55, 0.9, c, fx, 4.2, 267.08));
    }
  });
  at(85);
  thing('visitors car park', g => {
    quiet(block(g, 5.4, 0.03, 10.0, C.asphalt, 87.2, 0.016, 261.4, { map: null }));
    for (let i = 0; i <= 4; i++) quiet(block(g, 3.0, 0.01, 0.1, C.white, 88.2, 0.035, 257.0 + i * 2.2, { map: null }));
    [[88.2, 258.1, 0x2f9e6b], [88.2, 262.5, 0xe8742c], [88.2, 264.7, 0x3c434c]].forEach(([x, z, c]) => car(g, x, z, c, Math.PI));
  });
  // the floodlight masts on the lawn by the pad's east fence, turned to the rocket
  at(14);
  thing('lawn floodlight', g => floodMast(g, 14.6, 262.2, 6.8, PAD_AT.x, PAD_AT.z));
  at(14);
  thing('lawn floodlight', g => floodMast(g, 14.6, 279.0, 6.8, PAD_AT.x, PAD_AT.z));
  STILL = LIT = null;

  stretches.forEach((s, i) => {
    const g = new THREE.Group(); g.name = 'spaceport-lawn-' + i;
    g.add(s.still); g.add(s.lit);
    finish(g, s.lit);
    // every mesh in the world's own place, still: nothing here moves, so its matrices are worked out once
    g.updateMatrixWorld(true);
    out.add(g);
  });
  out.traverse(o => { if (o.isMesh) o.matrixAutoUpdate = false; });
  out.updateMatrixWorld(true);
  return out;
}

/** What the lawn holds, as last built: [name, minX, maxX, minZ, maxZ, top], for the check that nothing hides a yard. */
export const lawnThings = () => things.map(t => t.slice());
