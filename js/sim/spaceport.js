// The spaceport of the Space Industry (docs/superpowers/specs/2026-12-07-space-industry-design.md): the pad builds one
// mission at a time, in stages, from the four rocket parts; a part from the shops is paid its price as it comes, and a
// launch pays experience and cash and is counted for good.
// The pad takes its parts as the building site takes its goods (Company.sale, siteShift): at the shops, with no truck
// waiting, and from a second shift at a part's yard, one for every one a truck takes, SITE.shift a minute at most with
// what the shops give. No build asks for a rocket part (tests/space.test.mjs), so the site and the pad never share a good.
// Mixed into Company (js/sim/company.js); the methods read the company as `this`.
import { MISSIONS, SPACE } from '../data/missions.js';
import { SITE } from '../data/builds.js';
import { FINANCE } from '../data/company.js';
import { RateMeter } from './offline.js';

const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
/** The pad with nothing on it. */
export const emptySpace = () => ({ done: [], at: null, stage: 0, given: {}, value: 0, on: true });
/** The four rocket parts, the only goods a mission asks for. */
export const PARTS = [...new Set(MISSIONS.flatMap(m => m.stages.flatMap(s => s.needs.map(([item]) => item))))];
/** The most a saved pace can say a part reaches the pad, a second (the servers keep the same bound). */
export const PACE_TOP = 1000;

/**
 * The pad's pace as a save has it (`space.pace`: part -> parts a second in the last minute of play), which time away
 * goes by after a page load (spaceAway; the meter itself is not saved). Kept to the four parts and to numbers that can
 * be a pace; anything else is dropped.
 */
export function readPace(raw) {
  const pace = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return pace;
  for (const item of PARTS) {
    const v = raw[item];
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) pace[item] = Math.min(v, PACE_TOP);
  }
  return pace;
}

/**
 * The pad as a save has it, kept to what the missions allow: missions are launched in order, only the next one can be
 * running, and a stage holds no more of a part than it needs. A stage a save claims to be full is left one part short,
 * so that loading a game never launches or pays anything (as readSite in js/sim/company.js).
 */
export function readSpace(raw) {
  const space = emptySpace();
  if (!raw || typeof raw !== 'object') return space;
  const done = new Set(Array.isArray(raw.done) ? raw.done : []);
  for (const m of MISSIONS) { if (!done.has(m.id)) break; space.done.push(m.id); }
  const next = MISSIONS[space.done.length];
  if (next && raw.at === next.id) {
    space.at = next.id;
    space.stage = Math.min(next.stages.length - 1, Math.max(0, Math.floor(num(raw.stage))));
    const needs = next.stages[space.stage].needs;
    for (const [item, need] of needs) { const n = Math.min(need, Math.floor(num(raw.given?.[item]))); if (n > 0) space.given[item] = n; }
    if (needs.every(([item, need]) => space.given[item] === need)) space.given[needs[0][0]] = needs[0][1] - 1;
    space.value = Math.max(0, num(raw.value));
  }
  space.on = raw.on !== false;
  return space;
}

export const SpaceMethods = {
  /** The spaceport works once the last yard of the Space Industry is open. */
  get spaceOpen() { return this.home !== false && this.founded && this.econ.areaOpen(SPACE.opensWith); },   // the spaceport lies in the first world
  mission() { return MISSIONS.find(m => m.id === this.space.at) || null; },
  missionStage() { const m = this.mission(); return m ? m.stages[this.space.stage] : null; },
  /** Every mission and where it stands: done, running, ready to be started, or later. */
  missionList() {
    const next = MISSIONS[this.space.done.length];
    return MISSIONS.map(m => ({ mission: m, state: this.space.done.includes(m.id) ? 'done' : m.id === this.space.at ? 'running' : m === next && !this.space.at && this.spaceOpen ? 'ready' : 'later' }));
  },
  /** The player starts the next mission. */
  startMission(id) {
    const next = MISSIONS[this.space.done.length];
    if (!this.spaceOpen || this.space.at || !next || next.id !== id) return false;
    Object.assign(this.space, { at: id, stage: 0, given: {}, value: 0, on: true });
    return true;
  },
  spaceNeeds() { return (this.missionStage()?.needs || []).map(([item, need]) => ({ item, have: this.space.given[item] || 0, need })); },
  /** How many more of `item` the pad takes now. */
  spaceWants(item) {
    if (!this.space.at || !this.space.on || !this.spaceOpen) return 0;
    const need = this.missionStage().needs.find(n => n[0] === item);
    return need ? need[1] - (this.space.given[item] || 0) : 0;
  },
  /** The player's switch: off, every part is sold as usual and what the pad has stays. */
  setSpaceOn(on) { this.space.on = !!on; },
  /**
   * `n` of a part reach the pad. sold: they came from a shop, so they are paid their price now, as a sale is (income:
   * earned, and in the shown income), and their value counts towards the least a launch pays (the second shift's and
   * time away's are not paid and do not count). counted: they count in the pad's pace, which time away goes by.
   */
  giveSpace(item, n, sold = true, counted = true) {
    this.space.given[item] = (this.space.given[item] || 0) + n;
    if (sold) this.padPaid(item, n);
    if (counted) {
      if (!this.padFlow.has(item)) this.padFlow.set(item, new RateMeter(0, FINANCE.rateMemory));
      this.padFlow.get(item).add(n);
    }
    this.spaceCheck();
  },
  /**
   * `n` of a part from the shops or the warehouse: paid at the normal price now, and counted towards the floor. One at a
   * time from a shop it is paid as a sale is (income); stock sent all at once (bulk) is earned, as a ship's hold is
   * (Company.earn), so that it is not "the most earned in one minute".
   */
  padPaid(item, n, bulk = false) {
    const value = n * this.econ.price(item);
    if (bulk) this.earn(value); else this.income(value);
    this.space.value += value;
  },
  /** A full stage ends and the next begins; the last one launches the mission, pays for it and counts it. */
  spaceCheck() {
    for (;;) {
      const m = this.mission(), stage = this.missionStage();
      if (!m || !stage.needs.every(([item, need]) => (this.space.given[item] || 0) >= need)) return;
      this.space.given = {};
      if (this.space.stage + 1 < m.stages.length) {
        this.events.push({ type: 'missionStage', mission: m, stage, index: this.space.stage });
        this.space.stage++;
        continue;
      }
      // The least a launch pays is SITE.floor times what the parts from the shops sell for, but they were paid their price
      // as they came (padPaid): the launch pays the rest. Paid in one lump, the whole floor of the probe was half the
      // server's two hours of the bound (supabase/migrations, BUDGET_TOP), and a launch must never mark a company as suspect.
      const parts = this.space.value, cash = Math.max(m.minutes * 60 * this.goalRef(), (SITE.floor - 1) * parts);
      this.space.done.push(m.id);
      Object.assign(this.space, { at: null, stage: 0, value: 0 });
      this.legacy.launches = (this.legacy.launches || 0) + 1;
      this.earn(cash);
      this.gainXp(m.xp);
      this.events.push({ type: 'launch', mission: m, stage, cash, xp: m.xp, parts });   // parts: what the parts from the shops were paid as they came
    }
  },
  /** Free warehouse stock the running stage could take now. */
  spaceSendable() {
    if (!this.spaceOpen) return 0;
    return this.spaceNeeds().reduce((sum, g) => sum + Math.max(0, Math.min(g.need - g.have, this.freeStock(g.item))), 0);
  },
  /** Send that stock to the pad. @returns how many parts moved */
  sendToSpace() {
    if (!this.spaceOpen) return 0;
    let moved = 0;
    for (const g of this.spaceNeeds()) {
      const n = Math.max(0, Math.min(g.need - g.have, this.freeStock(g.item)));
      if (!n) continue;
      this.stock[g.item] -= n;
      if (this.stock[g.item] <= 0) delete this.stock[g.item];
      this.space.given[g.item] = (this.space.given[g.item] || 0) + n;
      this.padPaid(g.item, n, true);   // stock is not paid for until it is sold: sent to the pad, it is paid as a part from the shops is
      moved += n;
    }
    if (moved) this.spaceCheck();
    return moved;
  },
  /** What the second shift may send to the pad: as Company.siteAllow, SITE.shift a minute of each part the stage asks for. */
  spaceAllow(dt) {
    const due = this.spaceDue, step = SITE.shift / 60 * dt, most = SITE.shift / 12;
    for (const item in due) if (!(this.spaceWants(item) > 0)) delete due[item];
    for (const [item] of this.missionStage()?.needs || []) if (this.spaceWants(item) > 0) due[item] = Math.min(most + step, (due[item] || 0) + step);
  },
  /** A truck took one `item`: if the running stage asks for it, its yard makes one more for the pad. */
  spaceShift(item) {
    if (!(this.spaceWants(item) > 0) || !(this.spaceDue[item] >= 1)) return;
    this.spaceDue[item]--;
    if (!this.shifted.has(item)) this.shifted.set(item, new RateMeter(0, FINANCE.rateMemory));
    this.shifted.get(item).add(1);
    this.giveSpace(item, 1, false);
  },
  /**
   * Time away (`seconds` of it at the share of time out of sight, as Company.wearAway is given them): the pad is given
   * the parts it got a second in the last minute of play, times those seconds, never more than the stage still asks for.
   * Not sold, not counted in the pace. With deliveries switched off it is given nothing, as at the shops. After a page
   * load the pace is the one the save kept (padPace). @returns how many parts it was given
   */
  spaceAway(seconds) {
    if (!this.space.on) return 0;
    let given = 0;
    for (const g of this.spaceNeeds()) {
      const n = Math.min(g.need - g.have, Math.floor((this.padFlow.get(g.item)?.rate || 0) * Math.max(0, seconds)));
      if (n > 0) { this.giveSpace(g.item, n, false, false); given += n; }
    }
    return given;
  },
  /**
   * The pace the save keeps for time away after a page load: per part, the parts a second given to the pad in the last
   * minute of play, to the thousandth; only while a mission runs, and null when no part comes, so that a save with
   * nothing to keep is written as it was.
   */
  padPace() {
    if (!this.space.at) return null;
    const pace = {};
    for (const item of PARTS) {
      const rate = Math.round(Math.min(PACE_TOP, this.padFlow.get(item)?.rate || 0) * 1000) / 1000;
      if (rate > 0) pace[item] = rate;
    }
    return Object.keys(pace).length ? pace : null;
  },
  /** How fast the running stage fills, as Company.sitePace: per part how many reach the pad a minute and how many of them from the second shift. */
  spacePace() {
    const goods = this.spaceNeeds().map(g => {
      const left = g.need - g.have, shift = left > 0 && this.spaceWants(g.item) > 0 ? (this.shifted.get(g.item)?.rate || 0) * 60 : 0;
      const perMinute = this.shopRate(g.item) * 60 + shift, flowing = perMinute >= SITE.none;
      return { ...g, perMinute: flowing ? perMinute : 0, shift: flowing ? shift : 0, none: left > 0 && !flowing, seconds: left > 0 && flowing ? left / (perMinute / 60) : null };
    });
    const open = goods.filter(g => g.have < g.need);
    return { goods, seconds: !open.length || open.some(g => g.none) ? null : Math.max(...open.map(g => g.seconds)) };
  },
};
