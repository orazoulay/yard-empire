// @ts-check
// Goods in the world: one item (makeItem), a stack of them in hands or on a pad (Stack), and the pallets under the stacks.
// What each product looks like is in js/gfx/products.js; here they are placed, stacked and moved.
import * as THREE from 'three';
import { ITEMS } from './data/areas.js';
import { wood } from './textures.js';
import { Batch, blockPart, merge, solid } from './models.js';
import { padSlot, padSlotOn, padColumns } from './sim/yard.js';
import { productShape } from './gfx/products.js';

/** Vertical distance between stacked items of a type. */
export function stackStep(type) {
  const m = ITEMS[type]?.mesh;
  if (!m) return 0.2;
  if (m.step) return m.step;
  if (m.shape === 'box') return m.size[1] + 0.01;
  if (m.shape === 'cyl') return m.h + 0.02;
  if (m.shape === 'rock') return m.r * 1.15;
  if (m.shape === 'gem') return m.r * 1.7;
  return 0.25;
}

/** How far below its own middle an item reaches: what it must be lifted by to stand on a surface instead of in it. */
export function stackBase(type) {
  const m = ITEMS[type]?.mesh;
  if (!m) return 0;
  if (m.shape === 'box') return m.size[1] / 2;
  if (m.shape === 'log') return 0.17;
  return 0;   // everything else is made standing on the ground
}
/** The longest side of an item, for showing one at a set size (on a machine's sign). */
export function itemSize(type) {
  const m = ITEMS[type]?.mesh;
  if (!m) return 0.5;
  if (m.shape === 'box') return Math.max(...m.size);
  if (m.shape === 'cyl') return Math.max(m.r * 2, m.h);
  if (m.shape === 'log') return 1.1;
  if (m.shape === 'chair' || m.shape === 'hammer') return 0.75;
  return (m.r || 0.25) * 2.4;
}

// Pallets under the stacks on the pads: one shape, drawn together for the whole map.
const PALLET = { w: 1.5, d: 1.5, h: 0.11 };
let pallets = null;
/** Put a pallet w by d on the ground or a belt at (x, y, z), in the world. Returns how high its deck is. */
export function addPallet(scene, x, y, z, w = PALLET.w, d = PALLET.d) {
  if (!pallets) {
    const W = PALLET.w, D = PALLET.d, boards = [];
    for (const px of [-0.62, 0, 0.62]) boards.push(blockPart(0.14, 0.07, D, 0xb98d57, [px, 0.035, 0]));                                 // the runners it stands on
    [-0.62, -0.31, 0, 0.31, 0.62].forEach((pz, i) => boards.push(blockPart(W, 0.04, 0.24, i % 2 ? 0xd9b47c : 0xcfa76c, [0, 0.09, pz])));   // the deck
    pallets = new Batch(scene, merge(boards), solid(wood({ rx: 2 })), 170);
  }
  pallets.add(x, y, z, { sx: w / PALLET.w, sy: 1, sz: d / PALLET.d });
  return PALLET.h;
}

/** One item of `type` as a mesh of its own: a sample on a counter or a sign, an item sliding over a counter. */
export function makeItem(type) {
  const p = productShape(type);
  const m = new THREE.Mesh(p.geo, p.mat); m.castShadow = true;
  return m;
}

const FLY = 0.2;    // seconds a new item takes to reach its place
const POP = 0.12;   // seconds of the small bounce when it lands
const ease = k => 1 - Math.pow(1 - k, 3);

const stacks = new Set();   // every stack in the game, so that a change of graphics level reaches them all
let smallShadows = true;
/** Whether goods in stacks cast shadows: the richer graphics levels only (js/engine/quality.js, smallShadows). */
export function setSmallShadows(on) {
  if (on === smallShadows) return;
  smallShadows = on;
  for (const s of stacks) if (s.mesh) s.mesh.castShadow = on;
}

const feet = new Map();   // type -> its size seen from above, { x, z }: what padColumns lays out by
/** How much ground a good covers, from the middle of its shape outward on each side (the shape is shared: only read). */
function footOf(type) {
  if (!feet.has(type)) {
    const b = new THREE.Box3().setFromBufferAttribute(productShape(type).geo.attributes.position);
    feet.set(type, { x: 2 * Math.max(-b.min.x, b.max.x), z: 2 * Math.max(-b.min.z, b.max.z) });
  }
  return feet.get(type);
}

/**
 * Where item number `i` lies on a narrow pallet, one of the three or four on a machine's pad (pilesOf, js/sim/yard.js):
 * every layer alike, two goods one behind the other along the pallet, each turned to lie along it. A good too long for
 * two to fit on the pallet's length, or too wide for its width, is drawn smaller by as much as it takes, so that each
 * pile stays on its own pallet and the one beside it can be seen.
 * @param foot    the good's size seen from above, { x, z }
 * @param pallet  { wide, deep }
 * @returns {{ x, y, z, turn, scale }}
 */
export function narrowSlot(i, step, foot, pallet) {
  const long = Math.max(foot.x, foot.z), short = Math.min(foot.x, foot.z), layer = Math.floor(i / 2);
  const scale = Math.min(1, (pallet.deep - 0.04) / (2 * long + 0.03), (pallet.wide - 0.06) / short);
  return { x: 0, y: layer * step * scale, z: (i % 2 ? 0.5 : -0.5) * (long * scale + 0.03), turn: (foot.x >= foot.z ? Math.PI / 2 : 0) + (layer % 2 ? 0.04 : -0.04), scale };
}

const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3();

/**
 * Keeps a THREE.Group showing up to `maxVisible` items of `type` stacked upward, drawn together in one go (an
 * InstancedMesh of the product's shape: a stack of 24 planks is one draw, not 24).
 * A new item does not just appear: it flies in from `from` along a small arc, shrunk at first, and
 * bounces once when it lands. A stack that is carried can also lean (leanX, leanZ), more the higher
 * the item, so a tall stack sways like a tower of planks and not like one solid block.
 */
export class Stack {
  /**
   * @param from  where a new item comes from, in the stack's own space ({ x, y, z }); without it items pop up in place
   * @param pad   on a machine's output pad: its size and its pallet's ({ w, d, pallet }), so that goods beyond a full pile
   *              stand beside it (js/sim/yard.js, padColumns); `lift` is then how high the pallet holds the pile
   * @param narrow  on a narrow pallet, one of three or four on a pad: its size ({ wide, deep }); the goods lie along it (narrowSlot)
   */
  constructor(parent, { spread = 0, maxVisible = 24, from = null, pad = null, narrow = null } = {}) {
    this.group = new THREE.Group(); parent.add(this.group);
    this.mesh = null; this.slots = []; this.type = null; this.spread = spread; this.maxVisible = maxVisible;
    this.pad = pad; this.lay = null; this.lift = 0; this.narrow = narrow;
    this.from = from; this.clock = 0;
    this.leanX = 0; this.leanZ = 0;
    this.settled = true;   // nothing is arriving: animate() has nothing to move unless the stack leans
    stacks.add(this);
  }
  /** How many items show. */
  get count() { return this.slots.length; }
  /** For good: the stack leaves its holder and the list of every stack; its instances are freed, the product's shape and material are shared and stay. */
  dispose() { if (this.mesh) { this.group.remove(this.mesh); this.mesh.dispose(); this.mesh = null; } this.group.parent?.remove(this.group); stacks.delete(this); }
  /**
   * Let the stack show up to `n` items: a machine's output pad made bigger by the Mechanic of the credits store, or one
   * that still holds more than its size. It only grows, and its instances are made again only when it does.
   */
  room(n) {
    if (!(n > this.maxVisible)) return;
    this.maxVisible = n;
    const was = this.mesh;
    if (!was) return;   // made at the new size with its first item
    this.mesh = new THREE.InstancedMesh(was.geometry, was.material, n);
    this.mesh.instanceMatrix.array.set(was.instanceMatrix.array);   // the goods already there keep their places
    this.mesh.count = was.count; this.mesh.castShadow = was.castShadow; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    this.group.remove(was); was.dispose(); this.group.add(this.mesh);
  }
  /** @param instant  true to put new items straight in their place: for a stack that was out of sight and is caught up */
  set(type, count, instant = false) {
    if (instant) this.clock += 1;   // whatever was in the air when the stack went out of sight has landed by now
    if (this.type !== type) {
      if (this.mesh) { this.group.remove(this.mesh); this.mesh.dispose(); this.mesh = null; }
      this.slots = []; this.type = type;
      this.lay = type && this.pad ? padColumns(footOf(type), { ...this.pad, spread: this.spread }) : null;   // once for each good, not on a frame
      if (type) {
        const p = productShape(type);
        this.mesh = new THREE.InstancedMesh(p.geo, p.mat, this.maxVisible);
        this.mesh.count = 0; this.mesh.castShadow = smallShadows; this.mesh.receiveShadow = true;
        this.mesh.frustumCulled = false;   // its items move; whoever holds the stack is hidden whole when out of sight
        this.group.add(this.mesh);
      }
    }
    if (!type) return;
    count = Math.min(count, this.maxVisible, this.lay ? this.lay.max : Infinity);
    const step = stackStep(type);
    const base = this.spread ? stackBase(type) : 0;   // on a pad the goods stand on the pallet, not half in it
    let changed = false;
    while (this.slots.length < count) {
      const i = this.slots.length;
      let slot;
      if (this.narrow) {   // on a narrow pallet: two to a layer along it, shrunk if they must be
        slot = narrowSlot(i, step, footOf(type), this.narrow);
        slot.y += base * slot.scale;
      } else if (this.spread) {   // on a pad: two to a layer, every other layer turned a quarter
        slot = this.lay ? padSlotOn(i, step, this.spread, this.lay) : padSlot(i, step, this.spread);
        slot.y += base - (slot.low ? this.lift : 0);   // a column off the pallet stands on the belt
      } else {             // in the hands: one tower
        slot = { x: 0, y: i * step, z: 0, turn: (i % 2) * 0.08 };
      }
      slot.born = instant ? this.clock - 1 : this.clock;
      this.slots.push(slot);
      this.place(i, instant ? 1 : 0);
      if (!instant) this.settled = false;
      changed = true;
    }
    if (this.slots.length > count) { this.slots.length = count; changed = true; }
    if (changed) { this.mesh.count = this.slots.length; this.mesh.instanceMatrix.needsUpdate = true; }
  }
  /** Put item i where it belongs `age` seconds after it was added. */
  place(i, age) {
    const slot = this.slots[i], k = Math.min(1, age / FLY);
    let x = slot.x, y = slot.y, z = slot.z, scale = 1;
    if (k < 1) {
      const e = ease(k), f = this.from;
      if (f) { x = f.x + (slot.x - f.x) * e; y = f.y + (slot.y - f.y) * e + Math.sin(Math.PI * k) * 0.5; z = f.z + (slot.z - f.z) * e; }
      scale = 0.35 + 0.65 * e;
    } else if (age < FLY + POP) scale = 1 + 0.18 * Math.sin(Math.PI * (age - FLY) / POP);
    const h = slot.y * (1 + 0.15 * slot.y);   // the lean grows faster than the height: a curve, not a straight tilt
    _p.set(x + this.leanX * h, y, z + this.leanZ * h);
    _q.setFromEuler(_e.set(this.leanZ * 0.5, slot.turn, -this.leanX * 0.5));
    this.mesh.setMatrixAt(i, _m.compose(_p, _q, _s.setScalar(scale * (slot.scale ?? 1))));
  }
  /** Once a frame: move the items that are still arriving, and lean the stack. */
  animate(dt) {
    this.clock += dt;
    if (!this.mesh || (this.settled && this.leanX === 0 && this.leanZ === 0 && !this.leaned)) return;
    let arriving = false;
    for (let i = 0; i < this.slots.length; i++) {
      const age = this.clock - this.slots[i].born;
      if (age < FLY + POP) arriving = true;
      this.place(i, age);
    }
    this.leaned = this.leanX !== 0 || this.leanZ !== 0;   // one more pass after the lean ends puts the items back upright
    this.mesh.instanceMatrix.needsUpdate = true;
    this.settled = !arriving;
  }
  get height() { return this.type ? this.slots.length * stackStep(this.type) : 0; }
}
