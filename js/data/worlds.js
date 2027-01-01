// @ts-check
// The worlds after the first. A world is a map of its own: fifty-two yards in thirteen districts, with goods, machines
// and prices of its own, written as a table in js/data/worlds/. Only one world is loaded at a time. Entering one
// (enterWorld) adds its goods and recipes to ITEMS and RECIPES and makes its yards the AREAS everything else reads, so
// the rules, the simulator and the pictures work on a later world as they do on the first. The first world's data is
// not touched by any of this. Data only: no DOM, no three.js.
//
// One cash runs through every world, and so does one ladder of income: the first yard of a world earns 2.2 times the
// last of the world before it (docs/business/WORLDS.md). What a world's goods sell for and what its purchases cost
// is measured by tools/balance/calibrate.mjs --world <n> and kept in js/data/worlds/balance.js.
import { ITEMS, RECIPES, HOME_AREAS, COLS, makeArea, useContent } from './areas.js';
import { SHOP_BODY } from './looks.js';
import { WORLD_BALANCE } from './worlds/balance.js';
import { W2 } from './worlds/w2.js';
import { W3 } from './worlds/w3.js';
import { W4 } from './worlds/w4.js';
import { W5 } from './worlds/w5.js';
import { W6 } from './worlds/w6.js';
import { W7 } from './worlds/w7.js';
import { W8 } from './worlds/w8.js';
import { W9 } from './worlds/w9.js';
import { W10 } from './worlds/w10.js';

/** Every yard of a later world is this wide a step down the map from the row before it, as in the first world. */
const ROW = 28, NORTH = -15;
export const WORLD_COLS = 4, WORLD_YARDS = 52;
/** What every step of the ladder multiplies a yard's income by (tools/balance/calibrate.mjs, TARGETS.growth). */
const GROWTH = 2.2;
/** How many goods a player carries on arriving in world `n`, and how much every backpack of a later world adds. */
const HOME_CAPACITY = 70, PACK_STEP = 10;
/** The yards of a later world that sell a bigger backpack in place of a premium shop, by their place in the world (the first sells one as the starter it is). */
const PACK_YARDS = [16, 32];
export const startCapacity = n => n <= 1 ? 6 : HOME_CAPACITY + (n - 2) * PACK_STEP * (PACK_YARDS.length + 1);

/** The first world as the map of worlds shows it. Its yards are js/data/areas.js. */
const HOME = { id: 1, key: 'w1', name: 'Homeland', icon: '🏡', belt: null,
  pitch: 'Where the company began: Lumber Town, Industrial City, the Metropolis, the coast, the island and the spaceport.' };
const TABLES = [W2, W3, W4, W5, W6, W7, W8, W9, W10];

/** The worlds there are, in their order: { id, key, name, icon, pitch, yards: how many, districts: their names }. */
export const WORLDS = [
  { ...HOME, yards: HOME_AREAS.length, districts: [] },
  ...TABLES.map(t => ({ id: t.id, key: t.key, name: t.name, icon: t.icon, pitch: t.pitch, yards: t.districts.reduce((n, d) => n + d.yards.length, 0), districts: t.districts.map(d => d.name) })),
];
export const worldInfo = n => WORLDS.find(w => w.id === n) || null;
export const LAST_WORLD = WORLDS.at(-1).id;

/** The world a yard, a purchase ('yard:proc1') or a gate ('gate:yard') belongs to, by its id: the ids of world n begin with 'w<n>'. */
export function worldOf(id) {
  const m = /^(?:gate:)?w(\d+)[a-z]/.exec(String(id));
  return m ? +m[1] : 1;
}
/** The ids of a world's yards, in their order. */
export function yardIds(n) {
  if (n === 1) return HOME_AREAS.map(a => a.id);
  const t = TABLES.find(t => t.id === n);
  return t ? t.districts.flatMap(d => d.yards.map(y => y.id)) : [];
}
export const firstYard = n => yardIds(n)[0] || null;
export const lastYard = n => yardIds(n).at(-1) || null;
/** How many steps of the income ladder lie before the first yard of world `n`: the yards of the worlds before it that take a step (the Port takes none). */
export function ladderBase(n) {
  let steps = 0;
  for (let w = 1; w < n; w++) steps += w === 1 ? HOME_AREAS.filter(a => a.ladder !== false).length : yardIds(w).length;
  return steps;
}

const round2 = n => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return Math.round(n / p) * p; };
/** Where yard number `k` of a later world lies: the yards snake through four columns, east in the even rows and west in the odd ones. */
export function placeOf(k) {
  const row = Math.floor(k / WORLD_COLS), i = k % WORLD_COLS, col = row % 2 ? WORLD_COLS - 1 - i : i;
  const side = i === WORLD_COLS - 1 ? 's' : row % 2 ? 'w' : 'e';
  return { row, col, side, at: { minX: COLS[col][0], maxX: COLS[col][1], minZ: NORTH + ROW * row, maxZ: NORTH + ROW * (row + 1) } };
}
/** Two colours mixed: `t` of `b` in `a`. */
function mix(a, b, t) {
  const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
/** The rock a mine is cut into, by the yard of the first world it is dressed like (js/gfx/sources.js, MINES). */
const MINE_LIKE = { quarry: 'stone', ironmine: 'ore', goldmine: 'goldore', gemmine: 'crystal' };

/** What the first guess of world `n` starts from, before it is measured: the dearest machine of the world before it. */
function firstGuess(n) {
  const home = HOME_AREAS.at(-1).upgrades[0].cost;
  return home * Math.pow(GROWTH, 1 + (n - 2) * WORLD_YARDS);
}

const built = new Map();
/**
 * The content of world `n`: its yards, goods and recipes. Its goods and recipes are added to ITEMS and RECIPES here,
 * since a yard is built from them; their ids all begin with the world's key, so nothing of another world is touched.
 * @returns {{ id: number, areas: object[], items: object, recipes: object, capacity: number }}
 */
export function worldContent(n) {
  if (n === 1) return { id: 1, areas: HOME_AREAS, items: ITEMS, recipes: RECIPES, capacity: startCapacity(1) };
  if (built.has(n)) return built.get(n);
  const t = TABLES.find(t => t.id === n);
  if (!t) throw new Error('There is no world ' + n);
  const rows = t.districts.flatMap((d, di) => d.yards.map(y => ({ ...y, district: d.name, di })));
  const bal = WORLD_BALANCE[n] || { PRICES: {}, COSTS: {} };
  const items = {}, recipes = {}, guess = firstGuess(n);
  const fail = (y, why) => { throw new Error(`World ${n}, ${y.id}: ${why}`); };
  rows.forEach((y, k) => {
    if (!y.id.startsWith(t.key) || !/^[a-z0-9]+$/.test(y.id)) fail(y, 'a yard id is the world key and then letters and digits');
    if (!HOME_AREAS.some(a => a.id === y.like)) fail(y, 'is dressed like no yard of the first world');
    const [good, label, icon, mesh] = y.good, [name, model, body, accent, time, outCount = 1] = y.machine;
    const cost = guess * Math.pow(GROWTH, k);
    let input, inCount = 1;
    if (y.raw) {
      const [raw, rawLabel, rawIcon, rawMesh] = y.raw;
      if (items[raw]) fail(y, 'has a pile of something this world has already: ' + raw);
      input = raw;
      items[raw] = { label: rawLabel, price: 0, icon: rawIcon, mesh: rawMesh, world: n, ...(MINE_LIKE[y.like] ? { mine: rawMesh.shape === 'gem' ? 'crystal' : MINE_LIKE[y.like] } : {}) };
    } else {
      if (!k || !y.uses) fail(y, 'works on the good of the yard before it, and needs one');
      input = rows[k - 1].good[0]; inCount = y.uses;
    }
    if (!RECIPES[model]) fail(y, 'has a machine model the game does not build: ' + model);
    for (const id of [good, input]) if (ITEMS[id] && ITEMS[id].world !== n) fail(y, 'uses the id of a good of another world: ' + id);
    if (items[good]) fail(y, 'makes a good another yard of this world makes: ' + good);
    items[good] = { label, price: bal.PRICES[good] ?? round2(cost * 0.05), icon, mesh, world: n };
    recipes[y.id] = { input, inCount, output: good, outCount, time, name, look: RECIPES[model].look, model, colors: { body, accent } };
  });
  Object.assign(ITEMS, items); Object.assign(RECIPES, recipes);
  let capacity = startCapacity(n);
  const areas = rows.map((y, k) => {
    const p = placeOf(k), next = rows[k + 1], home = HOME_AREAS.find(a => a.id === y.like);
    const pack = k === 0 || PACK_YARDS.includes(k) ? (capacity += PACK_STEP) : 0;
    const raw = y.raw ? { pile: y.raw[4] || 'heap', prop: y.raw[5] || 'none' } : null;
    const a = makeArea({
      id: y.id, name: y.name, at: p.at, ground: y.ground ?? mix(home.ground, t.tint ?? 0xffffff, y.di % 2 ? 0.16 : 0.06),
      source: raw, recipe: y.id, cost: guess * Math.pow(GROWTH, k), shopName: y.shop || ITEMS[y.good[0]].label.replace(/^./, c => c.toUpperCase()),
      perk: pack && k ? { capacity: pack } : null, starter: k === 0 ? { capacity: pack } : false,
      gate: next ? { next: next.id, side: p.side, name: next.name, ...(next.di !== y.di ? { desc: 'Build the road to ' + next.district } : {}) } : null,
      extra: { world: n, district: y.district, like: y.like, stand: SHOP_BODY[k % SHOP_BODY.length], ...(t.belt ? { belt: t.belt } : {}) },
    });
    for (const u of a.upgrades) if (bal.COSTS[u.id]) u.cost = bal.COSTS[u.id];
    if (a.gate && bal.COSTS['gate:' + a.id]) a.gate.cost = bal.COSTS['gate:' + a.id];
    return a;
  });
  const content = { id: n, areas, items, recipes, capacity: startCapacity(n) };
  built.set(n, content);
  return content;
}

let current = 1;
/** The world that is loaded: the one whose yards AREAS holds. */
export const currentWorld = () => current;
/**
 * Load world `n`: its yards become AREAS, and whoever arrives carries what the worlds before it gave. Called once,
 * before the game is built (js/main.js), and by the tools that measure a world; a running game changes world by
 * loading the page again.
 */
export function enterWorld(n) {
  const c = worldContent(n);
  useContent({ areas: c.areas, capacity: c.capacity });
  current = n;
  return c;
}

/** What opening world `n` costs, and what a company earns a second when it gets there (0 until the world is measured). */
export const worldCost = n => WORLD_BALANCE[n]?.entry ?? round2(firstGuess(n) * 4);
export const worldBase = n => WORLD_BALANCE[n]?.base ?? 0;

/** What a yard of a world buys, by its id: the purchases every yard built by makeArea has (the first yard of a later world has a backpack in place of its machine). */
function purchasesOf(n, id) {
  if (n === 1) return HOME_AREAS.find(a => a.id === id).upgrades.map(u => u.id);
  return (id === firstYard(n) ? ['worker1', 'speed', 'pack', 'proc2', 'worker2', 'perk'] : ['proc1', 'worker1', 'speed', 'proc2', 'worker2', 'perk']).map(k => id + ':' + k);
}
const nameOf = (n, id) => n === 1 ? HOME_AREAS.find(a => a.id === id).name : TABLES.find(t => t.id === n).districts.flatMap(d => d.yards).find(y => y.id === id).name;
/**
 * The worlds as the company's rules need them (js/sim/company.js, worldStates and openWorld): what each costs, its
 * first yard, and what must be bought before it opens: everything in the last yard of the world before it.
 */
export function worldRules() {
  return WORLDS.map(w => {
    const prev = w.id > 1 ? lastYard(w.id - 1) : null;
    return { id: w.id, name: w.name, icon: w.icon, pitch: w.pitch, yards: w.yards, first: firstYard(w.id), cost: w.id > 1 ? worldCost(w.id) : 0,
      needs: prev ? purchasesOf(w.id - 1, prev) : [], needsName: prev ? nameOf(w.id - 1, prev) : '' };
  });
}
