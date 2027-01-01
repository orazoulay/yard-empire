// The small moments on the yard's floor, as the player sees them (the rules are js/sim/floor.js): the golden log that
// lies in the yard now and then and is carried to the machine, the delivery drone that crosses the yard with a parcel,
// the bubble over a worker who is short of a material, the player's first sale, and the sale that brings the cash up to
// the price of the next purchase.
import * as THREE from 'three';
import { ITEMS } from '../data/areas.js';
import { fmt } from '../format.js';
import { FLOOR, Passers, goldenWorth, parcelWorth, workerNeed } from '../sim/floor.js';

const GOLD = 0xffc93c;
const inRect = (p, r) => p.x >= r.minX && p.x <= r.maxX && p.z >= r.minZ && p.z <= r.maxZ;
const glow = color => new THREE.MeshBasicMaterial({ color, toneMapped: false });

/** The golden log: a short golden trunk (a golden crate where the yard cuts no logs), with a ring on the ground under it. */
function goldMesh(log) {
  const g = new THREE.Group();
  const body = log ? new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.5, 14), glow(GOLD)) : new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), glow(GOLD));
  if (log) body.rotation.z = Math.PI / 2;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.2, 36), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06;
  g.add(body, ring); g.userData = { body, ring };
  return g;
}
/** The drone: a body, four arms with a rotor each, and the parcel that hangs under it. */
function droneMesh() {
  const g = new THREE.Group(), dark = new THREE.MeshLambertMaterial({ color: 0x2b3440 }), light = new THREE.MeshLambertMaterial({ color: 0xf2f4f7 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, 0.6), light);
  const rotors = [];
  for (const [x, z] of [[-0.75, -0.55], [0.75, -0.55], [-0.75, 0.55], [0.75, 0.55]]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.12), dark); arm.position.set(x, 0.1, z);
    const rotor = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.03, 0.1), dark); rotor.position.set(x, 0.2, z);
    g.add(arm, rotor); rotors.push(rotor);
  }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.06, 0.08), dark), bar2 = bar.clone();
  bar.rotation.y = Math.atan2(0.55, 0.75); bar2.rotation.y = -Math.atan2(0.55, 0.75); bar.position.y = bar2.position.y = 0.05;
  const parcel = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.62), new THREE.MeshLambertMaterial({ color: 0xc58a4a }));
  parcel.position.y = -0.55;
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), glow(0x39e36a)); lamp.position.set(0, 0.02, 0.32);
  g.add(body, bar, bar2, parcel, lamp); g.userData = { rotors, parcel };
  return g;
}

/** The floor's moments of the Game. */
export class FloorMethods {
  /** Made once, when the game starts (js/main.js). */
  initFloor() {
    this.passers = new Passers();
    this.gifts = true;        // the golden log and the drone come; the test tools switch them off so that what they measure is the yard alone
    this.floorGold = null; this.floorDrone = null;   // their pictures, while they are out
    this.floorLabel = null; this.droneLabel = null;
    this.needLabels = new Map();   // worker -> the bubble over its head
    this.needIn = 0;
    this.firstSold = false;
  }
  /** True while nothing new comes to the floor: the player is being taught, reads a sheet, or stands where no machine is. */
  floorQuiet() {
    return !this.gifts || this.tutorial.active || !!this.reveal || this.hqOpen || this.settingsOpen || this.offlineOpen || this.labels.far
      || this.onSite || !!this.onIsland || !this.yardMachine(this.playerArea);
  }
  yardMachine(area) { return area?.open ? area.stations.find(s => s.type === 'processor') || null : null; }

  /** A free spot of the yard for the golden log: on walkable ground, clear of machines, pads and plots, and not at the player's feet. */
  goldSpot(area) {
    const r = area.walkRect, blocks = this.blocks(), p = this.player.pos;
    const busy = q => area.stations.some(s => s.zones.some(z => Math.hypot(q.x - z.x, q.z - z.z) < z.radius + 1.6)) || (area.plot && Math.hypot(q.x - area.plot.x, q.z - area.plot.z) < 3);
    for (let i = 0; i < 40; i++) {
      const q = { x: r.minX + 1 + Math.random() * (r.maxX - r.minX - 2), z: r.minZ + 1 + Math.random() * (r.maxZ - r.minZ - 2) };
      if (this.allowed(q) && !blocks.some(b => inRect(q, b)) && !busy(q) && Math.hypot(q.x - p.x, q.z - p.z) > 5) return q;
    }
    return null;
  }
  /** The drone's way over a yard: from one short side to the other, through the middle third. */
  dronePath(area) {
    const b = area.bounds, z = () => b.minZ + (b.maxZ - b.minZ) * (0.35 + Math.random() * 0.3), left = Math.random() < 0.5;
    const a = { x: b.minX - 4, z: z() }, c = { x: b.maxX + 4, z: z() };
    return left ? [a, c] : [c, a];
  }

  /** The rules of the floor for dt seconds: what comes, what is taken, what is paid (called from step). */
  floorStep(dt) {
    const quiet = this.floorQuiet(), area = this.playerArea, ps = this.passers;
    const due = ps.due(dt, quiet);
    if (due === 'gold') {
      const at = this.goldSpot(area);
      if (at) { ps.putGold(area.id, at.x, at.z); this.showGold(area, at); }
    } else if (due === 'drone') {
      const [a, b] = this.dronePath(area);
      ps.putDrone(area.id, a, b); this.showDrone();
    }
    // what is out already goes on while the player walks elsewhere, and waits while a sheet or the view from above hides the floor
    const held = !!this.reveal || this.hqOpen || this.settingsOpen || this.offlineOpen || this.labels.far;
    for (const e of ps.step(dt, this.player.pos, held)) {
      if (e === 'goldTaken') this.takeGold();
      else if (e === 'goldGone') this.hideGold();
      else if (e === 'droneCaught') this.catchDrone();
      else if (e === 'droneGone') this.hideDrone();
    }
    // the carried log is handed over at a machine of the yard it lay in
    const g = ps.gold;
    if (g?.carried) {
      const yard = this.area(g.area), m = this.yardMachine(yard);
      if (!m) { ps.deliverGold(); this.hideGold(); }   // the yard is gone (a company sold): the log with it
      else if (yard.stations.some(s => s.type === 'processor' && s.zones.some(z => z.contains(this.player.pos))) && ps.deliverGold()) this.payGold(m);
    }
  }
  /** Where the arrows lead while the golden log is carried: to the machine's pad. Null otherwise. */
  goldZone() {
    const g = this.passers.gold;
    return g?.carried ? this.yardMachine(this.area(g.area))?.zoneFor('give') || null : null;
  }

  // --- the golden log ---------------------------------------------------------------------------------
  showGold(area, at) {
    const log = this.yardMachine(area).sim.materials.includes('log');
    this.floorGold = goldMesh(log); this.floorGold.userData.log = log;
    this.floorGold.position.set(at.x, 0, at.z); this.floorGold.userData.body.position.y = 0.9;
    this.scene.add(this.floorGold); this.popIn(this.floorGold);
    this.floorLabel = this.labels.add('gift', '', () => this.floorGold.position, { yOffset: 2.3, wide: true });
    this.floorLabel.el.textContent = log ? 'Golden log' : 'Golden crate';
    if (this.near(at.x, at.z)) { this.sfx.sparkle(); this.shock(at.x, at.z, GOLD, 4); }
  }
  takeGold() {
    const g = this.floorGold;
    if (!g) return;
    g.userData.ring.visible = false;
    this.floorLabel.el.textContent = 'To the machine: sells for ten';
    this.sfx.sparkle(); this.settings.buzz(12);
    this.particles.emit({ x: g.position.x, y: 0.8, z: g.position.z }, { count: 14, color: GOLD, speed: 3, up: 4, life: 0.6, size: 0.15, spread: 0.6 });
  }
  hideGold() {
    if (this.floorGold) { this.scene.remove(this.floorGold); this.floorGold.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); this.floorGold = null; }
    if (this.floorLabel) { this.labels.remove(this.floorLabel); this.floorLabel = null; }
  }
  /** The golden log reached the machine `m`: ten batches of the yard's product, paid at once. */
  payGold(m) {
    const item = m.recipe.output, sum = goldenWorth(this.econ.price(item), m.recipe.outCount);
    this.hideGold();
    this.payGift(sum, { x: m.x, z: m.z + 1 }, 'golden');
  }

  // --- the drone ----------------------------------------------------------------------------------------
  showDrone() {
    this.floorDrone = droneMesh();
    this.scene.add(this.floorDrone);
    this.droneLabel = this.labels.add('gift', '', () => this.floorDrone.position, { yOffset: 1.1, wide: true });
    this.droneLabel.el.textContent = 'Delivery: walk under it';
  }
  catchDrone() {
    const d = this.passers.drone, m = this.yardMachine(this.area(d.area)) || this.yardMachine(this.playerArea);
    const price = m ? this.econ.price(m.recipe.output) * m.recipe.outCount : 0;
    if (this.floorDrone) this.floorDrone.userData.parcel.visible = false;
    if (this.droneLabel) this.droneLabel.visible = false;
    this.payGift(parcelWorth(this.calmRate.rate, price), this.player.pos, 'parcel');
  }
  hideDrone() {
    if (this.floorDrone) { this.scene.remove(this.floorDrone); this.floorDrone.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); this.floorDrone = null; }
    if (this.droneLabel) { this.labels.remove(this.droneLabel); this.droneLabel = null; }
  }

  /** A gift of the floor is paid: earned cash (not a sale of this moment), coins to the cash, the sum over the player's head, and the moment's feel. */
  payGift(sum, at, moment) {
    if (!(sum > 0)) return;
    this.company.earn(sum);
    this.hud.setCash(this.econ.cash);
    const head = this.player.headPos;
    for (let i = 0; i < 5; i++) setTimeout(() => this.fx.money(head, () => this.hud.bumpCash(i === 4)), i * 70);
    this.fx.text(head.clone().add(new THREE.Vector3(0, 0.9, 0)), '+$' + fmt(sum), '#ffe58a');
    this.particles.emit({ x: at.x, y: 0.6, z: at.z }, { count: 26, color: GOLD, speed: 4.5, up: 6, life: 0.8, size: 0.17, spread: 1.2 });
    this.shock(at.x, at.z, GOLD, 5);
    this.feel(moment);
    this.refreshPlots();
  }

  // --- the first sale, and the big one ----------------------------------------------------------------
  /** The first goods a new player sells: more coins, a ring, confetti and a sound of its own. Once. */
  firstSaleMoment(ch) {
    this.firstSold = true;
    const head = ch.headPos;
    for (let i = 1; i <= 5; i++) setTimeout(() => this.fx.money(head, () => this.hud.bumpCash()), i * 80);
    this.shock(ch.pos.x, ch.pos.z, 0xffd23f, 4.5);
    this.feel('firstSale');
  }
  /** The sale that brought the cash up to the price of the yard's next purchase: another sound, and the cash jumps higher. */
  bigSaleMoment() {
    this.hud.bumpCash(true);
    this.feel('bigSale');
  }

  // --- the bubble over a worker who is short of something ---------------------------------------------
  /** Twice a second: in a yard whose machine has stood still for want of a material, the workers with empty hands show which. */
  needBubbles(dt) {
    if ((this.needIn -= dt) > 0) return;
    this.needIn = 0.5;
    const live = new Set();
    for (const a of this.areas) {
      if (!a.open) continue;
      const staff = a.crew.length ? [...a.workers, ...a.crew] : a.workers;
      if (!staff.length) continue;
      const need = workerNeed(a.stations.filter(s => s.type === 'processor').map(s => ({ busy: s.sim.busy, missing: s.sim.missing, outputFull: s.sim.outputFull, idle: s.idle })));
      for (const w of staff) {
        const show = !!need && w.carry.empty;   // a worker on its way with the goods in hand is not short of them
        let label = this.needLabels.get(w);
        if (!show) { if (label) label.visible = false; continue; }
        if (!label) { label = this.labels.add('need', '', () => w.headPos, { yOffset: 0.55 }); this.needLabels.set(w, label); }
        if (label.need !== need) { label.need = need; label.el.textContent = `${ITEMS[need].icon} ?`; label.el.title = `Waiting for ${ITEMS[need].label}`; }
        label.visible = true; live.add(w);
      }
    }
    // a worker that is gone (a yard rebuilt, a company sold) takes its bubble along
    for (const [w, label] of this.needLabels) if (!live.has(w) && !this.areas.some(a => a.workers.includes(w) || a.crew.includes(w))) { this.labels.remove(label); this.needLabels.delete(w); }
  }

  /** What is only looked at, for dt seconds: the log turns and bobs (or rides beside the player), the drone flies and its rotors spin. */
  floorFrame(dt) {
    this.needBubbles(dt);
    const t = performance.now() / 1000, g = this.floorGold, d = this.floorDrone, ps = this.passers;
    if (g) {
      const body = g.userData.body;
      if (ps.gold?.carried) {
        const p = this.player.pos;
        g.position.set(p.x, 0, p.z); body.position.set(0.95, 2.1 + Math.sin(t * 4) * 0.08, 0.1); body.scale.setScalar(0.6);
      } else {
        body.position.y = 0.9 + Math.sin(t * 2.4) * 0.12;
        g.userData.ring.scale.setScalar(1 + Math.sin(t * 3) * 0.08);
      }
      if (!this.calm) g.rotation.y += dt * 1.6;
    }
    if (d && ps.drone) {
      d.position.set(ps.drone.x, FLOOR.drone.height + Math.sin(t * 2) * 0.15, ps.drone.z);
      d.rotation.y = Math.atan2(ps.drone.bx - ps.drone.ax, ps.drone.bz - ps.drone.az);
      for (const r of d.userData.rotors) r.rotation.y += dt * 40;
    }
  }
}
