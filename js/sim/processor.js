// @ts-check
// Pure processing-station logic: N inputs in, M outputs out, timed. Used for saws, workshops, ...
// A recipe may name up to four materials (js/data/materials.js): the machine then needs enough of each.
import { materialsOf } from '../data/materials.js';

export class Processor {
  constructor(recipe, { inputCap = 12, outputCap = 24 } = {}) {
    this.recipe = recipe;         // { inCount, outCount, time }
    this.inputCap = inputCap;
    this.outputCap = outputCap;
    // The materials, and how many of each one batch takes. A recipe with no `input` (the tests' bare ones) has one
    // material of no name: what addInput puts in.
    this.list = materialsOf(recipe);
    if (!this.list.length) this.list = [[recipe.input ?? null, recipe.inCount || 1]];
    this.counts = this.list.map(() => 0);   // how many of each wait on its pad
    this.outputs = 0;
    this.progress = 0;            // 0..1 of the current batch
    this.busy = false;
    // Seconds this machine has stood still, by reason, since it was built. The Advisor compares two readings
    // a minute apart (js/sim/advice.js) to say whether a yard lacks material or has nowhere to put its goods.
    this.starved = 0;             // ... for want of material
    this.blocked = 0;             // ... with a full output pad
    // The Night Watch of the credits store (js/sim/store.js): the seconds this machine has stood for want of material
    // toward its next batch made out of nothing, and how many such batches it has made. Neither is saved.
    this.watched = 0;
    this.gifted = 0;
  }

  /** Which pad holds `item`: its index in the recipe's materials, or -1. */
  slot(item) { return item == null ? -1 : this.list.findIndex(([m]) => m === item); }
  /** How many materials the machine takes. */
  get kinds() { return this.list.length; }
  get two() { return this.list.length > 1; }
  get inputs() { return this.counts[0]; }
  set inputs(n) { this.counts[0] = n; }
  get inputs2() { return this.counts[1] ?? 0; }
  set inputs2(n) { if (this.list.length > 1) this.counts[1] = n; }
  get inputs3() { return this.counts[2] ?? 0; }
  set inputs3(n) { if (this.list.length > 2) this.counts[2] = n; }
  get inputs4() { return this.counts[3] ?? 0; }
  set inputs4(n) { if (this.list.length > 3) this.counts[3] = n; }
  get inputFull() { return this.counts[0] >= this.inputCap; }
  get inputFree() { return Math.max(0, this.inputCap - this.counts[0]); }
  get outputFull() { return this.outputs + this.recipe.outCount > this.outputCap; }
  get input2Full() { return this.two && this.counts[1] >= this.inputCap; }
  get inputFree2() { return this.two ? Math.max(0, this.inputCap - this.counts[1]) : 0; }
  /** Every pad is full: what the machine's label calls FULL. */
  get allFull() { return this.counts.every(n => n >= this.inputCap); }
  get canStart() { return this.list.every(([, need], k) => this.counts[k] >= need) && !this.outputFull; }
  /** True if this machine ever takes `item`, full or not. */
  uses(item) { return this.slot(item) >= 0; }
  /** How many of `item` wait on the input pad; 0 when the machine does not use it. The feeder reads it (js/sim/jobs.js). */
  holds(item) { const k = this.slot(item); return k < 0 ? 0 : this.counts[k]; }
  /** How many of `item` one batch takes. */
  batchOf(item) { const k = this.slot(item); return k < 0 ? 1 : this.list[k][1]; }
  /** The materials, first one first. */
  get materials() { return this.list.map(([m]) => m); }
  /** Free room for `item`; 0 when the machine does not use it. */
  roomFor(item) { const k = this.slot(item); return k < 0 ? 0 : Math.max(0, this.inputCap - this.counts[k]); }
  /** Free room on every input pad together: a pad filled past its cap by the player's hands counts as none. */
  room() { return this.counts.reduce((n, c) => n + Math.max(0, this.inputCap - c), 0); }
  /** Put one `item` in. @param force even past the limit (the player may always empty their hands) */
  put(item, force = false) {
    const k = this.slot(item);
    if (k < 0 || (this.counts[k] >= this.inputCap && !force)) return false;
    this.counts[k]++;
    return true;
  }
  /** The material a batch is waiting for, or null when it has enough of everything. */
  get missing() { const k = this.list.findIndex(([, need], i) => this.counts[i] < need); return k < 0 ? null : this.list[k][0]; }
  consume() { this.list.forEach(([, need], k) => { this.counts[k] -= need; }); }

  /** Put one of the first material in. @param force  put the item in even past the cap (the player may always empty their hands) */
  addInput(force = false) {
    if (this.inputFull && !force) return false;
    this.counts[0]++;
    return true;
  }

  takeOutput() {
    if (this.outputs === 0) return false;
    this.outputs--;
    return true;
  }

  /**
   * Advance by dt seconds at the given speed multiplier. Returns the batches finished from material.
   * @param watch  the Night Watch: a machine that stands for want of material makes one batch out of nothing for every
   *               `watch` seconds it stands so (game time, whatever the speed); 0: never. Such a batch used no material,
   *               so it is not among the batches returned: it is counted in `gifted`.
   */
  step(dt, speed = 1, watch = 0) {
    let finished = 0;
    if (!this.busy) {
      if (!this.canStart) {
        if (this.outputFull) this.blocked += dt;
        else {
          this.starved += dt;
          if (watch > 0) {
            this.watched += dt;
            while (this.watched >= watch && !this.outputFull) { this.watched -= watch; this.outputs += this.recipe.outCount; this.gifted++; }
            if (this.outputFull) this.watched = 0;   // a full pad banks nothing: the count starts again when there is room
          }
        }
        return 0;
      }
      this.busy = true; this.consume(); this.progress = 0;
    }
    this.progress += (dt * speed) / this.recipe.time;
    while (this.progress >= 1) {
      this.outputs += this.recipe.outCount;
      finished++;
      this.progress -= 1;
      if (this.canStart) { this.consume(); }
      else { this.busy = false; this.progress = 0; break; }
    }
    return finished;
  }
}
