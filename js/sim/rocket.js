// @ts-check
// What the spaceport's pad shows, as plain numbers: the rocket of a mission as far as its stages are done, how high it
// is at a moment of its climb, and what the sign over the plot says. js/rocket.js draws it; nothing here draws.
//
// A rocket is laid out whole, for the stages its mission has, and shows the parts of the stages done: each stage stands
// on the one before (the table, the engines on it, the first stage on them, the second on that, then the fairing and
// the nose), so nothing ever stands in the air. A later mission is a bigger rocket: about 8 m for the satellite, 22 m
// for the deep space probe, with the service tower beside it a little taller.
import { MISSIONS, SPACE } from '../data/missions.js';

const TABLE = 0.8;                       // the launch table's height, under every rocket
/** How high the whole rocket stands, table included, for the mission at this place in the list (0 the satellite). */
const heightOf = i => 8 + 14 * i / Math.max(1, MISSIONS.length - 1);
/** The share of the body each section takes, of the sections the mission has. */
const SHARE = { engines: 0.1, stage1: 0.5, stage2: 0.26, fairing: 0.17, nose: 0.15 };
/** Where the rocket stands: the middle of the plot. */
export const PAD_AT = { x: (SPACE.plot.minX + SPACE.plot.maxX) / 2, z: (SPACE.plot.minZ + SPACE.plot.maxZ) / 2 + 1 };

/**
 * The parts of the rocket on the pad, from the stages of `mission` that are done.
 * @param mission     an entry of MISSIONS
 * @param stagesDone  how many of its stages are finished (all of them: the whole rocket)
 * @returns {{ kind: string, x: number, z: number, y: number, h: number, r: number, top?: number }[]}  kind: table,
 *   tower (both from the `base` stage), engine (a bell, widest at the bottom), booster and boosterNose, stage1, stage2,
 *   fairing, nose (a cone); y: its foot above the ground, h: its height, r: its radius (a half width for the table
 *   and the tower), top: the radius at the top of a bell or a cone; x and z: off the pad's middle
 */
export function rocketParts(mission, stagesDone) {
  const i = Math.max(0, MISSIONS.indexOf(mission)), done = new Set();
  for (const st of mission.stages.slice(0, Math.max(0, stagesDone))) for (const a of st.adds) done.add(a);
  if (!done.size) return [];
  const has = new Set(mission.stages.flatMap(st => st.adds));
  const total = heightOf(i), body = total - TABLE, r = 0.5 + 0.12 * i;
  const sections = ['engines', 'stage1', 'stage2', 'fairing', 'nose'].filter(k => has.has(k));
  const sum = sections.reduce((s, k) => s + SHARE[k], 0), len = k => body * SHARE[k] / sum;
  const out = [], part = (kind, y, h, rr, more = {}) => out.push({ kind, x: 0, z: 0, y, h, r: rr, ...more });
  if (done.has('base')) {
    part('table', 0, TABLE, 1.6 + 0.3 * i);
    part('tower', 0, total + 0.6, 0.55 + 0.04 * i, { x: -(1.6 + 0.3 * i) - 1.3 });   // the service tower, west of the table
  }
  let y = TABLE;
  // the engines' bells: one under a small rocket, three under a bigger one, each widest where the flame comes out
  const bell = len('engines');
  if (done.has('engines')) {
    const spots = i < 2 ? [[0, 0, 0.62]] : [[0, -0.42, 0.42], [-0.4, 0.26, 0.42], [0.4, 0.26, 0.42]];
    for (const [dx, dz, k] of spots) part('engine', y, bell, r * k, { x: dx * r, z: dz * r, top: r * k * 0.45 });
  }
  y += bell;
  // two side boosters on the table beside the first stage, as tall as half of it, with a cone on each
  if (has.has('boosters') && done.has('boosters')) {
    const rb = r * 0.42, hb = (bell + len('stage1')) * 0.55;
    for (const side of [-1, 1]) {
      part('booster', TABLE, hb, rb, { x: side * (r + rb + 0.05) });
      part('boosterNose', TABLE + hb, rb * 2.2, rb, { x: side * (r + rb + 0.05), top: 0 });
    }
  }
  let width = r;
  for (const k of ['stage1', 'stage2', 'fairing']) {
    if (!has.has(k)) continue;
    const h = len(k), rr = k === 'fairing' ? r * 1.22 : k === 'stage2' ? r * 0.92 : r;
    if (done.has(k)) { part(k, y, h, rr); width = rr; }
    y += h;
  }
  if (done.has('nose')) part('nose', y, len('nose'), width, { top: 0 });
  return out;
}

/** How high the rocket is, in metres over the pad, `t` seconds after liftoff: slow at first, out of sight past 200 m. */
export const launchHeight = t => (t > 0 ? 4 * t * t : 0);

/**
 * The Spaceport tab opens by itself for a player who walks to the pad's spot while a mission can be started: once for
 * each arrival. One arrival lasts until the player is LEAVE metres off the spot, so a step aside, a mission started and
 * flown while they stood there, or "Go to the spaceport" (which stands them on the spot as it closes the tab: `asked`
 * set) never opens it again. A busy screen (the Headquarters open, a reveal, a sheet) only makes it wait.
 * @param asked  whether this arrival has been used
 * @param o      dist: metres from the spot; wanted: a mission can be started; free: nothing else is on the screen
 * @returns {{ asked: boolean, open: boolean }}  the arrival's state after it, and whether to open the tab now
 */
export function padArrival(asked, { dist, wanted, free }) {
  if (dist > LEAVE) return { asked: false, open: false };
  if (asked || dist >= ARRIVE) return { asked, open: false };
  if (!wanted) return { asked: true, open: false };   // arrived with nothing to start: this arrival is spent
  return free ? { asked: true, open: true } : { asked: false, open: false };
}
const ARRIVE = 1.6, LEAVE = 3;

/**
 * How much the camera looks out over the Payload Hall's south fence to the pad (js/game/spaceport.js, padLook), from
 * the player's distance to the pad's spot: all of it within 2 m, none past 4.5 m (the hall's shop is 7.8 m away and
 * keeps the yard's own view), and all of it anywhere while a launch is counted down or climbs.
 */
export function lookWeight(dist, launching) {
  if (launching) return 1;
  const x = Math.max(0, Math.min(1, (dist - 2) / 2.5));
  return 1 - x * x * (3 - 2 * x);
}

const DEG = Math.PI / 180, NARROW = 25 * DEG;   // NARROW: the half of the narrowest lens the game uses (js/sim/yard.js, FRAME.minV)
const BELOW = 4 * DEG, ABOVE = 9 * DEG;   // how far inside the lens the pad and the rocket's nose are kept: the nose clear of the top bar
/**
 * Where the camera stands to follow a launch: south of the pad, looking north, with the pad near the foot of the
 * picture (until the rocket is KEEP of its heights up: then the picture climbs with it) and the rocket's nose near its
 * top, the trail between, and less steeply down as the rocket climbs: from about
 * the game's own 56° at liftoff to 34°, a view of the climb from the side. The far ground, in the air's colour, fills
 * the picture behind the rocket.
 * @param rise  how high the rocket is over the pad (launchHeight)
 * @param top   how tall the rocket stands
 * @param lens  half of the camera's lens, top to bottom, in radians
 * @returns {{ lookY: number, dist: number, pitch: number }}  the height looked at over the pad, how far back the camera
 *   is from that point, and how far down it looks, in radians; the camera is at pitch and dist south of the point
 */
export function followView(rise, top, lens = NARROW) {
  const x = Math.max(0, Math.min(1, rise / 40)), k = x * x * (3 - 2 * x);
  const pitch = (56 - 22 * k) * DEG;
  // the foot of the picture: the pad, until the climb and the rocket together are KEEP rockets tall; from then on the
  // picture rises with the rocket and leaves the pad below, so the rocket stays a good part of it (about a third of
  // the kept span, a quarter of the frame and more) instead of shrinking to a dot over a long trail
  const base = Math.max(0, rise + top - KEEP * top), span = rise + top - base;
  // from a camera z metres south of the pad and y over the foot, the foot is seen at atan(y / z) under the level and
  // the nose at atan((y - span) / z): the two angles of the lens's foot and top (less the margins) give z and y
  const low = Math.tan(pitch + lens - BELOW), high = Math.tan(pitch - lens + ABOVE);
  const z = span / (low - high), y = z * low;
  const lookY = base + y - z * Math.tan(pitch), dist = z / Math.cos(pitch);   // the point on the pad's upright the camera looks at
  return { lookY, dist: Math.max(26, dist), pitch };   // a short rocket near the pad: no closer than 26 m, which keeps it all in sight still
}
/** How many rockets tall the followed picture is at most, from its foot to the nose (followView). */
export const KEEP = 3;

/** Seconds from the last stage's parts to liftoff, with the count on the sign. */
export const COUNTDOWN = 10;
/** Seconds after liftoff when the rocket is out of sight and the pad is empty again. */
export const GONE = 8;
/** How long the camera follows the climb: until it eases back (1.6 s) as the rocket goes out of sight. */
export const FOLLOW = GONE - 1.6;

/**
 * The sign over the pad: which mission, which stage, how far, and on the spot each part with how many have arrived.
 * A label like the building site's (js/site.js, SiteSign): { at, title, sub, percent, goods }, or null for no sign.
 * @param o  space: the company's `space`; needs: Company.spaceNeeds(); open: the spaceport is open; labels: item id ->
 *           its name; count: the seconds left before liftoff while a launch is counted down, else null; launching:
 *           the mission being counted down or flying
 */
export function padSign({ space, needs, open, labels, count = null, launching = null }) {
  if (!open) return null;
  // low, on the apron east of the rocket's foot (the tower is west of it): the camera looks north and down, so the sign
  // is drawn beside the rocket, over the pad. Higher or further north it would be drawn over the Payload Hall's shop,
  // north of the fence; further south, off the foot of a wide screen, it would be held in sight over the rocket.
  const at = () => [PAD_AT.x + 5, 1.2, PAD_AT.z + 2];
  if (launching) {
    // the count; from liftoff no sign, so nothing hides the climb and its trail
    return count == null ? null : { at: at(), title: `Liftoff in ${Math.max(1, Math.ceil(count))}`, sub: launching.name, percent: null, goods: [] };
  }
  const m = MISSIONS.find(o => o.id === space.at);
  if (m) {
    const share = needs.length ? needs.reduce((s, g) => s + (g.need > 0 ? Math.min(1, g.have / g.need) : 1), 0) / needs.length : 0;
    return {
      at: at(), title: m.name, sub: `${m.stages[space.stage].name} · stage ${space.stage + 1} of ${m.stages.length}`,
      percent: Math.floor(share * 100 + 1e-9),
      goods: needs.map(g => `${labels[g.item] || g.item} ${Math.min(g.have, g.need)} / ${g.need}`),
    };
  }
  const next = MISSIONS[space.done.length];
  return next ? { at: at(), title: 'Spaceport', sub: `Start the ${next.name} in Headquarters, Spaceport`, percent: null, goods: [] }
    : { at: at(), title: 'Spaceport', sub: 'Every mission has flown', percent: null, goods: [] };
}

/** The key of what the pad shows: when it is the same, nothing is drawn again. */
export const padKey = (open, mission, stagesDone) => `${open ? 1 : 0}|${mission?.id || ''}|${stagesDone}`;
