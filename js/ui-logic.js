// The small rules of the yard's interface that need no page to run: what a label says, how sales add
// up into one number, how a password is judged, what the save status reads. Tested in tests/yard-interface.test.mjs.
import { fmt, money } from './format.js';
import { shareText } from './sim/offline.js';
import { FINANCE } from './data/company.js';
import { materialsOf } from './data/materials.js';
import { waitFor, waitText } from './sim/goals.js';

export const cap = text => (text ? text[0].toUpperCase() + text.slice(1) : '');

// --- a machine's label -------------------------------------------------------------------------------
/**
 * What a machine of the city, the Metropolis, the region or stage 5 says when it waits for a material: "NEEDS CHAIRS",
 * or, in stage 5 while the trucks leave the ship parts for a running refit (Company.heldFor), "SHIP PARTS GO TO THE REFIT".
 * No truck leaves a material for the building site (Company.siteShift).
 * @param label  the material's name as the items have it ('chairs', 'glass')
 * @param to     where the trucks leave it for: 'refit'; anything else: nowhere, it is only missing
 */
export function waitLabel(label, to = null) {
  const name = label.toUpperCase();
  return to === 'refit' ? `${name} ${/[^S]S$/.test(name) ? 'GO' : 'GOES'} TO THE REFIT` : 'NEEDS ' + name;
}

// --- the loading screen ----------------------------------------------------------------------------
/** Short, true things about the game, one of which is shown while it loads. `keys: true` only makes sense with a keyboard. */
export const TIPS = [
  { text: 'The green arrows on the ground always point at what to do next.' },
  { text: 'Stand on a plot to pay for it. You can pay a part now and the rest later.' },
  { text: 'Out of sight your workers slow right down. They earn a little, for a few hours a day.' },
  { text: 'Opening your second yard founds the company and its Headquarters.' },
  { text: 'A contract pays more than selling the same goods in the shop.' },
  { text: 'Tap the yard name at the top to go to an open yard, and to see the yards ahead.' },
  { text: 'Tap the card at the bottom to be shown where to go.' },
  { text: 'The bell at the top keeps a list of the last things you unlocked.' },
  { text: 'Truck routes carry goods from one yard to the machines of the next.' },
  { text: 'The game saves by itself every few seconds.' },
  { text: 'Press ? in the yard to see the keyboard shortcuts.', keys: true },
];
/** One tip, picked with `random` (0 to 1). Tips about the keyboard are left out on a device without one. */
export function pickTip(random = Math.random(), { keyboard = false } = {}) {
  const pool = TIPS.filter(t => keyboard || !t.keys);
  return pool[Math.max(0, Math.min(pool.length - 1, Math.floor(random * pool.length)))].text;
}

// --- time in words ---------------------------------------------------------------------------------
/** How long ago something happened, for the log: just now, 5 min ago, 2 h 10 min ago, yesterday, 3 days ago. */
export function ago(seconds) {
  if (!(seconds >= 45)) return 'just now';
  const m = Math.max(1, Math.round(seconds / 60)), h = Math.floor(m / 60), rest = m % 60;
  if (h === 0) return `${m} min ago`;
  if (h >= 48) return `${Math.floor(h / 24)} days ago`;
  if (h >= 24) return 'yesterday';
  return rest ? `${h} h ${rest} min ago` : `${h} h ago`;
}
/** How long the player was away, which can be days: 12 min, 3 h 5 min, 2 days 4 h. */
export function awayText(seconds) {
  const m = Math.floor(Math.max(0, seconds) / 60), h = Math.floor(m / 60), d = Math.floor(h / 24);
  if (m < 1) return 'under a minute';
  if (h === 0) return `${m} min`;
  if (d === 0) return m % 60 ? `${h} h ${m % 60} min` : `${h} h`;
  const days = d === 1 ? '1 day' : `${d} days`;
  return h % 24 ? `${days} ${h % 24} h` : days;
}

/**
 * The terms of the pay for time away, as the lines of the welcome-back sheet.
 * @param {{ away: number, seconds: number, capped: boolean, share: number, afterCosts: boolean, left: number, allowance: number }} o
 *   away: seconds really gone; seconds: how many of them were paid; share: 0 to 1 of the workers' rate;
 *   left and allowance: seconds of today's allowance still unused, and its full length;
 *   space: how many rocket parts the spaceport was given (Company.spaceAway)
 *   ships: { ships, cash } of the Port's ships that came home in that time (Company.shipsAway): already paid
 *   newDay: the day changed while the player was away; mood: { was, now }, the workers' motivation before and after, or null without a park;
 *   next: { seconds, sum } of awayAhead (js/sim/offline.js), what the next absence would pay, or null
 */
export function awayFacts({ away, seconds, capped, share, afterCosts, left, allowance, times = 1, accountant = false, ships = null, space = 0, newDay = false, mood = null, next = null }) {
  const home = ships?.ships > 0 ? ships.ships : 0;
  return {
    // what else happened meanwhile: a new day began (the daily goals and the allowance are new), and the workers' motivation wore with their work
    day: newDay ? 'A new day began: your daily goals are new.' : '',
    mood: mood && mood.now < mood.was ? `Your workers' motivation went from ${mood.was} to ${mood.now} as they worked.` : '',
    next: next ? awayAheadText({ ...next, allowance, again: true }) : '',
    space: space > 0 ? `The spaceport got ${fmt(space)} rocket parts.` : '',
    ships: home ? `${home === 1 ? 'A ship' : home + ' ships'} came home while you were away: +$${fmt(ships.cash)}, already in your cash` : '',
    away: awayText(Math.max(away, seconds)),
    paid: awayText(seconds) + (capped ? ", today's limit" : ''),
    rate: `${shareText(share)} of what your workers earn` + (accountant ? ' with your Accountant' : '') + (afterCosts ? ', after wages and upkeep' : '')
      + (times > 1 ? `, times ${times} with your Double welcome-back` : ''),
    left: left >= 60 ? `${awayText(left)} of ${awayText(allowance)}` : `Nothing: the ${awayText(allowance)} are used up`,
  };
}

/**
 * What waits for a player who leaves now, in a sentence: said before they go (the money sheet) and, as "next time", on the
 * welcome-back sheet. Nothing is promised that the rules do not pay: the sum is what the share of the workers' income
 * comes to over what is left of today's allowance.
 * @param {{ seconds: number, sum: number, allowance: number, again?: boolean }} o  seconds and sum as awayAhead gives them
 *   (js/sim/offline.js); allowance: the full length of a day's allowance; again: worded for the welcome-back sheet
 */
export function awayAheadText({ seconds, sum, allowance, again = false }) {
  if (seconds < 60) return again ? '' : `Today's ${awayText(allowance)} of pay for time away are used up. They are full again tomorrow.`;   // the sheet's own "Left today" says it already
  if (!(sum >= 1)) return again ? '' : 'Nothing is paid for time away yet: it is a share of what your workers earn.';
  const rest = seconds < allowance ? `, the rest of today's ${awayText(allowance)}` : '';
  return `${again ? 'Next time: come' : 'Come'} back in ${awayText(seconds)}${rest}, and about $${fmt(sum)} will be waiting for you.`;
}

// --- the cash pill -----------------------------------------------------------------------------------
/** What the company makes a minute, from a rate per second: +$1.2K/min, −$40/min. tone: 'up', 'down', or '' for nothing either way. */
export function rateText(perSecond) {
  const m = Math.round((Number(perSecond) || 0) * 60);
  return { text: money(m, { plus: true }) + '/min', tone: m > 0 ? 'up' : m < 0 ? 'down' : '' };
}

/**
 * What a tap on the cash shows (js/hud.js, showCash): income, costs and profit a minute at a time, and each cost that
 * is not nothing. The cash goes up in steps because wages and upkeep come out of each sale (Company.settle): the note says so.
 * @param sum  Company.summary(), dollars a second; null before the company is founded, when nothing is charged
 */
export function cashFacts(sum) {
  if (!sum) return { rows: [], costs: [], note: `Nothing is paid out yet. Wages and upkeep start when the company is founded, with your ${FINANCE.foundingYards === 2 ? 'second' : FINANCE.foundingYards + 'th'} yard.` };
  const perMin = n => money(Math.round((Number(n) || 0) * 60)) + '/min';
  const costs = [["Workers' wages", sum.wages], ["Managers' salaries", sum.salaries], ['Machine upkeep', sum.upkeep], ['Trucks', sum.transport]]
    .filter(([, v]) => Math.round((Number(v) || 0) * 60) > 0).map(([name, v]) => ({ name, text: perMin(v) }));
  return {
    rows: [{ name: 'Income', text: perMin(sum.income), tone: '' }, { name: 'Costs', text: perMin(sum.costs), tone: '' }, { name: 'Profit', ...rateText(sum.profit) }],
    costs,
    note: `Wages and upkeep are paid out of each sale, so your cash goes up in steps. With no sale for ${FINANCE.settleSeconds} seconds, they are paid in one sum.`,
  };
}

// --- labels in the yard ------------------------------------------------------------------------------
/** With this share of what is still to pay in hand, a plot says how much is missing. */
export const PLOT_CLOSE = 0.6;
/** A plot's price tag: the price, and once a part of it is paid, what is left, in words, so it does not read as a lower price. */
export function plotTag({ remaining, cost }) {
  const left = '$' + fmt(Math.ceil(remaining));
  return remaining < cost ? left + ' left' : left;
}
/**
 * The lines under a plot's price, one below the other. What was paid, once a part is paid. Then: what to do
 * once the cash is there; what to sell for the rest, to a player who stands on the plot with nothing left to
 * pay; the missing amount when it is close; and nothing while the price is far away. A plot that takes no money
 * yet (a gate that needs a rank: Economy.lockOf) says only what it needs.
 * @param {{ cash: number, remaining: number, cost?: number, standing?: boolean, goods?: string|false, lock?: string|null }} o
 *   remaining: what is still to pay; cost: the full price; standing: the player is on the plot;
 *   goods: what this yard sells, by name ("planks"); lock: why it cannot be paid yet, or null
 */
export function plotNote({ cash, remaining, cost = remaining, standing = false, goods = '', lock = null }) {
  if (!(remaining > 0)) return '';
  if (lock) return lock;
  const lines = [], paid = cost - remaining, missing = '$' + fmt(Math.ceil(remaining - cash));
  if (paid >= 1) lines.push(`Paid $${fmt(paid)} of $${fmt(cost)}`);
  if (cash >= remaining) lines.push('Stand here to buy');
  else if (standing && cash < 1) lines.push(goods ? `Sell ${goods} to earn ${missing} more` : `${missing} more needed`);
  else if (cash >= remaining * PLOT_CLOSE) lines.push(`${missing} to go`);
  return lines.join('\n');
}
/**
 * The line of the objective card about the plot of the yard the player is in: its name and, in words, how
 * far the money is. The card's bar shows the same thing: what is paid and what is in hand, over the price.
 * @param o  rate: dollars a second the company keeps now; with it the line also says how long the rest takes
 * @returns {{ sub: string, progress: number }}
 */
export function plotProgress({ label, cash, remaining, cost, rate = 0 }) {
  const have = (cost - remaining) + Math.min(Math.max(0, cash), remaining);
  // with an income, the missing sum is also said as a wait: "about 3 min" (waitFor, js/sim/goals.js: nothing when there is nothing honest to say)
  const wait = waitText(waitFor(remaining - cash, rate));
  const sub = cash >= remaining ? `${label} · ready to buy` : `${label} · $${fmt(Math.ceil(remaining - cash))} more needed${wait ? ', ' + wait : ''}`;
  return { sub, progress: cost > 0 ? have / cost : 0 };
}
/**
 * What the objective card calls a purchase. A gate's plot is labelled "Expand: Glassworks" in the yard; on the
 * card that reads "Open Glassworks", and in the line under the bar "Glassworks gate", never "Buy: Expand: …".
 * @returns {{ action: string, short: string }}
 */
export function purchaseName(label) {
  const gate = /^Expand: (.+)$/.exec(label);
  return gate ? { action: `Open ${gate[1]}`, short: `${gate[1]} gate` } : { action: `Buy: ${label}`, short: label };
}
/**
 * Which purchase the objective card counts toward, so that it never loses its goal: the one the arrows lead
 * to when one can be paid, else the next one of the yard the player is in, else the open yard's purchase with
 * the least still to pay. A plot that takes no money yet (`locked`: a gate that needs a rank) is never the next
 * thing to pay for.
 * @param {{ pay?: object|null, here?: object|null, plots?: { plot: object, remaining: number, locked?: boolean }[] }} o
 * @returns {object|null}  one of the plots given, or null when nothing is left to buy
 */
export function cardPlot({ pay = null, here = null, plots = [] }) {
  if (pay) return pay;
  const shut = new Set(plots.filter(p => p.locked).map(p => p.plot));
  if (here && !shut.has(here)) return here;
  let best = null;
  for (const p of plots) if (p.remaining > 0 && !p.locked && (!best || p.remaining < best.remaining)) best = p;
  return best ? best.plot : null;
}

// --- the yard list -----------------------------------------------------------------------------------
/** "chairs from planks", "steel from iron bars and power cells": what a recipe makes, for a yard that is not open yet. */
export function makesText(recipe, items) {
  if (!recipe) return '';
  const names = materialsOf(recipe).map(([m]) => items[m].label);
  const from = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1) : names[0];
  return `makes ${items[recipe.output].label} from ${from}`;
}
/**
 * The rows of the yard list: every yard of the game in order. An open yard can be travelled to. A yard that
 * is not open says what it makes and what opens it, with the price of its gate as the economy has it. A gate that
 * takes no money yet (a rank the company has not got: Economy.lockOf) says so, and its row is never ready to buy.
 * @param {{ areas: object[], econ: object, here: string, place: (location: string) => string, items: object, recipes: object }} o
 *   areas: the yards as data (js/data/areas.js); econ: the Economy; here: the id of the yard the player is in
 */
export function yardRows({ areas, econ, here, place, items, recipes }) {
  return areas.map((a, i) => {
    const row = { id: a.id, name: a.name, place: place(a.location), index: i + 1, ground: a.ground, open: econ.areaOpen(a.id), here: a.id === here };
    if (row.open) return row;
    const machine = a.stations.find(s => s.type === 'processor') || a.upgrades.find(u => u.effect.type === 'station')?.effect.station;
    // the Port has no machine: what it does is the ship it sells by
    row.makes = machine ? makesText(recipes[machine.recipe], items) : a.upgrades.some(u => u.effect.type === 'ship') ? 'sells your goods overseas by ship' : '';
    const prev = areas.find(p => p.gate && p.gate.next === a.id);
    if (!prev) return { ...row, needs: '' };
    const gate = 'gate:' + prev.id, cost = econ.get(gate)?.cost ?? prev.gate.cost, price = '$' + fmt(cost);
    if (!econ.areaOpen(prev.id)) return { ...row, needs: `Opens after ${prev.name}, for ${price}` };
    const left = prev.upgrades.filter(u => !econ.has(u.id)).length, paid = cost - econ.remaining(gate);
    row.next = true;
    const lock = econ.lockOf(gate);
    if (lock) {
      row.needs = left > 0 ? `Finish ${prev.name} (${left} more to build). ${lock} to open its gate, for ${price}` : `${lock} to open the gate in ${prev.name}, for ${price}`;
      return row;
    }
    if (left > 0) row.needs = `Finish ${prev.name} (${left} more to build), then pay ${price} at its gate`;
    else if (paid >= 1) { row.needs = `$${fmt(paid)} of ${price} paid at the gate in ${prev.name}`; row.progress = paid / cost; }
    else row.needs = `Pay ${price} at the gate in ${prev.name}`;
    // Everything built and the cash covers the rest: say so, and let the row take the player to that yard.
    const rest = econ.remaining(gate);
    if (left === 0 && rest > 0 && econ.cash >= rest) { row.ready = true; row.goTo = prev.id; row.needs = `Ready to buy: pay $${fmt(rest)} at the gate in ${prev.name}`; }
    return row;
  });
}
/** What waits in a machine and what lies ready, for its label: "In 3 · Out 2", or "In 3 + 1 · Out 2" with two materials (a number for each). */
export function machineCounts(sim) {
  const waiting = !sim.two ? String(sim.inputs) : (sim.counts || [sim.inputs, sim.inputs2]).join(' + ');
  return `In ${waiting} · Out ${sim.outputs}`;
}
/** The carry bubble: what is carried, how many, and how full the hands are (0 to 1). */
export function carryText({ label, count, capacity }) {
  const full = count >= capacity;
  return { name: cap(label), count: full ? 'Full' : `${count}/${capacity}`, fill: capacity > 0 ? Math.min(1, count / capacity) : 0, full };
}

// --- numbers that add up -----------------------------------------------------------------------------
/** Sales that follow one another within `window` seconds become one sum, shown as a figure that counts up to it. */
export class Tally {
  constructor(window = 0.9) { this.window = window; this.total = 0; this.shown = 0; this.count = 0; this.last = -Infinity; }
  /** @returns true when the amount joined the running sum, false when it started a new one */
  add(amount, now) {
    const joined = this.count > 0 && now - this.last <= this.window;
    if (!joined) { this.total = 0; this.count = 0; this.shown = amount; }   // a single sale shows its price at once
    this.total += amount; this.count++; this.last = now;
    return joined;
  }
  /** Move the shown figure toward the sum. @returns the figure to show */
  step(dt) {
    const d = this.total - this.shown;
    // A frame clock can run behind the moment of a sale (dt below zero): the figure then waits, it never runs backwards.
    this.shown = Math.abs(d) < 0.5 ? this.total : this.shown + d * Math.min(1, Math.max(0, dt) * 12);
    return this.shown;
  }
  get settled() { return this.shown === this.total; }
  /** True once no sale has joined for longer than the window: the number may float away. */
  over(now) { return now - this.last > this.window; }
}

// --- how a moment feels --------------------------------------------------------------------------------
/**
 * Four sizes of moment, and what each one is heard, felt and seen as: the sound when the moment names none,
 * the vibration (ms, or a pattern), how much confetti, and how far the camera pushes in (0 to 1).
 * "Reduce motion" still turns off the confetti and the push (js/fx.js, js/yard-ui.js); "Vibration" the buzz.
 */
export const FEEL = {
  tap:    { sound: 'click',   buzz: 0,                    confetti: 0,  punch: 0 },
  small:  { sound: 'collect', buzz: 12,                   confetti: 0,  punch: 0 },
  medium: { sound: 'fanfare', buzz: [20, 40, 20],         confetti: 40, punch: 0 },
  big:    { sound: 'fanfare', buzz: [30, 50, 30, 50, 60], confetti: 80, punch: 1 },
};
/**
 * Every moment the game celebrates, by size. `sound` picks another sound than the size's own: `gate` is the
 * sound of a new place (a yard, the company, the building site). Big moments all look alike: card, confetti,
 * a long buzz and the camera pushing in.
 */
export const MOMENTS = {
  firstSale: { size: 'medium', sound: 'firstSale' },   // a new player's first goods sold (js/game/floor.js)
  bigSale: { size: 'small', sound: 'bigSale' },        // the sale that brings the cash up to the price of the next purchase
  golden: { size: 'medium', sound: 'bigSale' },        // a golden log handed to the machine: ten batches paid at once
  parcel: { size: 'small', sound: 'bigSale' },         // a drone's parcel caught
  quest: { size: 'small', sound: 'collect' },          // a quest of the floor's chain is done and paid (js/game/quests.js)
  upgrade: { size: 'medium' },                         // a purchase in a yard
  gate: { size: 'big', sound: 'gate' },                // a new yard
  everything: { size: 'big' },                         // every yard on the map built
  founded: { size: 'big', sound: 'gate' },             // the company
  rank: { size: 'big' },                               // promoted
  site: { size: 'big', sound: 'gate' },                // the building site opens
  built: { size: 'big' },                              // a building is finished
  sold: { size: 'big' },                               // the company was sold: a new start with legacy stars
  achievement: { size: 'medium' },
  delivered: { size: 'medium', sound: 'collect' },     // the Warehouse Manager delivered an order
  deliver: { size: 'medium', sound: 'collect' },       // the player delivered an order
  research: { size: 'medium' },
  route: { size: 'medium' },
  hire: { size: 'medium' },
  bonus: { size: 'medium', sound: 'collect' },         // the three daily goals and their bonus, collected
  credits: { size: 'medium' },                         // something bought with credits
  milestone: { size: 'small' },
  ready: { size: 'small' },                            // an order is full and can be delivered
  goal: { size: 'small' },                             // a goal is done, or one is collected
  stage: { size: 'small' },                            // a stage of a building is finished
  send: { size: 'small' },                             // goods sent to the building site
  build: { size: 'small', sound: 'fanfare' },          // a building is started
  sell: { size: 'small', sound: 'cash' },              // sold from the warehouse
  ship: { size: 'medium', sound: 'collect' },          // a ship of the Port came home with its sum
  refit: { size: 'medium' },                           // a refit of the ships is done
  missionStage: { size: 'small' },                     // a stage of a mission at the spaceport has its parts
  launch: { size: 'big' },                             // a mission is launched
};
/** What a moment is heard, felt and seen as: { sound, buzz, confetti, punch }. An unknown one is a tap. */
export function feelOf(moment) {
  const m = MOMENTS[moment], f = FEEL[m?.size] || FEEL.tap;
  return { ...f, sound: m?.sound || f.sound };
}

// --- the log -----------------------------------------------------------------------------------------
/** Which Headquarters tab a line of the log leads to, by its kicker; null for a line that is only news (an unlock in a yard). */
const LOG_TABS = { Goal: 'goals', Achievement: 'goals', Event: 'goals', Milestone: 'overview', Promoted: 'overview', Contract: 'contracts',
  'Building site': 'construction', Built: 'construction', Motivation: 'construction' };   // Motivation: the Workers' Park card
export function logTarget(entry) {
  if (entry?.kicker === 'New' && entry.title === 'Company founded') return 'overview';
  return LOG_TABS[entry?.kicker] || null;
}
const LOG_TEXT = { kicker: 40, title: 120, desc: 240, symbol: 24 };   // the longest each part of a kept entry may be
/**
 * The last announcements, newest first, and how many of them the player has not looked at. The list can be
 * written out and read back, so that it is still there on the next visit (the HUD keeps it on the device).
 */
export class Journal {
  constructor(limit = 30) { this.limit = limit; this.items = []; this.unseen = 0; }
  add(entry, at) {
    this.items.unshift({ ...entry, at });
    if (this.items.length > this.limit) this.items.length = this.limit;
    this.unseen = Math.min(this.limit, this.unseen + 1);
  }
  seen() { this.unseen = 0; }
  /** What is kept between visits: the entries as plain text and their time. */
  toJSON() { return this.items.map(e => ({ kicker: e.kicker, title: e.title, desc: e.desc, symbol: e.symbol, at: e.at })); }
  /**
   * Take the entries of an earlier visit. Whatever is not a well-formed entry is left out: the storage of a
   * browser can hold anything. Entries from the future (a clock set back) count as from now.
   * Nothing of it counts as not looked at: the dot on the bell is for what happens in this visit.
   */
  load(raw, now = Date.now()) {
    const text = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
    const items = [];
    for (const e of Array.isArray(raw) ? raw : []) {
      if (!e || typeof e !== 'object' || !Number.isFinite(e.at) || e.at <= 0) continue;
      const title = text(e.title, LOG_TEXT.title);
      if (!title) continue;
      items.push({ kicker: text(e.kicker, LOG_TEXT.kicker) || 'Unlocked', title, desc: text(e.desc, LOG_TEXT.desc), symbol: /^[a-z-]+$/.test(e.symbol) ? text(e.symbol, LOG_TEXT.symbol) : 'award', at: Math.min(e.at, now) });
    }
    items.sort((a, b) => b.at - a.at);
    this.items = items.slice(0, this.limit);
    this.unseen = 0;
    return this;
  }
}

// --- the joystick ------------------------------------------------------------------------------------
/** The middle of the stick where a resting finger does not move the player, as a share of its radius. */
export const STICK_DEAD = 0.14;
/**
 * A finger's offset from where it went down, as a move of length 0 to 1. Inside the dead zone nothing
 * moves; past it the speed grows from zero, so there is no jump at its edge.
 */
export function stick(dx, dy, radius, dead = STICK_DEAD) {
  const raw = Math.hypot(dx, dy) / radius;
  if (!(raw > dead)) return { x: 0, z: 0, len: 0 };
  const len = Math.min(1, (raw - dead) / (1 - dead)), k = len / (raw * radius);
  return { x: dx * k, z: dy * k, len };
}

/** A tap is let go within this many ms; a second press within DOUBLE_TAP_MS of it makes a double tap (js/zoom.js). */
export const TAP_MS = 300, DOUBLE_TAP_MS = 340;
/**
 * Whether a press of the stick was a tap and not a steer: let go within TAP_MS, never past the stick's dead zone (it
 * never moved the player), and lifted, not cancelled or taken over by a second finger.
 * @param o  ms: how long it was held; steered: it went past the dead zone at any moment; lifted: it ended in a pointerup
 */
export const isTap = ({ ms, steered, lifted }) => lifted && !steered && ms <= TAP_MS;
/**
 * Where a ray meets the ground (y = 0): { x, z }, or null for a ray that does not go down to it.
 * @param from  where it starts ({ x, y, z }, the camera)  @param dir  which way it goes
 */
export function rayToGround(from, dir) {
  if (!(dir.y < -1e-9)) return null;
  const t = -from.y / dir.y;
  return { x: from.x + dir.x * t, z: from.z + dir.z * t };
}

// --- keyboard shortcuts ------------------------------------------------------------------------------
export const SHORTCUTS = [
  { keys: ['W', 'A', 'S', 'D'], also: 'or the arrow keys', does: 'Move' },
  { keys: ['H'], does: 'Open or close the Headquarters' },
  { keys: ['M'], does: 'Sound and music off or on' },
  { keys: ['?'], does: 'Show this list' },
  { keys: ['Esc'], does: 'Close what is open' },
];
/**
 * What a key press asks for: 'hq', 'mute', 'help', 'close', or null. Never while the player is typing
 * in a field, and never together with Ctrl, Alt or Cmd, which belong to the browser.
 */
export function shortcutFor({ key, ctrlKey, metaKey, altKey }, typing = false) {
  if (typing || ctrlKey || metaKey || altKey || typeof key !== 'string') return null;
  if (key === 'Escape') return 'close';
  if (key === '?') return 'help';
  const k = key.toLowerCase();
  return k === 'h' ? 'hq' : k === 'm' ? 'mute' : null;
}

// --- is the game saved -------------------------------------------------------------------------------
/**
 * What to say about saving. `short` sits in the top bar, `long` in the settings.
 * @param {{ user: boolean, online: boolean, busy: boolean, stored: boolean }} o
 *   stored: this browser keeps what the game writes (a private window may not); guest: the server keeps this guest's game (js/guest.js)
 */
export function saveStatus({ user, online, busy, stored, guest = false }) {
  if (!stored) return { key: 'unsaved', icon: 'offline', short: 'Not saved', long: 'This browser is not keeping your progress. A private window can do that.' };
  if (!user && guest && online) return { key: 'guest', icon: 'cloud', short: 'Saved', long: 'Your progress is saved on our server, and tied to this device. Create an account to have it on any device.' };
  if (!user) return { key: 'device', icon: 'check', short: 'Saved', long: 'Your progress is saved on this device.' };
  if (!online) return { key: 'offline', icon: 'offline', short: 'Offline', long: 'Offline. Your progress is kept on this device and goes to your account when you are back online.' };
  if (busy) return { key: 'saving', icon: 'cloud', short: 'Saving', long: 'Saving to your account.' };
  return { key: 'account', icon: 'cloud', short: 'Saved', long: 'Your progress is saved to your account.' };
}

// --- a new password ----------------------------------------------------------------------------------
export const PASSWORD_MIN = 8;   // what the server asks for; this file only describes, it does not decide
const RUNS = ['abcdefghijklmnopqrstuvwxyz', 'zyxwvutsrqponmlkjihgfedcba', '01234567890', '09876543210', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const COMMON = ['password', 'letmein', 'welcome', 'iloveyou', 'yardempire', 'qwerty'];
/**
 * How good a new password is, in plain words. level 0: too short to be accepted, 1: easy to guess,
 * 2: good, 3: strong. Length counts most. A password of one repeated character, a row of keys, a
 * well-known word or the username with a few characters added is easy to guess.
 */
export function passwordStrength(password, username = '') {
  const pw = String(password || ''), n = pw.length;
  if (n === 0) return { level: 0, text: '' };
  if (n < PASSWORD_MIN) return { level: 0, text: `Too short: ${PASSWORD_MIN - n} more ${PASSWORD_MIN - n === 1 ? 'character' : 'characters'}` };
  const low = pw.toLowerCase(), name = String(username || '').toLowerCase();
  const kinds = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].filter(r => r.test(pw)).length;
  const different = new Set(low).size;
  const padded = word => low.includes(word) && n - word.length <= 4;   // the word with a "1" or "2024" stuck on
  const guessable = different <= 3 || RUNS.some(run => run.includes(low)) || COMMON.some(padded) || (name.length >= 3 && padded(name));
  if (guessable) return { level: 1, text: 'Easy to guess' };
  if (kinds === 1 && n < 12) return { level: 1, text: 'Easy to guess: make it longer, or mix letters and numbers' };
  if ((n >= 14 && kinds >= 2) || (n >= 11 && kinds >= 3) || n >= 20) return { level: 3, text: 'Strong' };
  return { level: 2, text: 'Good' };
}
