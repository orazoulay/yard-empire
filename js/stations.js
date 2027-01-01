// 3D stations built from data: Source, ProcessorStation, Shop, Quay, Plot.
import * as THREE from 'three';
import { box, cyl, paintOf, GLOW } from './world.js';
import { glowing, release } from './engine/materials.js';
import { softShadow, stripes } from './textures.js';
import { addPallet, makeItem, Stack, stackBase } from './items3d.js';
import { Processor } from './sim/processor.js';
import { RECIPES, ITEMS, AREAS } from './data/areas.js';
import { fmt } from './format.js';
import { plotTag, waitLabel } from './ui-logic.js';
import { lookOf, SKINS, SHOP_BODY } from './data/looks.js';
import { icon, EFFECT_ICON } from './icons.js';
import { TUNING } from './data/tuning.js';
import { machineTraits, pilesOf } from './sim/yard.js';
import { addLightPool } from './scenery.js';
import { buildMachine } from './gfx/machines.js';
import { productShape } from './gfx/products.js';
import { buildMine, buildDerrick } from './gfx/sources.js';
import { buildShop, COUNTER_TOP, SAMPLE_AT, TILL_AT } from './gfx/shops.js';
import { buildQuay, DECK } from './gfx/harbour.js';
import { bake, moving } from './engine/bake.js';

const PICK_RATE = TUNING.pickRate, DROP_RATE = TUNING.dropRate, PZ = TUNING.procZone;
// The camera looks down at a slant, so a figure's head is drawn about 1.5 further "up" the screen than its feet.
// Someone who stands right at the belt is therefore drawn half on top of it. These distances leave ground to see.
const FRONT = 2.4;   // how far in front of a pad's middle a worker stands
const REACH = 1.2;   // how much further forward than its circle a pad's zone reaches, so the player can use it from there too
const EDGE = 2.7;    // how far from the middle of a pile a worker stands: at its edge

export function dashedPad(w, d, fill = 'rgba(0,0,0,0.18)') {
  const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * d / w);
  const g = c.getContext('2d');
  g.fillStyle = fill; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = '#fff'; g.lineWidth = 10; g.setLineDash([34, 20]); g.strokeRect(8, 8, c.width - 16, c.height - 16);
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.02; return m;
}

/** The moving surface of a conveyor: chevrons pointing the way the goods travel, in the colours of the yard's location. */
const beltImages = new Map();
/** The picture of a belt's surface in these colours, drawn once for each pair. */
function beltImage({ surface, chevron }) {
  const key = surface + chevron;
  if (!beltImages.has(key)) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = surface; g.fillRect(0, 0, 64, 64);
    g.strokeStyle = chevron; g.lineWidth = 7; g.lineJoin = 'miter';
    for (const x of [-32, 0, 32, 64]) { g.beginPath(); g.moveTo(x, 4); g.lineTo(x + 22, 32); g.lineTo(x, 60); g.stroke(); }
    beltImages.set(key, c);
  }
  return beltImages.get(key);
}
function beltTexture(paint) {
  const tex = new THREE.CanvasTexture(beltImage(paint));
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(6, 1); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
/**
 * The surface of a conveyor's frame: the yard's own paint, or a skin of the credits store (SKINS in js/data/looks.js)
 * with its metal and, for neon, its glow: seen by day too, brighter after dark. Shared by every machine of that paint,
 * and never changed.
 */
function beltFrame(paint) {
  const m = paintOf(paint.frame, { roughness: paint.roughness ?? 0.45, metalness: paint.metalness ?? 0.45, ...(paint.shine ? { envMapIntensity: paint.shine } : {}) });
  return paint.glow ? glowing(m, paint.glow, 0.55, GLOW) : m;
}
/** Shrinks back to rest after a knock: 1 right after it, 0 when it is over. */
const settle = (kick, dt, rate = 5) => Math.max(0, kick - dt * rate);

export class Zone {
  /** @param front  how far the zone is stretched toward the camera (0 = a plain circle) */
  constructor(x, z, radius, kind, station, front = 0) { this.x = x; this.z = z; this.radius = radius; this.kind = kind; this.station = station; this.front = front; }
  /** @param reach  how much further than the zone's own radius still counts: the player's Long reach (research), 1 for everybody else */
  contains(p, reach = 1) {
    const nearZ = this.z + Math.max(0, Math.min(this.front, p.z - this.z));   // the nearest point of the middle line
    return Math.hypot(p.x - this.x, p.z - nearZ) <= this.radius * reach;
  }
}

class Station {
  constructor(game, area, cfg) {
    this.game = game; this.area = area; this.id = cfg.id; this.type = cfg.type;
    this.x = cfg.x; this.z = cfg.z;
    this.group = new THREE.Group(); this.group.position.set(cfg.x, 0, cfg.z); game.scene.add(this.group);
    this.zones = [];
    this.seen = true;
  }
  /**
   * Show or hide everything this station draws. A station that is out of the camera's sight is not
   * drawn, and none of its parts is moved or even looked at, until it comes into sight again; its
   * rules run all the same. Returns true when this call changed something.
   */
  show(seen) {
    if (seen === this.seen) return false;
    this.seen = seen; this.group.visible = seen; this.group.matrixWorldAutoUpdate = seen;
    return true;
  }
  provides() { return 0; }
  accepts() { return 0; }
  /** True if this station ever takes `item`, whether or not it has room right now. */
  wants() { return false; }
  /** Zone to stand in to take or give `item`. */
  zoneFor() { return this.zones[0]; }
  /** Where a worker stands to use `zone`, coming from `from`: inside the zone, and not inside the thing itself. */
  standAt(zone) { return zone; }
  update() {}
  interact() {}
  dispose() { this.game.scene.remove(this.group); }
}

// ---------------------------------------------------------------- sources
export class Source extends Station {
  constructor(game, area, cfg) {
    super(game, area, cfg);
    this.item = cfg.item;
    this.zones = [new Zone(cfg.x, cfg.z, TUNING.sourceRadius, 'take', this)];
    const field = cfg.pile === 'field';
    this.pile = new THREE.Group(); this.group.add(this.pile);   // apart from the props, so that only the pile moves
    this.kick = 0;
    this.group.add(softShadow(7.8, 6.6, { round: true, opacity: field ? 0.18 : 0.4 }));   // the ground is darker under a heap
    // the heap is one shape drawn many times over (an InstancedMesh): fifty logs cost one draw
    const n = field ? 60 : 46, shape = productShape(cfg.item), heap = new THREE.InstancedMesh(shape.geo, shape.mat, n);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const r = Math.sqrt(Math.random()) * 2.9, a = Math.random() * Math.PI * 2;
      if (field) {
        p.set(Math.cos(a) * r, 0, Math.sin(a) * r * 0.85); q.identity();
        sc.set(1.1, 1.1 + Math.random() * 0.5, 1.1);
      } else {
        const tier = Math.floor(i / 14), in_ = 1 - tier * 0.24;   // each layer is smaller than the one under it: a heap, not a cylinder
        p.set(Math.cos(a) * r * 0.9 * in_, 0.12 + tier * 0.28, Math.sin(a) * r * 0.75 * in_);
        q.setFromEuler(e.set(0, Math.random() * Math.PI, 0)); sc.setScalar(1.2 + Math.random() * 0.5);
      }
      heap.setMatrixAt(i, m4.compose(p, q, sc));
    }
    heap.castShadow = true; heap.receiveShadow = true; heap.computeBoundingSphere();
    this.pile.add(heap);
    // what stands behind the pile and says where it comes from (js/gfx/sources.js): a mine entrance or an oil derrick
    if (cfg.prop === 'mound') buildMine(this.group, cfg.item);
    if (cfg.prop === 'derrick') this.pump = buildDerrick(this.group).pump;   // the travelling block: it goes up and down
    moving(this.pile, this.pump); bake(this.group);   // the pile bounces and the pump goes up and down; the rest is joined
    this.usable = true;
    this.hint = game.labels.add('machine', '', () => ({ x: cfg.x, y: 1.6, z: cfg.z }));
  }
  dispose() { super.dispose(); this.game.labels.remove(this.hint); }
  provides(item) { return item === this.item ? 999 : 0; }
  /** At the edge of the pile, on the side the worker comes from: nobody wades into the middle of a heap. */
  standAt(zone, from) {
    const dx = from.x - zone.x, dz = from.z - zone.z, d = Math.hypot(dx, dz);
    return d > 0.01 ? { x: zone.x + dx / d * EDGE, z: zone.z + dz / d * EDGE } : { x: zone.x, z: zone.z + EDGE };
  }
  update(dt, game) {
    this.show(game.seen(this.x, this.z - 1, 7.5));
    if (this.seen) {
      if (this.pump) { this.t = (this.t || 0) + dt; this.pump.position.y = 1.4 + Math.sin(this.t * 3) * 0.5; }
      if (this.kick > 0) { this.kick = settle(this.kick, dt); const k = this.kick; this.pile.scale.set(1 + 0.04 * k, 1 - 0.1 * k, 1 + 0.04 * k); }
    }
    // Without a machine for it, the material would be stuck in the player's hands, so it stays on the ground.
    const usable = game.itemHasUse(this.item);
    if (usable !== this.usable) { this.usable = usable; this.hint.el.textContent = usable ? '' : 'Build the machine first'; }
  }
  interact(ch, dt, game) {
    if (!this.usable) return;
    ch.actionTimer -= dt;
    if (ch.actionTimer > 0) return;
    if (ch.carry.take(this.item, ch.capacityIn(game.econ))) {
      ch.actionTimer = game.padWait(ch, PICK_RATE); ch.bounce(); game.onPickup(ch);
      this.kick = 1;
      if (game.near(this.x, this.z)) {   // a few chips fly off, between the pile and whoever took from it
        game.particles.emit({ x: (this.x + ch.pos.x) / 2, y: 0.5, z: (this.z + ch.pos.z) / 2 },
          { count: 2, color: ITEMS[this.item].mesh?.color ?? 0xffffff, speed: 1.6, up: 2.6, life: 0.4, size: 0.1 });
      }
    }
  }
}

// ------------------------------------------------------------- processors
const LAMP = { run: 0x39e36a, wait: 0xffc233, full: 0xff5a52 };   // working, waiting for material, no room for more
const PALLET_Y = 0.555;                            // the top of the belt: where the pallets stand
const PAD_FROM = { x: 0, y: 1.9, z: FRONT };       // onto the input pad: from the hands of whoever stands in front of it
const OUT_FROM = { x: -1.4, y: 0.7, z: -1.5 };   // onto the output pad: out of the machine
const OUT_PAD = { w: 2.4, d: 2.0, pallet: 1.5 };   // the output pad as it is marked, and the pallet under its pile: more than a full pile stands beside it

export class ProcessorStation extends Station {
  constructor(game, area, cfg) {
    super(game, area, cfg);
    this.recipeId = cfg.recipe;
    this.recipe = RECIPES[cfg.recipe];
    this.sim = new Processor(this.recipe, TUNING.processor);
    this.machine = new THREE.Group(); this.group.add(this.machine);   // the machine alone, so that it can shake without the pads and piles
    const location = AREAS.find(a => a.id === area)?.location || 'town';
    const built = buildMachine(this.machine, this.recipe, machineTraits(this.recipe, ITEMS, location));
    this.animate = built.animate;
    this.chimneys = built.chimneys; this.smokeIn = 0;   // where it smokes while it works
    this.t = 0;
    this.power = 0;    // 0 = off, 1 = running: it runs up and coasts down
    this.kick = 0;     // the thump when a batch comes out
    this.fx = built.fx; this.fxIn = 0;
    this.idle = 0;                                                    // seconds without a batch running
    this.inCity = location !== 'town';   // machines outside Lumber Town say what they are waiting for
    const under = softShadow(8.8, 6.8); under.position.set(0, 0.016, 0.9); this.group.add(under);   // the ground is darker around its foot
    // safety paint on the floor around the machine and its belt: where the work happens, and where nobody walks through
    for (const [len, x, z, turn, rx] of [[7.6, 0, -1.85, 0, 10], [7.6, 0, 3.35, 0, 10], [5.36, -3.72, 0.75, 1, 7], [5.36, 3.72, 0.75, 1, 7]]) {
      const strip = box(len, 0.02, 0.2, 0xffffff, { ...stripes(rx) }); strip.position.set(x, 0.022, z); strip.rotation.y = turn * Math.PI / 2;
      strip.castShadow = false; this.group.add(strip);
    }
    const paint = lookOf(AREAS.find(a => a.id === area)).belt;   // the belt in the colours of the yard's location
    const belt = box(6.4, 0.5, 1.8, paint.frame, { roughness: 0.45, metalness: 0.45, round: 0.1 }); belt.position.set(0, 0.25, 2.1); this.group.add(belt);
    this.belt = belt; this.ownBelt = paint; this.skin = '';   // the frame of the conveyor, its own paint, and the skin of the credits store on it ('' for none)
    this.beltTex = beltTexture(paint);
    const beltTop = box(6.2, 0.06, 1.6, 0xffffff, { map: this.beltTex }); beltTop.position.set(0, 0.52, 2.1); this.group.add(beltTop);
    const pole = cyl(0.06, 0.08, 2.3, 0x4a4f57, 6); pole.position.set(3.3, 1.15, -0.7); this.group.add(pole);
    this.lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: LAMP.wait, toneMapped: false }));
    this.lamp.position.set(3.3, 2.4, -0.7); this.group.add(this.lamp); this.lampState = 'wait';
    const x = cfg.x, z = cfg.z;
    this.input = new Zone(x - PZ.dx, z + PZ.dz, PZ.radius, 'give', this, REACH);
    this.output = new Zone(x + PZ.dx, z + PZ.dz, PZ.radius, 'take', this, REACH);
    this.zones = [this.input, this.output];
    const inPad = dashedPad(2.4, 2.0); inPad.position.set(-2.4, 0.56, 2.1); this.group.add(inPad);
    const outPad = dashedPad(OUT_PAD.w, OUT_PAD.d); outPad.position.set(2.4, 0.56, 2.1); this.group.add(outPad);
    // A machine shows one pile for each of its materials on its input pad: one wide pile, two smaller ones, or up to
    // four narrow ones (pilesOf, js/sim/yard.js). Every stack stands on a pallet, on the belt.
    // A pallet narrower than a metre is one of three or four: the stack is told its size, lays its goods along it and
    // draws them to fit (narrowSlot, js/items3d.js), so that each pile stays on its own pallet.
    const onPallet = (stack, px, wide) => {
      const deep = wide < 1.2 ? 1.3 : 1.5;
      stack.group.position.set(px, PALLET_Y + addPallet(game.scene, x + px, PALLET_Y, z + 2.1, wide, deep) + 0.005, 2.1);
      if (wide < 1) stack.narrow = { wide, deep };
      return stack;
    };
    this.inStacks = pilesOf(this.sim.kinds).map(p => onPallet(new Stack(this.group, { spread: p.spread, from: PAD_FROM }), p.x, p.wide));
    this.inStack = this.inStacks[0]; this.inStack2 = this.inStacks[1] || null;   // the first two, by the names they always had
    this.outStack = onPallet(new Stack(this.group, { spread: 0.95, from: OUT_FROM, pad: OUT_PAD }), 2.4, OUT_PAD.pallet);
    this.outStack.lift = this.outStack.group.position.y - PALLET_Y;   // how high the pallet holds the pile above the belt
    addLightPool(game.scene, x, z + 2.6, 9);   // after dark every machine stands in light of its own, so one can be told from the next
    moving(this.machine, this.lamp, this.belt, ...this.inStacks.map(s => s.group), this.outStack.group);   // the belt's frame stays a part of its own: its surface is swapped by a skin
    bake(this.machine); bake(this.group);   // the machine shakes as one, apart from its belt, pads and lamp
    this.statusLabel = game.labels.add('machine', '', () => ({ x: x - 2.4, y: 1.5, z: z + 2.2 }));
    // the name floats just over the machine's highest part (models differ in height), toward its back, clear of the belt
    const top = Math.max(2.6, new THREE.Box3().setFromObject(this.machine).max.y + 0.45), at = { x, y: top, z: z - 0.6 };
    this.nameLabel = game.labels.add('station-name', this.recipe.name, () => at);
  }
  /**
   * Put a skin of the credits store on the conveyor (gold, chrome, neon: SKINS in js/data/looks.js), or its own paint
   * back (''). The frame is handed another shared surface, and the belt's own picture is painted over: nothing is
   * made anew for a switch, so nothing has to be freed. The machine itself is not touched.
   */
  setSkin(id) {
    const skin = SKINS[id] ? id : '';
    if (skin === this.skin) return;
    this.skin = skin;
    const paint = SKINS[skin] || this.ownBelt;
    this.belt.material = beltFrame(paint);
    this.beltTex.image = beltImage(paint); this.beltTex.needsUpdate = true;
  }
  provides(item) { return item === this.recipe.output ? this.sim.outputs : 0; }
  accepts(item) { return this.sim.roomFor(item); }
  wants(item) { return this.sim.uses(item); }
  zoneFor(mode) { return mode === 'give' ? this.input : this.output; }
  /** In front of the belt, facing the pad: the pads lie on the belt, and nobody stands on a conveyor. */
  standAt(zone) { return { x: zone.x, z: zone.z + FRONT }; }
  interact(ch, dt, game, zone) {
    ch.actionTimer -= dt;
    if (ch.actionTimer > 0) return;
    const cap = ch.capacityIn(game.econ);
    // Workers stop at the cap. The player never does: full hands with nowhere to unload is a dead end.
    const force = !ch.isWorker;
    const item = ch.carry.type;
    if (zone.kind === 'give' && this.sim.uses(item) && (force || this.sim.roomFor(item) > 0)) {
      if (ch.carry.drop(item)) { this.sim.put(item, force); ch.actionTimer = game.padWait(ch, DROP_RATE); game.onDrop(ch); }
    } else if (zone.kind === 'take' && this.sim.outputs > 0 && ch.carry.canTake(this.recipe.output, cap)) {
      if (this.sim.takeOutput()) { ch.carry.take(this.recipe.output, cap); ch.actionTimer = game.padWait(ch, PICK_RATE); ch.bounce(); game.onPickup(ch); }
    }
  }
  update(dt, game) {
    const gifted = this.sim.gifted;
    const batches = this.sim.step(dt, game.econ.speed(this.recipeId), game.company.mods.nightWatch);   // the Night Watch of the credits store, when it is owned
    if (batches > 0) { game.onBatch(this, batches); this.kick = 1; }
    else if (this.sim.gifted > gifted) this.kick = 1;   // a batch made out of nothing: it used no material, so the books are told nothing
    this.power += ((this.sim.busy ? 1 : 0) - this.power) * Math.min(1, dt * 4);   // kept up even out of sight: the hum of the yard follows it
    this.idle = this.sim.busy ? 0 : this.idle + dt;
    // Out of the camera's sight only the rules above run. The belt, the blades, the dust, the stacks and
    // the label are left alone until the machine is looked at again; then the stacks are caught up at once.
    const back = this.show(game.seen(this.x, this.z + 1, 8.5)) && this.seen;
    if (!this.seen) return;
    this.work(dt, game);
    this.inStacks.forEach((s, k) => { s.set(this.sim.materials[k], this.sim.counts[k], back); s.animate(dt); });
    this.outStack.room(Math.max(this.sim.outputCap, this.sim.outputs)); this.outStack.set(this.recipe.output, this.sim.outputs, back); this.outStack.animate(dt);   // the Mechanic's bigger pad shows, and so does all that stands on it
    // City machines get their materials from far away, so they say which one they are waiting for:
    // at once when they already hold the other one, otherwise after standing still for a while.
    const holdsOne = this.sim.kinds > 1 && this.sim.counts.some(n => n > 0);
    // A machine whose material the trucks leave for a running refit says so (Company.heldFor): "SHIP PARTS GO TO THE REFIT".
    const waiting = this.inCity && !this.sim.busy && (holdsOne || this.idle > 6) ? this.sim.missing : null;
    const status = waiting ? waitLabel(ITEMS[waiting].label, game.company.heldFor(this.area, waiting)) : this.sim.allFull ? 'FULL' : '';
    if (status !== this.status) { this.status = status; this.statusLabel.el.textContent = status; }
  }
  /** What shows that the machine is running: it runs up and down, hums, moves its belt, throws dust, and thumps on a batch. */
  work(dt, game) {
    const busy = this.sim.busy;
    if (this.power > 0.02) {
      const w = dt * this.power;
      this.t += w; this.animate(this.t, w, this.power);
      this.beltTex.offset.x -= w * 0.8;
      this.running = true;
    } else if (this.running) { this.running = false; this.power = 0; this.animate(this.t, 0, 0); }
    this.kick = settle(this.kick, dt, 6);
    const k = this.kick, hum = this.running ? Math.sin(this.t * 38) * 0.012 * this.power : 0;
    this.machine.position.y = hum;
    this.machine.scale.set(1 + 0.03 * k, 1 - 0.05 * k, 1 + 0.03 * k);
    const lamp = busy ? 'run' : this.sim.outputFull ? 'full' : 'wait';
    if (lamp !== this.lampState) { this.lampState = lamp; this.lamp.material.color.setHex(LAMP[lamp]); }
    if (lamp === 'run') this.lamp.scale.setScalar(1 + Math.sin(this.t * 6) * 0.12);
    else if (lamp === 'full') { this.blink = (this.blink || 0) + dt; this.lamp.scale.setScalar(1.05 + Math.max(0, Math.sin(this.blink * 7)) * 0.3); }   // stopped: its output pad is full
    else this.lamp.scale.setScalar(this.idle > 6 && this.sim.missing ? 1 + Math.max(0, Math.sin(this.idle * 3.2)) * 0.28 : 1);   // standing still for want of a material: the yellow lamp beats slowly
    const fx = this.fx;
    if (fx && busy && (this.fxIn -= dt) <= 0) {
      this.fxIn = fx.every;
      if (game.near(this.x, this.z, 22)) {
        const color = fx.item ? ITEMS[this.recipe.output].mesh?.color ?? 0xffffff : fx.o.color;
        game.particles.emit({ x: this.x + fx.x + (Math.random() - 0.5) * fx.wide, y: fx.y, z: this.z + fx.z }, { ...fx.o, color });
      }
    }
    // smoke rises from its chimneys for as long as it works, thinner on the low graphics level
    if (this.chimneys && busy && (this.smokeIn -= dt) <= 0) {
      this.smokeIn = 0.36 * (game.quality?.smoke ?? 1);   // thinner on the cheaper graphics levels
      if (game.near(this.x, this.z, 32)) for (const c of this.chimneys) game.particles.puff(this.x + c.x, c.y, this.z + c.z, c.smoke);
    }
  }
  dispose() { super.dispose(); this.beltTex.dispose(); this.game.labels.remove(this.statusLabel); this.game.labels.remove(this.nameLabel); }
}

// ------------------------------------------------------------------ shops
const SLIDES = 6, COINS = 5;              // how many sliding items and coins a shop keeps for its sales
const SLIDE_TIME = 0.4, COIN_TIME = 0.5;  // seconds

export class Shop extends Station {
  constructor(game, area, cfg) {
    super(game, area, cfg);
    this.items = cfg.items;
    this.zones = [new Zone(cfg.x, cfg.z, TUNING.shopRadius, 'give', this)];
    const g = this.group;
    const under = softShadow(7, 3.8); under.position.set(0, 0.016, 2.5); g.add(under);
    // the counter itself (js/gfx/shops.js): every yard's shop has a body for its trade, in the yard's own colours
    const look = lookOf(AREAS.find(a => a.id === area));
    this.ownBody = look.shopBody; this.paint = look.shop; this.bodyKind = '';
    this.body = null; this.till = null;
    this.kick = 0;
    // a sample of what this shop buys, on the counter
    this.sample = makeItem(this.items[0]); this.sample.position.set(SAMPLE_AT.x, SAMPLE_AT.y, SAMPLE_AT.z); g.add(this.sample);
    g.add(dashedPad(3.2, 2.6));
    addLightPool(game.scene, cfg.x, cfg.z + 1.4, 7.5);   // with the body's lantern, a pool of light at the counter: the shop is found after dark
    // The sample bounces on a sale. The shop's own parts are joined before the body is raised, so that no part of a
    // body is ever joined into them, to be left behind when another body takes its place (setBody).
    moving(this.sample); bake(g);
    this.raise(look.shopBody);   // the body and, on its counter, the till: it jumps on every sale; joined by itself
    this.slides = []; this.coins = []; this.selling = false;   // goods sliding over the counter and coins out of the till (see showSale)
    this.tillAt = { x: cfg.x + TILL_AT.x, z: cfg.z + TILL_AT.z };   // where the till stands in the world: a Sale effect starts there
    // (the station's group is never turned: a station stands at its place, facing the camera, so this is the till's place)
    this.label = game.labels.add('zone', cfg.name.toUpperCase(), () => ({ x: cfg.x, y: 0.3, z: cfg.z - 0.3 }), { wide: true });   // one to a yard: it reads from afar
  }
  /**
   * Build the shop's body (js/gfx/shops.js) in a group of its own, in the yard's colours, and join its still parts. The
   * till is left a part of its own: it jumps on a sale.
   */
  raise(kind) {
    this.bodyKind = kind;
    this.body = new THREE.Group(); this.group.add(this.body);
    this.till = buildShop(this.body, kind, this.paint, this.items[0]).till;
    moving(this.till); bake(this.body);
  }
  /**
   * Give the shop another body (Shop choice of the credits store: one of SHOP_BODY in js/data/looks.js), or its own
   * back (''). The old body goes and what only it was made of is freed (its joined shapes, the copies of the product
   * it showed); the shapes and materials shared with other shops stay. Every body keeps the counter's top, the till,
   * the sample and the pad where they are, so a sale is shown exactly as before.
   */
  setBody(kind) {
    const want = SHOP_BODY.includes(kind) ? kind : this.ownBody;
    if (want === this.bodyKind) return;
    this.body.traverse(o => { if (o.isInstancedMesh) o.dispose(); });   // the product shown on the counter: its copies
    release(this.body);
    this.raise(want);
  }
  accepts(item) { return this.items.includes(item) ? 999 : 0; }
  wants(item) { return this.items.includes(item); }
  interact(ch, dt, game) {
    ch.actionTimer -= dt;
    if (ch.actionTimer > 0) return;
    const item = ch.carry.type;
    if (item && this.items.includes(item) && ch.carry.drop(item)) {
      ch.actionTimer = game.padWait(ch, DROP_RATE);
      this.kick = 1;
      game.onSell(item, ch, this);
    }
  }
  /**
   * Show a sale: the item leaves the seller's hands, slides across the counter and drops out of sight
   * behind it, and a coin jumps out of the till. A few of each are kept and used again and again.
   * @param paid  false when the item went into the warehouse for a contract: it slides, but no coin comes back
   */
  showSale(item, ch, paid = true) {
    if (!this.seen) return;
    let s = this.slides.find(q => q.t >= 1 && q.item === item);
    if (!s && this.slides.length < SLIDES) { s = { mesh: makeItem(item), item, t: 1, x: 0, base: COUNTER_TOP + stackBase(item) }; this.group.add(s.mesh); this.slides.push(s); }
    if (s) { s.t = 0; s.x = Math.max(-0.15, Math.min(0.3, ch.pos.x - this.x)); s.mesh.visible = true; this.selling = true; }   // between the sample and the till
    if (!paid) return;
    let c = this.coins.find(q => q.t >= 1);
    if (!c && this.coins.length < COINS) {
      c = { mesh: cyl(0.15, 0.15, 0.04, 0xffd23f, 14, { metalness: 1, roughness: 0.25, envMapIntensity: 1 }), t: 1, spin: 0 };
      c.mesh.rotation.x = Math.PI / 2; c.mesh.castShadow = false; this.group.add(c.mesh); this.coins.push(c);
    }
    if (c) { c.t = 0; c.spin = Math.random() * 3; c.mesh.visible = true; this.selling = true; }
  }
  update(dt, game) {
    this.show(game.seen(this.x, this.z + 2, 6.5));
    if (this.kick > 0) {
      this.kick = settle(this.kick, dt, 7);
      const k = this.kick;
      this.till.scale.set(1 + 0.1 * k, 1 + 0.22 * k, 1 + 0.1 * k);
      this.sample.position.y = SAMPLE_AT.y + 0.25 * k;
    }
    if (!this.selling) return;
    let live = false;
    for (const s of this.slides) {
      if (s.t >= 1) continue;
      s.t = Math.min(1, s.t + dt / SLIDE_TIME);
      const k = s.t, m = s.mesh;
      if (k >= 1) { m.visible = false; continue; }
      live = true;
      // down out of the hands onto the near edge of the counter, then across it, and over the far edge
      const down = Math.min(1, k / 0.25), across = Math.max(0, (k - 0.2) / 0.8), e = 1 - Math.pow(1 - across, 2);
      m.position.set(s.x, s.base + 0.5 * (1 - down) * (1 - down), 1.25 + 0.4 * down + 1.5 * e);
      m.scale.setScalar(k > 0.8 ? Math.max(0.01, (1 - k) / 0.2) : 1);
    }
    for (const c of this.coins) {
      if (c.t >= 1) continue;
      c.t = Math.min(1, c.t + dt / COIN_TIME);
      const k = c.t, m = c.mesh;
      if (k >= 1) { m.visible = false; continue; }
      live = true;
      m.position.set(TILL_AT.x + (c.spin - 1.5) * 0.1, 2.3 + 1.5 * k * (1.35 - k), TILL_AT.z);   // up out of the till, and a little way back down
      m.rotation.z = c.spin + k * 9;                                                  // spinning, face to the camera
      m.scale.setScalar(Math.min(1, k / 0.12) * Math.min(1, (1 - k) / 0.25));
    }
    this.selling = live;
  }
  dispose() { super.dispose(); this.game.labels.remove(this.label); }
}

// ------------------------------------------------------------------ the quay
/**
 * The quay of the Port: goods a ship carries are put down here by the player and go into the hold of a ship at
 * the quay (Company.loadByHand). Workers do not come here: what they bring to the shops goes aboard there, if marked.
 */
export class Quay extends Station {
  constructor(game, area, cfg) {
    super(game, area, cfg);
    this.zones = [new Zone(cfg.x, cfg.z, TUNING.shopRadius, 'give', this)];
    this.group.add(dashedPad(3.2, 2.6));
    this.crane = buildQuay(this.group);
    this.aboard = Infinity; this.work = 0;   // what the ships at it held last frame, and how long the crane goes on swinging
    addLightPool(game.scene, cfg.x, cfg.z + 1.4, 7.5);   // found after dark, like a shop's counter
    for (const s of [-1, 1]) addLightPool(game.scene, cfg.x + s * (DECK.half - 0.35), cfg.z + DECK.from + 1.2, 5);   // and under the deck's two lamps
    this.label = game.labels.add('zone', cfg.name.toUpperCase(), () => ({ x: cfg.x, y: 0.3, z: cfg.z - 0.3 }), { wide: true });   // one to a yard: it reads from afar
    game.quay = this;
  }
  accepts(item) { return this.game.company.quayTakes(item) ? 999 : 0; }
  wants(item) { return this.game.company.port.open && this.game.company.port.takes(item); }
  update(dt, game) {
    this.show(game.seen(this.x, this.z + 3, 8));
    // the crane works while goods go aboard: it swings each one over a ship, and settles a moment after the last
    const port = game.company.port, aboard = port.ships.reduce((n, s) => n + (port.atSea(s) ? 0 : port.aboard(s)), 0);
    if (aboard > this.aboard) this.work = 1.5;
    this.aboard = aboard; this.work = Math.max(0, this.work - dt);
    if (this.seen) this.crane.animate(dt, this.work > 0);
  }
  interact(ch, dt, game) {
    ch.actionTimer -= dt;
    if (ch.actionTimer > 0 || ch.isWorker) return;
    const item = ch.carry.type;
    if (!item || !game.company.quayTakes(item) || !ch.carry.drop(item)) return;
    ch.actionTimer = game.padWait(ch, DROP_RATE);
    game.onLoad(item, ch, this);
  }
  dispose() { if (this.game.quay === this) this.game.quay = null; super.dispose(); this.game.labels.remove(this.label); }
}

// ------------------------------------------------------------------ plots
const RING_R = 22, RING_C = 2 * Math.PI * RING_R;

export class Plot extends Zone {
  constructor(game, area, upgrade, x, z, { gate = false } = {}) {
    super(x, z, TUNING.plotRadius, 'pay', null);
    this.station = this;
    this.game = game; this.area = area; this.upgrade = upgrade; this.gate = gate;
    this.pad = dashedPad(3.2, 3.2, gate ? 'rgba(255,210,63,0.25)' : 'rgba(0,0,0,0.18)');
    this.pad.position.set(x, 0.02, z); game.scene.add(this.pad);
    const html =
      `<div class="ring"><svg viewBox="0 0 52 52"><circle class="bg" cx="26" cy="26" r="${RING_R}"/>` +
      `<circle class="fg" cx="26" cy="26" r="${RING_R}" stroke-dasharray="${RING_C}" stroke-dashoffset="${RING_C}"/></svg>` +
      `<span class="icon">${upgrade.icon}</span></div>` +
      `<div class="name">${upgrade.label}</div><div class="cost">$${fmt(upgrade.cost)}</div>`;
    this.label = game.labels.add('plot' + (gate ? ' gate' : ''), html, () => ({ x, y: 0.2, z: z - 2.2 }));
    this.label.el.querySelector('.icon').replaceChildren(icon(EFFECT_ICON[upgrade.effect?.type] || 'upgrade'));   // a drawn icon in place of the emoji
    this.ringFg = this.label.el.querySelector('.fg');
    this.costEl = this.label.el.querySelector('.cost');
    this.accum = 0;
  }
  provides() { return 0; }
  accepts() { return 0; }
  interact(ch, dt, game) {
    if (ch.isWorker) return;
    const econ = game.econ, rem = econ.remaining(this.upgrade.id);
    if (rem <= 0 || econ.cash <= 0) return;
    // pay out over roughly a second, whatever the price
    this.accum += dt * Math.max(80, Math.min(econ.cash, rem) * 2.5, this.upgrade.cost * 0.6);
    const chunk = Math.floor(this.accum);
    if (chunk < 1) return;
    this.accum -= chunk;
    const r = econ.payToward(this.upgrade.id, chunk);
    if (r.paid > 0) game.onPay(this, r);
  }
  refresh(econ) {
    const u = this.upgrade, rem = econ.remaining(u.id), lock = econ.lockOf(u.id);
    this.ringFg.style.strokeDashoffset = RING_C * (rem / u.cost);
    // "$60 left" once a part is paid. A gate that needs a rank keeps its price, greyed, and is never shown as one to pay:
    // the note under it says what it needs (plotNote, js/yard-ui.js)
    this.costEl.textContent = plotTag({ remaining: rem, cost: u.cost });
    this.label.el.classList.toggle('locked', !!lock);
    this.label.el.classList.toggle('affordable', !lock && econ.cash >= rem);
  }
  update() {}
  dispose() { this.game.scene.remove(this.pad); this.game.labels.remove(this.label); }
}

/** A soft round light on the ground, in the gate's yellow: drawn once for every gate that shows its price early. */
let glowImage = null;
function glowDisc(size) {
  if (!glowImage) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), fade = g.createRadialGradient(64, 64, 6, 64, 64, 64);
    fade.addColorStop(0, 'rgba(255,210,63,0.75)'); fade.addColorStop(0.55, 'rgba(255,210,63,0.28)'); fade.addColorStop(1, 'rgba(255,210,63,0)');
    g.fillStyle = fade; g.fillRect(0, 0, 128, 128);
    glowImage = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowImage, transparent: true, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; return m;
}

/**
 * The gate, one purchase before its turn (gateAhead, js/sim/goals.js): light lies on the ground before it and a small
 * label over it names the yard it opens and its price, so the goal after this one is in sight before this one is done.
 * It is no zone: it takes no money and no arrow leads to it. Once it is the gate's turn its own plot takes over.
 */
export class GateAhead {
  /** @param gate  the gate as the economy has it; @param opens  the name of the yard behind it; x, z: the middle of the gate */
  constructor(game, gate, opens, x, z) {
    this.game = game;
    this.glow = glowDisc(7); this.glow.position.set(x, 0.03, z); game.scene.add(this.glow);
    const lock = game.econ.lockOf(gate.id);   // a gate that needs a rank says so, as its plot will
    const html = `<span class="name">Next: ${opens}</span><span class="cost">${lock || '$' + fmt(gate.cost)}</span>`;
    this.label = game.labels.add('gate-ahead' + (lock ? ' locked' : ''), html, () => ({ x, y: 2.5, z }));
  }
  dispose() {
    this.game.scene.remove(this.glow); this.game.labels.remove(this.label);
    this.glow.geometry.dispose(); this.glow.material.dispose();   // the picture is shared: it stays
  }
}

export function createStation(game, area, cfg) {
  switch (cfg.type) {
    case 'source': return new Source(game, area, cfg);
    case 'processor': return new ProcessorStation(game, area, cfg);
    case 'shop': return new Shop(game, area, cfg);
    case 'quay': return new Quay(game, area, cfg);
    default: throw new Error('unknown station type ' + cfg.type);
  }
}
