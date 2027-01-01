// The owner's page: play statistics from the game's own server (supabase/functions/stats, action 'report').
// It uses the sign-in the game has in this browser and asks once per choice of days; the server answers an owner
// (credit_owners) and nobody else. What the answer means is worked out in report.js; this file only draws it.
// Everything the server sends is written as text.
import { CLOUD } from '../js/config.js';
import { supabaseTransport } from '../js/cloud.js';
import { RANKS } from '../js/data/company.js';
import { lastDays, index, series, parts, comingBack, funnel, worstStep, firstTimes, stops, ladders, visits, gates, health, guestsFrom } from './report.js';
import { gameYards } from './yards.js';

const NS = 'http://www.w3.org/2000/svg';
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = String(text); return n; };
const svgEl = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v)); return n; };
const num = v => Math.round(Number(v) || 0).toLocaleString('en');
const pct = v => (v == null ? '–' : (v * 100).toFixed(v > 0 && v < 0.1 ? 1 : 0) + '%');
const span = secs => (secs >= 3600 ? `${(secs / 3600).toFixed(1)} h` : secs >= 60 ? `${Math.round(secs / 60)} min` : `${Math.round(secs)} s`);
const sum = a => a.reduce((s, x) => s + x, 0);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** '2026-12-08' as '8 Dec', or '8 Dec 2026' with the year. */
const dayName = (day, year = false) => { const d = new Date(day + 'T00:00:00Z'); return Number.isNaN(d.getTime()) ? String(day) : `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}${year ? ' ' + d.getUTCFullYear() : ''}`; };
const PLACES = { web: 'on the website', installed: 'installed web app', app: 'Android app' };
const rankName = step => RANKS[Number(step)]?.name || `Rank ${step}`;

/** The answer as the page draws it: anything missing or of the wrong kind becomes empty, so a damaged answer draws zeros. */
function sane(data) {
  const o = data && typeof data === 'object' ? data : {};
  const list = v => (Array.isArray(v) ? v.filter(Array.isArray) : []);
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const today = typeof o.today === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.today) ? o.today : new Date().toISOString().slice(0, 10);
  const days = Number.isInteger(o.days) && o.days > 0 && o.days <= 400 ? o.days : 30;
  const credits = obj(o.credits), used = obj(o.used), totals = obj(o.totals);
  const stopped = obj(o.stopped);
  return { ...o, today, days, counts: list(o.counts), back: list(o.back), steps: list(o.steps), errors: list(o.errors),
    stopped: { quiet: Number(stopped.quiet) || 7, yards: list(stopped.yards), places: list(stopped.places) },
    credits: { days: list(credits.days), items: list(credits.items), waiting: Number(credits.waiting) || 0 },
    used: Object.fromEntries(['players', 'contracts', 'research', 'routes', 'voyages', 'park', 'mission'].map(k => [k, Number(used[k]) || 0])),
    totals: Object.fromEntries(['accounts', 'guests', 'players'].map(k => [k, Number(totals[k]) || 0])) };
}

function table(head, rows) {
  const t = el('table'), h = el('tr');
  for (const c of head) h.append(el('th', '', c));
  t.append(h);
  for (const row of rows) { const tr = el('tr'); for (const c of row) tr.append(el('td', '', c)); t.append(tr); }
  const box = el('div', 'scroll'); box.append(t);
  return box;
}

/** The charts' one watcher of width: each chart's plot is drawn again when its width changes. */
const painters = new WeakMap();
const sized = new ResizeObserver(entries => { for (const e of entries) painters.get(e.target)?.(); });

/**
 * One column per day, drawn at the width it is given (and again when that changes), so that its words stay the size of
 * the page's. Columns are at most 24px wide with a gap between, rounded at the top only; a hairline marks the best day
 * and another the ground. Pointing at a day (or touching it) says its number below the chart; the same numbers are in
 * the table under it. A chart with nothing in it is a sentence instead.
 */
function bars(values, days, what) {
  const top = Math.max(0, ...values);
  if (!(top > 0)) return none(`${what}: nothing counted in these days.`);   // no empty frame for a chart with nothing in it
  const box = el('figure', 'chart'), plot = el('div', 'plot'), readout = el('figcaption', 'readout');
  const say = (i, lead) => { readout.replaceChildren(document.createTextNode(lead), el('b', '', num(values[i])), document.createTextNode(` on ${dayName(days[i])}`)); };
  const rest = () => say(values.length - 1, 'Last day: ');
  let width = 0, marks = [];
  const paint = () => {
    const W = Math.floor(plot.clientWidth);
    if (!W || W === width) return;
    width = W;
    const H = 150, roof = 18, ground = H - 20, tall = ground - roof, slot = W / Math.max(1, values.length), bw = Math.max(1, Math.min(24, slot - 2));
    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `${what}, ${dayName(days[0])} to ${dayName(days.at(-1), true)}: ${num(sum(values))} in all, ${num(top)} on the best day` });
    svg.append(svgEl('line', { class: 'grid', x1: 0, x2: W, y1: roof + 0.5, y2: roof + 0.5 }), Object.assign(svgEl('text', { x: 0, y: roof - 5 }), { textContent: num(top) }));
    marks = values.map((v, i) => {
      const h = v > 0 ? Math.max(2, v / top * tall) : 0, r = Math.min(4, h, bw / 2), x = i * slot + (slot - bw) / 2;
      // rounded at the top, square on the ground: a rectangle with its round corners, and a square one over its lower half
      const g = svgEl('g', {});
      if (h > 0) g.append(svgEl('rect', { class: 'mark', x: x.toFixed(1), y: (ground - h).toFixed(1), width: bw.toFixed(1), height: h.toFixed(1), rx: r, ry: r }),
        svgEl('rect', { class: 'mark', x: x.toFixed(1), y: (ground - h / 2).toFixed(1), width: bw.toFixed(1), height: (h / 2).toFixed(1) }));
      svg.append(g);
      return g;
    });
    svg.append(svgEl('line', { class: 'axis', x1: 0, x2: W, y1: ground + 0.5, y2: ground + 0.5 }));
    for (const [x, anchor, day] of [[0, 'start', days[0]], [W, 'end', days.at(-1)]]) svg.append(Object.assign(svgEl('text', { x, y: H - 4, 'text-anchor': anchor }), { textContent: dayName(day) }));
    const hit = svgEl('rect', { class: 'hit', x: 0, y: 0, width: W, height: H });   // the whole column of a day answers, not only its bar
    const at = e => Math.max(0, Math.min(values.length - 1, Math.floor((e.clientX - svg.getBoundingClientRect().left) / slot)));
    const point = e => { const i = at(e); marks.forEach((g, k) => g.querySelectorAll('rect').forEach(m => m.classList.toggle('on', k === i))); say(i, ''); };
    hit.addEventListener('pointermove', point); hit.addEventListener('pointerdown', point);   // a finger's tap, too
    hit.addEventListener('pointerleave', () => { marks.forEach(g => g.querySelectorAll('rect').forEach(m => m.classList.remove('on'))); rest(); });
    svg.append(hit);
    plot.replaceChildren(svg);
  };
  painters.set(plot, paint); sized.observe(plot);
  rest();
  const asTable = el('details');
  asTable.append(el('summary', '', 'As a table'), table(['Day', what], days.map((d, i) => [dayName(d, true), num(values[i])]).reverse()));
  box.append(plot, readout, asTable);
  return box;
}

/** A labelled bar that fills to `share` (0 to 1), with its figure on the right. */
function meter(label, share, figure) {
  const row = el('div', 'meter'), track = el('i'), fill = el('b');
  fill.style.width = Math.round(Math.max(0, Math.min(1, Number(share) || 0)) * 100) + '%';
  track.append(fill); row.append(el('span', '', label), track, el('span', '', figure));
  return row;
}
/** Meters that share their columns, so that their bars start and end together. */
const meters = rows => { const box = el('div', 'meters'); box.append(...rows); return box; };
/** The errors, most frequent first: what it said, then how often, where and in which version. */
function errorList(rows) {
  const list = el('ol', 'errors');
  for (const [version, said, place, n] of rows) {
    const li = el('li');
    li.append(el('span', '', said), el('small', '', [`${num(n)} ${Number(n) === 1 ? 'time' : 'times'}`, place, version].filter(Boolean).join(' · ')));
    list.append(li);
  }
  return list;
}
const figures = pairs => { const row = el('div', 'row'); for (const [value, label] of pairs) { const d = el('div'); d.append(el('b', '', value), el('span', '', label)); row.append(d); } return row; };
function block(title, wide, ...nodes) { const s = el('section', wide ? 'wide' : ''); s.append(el('h2', '', title), ...nodes.filter(Boolean)); return s; }
const none = text => el('p', 'note', text);
const steps = (head, list, name = s => s.step) => table(head, list.map(s => [name(s), num(s.n), pct(s.share), s.mid == null ? 'not known' : span(s.mid * 60)]));

/** How soon new players get going, as figures: only what was timed is shown. */
function firstFigures(t) {
  const out = [];
  if (t.started != null) out.push([pct(t.started), 'of first-time openers started to play']);
  if (t.walk) out.push([span(t.walk.seconds), 'to the first steps']);
  if (t.sale) out.push([span(t.sale.seconds), 'to the first sale'], [pct(t.sale.inTime), `sold within ${span(t.sale.target)}`]);
  if (t.worker) out.push([span(t.worker.seconds), 'to the first worker'], [pct(t.worker.inTime), `hired within ${span(t.worker.target)}`]);
  if (t.yard) out.push([span(t.yard.seconds), 'to the second yard']);
  return out;
}
let YARDS = null;   // the game's yards with their purchases (owner/yards.js), made once: five hundred yards

function draw(data) {
  const r = sane(data);
  const days = lastDays(r.today, r.days), get = index(r.counts), back = comingBack(r), far = ladders(r), v = visits(r), h = health(r), guests = guestsFrom(r);
  const worst = worstStep(r), times = firstFigures(firstTimes(r)), stop = stops(r, (YARDS ||= gameYards()));
  const people = series(get, days, 'people'), opens = series(get, days, 'open');
  const counted = sum(people) > 0;   // with no address from the platform nobody is counted: openings are shown, and the page says so
  const big = el('div', 'big', num(counted ? people.at(-1) : opens.at(-1)));
  big.append(el('small', '', counted ? 'people opened the game today' : 'openings today (people cannot be told apart: no address from the server)'));
  const where = parts(r.counts, counted ? 'people' : 'open', days), codes = parts(r.counts, 'src', days), sites = parts(r.counts, `from`, days);   // `from` in backquotes: tools/make_site.py reads a quoted from as an import
  const monday = lastDays(r.today, 7).find(d => new Date(d + 'T00:00:00Z').getUTCDay() === 1) || r.today;
  const sources = new Map();
  for (const [, source, given, spent] of r.credits.days) { const s = sources.get(source) || [0, 0]; s[0] += Number(given) || 0; s[1] += Number(spent) || 0; sources.set(source, s); }
  const bands = sum(v.bands.map(x => x.n));
  const main = $('blocks');
  sized.disconnect();   // the charts drawn before are replaced: stop watching them
  main.replaceChildren(   // on a wide screen two blocks a row: a wide block takes the whole row
    block('People', true, big, bars(counted ? people : opens, days, counted ? 'People per day' : 'Openings per day'),
      figures([[num(sum(series(get, days, 'open.first'))), 'first-time openings'], [num(sum(opens)), 'openings'], ...where.map(p => [num(p.n), PLACES[p.part] || String(p.part)])]),
      codes.length ? el('h3', '', 'Link codes') : null, codes.length ? table(['Code', 'Openings'], codes.map(p => [p.part, num(p.n)])) : null,
      sites.length ? el('h3', '', 'Sites that sent them') : null, sites.length ? table(['Site', 'Openings'], sites.map(p => [p.part, num(p.n)])) : null,
      counted ? none('The number of people is a lower bound: phones on one network with the same browser count as one.') : null),
    block('Players', false, figures([[num(get(days.at(-1), 'players').n), 'today'], [num(get(monday, 'players.week').n), 'this week'],
      [num(get(r.today.slice(0, 7) + '-01', 'players.month').n), 'this month'], [num(r.totals.players), 'ever']]),
      el('h3', '', 'Players per day'), bars(series(get, days, 'players'), days, 'Players'),
      el('h3', '', 'New players per day'), bars(series(get, days, 'new'), days, 'New players'),
      none('A player is somebody whose game reached the server: from the first upgrade on.')),
    block('Coming back', false, back.length ? table(['Week of', 'Started', 'Day 1', 'Day 7', 'Day 30'], back.map(w => [dayName(w.week), num(w.size), pct(w.d1), pct(w.d7), pct(w.d30)])) : none('Nobody has started yet.'),
      none('The roadmap\'s targets: day 1 at 20%, day 7 at 3%, day 30 at 0.7%. Gate G4 asks more of day 30. A dash: that day has not come yet for anybody of the week.'),
      guests ? none(`Guests are counted from ${dayName(guests, true)}. In the table, start days before it count only players with an account.`) : null,
      el('h3', '', 'The four gates'),
      ...gates(r).map(g => { const p = el('p', 'gate ' + (g.met ? 'met' : 'open')); p.append(el('b', '', g.name), el('em', '', g.met ? 'met' : 'not yet'), document.createTextNode(': ' + g.text)); return p; })),
    block('First minutes', false, meters(funnel(r).map((s, i) => meter(s.label, s.share, i === 0 ? num(s.n) : `${num(s.n)} · ${pct(s.share)}`))),
      worst ? el('p', 'note', `Most are lost between "${worst.from}" and "${worst.to}": ${num(worst.lost)} of ${num(worst.of)} did not go on. That is the step to look at first.`) : null,
      times.length ? el('h3', '', 'How soon') : null, times.length ? figures(times) : null,
      none('First visits only. Each line is a share of the line above it. Times are averages, counted from the moment Start is pressed; a step that came after more than an hour is counted without its time.')),
    block('Visits', false, figures([[span(v.average), 'in the game per opening'], [num(v.openings), 'openings'], [span(v.load), 'to load']]),
      counted ? el('h3', '', 'Openings per day') : null, counted ? bars(opens, days, 'Openings') : null,   // otherwise People shows them already
      el('h3', '', 'How long the game stays on screen at a stretch'), meters(v.bands.map(b => meter(b.label, bands > 0 ? b.n / bands : 0, num(b.n))))),
    block('How far', true, far.yards.length ? steps(['Yards open', 'Players', 'Share', 'Play time'], far.yards) : none('No steps counted yet.'),
      far.rank.length ? el('h3', '', 'Ranks') : null, far.rank.length ? steps(['Rank', 'Players', 'Share', 'Play time'], far.rank, s => rankName(s.step)) : null,
      far.launches.length ? el('h3', '', 'Launches') : null, far.launches.length ? steps(['Launches', 'Players', 'Share', 'Play time'], far.launches) : null,
      el('h3', '', 'What players use'), meters([['contracts', 'A contract'], ['research', 'A research'], ['routes', 'A truck route'], ['voyages', 'A voyage'], ['park', 'The park'], ['mission', 'A mission']]
        .map(([k, label]) => meter(label, r.used.players > 0 ? r.used[k] / r.used.players : 0, `${num(r.used[k])} of ${num(r.used.players)}`))),
      none('Yards: the first company of each player. Ranks and launches: of every company, since a sale keeps them. Play time: the middle one of those who got there; "not known": reached before counting began.')),
    block('Where players stop', true,
      stop.players ? figures([[num(stop.players), 'first companies'], [num(stop.gone), `not saved for ${stop.days} days or more`], [pct(stop.players ? stop.gone / stop.players : 0), 'of them gone quiet']]) : none('No saved game counted yet.'),
      stop.rows.length ? table(['Yard', 'Stand here', 'Gone quiet', 'Of those who got this far'], stop.rows.map(x => [`${x.yard}. ${x.name}`, num(x.here), num(x.gone), pct(x.left)])) : null,
      stop.buys.length ? el('h3', '', 'The purchases most players stopped in front of') : null,
      stop.buys.length ? table(['Yard', 'Not bought', 'Players', 'Of all who went quiet'], stop.buys.slice(0, 15).map(x => [`${x.yard}. ${x.name}`, x.buy || 'not known', num(x.gone), pct(x.share)])) : null,
      none(`The first company of each player, by where its last save stands. Gone quiet: no save for ${stop.days} days or more; some of them come back later. "Not bought": the purchase the player would have made next. A game reaches the server at its first purchase, so whoever left before it is in "First minutes" above, not here; and a guest's save is kept for 180 days (14 when it was saved only once), so older leavers are not counted.`)),
    block('Credits', false, figures([[num(sum(r.credits.days.map(d => Number(d[2]) || 0))), 'given'], [num(sum(r.credits.days.map(d => Number(d[3]) || 0))), 'spent'], [num(r.credits.waiting), 'waiting unspent']]),
      sources.size ? table(['Source', 'Given', 'Spent'], [...sources].sort((a, b) => b[1][0] + b[1][1] - a[1][0] - a[1][1]).map(([s, [g, sp]]) => [s, num(g), num(sp)])) : null,
      el('h3', '', 'Bought most'),
      r.credits.items.length ? table(['Item', 'Bought', 'Credits'], r.credits.items.map(i => [i[0], num(i[1]), num(i[2])])) : none('Nothing was bought in these days.')),
    block('Health', false, figures([[pct(h.slow), 'of visits under 30 pictures a second'], ...h.levels.map(l => [num(l.n), 'graphics: ' + l.part])]),
      el('h3', '', 'Errors'), r.errors.length ? errorList(r.errors) : none('No errors in these days.')),
  );
  main.hidden = false;
}

let asked = 0;   // a later choice of days wins over an answer that comes late
async function show(days) {
  const say = $('say'), main = $('blocks'), mine = ++asked;
  for (const b of document.querySelectorAll('.range button')) b.setAttribute('aria-pressed', String(Number(b.dataset.days) === days));
  say.hidden = false; say.textContent = 'Loading…';
  if (!CLOUD.url) { say.textContent = 'This copy of the game has no server.'; return; }
  main.classList.add('busy');
  // A transport for each request, made from the sign-in as the game has stored it now. The game runs in another tab and
  // replaces its pass about once an hour; a transport kept from this page's first moment would still hold the old one,
  // and refreshing with a spent refresh pass would sign the game out in both tabs.
  const r = await supabaseTransport(CLOUD)('POST', 'stats/report', { days });
  if (mine !== asked) return;
  main.classList.remove('busy');
  if (r.status === 401) { main.hidden = true; say.textContent = 'Sign in to the game first, then open this page again.'; return; }
  if (r.status === 403) { main.hidden = true; say.textContent = 'Nothing here.'; return; }
  if (!r.ok || !r.data) { say.textContent = r.status === 0 ? 'No connection. Try again.' : 'Something went wrong. Try again.'; return; }
  draw(r.data);
  say.textContent = `Up to ${dayName(sane(r.data).today, true)}, in days of world time (UTC).`;
}
for (const b of document.querySelectorAll('.range button')) b.addEventListener('click', () => show(Number(b.dataset.days)));
show(30);
