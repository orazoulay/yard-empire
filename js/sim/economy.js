// Pure game-state logic: cash, purchases, derived stats from unlocked upgrades. No rendering here.
import { PRESTIGE, RANKS } from '../data/company.js';

/** Two significant digits, like the generated costs: 1,234 -> 1,200. */
const roundCost = n => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return Math.round(n / p) * p; };

export const SAVE_VERSION = 3;   // 3 added `company` (js/sim/company.js); older saves load unchanged

export class Economy {
  /**
   * @param {{ items: Record<string,{price:number}>, upgrades: Array, baseCapacity: number, firstArea: string, world?: number }} content
   *   `world`: the world whose yards these are (js/data/worlds.js), 1 when left out. The save's lists of what is open and
   *   paid hold the ids of every world; only the loaded world's purchases are in `upgrades`, and the rest pass through untouched.
   * @param {object|null} saved
   */
  constructor(content, saved) {
    this.items = content.items;
    this.upgrades = content.upgrades;
    this.baseCapacity = content.baseCapacity;
    this.cash = 0;
    this.unlocked = {};
    this.paid = {};
    this.areas = [content.firstArea];
    this.tutorialDone = false;
    this.workerRate = 0;   // measured $/s from worker sales, used for offline earnings
    this.lastSeen = 0;     // ms timestamp of the last save
    this.world = content.world > 1 ? Math.floor(content.world) : 1;   // the world that is loaded; a save says which one to load next
    this.rates = {};       // world -> { rate, costs }: what the workers of a world that is not loaded brought in a second, and what they cost, when it was last seen
    this.boost = { price: 1, speed: 1 };   // company research: multiplies every price and every machine speed
    this.company = null;   // set by the Company so that it is saved inside this save
    // A company founded after a sale costs more to build, by the legacy stars in the save (see scaleCosts).
    this.scaleCosts(1 + PRESTIGE.costPerStar * (Number(saved?.company?.legacy?.stars) > 0 ? Number(saved.company.legacy.stars) : 0));
    if (saved) {
      this.workerRate = Number(saved.workerRate) > 0 ? Number(saved.workerRate) : 0;
      this.lastSeen = Number(saved.lastSeen) > 0 ? Number(saved.lastSeen) : 0;
      this.cash = Number(saved.cash) || 0;
      this.unlocked = { ...(saved.unlocked || {}) };
      this.paid = { ...(saved.paid || {}) };
      this.areas = Array.isArray(saved.areas) && saved.areas.length ? [...saved.areas] : [content.firstArea];
      this.tutorialDone = !!saved.tutorialDone;
      for (const [w, r] of Object.entries(saved.rates && typeof saved.rates === 'object' ? saved.rates : {})) {
        if (Number(w) >= 1 && Number(r?.rate) > 0) this.rates[Math.floor(Number(w))] = { rate: Number(r.rate), costs: Math.max(0, Number(r.costs) || 0) };
      }
      // The saved rate is that of the world the save was made in. A game loaded in another one (a tool, a test) starts from that world's own.
      const was = Number(saved.world) > 1 ? Math.floor(Number(saved.world)) : 1;
      if (was !== this.world) { if (this.workerRate > 0) this.rates[was] = { rate: this.workerRate, costs: 0 }; this.workerRate = this.rates[this.world]?.rate || 0; }
      delete this.rates[this.world];
      // Costs can drop when the balance is retuned. A plot already paid past its new price would
      // otherwise have nothing left to pay and could never complete, so it counts as bought.
      for (const u of this.upgrades) {
        if (!this.unlocked[u.id] && (this.paid[u.id] || 0) >= u.cost) { this.unlocked[u.id] = true; this.paid[u.id] = u.cost; }
      }
      // v1 saves had no areas; any unlocked gate reopens its area.
      for (const u of this.upgrades) if (this.unlocked[u.id] && u.effect.type === 'area' && !this.areas.includes(u.effect.area)) this.areas.push(u.effect.area);
    }
  }

  toJSON() {
    return {
      v: SAVE_VERSION, cash: Math.floor(Math.max(0, this.cash - (this.company?.owed || 0))), unlocked: this.unlocked, paid: this.paid, areas: this.areas,
      tutorialDone: this.tutorialDone, workerRate: Math.round(this.workerRate * 100) / 100, lastSeen: this.lastSeen,
      // only once there is a second world: a save of the first world alone stays as it always was
      ...(this.world > 1 ? { world: this.world } : {}), ...(Object.keys(this.rates).length ? { rates: this.rates } : {}),
      ...(this.company ? { company: this.company.toJSON() } : {}),
    };
  }

  /**
   * What the worlds that are not loaded bring in a second, after their wages and upkeep: they work on as they did when
   * they were last seen, and nothing there is played. (Out of sight altogether, with the game closed, this is paid at
   * the share everything is: js/sim/offline.js.)
   */
  get farRate() { return Object.values(this.rates).reduce((sum, r) => sum + Math.max(0, r.rate - r.costs), 0); }
  /**
   * Leave for world `n`: this world's rate is kept for the time away from it, and the save now says to load `n`. The
   * game saves and loads the page again (js/game/worlds.js); nothing else changes here.
   * @param costs  what this world's wages and upkeep come to a second (Company.costRate)
   */
  travel(n, costs = 0) {
    n = Math.floor(n);
    if (!(n >= 1) || n === this.world) return false;
    if (this.workerRate > 0) this.rates[this.world] = { rate: Math.round(this.workerRate * 100) / 100, costs: Math.round(Math.max(0, costs) * 100) / 100 };
    else delete this.rates[this.world];
    this.workerRate = this.rates[n]?.rate || 0;
    delete this.rates[n];
    this.world = n;
    return true;
  }

  has(id) { return !!this.unlocked[id]; }
  areaOpen(id) { return this.areas.includes(id); }
  get(id) { return this.index.byId.get(id); }

  /**
   * The purchase list sorted once by what a purchase does: by the kind of its effect, and a price's by its good and a
   * speed's by its recipe. A price, a speed and the backpack's size are asked many times in every step of the rules
   * (every worker, machine and truck asks), and each question used to read the whole list, 363 purchases in a world of
   * 52 yards: more than half of a step's time there. What a purchase does never changes once the list is made, so the
   * sorting is made once; whether it is bought is still read from `unlocked` at every question, which tests, tools and
   * the company write to directly. A list that is swapped or changes its length is sorted again.
   */
  get index() {
    const list = this.upgrades;
    if (this._index?.list === list && this._index.n === list.length) return this._index;
    const byId = new Map(), byType = new Map(), price = new Map(), speed = new Map(), none = [];
    const add = (map, key, u) => { const l = map.get(key); if (l) l.push(u); else map.set(key, [u]); };
    for (const u of list) {
      if (!byId.has(u.id)) byId.set(u.id, u);
      add(byType, u.effect.type, u);
      if (u.effect.type === 'price') add(price, u.effect.item, u);
      if (u.effect.type === 'speed') add(speed, u.effect.recipe, u);
    }
    Object.defineProperty(this, '_index', { value: { list, n: list.length, byId, byType, price, speed, none }, writable: true, configurable: true, enumerable: false });
    return this._index;
  }

  unlockedEffects(type) {
    const out = [];
    for (const u of this.index.byType.get(type) || this.index.none) if (this.unlocked[u.id]) out.push(u.effect);
    return out;
  }

  get capacity() {
    let own = this.baseCapacity;
    for (const u of this.index.byType.get('capacity') || this.index.none) if (this.unlocked[u.id]) own = Math.max(own, u.effect.value);
    return Math.ceil(own * (this.boost.capacity || 1) - 1e-9);   // the Bigger backpack of the credits store (js/sim/store.js)
  }
  price(item) { return this.priceAt(item, this.boost.price); }
  /**
   * The price without the credits store's timed price boosts: what lasts (upgrades, research, managers, legacy stars, what
   * is owned for good in the store) is in it, a boost that runs is not. A ship's sum is made of it (Company.holdValue).
   * It is the same formula as price() with another factor, so with no boost running the two are the same number.
   */
  keptPrice(item) { return this.priceAt(item, this.boost.kept ?? this.boost.price); }
  priceAt(item, factor) {
    let p = this.items[item]?.price || 0;
    for (const u of this.index.price.get(item) || this.index.none) if (this.unlocked[u.id]) p *= u.effect.mult;   // in the list's order, as before: the same number to the last digit
    return p * factor;
  }
  speed(recipe) {
    let p = 1;
    for (const u of this.index.speed.get(recipe) || this.index.none) if (this.unlocked[u.id]) p *= u.effect.mult;
    return p * this.boost.speed;
  }

  /**
   * Make every upgrade cost `scale` times its normal price. Each legacy star makes the next company a
   * little more expensive, so that selling the company leads to a bigger build and not a shorter one.
   * The normal price is kept on the upgrade as `base`; a scale of 1 leaves untouched data untouched.
   */
  scaleCosts(scale = 1) {
    this.costScale = scale;
    for (const u of this.upgrades) {
      if (scale === 1 && u.base == null) continue;
      const base = u.base ?? (u.base = u.cost);
      u.cost = scale === 1 ? base : roundCost(base * scale);
    }
  }

  addCash(n) { this.cash += n; }
  /** Pay `n` in one go. @returns false, and takes nothing, when there is not enough cash */
  spend(n) { this.company?.settle?.(); if (!(n >= 0) || this.cash < n) return false; this.cash -= n; return true; }

  /** Next purchasable thing in an area (upgrades in order, then the gate), or null. */
  nextUpgrade(areaId) {
    return this.upgrades.find(u => u.area === areaId && !this.unlocked[u.id]) || null;
  }

  remaining(id) {
    const u = this.get(id);
    if (!u || this.unlocked[id]) return 0;
    return u.cost - (this.paid[id] || 0);
  }

  /**
   * Why `id` cannot be paid for yet, or null. A gate may need a rank of the company (`rank` on the gate in
   * js/data/areas.js). A game with no company has no ranks, and nothing is locked: the calibration plays that way.
   */
  lockOf(id) {
    const u = this.get(id);
    if (!u || u.rank == null || !this.company || this.company.rank >= u.rank) return null;
    return 'Needs the rank ' + RANKS[u.rank].name;
  }

  /** Move up to `amount` cash into an upgrade. Returns { paid, completed }. */
  payToward(id, amount) {
    if (this.lockOf(id)) return { paid: 0, completed: false };
    this.company?.settle?.();   // wages that wait for a sale are not money to spend (Company.settle)
    const rem = this.remaining(id);
    if (rem <= 0) return { paid: 0, completed: false };
    const paid = Math.min(amount, rem, this.cash);
    if (paid <= 0) return { paid: 0, completed: false };
    this.cash -= paid;
    this.paid[id] = (this.paid[id] || 0) + paid;
    // what is left of a sum of a later world can be a rounding of its last digits: less than a part in ten trillion is paid
    const completed = this.remaining(id) <= Math.max(0.0001, this.get(id).cost * 1e-13);
    if (completed) {
      const u = this.get(id);
      this.unlocked[id] = true; this.paid[id] = u.cost;
      if (u.effect.type === 'area' && !this.areas.includes(u.effect.area)) this.areas.push(u.effect.area);
    }
    return { paid, completed };
  }
}

/** A stack of one item type carried by a character. */
export class Carry {
  constructor() { this.type = null; this.count = 0; }
  get empty() { return this.count === 0; }
  canTake(type, capacity) {
    return (this.type === null || this.type === type) && this.count < capacity;
  }
  take(type, capacity) {
    if (!this.canTake(type, capacity)) return false;
    this.type = type; this.count++;
    return true;
  }
  drop(type) {
    if (this.type !== type || this.count === 0) return false;
    this.count--;
    if (this.count === 0) this.type = null;
    return true;
  }
}
