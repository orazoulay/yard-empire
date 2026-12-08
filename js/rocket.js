// @ts-check
// The spaceport in the world: the pad's plot south of the Payload Hall, and on it the rocket of the mission being built,
// as far as its stages are done. What stands where is worked out as plain numbers in js/sim/rocket.js; this file only
// draws it, in the toy blocks of the yards, with the parts kit's blocks and rods (js/gfx/kit.js) in shared surfaces,
// joined with bake().
//
// The plot and the lawn beside it are js/gfx/launchsite.js's: the lawn stands from the start, the plot once the
// spaceport opens. The rocket is drawn again only when a stage is done: its launch table and service tower are joined
// into a still mesh of their own, and what flies (the engines, the stages, the boosters, the nose) is a group of its
// own, joined too, that climbs at the launch (js/game/spaceport.js). The flames under it are three meshes that flicker.
//
// The look: a toy rocket. White sections with a little sheen, a black band at the foot of each, a red ring and four red
// fins on the first stage, a glossy red nose and red booster noses, dark metal bells with copper lips; a launch table on
// four pillars with a striped deck and the flame hole; a red lattice tower with swing arms, a crane and a beacon.
import * as THREE from 'three';
import { bake, moving } from './engine/bake.js';
import { release, shape } from './engine/materials.js';
import { block, rod, part, GEO, INK, flameMaterials } from './gfx/kit.js';
import { box, lit } from './world.js';
import { merge } from './models.js';
import { buildPlot, buildLawn, BODY, GLOSS } from './gfx/launchsite.js';
import { PAD_AT, rocketParts } from './sim/rocket.js';

const PAINT = { body: 0xf6f7f5, band: 0x24272c, red: 0xd8432e, bell: 0x3c4149, copper: 0xd08a55, deck: 0x5d636b, pillar: 0xc9c5bd, tower: 0xd8432e, core: 0x6b7178 };
const METAL = { metalness: 0.6, roughness: 0.35, envMapIntensity: 0.9 };
const SEG = 24;   // the sides of a body section: round, as a toy is
/** An eighth of a tube one unit round and high: a black panel of the roll pattern, wrapped round the first stage. */
const ROLL = shape('rocket-roll', () => new THREE.CylinderGeometry(1, 1, 1, 6, 1, true, 0, Math.PI / 4));
/** How wide the rocket is at height y over the pad: its widest section there (the tower's arms reach to it). */
function widthAt(parts, y) {
  let r = 0;
  for (const q of parts) if (['stage1', 'stage2', 'fairing', 'nose'].includes(q.kind) && y >= q.y && y <= q.y + q.h) r = Math.max(r, q.kind === 'nose' ? q.r * (1 - (y - q.y) / q.h) : q.r);
  return r;
}

/** One part of the rocket (js/sim/rocket.js) under `g`, which stands at the pad's middle. `parts`: all of them. */
function drawPart(g, q, parts, arms = null) {
  const mid = q.y + q.h / 2;
  if (q.kind === 'table') {
    // four concrete pillars, a dark steel deck striped yellow and black on its face, the flame hole, hold-down clamps
    const r = q.r, deck = 0.28, ph = q.h - deck;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(g, r * 0.55, ph, r * 0.55, PAINT.pillar, q.x + sx * r * 0.72, ph / 2, q.z + sz * r * 0.72, { round: 0.05 });
    block(g, r * 2, deck, r * 2, PAINT.deck, q.x, q.h - deck / 2, q.z, { round: 0.04 });
    block(g, r * 2.02, 0.1, 0.04, INK.hazard, q.x, q.h - deck / 2, q.z + r + 0.005, { map: null });
    for (let i = 0; i < 8; i++) block(g, r * 0.12, 0.1, 0.05, PAINT.band, q.x - r + (i + 0.5) * r / 4, q.h - deck / 2, q.z + r + 0.012, { map: null }).rotation.z = 0.6;
    block(g, r * 0.95, 0.02, r * 0.95, 0x1d1f23, q.x, q.h + 0.005, q.z, { map: null });   // the hole the flames go down
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + k * Math.PI / 2;
      block(g, 0.32, 0.4, 0.32, INK.hazard, q.x + Math.cos(a) * r * 0.62, q.h + 0.2, q.z + Math.sin(a) * r * 0.62, { round: 0.04 });
    }
  } else if (q.kind === 'tower') {
    // a red lattice round a grey lift shaft: corner posts, a floor every two metres, a brace across each face
    const r = q.r, h = q.h, x = q.x, z = q.z, n = Math.floor((h - 0.5) / 2);
    block(g, r * 2.8, 0.4, r * 2.8, PAINT.pillar, x, 0.2, z, { round: 0.05 });
    block(g, r * 0.9, h - 0.4, r * 0.9, PAINT.core, x, 0.4 + (h - 0.4) / 2, z);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(g, 0.16, h - 0.4, 0.16, PAINT.tower, x + sx * r, 0.4 + (h - 0.4) / 2, z + sz * r);
    const bay = (h - 0.4) / n, diag = Math.hypot(r * 2, bay), lean = Math.atan2(r * 2, bay);
    for (let i = 1; i <= n; i++) {
      const y = 0.4 + i * bay;
      for (const s of [-1, 1]) { block(g, r * 2, 0.12, 0.12, PAINT.tower, x, y, z + s * r); block(g, 0.12, 0.12, r * 2, PAINT.tower, x + s * r, y, z); }
      const ym = y - bay / 2, flip = i % 2 ? 1 : -1;
      for (const s of [-1, 1]) {
        block(g, 0.07, diag, 0.07, PAINT.tower, x, ym, z + s * r).rotation.z = flip * lean;
        block(g, 0.07, diag, 0.07, PAINT.tower, x + s * r, ym, z).rotation.x = flip * lean;
      }
    }
    // the swing arms: to the rocket's side at two heights, each a dark walkway with a red rail, hinged at the tower;
    // in the last second before liftoff they swing back north along it (Pad.swing), so each is joined on its own and moves
    for (const k of [0.42, 0.8]) {
      const y = 0.4 + Math.round((h - 0.4) * k / bay) * bay, reach = widthAt(parts, y), end = q.x < 0 ? -(reach + 0.05) : reach + 0.05;
      if (reach <= 0) continue;
      const from = x + r, len = end - from;
      if (len <= 0.2) continue;
      const hinge = new THREE.Group(); hinge.position.set(from, y, z); hinge.userData.turn = Math.sign(len) * 1.4;   // how far it swings: about 80°, to the north
      block(hinge, len, 0.3, 0.7, INK.dark, len / 2, 0.15, 0);
      block(hinge, len, 0.08, 0.06, PAINT.tower, len / 2, 0.75, 0.33);
      block(hinge, len, 0.08, 0.06, PAINT.tower, len / 2, 0.75, -0.33);
      bake(hinge); g.add(moving(hinge)); arms?.push(hinge);
    }
    // the crane on its top, a lightning rod and the beacon
    block(g, r * 2.4, 0.3, r * 2.4, PAINT.tower, x, h + 0.15, z);
    block(g, 0.3, 1.0, 0.3, INK.hazard, x, h + 0.8, z);
    block(g, r * 4 + 1.5, 0.22, 0.25, INK.hazard, x + r * 1.5, h + 1.4, z);
    rod(g, 0.015, 1.6, INK.dark, x + r * 3.2, h + 0.6, z, 'y', undefined, 4);
    rod(g, 0.04, 2.2, INK.steel, x - r * 0.5, h + 1.4, z, 'y', undefined, 6);
    const beacon = lit(box(0.24, 0.24, 0.24, 0xff4a3a, { map: null, round: 0.1 }), 0xff4a3a, 0.8);
    beacon.position.set(x - r * 0.5, h + 2.6, z); g.add(beacon);
  } else if (q.kind === 'engine') {
    // a dark metal bell, a copper lip at its mouth, a short throat on top
    rod(g, q.top, q.h, PAINT.bell, q.x, mid, q.z, 'y', METAL, 18, q.r);
    part(g, GEO.ring(q.r * 0.98, Math.max(0.03, q.r * 0.06), 22), PAINT.copper, q.x, q.y + 0.03, q.z, METAL).rotation.x = Math.PI / 2;
    rod(g, q.top * 1.15, q.h * 0.18, PAINT.band, q.x, q.y + q.h * 0.91, q.z, 'y', METAL, 14);
  } else if (q.kind === 'booster') {
    // white, with a black skirt at its foot and a red ring near its top
    rod(g, q.r, q.h, PAINT.body, q.x, mid, q.z, 'y', BODY, SEG);
    rod(g, q.r * 1.06, Math.min(0.5, q.h * 0.09), PAINT.band, q.x, q.y + Math.min(0.5, q.h * 0.09) / 2, q.z, 'y', BODY, SEG, q.r * 1.12);
    rod(g, q.r * 1.02, Math.min(0.3, q.h * 0.05), PAINT.red, q.x, q.y + q.h * 0.86, q.z, 'y', BODY, SEG);
  } else if (q.kind === 'boosterNose') {
    rod(g, q.r * 0.5, q.h * 0.55, PAINT.red, q.x, q.y + q.h * 0.275, q.z, 'y', GLOSS, SEG, q.r);
    rod(g, 0.001, q.h * 0.45, PAINT.red, q.x, q.y + q.h * 0.775, q.z, 'y', GLOSS, SEG, q.r * 0.5);
  } else if (q.kind === 'nose') {
    // a glossy red nose, curved like an ogive: three cones, each narrower
    const r = q.r, h = q.h;
    rod(g, r * 0.78, h * 0.4, PAINT.red, q.x, q.y + h * 0.2, q.z, 'y', GLOSS, SEG, r);
    rod(g, r * 0.4, h * 0.36, PAINT.red, q.x, q.y + h * 0.58, q.z, 'y', GLOSS, SEG, r * 0.78);
    rod(g, 0.001, h * 0.24, PAINT.red, q.x, q.y + h * 0.88, q.z, 'y', GLOSS, SEG, r * 0.4);
  } else {
    // a section of the body: white, a black band at its foot (the engine band of the first stage), a band where it
    // meets the next; the first stage has a red ring, a black and white roll pattern and four red fins
    const r = q.r, h = q.h, foot = Math.min(q.kind === 'stage1' ? 0.7 : 0.4, h * 0.12);
    if (q.kind === 'fairing') {
      // the fairing widens out of the stage under it, then runs straight
      const under = parts.find(o => o.kind === 'stage2') || parts.find(o => o.kind === 'stage1');
      const from = under ? under.r : r * 0.8, cone = Math.min(0.9, h * 0.25);
      rod(g, r, cone, PAINT.body, q.x, q.y + cone / 2, q.z, 'y', BODY, SEG, from);
      rod(g, r, h - cone, PAINT.body, q.x, q.y + cone + (h - cone) / 2, q.z, 'y', BODY, SEG);
      rod(g, r * 1.012, 0.1, PAINT.band, q.x, q.y + cone + 0.05, q.z, 'y', BODY, SEG);
      block(g, 0.05, h - cone - 0.2, 0.04, 0xc9cfd5, q.x, q.y + cone + (h - cone) / 2, q.z + r + 0.005, { map: null });   // the seam the halves part along
      return;
    }
    rod(g, r, h, PAINT.body, q.x, mid, q.z, 'y', BODY, SEG);
    rod(g, r * 1.012, foot, PAINT.band, q.x, q.y + foot / 2 + 0.01, q.z, 'y', BODY, SEG);
    const top = Math.min(0.3, h * 0.06);   // its top a little under the section's, so the two never draw over each other
    rod(g, r * 1.012, top, PAINT.band, q.x, q.y + h - top / 2 - 0.04, q.z, 'y', BODY, SEG);
    if (q.kind === 'stage1') {
      rod(g, r * 1.014, Math.min(0.45, h * 0.07), PAINT.red, q.x, q.y + h * 0.62, q.z, 'y', BODY, SEG);
      // the roll pattern: four black panels round the stage just under its top band
      const ph = Math.min(1.2, h * 0.12), py = q.y + h - top - 0.1 - ph / 2;
      for (let k = 0; k < 4; k++) {
        const m = part(g, ROLL, PAINT.band, q.x, py, q.z, BODY);
        m.scale.set(r * 1.014, ph, r * 1.014); m.rotation.y = k * Math.PI / 2;
      }
      // four red fins at the foot, between the boosters' places
      for (let k = 0; k < 4; k++) {
        const a = Math.PI / 4 + k * Math.PI / 2, len = r * 0.5, fh = Math.min(2.2, h * 0.22);
        const f = block(g, len, fh, 0.09, PAINT.red, q.x + Math.cos(a) * (r + len / 2 - 0.05), q.y + fh / 2 + 0.05, q.z + Math.sin(a) * (r + len / 2 - 0.05), { round: 0.03 });
        f.rotation.y = -a;
      }
    } else {
      rod(g, r * 1.014, Math.min(0.25, h * 0.05), PAINT.red, q.x, q.y + h * 0.7, q.z, 'y', BODY, SEG);
    }
  }
}

/**
 * The flames under the bells and the boosters, as three meshes: a white-hot core, an orange flame and a red glow
 * round it, each widest at the bell and coming to a point under it. Made once for each mission (shared shapes).
 */
function drawFlames(fire, parts, mission) {
  const feet = parts.filter(q => q.kind === 'engine' || q.kind === 'booster');
  const layer = (name, k, len, seg) => shape(`rocket-flame|${mission.id}|${parts.length}|${name}`, () => merge(feet.map(q => {
    const r = q.r * (q.kind === 'booster' ? 0.8 : 0.92) * k, l = q.r * len * (q.kind === 'booster' ? 0.85 : 1);
    return { geo: new THREE.ConeGeometry(r, l, seg, 1, true).rotateX(Math.PI).translate(0, -l / 2, 0), at: [q.x, q.y, q.z] };
  })));
  const m = flameMaterials();
  const add = (geo, mat, order) => { const o = new THREE.Mesh(geo, mat); o.renderOrder = order; o.castShadow = false; o.frustumCulled = false; fire.add(o); };
  add(layer('glow', 1.35, 9.5, 12), m.glow, 4);
  add(layer('mid', 0.95, 7, 14), m.mid, 3);
  add(layer('core', 0.55, 3.2, 12), m.core, 2);
}

export class Pad {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.visible = false;
    scene.add(this.group);
    // the lawn east of the pad stands from the start: the island holds it whether the spaceport is open or not
    this.lawn = buildLawn();
    scene.add(this.lawn);
    this.plot = null;       // made the first time the spaceport is shown
    this.rocket = null;     // the table and tower with what flies under them, as last drawn
    this.key = '';
    this.arms = [];         // the swing arms of the tower (swing)
  }

  /**
   * Draw the pad as the company has it. Called often; it only works when something changed.
   * @param open     the spaceport is open: before that the ground south of the Payload Hall is bare
   * @param mission  the mission whose rocket stands on the pad (the one being built, or the one being launched), or null
   * @param stages   how many of its stages are done
   * @param key      padKey() of the three
   * @returns true when the picture changed
   */
  sync(open, mission, stages, key) {
    if (key === this.key) return false;
    this.key = key;
    this.group.visible = open;
    if (!open) return true;
    if (!this.plot) { this.plot = new THREE.Group(); buildPlot(this.plot); this.group.add(this.plot); }
    if (this.rocket) { release(this.rocket); this.rocket = this.flight = this.fire = null; this.arms = []; }
    const parts = mission ? rocketParts(mission, stages) : [];
    if (!parts.length) return true;
    const rocket = new THREE.Group(), flight = new THREE.Group();
    rocket.position.set(PAD_AT.x, 0, PAD_AT.z);
    const arms = this.arms = [];
    for (const q of parts) drawPart(q.kind === 'table' || q.kind === 'tower' ? rocket : flight, q, parts, arms);
    // the flames, lit at liftoff: under each bell, and under each booster
    const fire = new THREE.Group();
    drawFlames(fire, parts, mission);
    fire.visible = false;
    flight.add(moving(fire));   // it flickers: never joined
    bake(flight); moving(flight);   // what flies is joined on its own and climbs as one
    rocket.add(flight); bake(rocket);
    this.group.add(rocket);
    this.rocket = rocket; this.flight = flight; this.fire = fire;
    this.foot = Math.min(...parts.filter(q => q.kind === 'engine' || q.kind === 'booster').map(q => q.y), 0.8);   // where the flames start: the bells' foot
    return true;
  }

  /**
   * The swing arms: k 0 against the rocket, 1 swung back to the tower (js/game/spaceport.js: over the last second of
   * the count, and kept back while it flies).
   */
  swing(k) {
    const e = k * k * (3 - 2 * k);
    for (const a of this.arms || []) a.rotation.y = a.userData.turn * e;
  }

  /** How high what flies is, in metres over the pad: 0 on the pad, and hidden once out of sight. Its flames burn from liftoff. */
  lift(y, gone = false) {
    if (!this.flight) return;
    if (y > 0) this.swing(1);
    this.flight.position.y = y;
    this.flight.visible = !gone;
    const fire = this.fire;
    fire.visible = y > 0 && !gone;
    if (fire.visible) {   // a flicker, and the flame stretches as the climb speeds up; scaled from the bells' foot
      const s = Math.min(2.2, 1 + y / 80) * (0.88 + Math.random() * 0.24), foot = this.foot;
      fire.scale.set(1, s, 1); fire.position.y = foot * (1 - s);
    }
  }
}
