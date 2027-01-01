// @ts-check
// The small moments on the yard's floor, as rules that need no page (the pictures and sounds are js/game/floor.js):
//   * a golden log (a golden crate in a yard that cuts no logs) lies in the player's yard now and then; carried to a
//     machine of that yard it pays ten times a batch of the yard's product;
//   * a delivery drone crosses the player's yard now and then; a player who walks under it gets its parcel, worth
//     half a minute of what the workers earn;
//   * what the workers of a yard are short of when its machine stands still, for the bubble over their heads;
//   * when a sale is a big one: the one that brings the cash up to the price of the yard's next purchase.
// Both gifts are free and for everybody, ask for nothing and cost nothing when missed: what is not taken goes away
// quietly and comes again. Nothing here is kept in the save: the waits start anew with every visit, and the first
// golden log of a visit comes soon. The cash they pay is booked as earned (Company.earn), like a goal's reward.
// Tested in tests/floor.test.mjs.

export const FLOOR = {
  golden: {
    first: 75,            // seconds of play in a visit before the first one lies there
    every: [240, 360],    // seconds between one that went (taken or not) and the next
    stays: 120,           // seconds it lies before it goes away by itself
    worth: 10,            // batches of the yard's product it pays
    reach: 1.6,           // how near the player comes to pick it up
  },
  drone: {
    first: 150, every: [360, 540],
    crosses: 24,          // seconds it takes over the yard
    pays: 30,             // seconds of the workers' income in its parcel (it was 60 when first built: with every drone caught that was 13% on top of the income, see the design note)
    least: 6,             // and never less than this many of the yard's product: a company with no worker yet
    reach: 2.6,           // how near (on the ground) the player comes to get the parcel
    height: 5.2,
  },
  need: { after: 8 },     // seconds a machine stands still for want of a material before its yard's workers say so
};

const between = ([a, b], random) => a + (b - a) * random();
const round = n => (n >= 1e15 ? n : Math.round(n));   // whole dollars; the sums of a later world are past what rounding means

/** What a golden log pays: ten batches of the yard's product at its price now. */
export const goldenWorth = (price, outCount = 1) => round(FLOOR.golden.worth * Math.max(0, price) * Math.max(1, outCount));
/** What a drone's parcel pays: half a minute of the workers' income, and at least six of the yard's product. */
export const parcelWorth = (rate, price) => round(Math.max(Math.max(0, rate) * FLOOR.drone.pays, Math.max(0, price) * FLOOR.drone.least));

/**
 * A big sale: the one that brings the cash from below the price of the yard's next purchase up to it. `need` is what
 * is still to pay for that purchase (0 or less when there is none, or it is locked).
 */
export const reachesNext = (before, after, need) => need > 0 && before < need && after >= need;

/**
 * What the workers of a yard are short of: the material one of its machines has stood still for, for a while, or null
 * when no machine waits that long (between two loads of a single worker a machine rests for a few seconds, and that is
 * no shortage), runs, or is stopped by a full pad.
 * @param machines {{ busy: boolean, missing: string | null, idle: number, outputFull?: boolean }[]}  the machines of the yard; idle: seconds without a batch running
 */
export function workerNeed(machines) {
  for (const m of machines) if (!m.busy && m.missing && !m.outputFull && m.idle >= FLOOR.need.after) return m.missing;
  return null;
}

/**
 * The golden log and the drone of one visit: when each comes, where it is, and what the player's steps do to it.
 * The game asks `due` once a step and puts what is due where it fits (`putGold`, `putDrone`); `step` moves both and
 * says what happened. All positions are on the ground (x, z).
 */
export class Passers {
  constructor(random = Math.random) {
    this.random = random;
    this.goldIn = FLOOR.golden.first; this.droneIn = FLOOR.drone.first;
    /** @type {{ area: string, x: number, z: number, age: number, carried: boolean } | null} */
    this.gold = null;
    /** @type {{ area: string, ax: number, az: number, bx: number, bz: number, t: number, x: number, z: number, caught: boolean } | null} */
    this.drone = null;
  }
  /**
   * What should appear now: 'gold', 'drone' or null. `quiet`: nothing new comes and no wait runs (the tutorial, a
   * pause, the Headquarters, a yard with no machine): the player is not playing on the floor.
   */
  due(dt, quiet) {
    if (quiet) return null;
    if (!this.gold && (this.goldIn -= dt) <= 0) { this.goldIn = between(FLOOR.golden.every, this.random); return 'gold'; }
    if (!this.drone && (this.droneIn -= dt) <= 0) { this.droneIn = between(FLOOR.drone.every, this.random); return 'drone'; }
    return null;
  }
  putGold(area, x, z) { this.gold = { area, x, z, age: 0, carried: false }; }
  /** The drone flies from a to b over the yard `area`. */
  putDrone(area, a, b) { this.drone = { area, ax: a.x, az: a.z, bx: b.x, bz: b.z, t: 0, x: a.x, z: a.z, caught: false }; }
  /**
   * dt seconds for what is out. `player`: { x, z } on the ground. While `quiet` nothing ages and the drone hangs where
   * it is, so a sheet that was open takes nothing from the player.
   * @returns {('goldTaken' | 'goldGone' | 'droneCaught' | 'droneGone')[]}
   */
  step(dt, player, quiet = false) {
    const out = [], g = this.gold, d = this.drone;
    if (g && !g.carried && !quiet) {
      if (Math.hypot(player.x - g.x, player.z - g.z) <= FLOOR.golden.reach) { g.carried = true; out.push('goldTaken'); }
      else if ((g.age += dt) >= FLOOR.golden.stays) { this.gold = null; out.push('goldGone'); }
    }
    if (d && !quiet) {
      d.t = Math.min(1, d.t + dt / FLOOR.drone.crosses);
      d.x = d.ax + (d.bx - d.ax) * d.t; d.z = d.az + (d.bz - d.az) * d.t;
      if (!d.caught && Math.hypot(player.x - d.x, player.z - d.z) <= FLOOR.drone.reach) { d.caught = true; out.push('droneCaught'); }
      if (d.t >= 1) { this.drone = null; out.push('droneGone'); }
    }
    return out;
  }
  /** The carried golden log was handed to a machine: true once, and it is gone. */
  deliverGold() {
    if (!this.gold?.carried) return false;
    this.gold = null;
    return true;
  }
  /** The yard the carried log belongs to is no longer where the player can be (a world left, a company sold): it is dropped. */
  clear() { this.gold = null; this.drone = null; }
}
