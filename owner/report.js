// @ts-check
// The server's answer for the owner's page (public.stat_report) turned into what the page draws. No page needed, and
// nothing here divides by a zero it did not check: an empty project draws zeros. Tested in tests/owner.test.mjs.

const DAY = 86400000;
const at = day => Date.parse(day + 'T00:00:00Z');
const iso = t => new Date(t).toISOString().slice(0, 10);
const plus = (day, n) => iso(at(day) + n * DAY);
const share = (n, of) => (of > 0 ? n / of : 0);
/** The Monday of the week `day` is in. */
const monday = day => plus(day, -((new Date(at(day)).getUTCDay() + 6) % 7));
const monthOf = day => day.slice(0, 7) + '-01';
/** The rows of a list that are rows; anything else in the report is skipped. */
const rowsOf = list => (Array.isArray(list) ? list.filter(Array.isArray) : []);
/**
 * The report as an object with a usable today and days, so that a missing or broken one draws zeros. `since`: the day
 * the server began counting (public.stat_report), or '' when the report does not say; for start days before it the
 * guests' returns were never kept, so coming back reads the accounts only there.
 */
const safe = r => {
  const o = r && typeof r === 'object' ? r : {};
  const today = typeof o.today === 'string' && Number.isFinite(at(o.today)) ? o.today : iso(Date.now());
  const days = Number.isInteger(o.days) && o.days > 0 && o.days <= 3650 ? o.days : 7;
  const since = typeof o.since === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.since) && Number.isFinite(at(o.since)) ? o.since : '';
  return { ...o, today, days, since };
};
const monthBefore = day => { const d = new Date(at(monthOf(day))); d.setUTCMonth(d.getUTCMonth() - 1); return iso(d.getTime()); };
/** The kind of players a start day's coming back is read for: accounts only before the counting began, else both ('*'). */
const kindOf = (r, born) => (r.since && born < r.since ? 'account' : '*');

/** The `days` days that end with `today`, oldest first, as 'YYYY-MM-DD'. */
export function lastDays(today, days) { return Array.from({ length: days }, (_, i) => plus(today, i - (days - 1))); }

/** Counter rows [day, name, part, n, total] as a lookup. Without a part, every part of the name is summed. */
export function index(counts) {
  const map = new Map();
  for (const [day, name, part, n, total] of rowsOf(counts)) {
    for (const key of [`${day}|${name}|${part}`, `${day}|${name}|*`]) {
      const sum = map.get(key) || { n: 0, total: 0 };
      sum.n += Number(n) || 0; sum.total += Number(total) || 0;
      map.set(key, sum);
    }
  }
  return (day, name, part = '*') => map.get(`${day}|${name}|${part}`) || { n: 0, total: 0 };
}
/** One number per day. */
export function series(get, days, name, part) { return days.map(d => get(d, name, part).n); }
/** The parts of a name over some days, largest first. */
export function parts(counts, name, days) {
  const wanted = new Set(days), sums = new Map();
  for (const [day, n_, part, n] of rowsOf(counts)) if (n_ === name && wanted.has(day)) sums.set(part, (sums.get(part) || 0) + (Number(n) || 0));
  return [...sums].map(([part, n]) => ({ part, n })).sort((a, b) => b.n - a.n || (a.part < b.part ? -1 : 1));
}
const window_ = r => lastDays(r.today, r.days);
const total = (r, name, part) => { r = safe(r); const get = index(r.counts); return window_(r).reduce((s, d) => s + get(d, name, part).n, 0); };

/**
 * Coming back by the week players started in. A share counts only the start days whose day 1 (7, 30) has come, and is
 * null when none has.
 * @returns {{ week: string, size: number, d1: number | null, d7: number | null, d30: number | null }[]}
 */
export function comingBack(r) {
  return startWeeks(r).map(({ week, size, 1: a, 7: b, 30: c }) => ({ week, size, d1: of(a), d7: of(b), d30: of(c) }));
}
const of = ([came, from]) => (from > 0 ? came / from : null);
/**
 * The start weeks with, for day 1, 7 and 30, how many came back [came, from], counting only start days whose day has
 * come. A start day before the counting began counts its accounts only, as starters and as returners.
 */
function startWeeks(r) {
  r = safe(r);
  const get = index(r.counts), back = new Map();
  const add = (key, n) => back.set(key, (back.get(key) || 0) + (Number(n) || 0));
  for (const [grain, born, day, who, n] of rowsOf(r.back)) if (grain === 'day') { add(`${born}|${day}|*`, n); add(`${born}|${day}|${who}`, n); }
  const weeks = new Map();
  for (const born of lastDays(r.today, r.days + 31)) {
    const kind = kindOf(r, born), size = get(born, 'born', kind).n;
    if (!size) continue;
    const w = weeks.get(monday(born)) || { size: 0, 1: [0, 0], 7: [0, 0], 30: [0, 0] };
    w.size += size;
    for (const k of [1, 7, 30]) if (plus(born, k) <= r.today) { w[k][0] += back.get(`${born}|${plus(born, k)}|${kind}`) || 0; w[k][1] += size; }
    weeks.set(monday(born), w);
  }
  return [...weeks].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([week, w]) => ({ week, ...w }));
}

/**
 * The day guests' coming back is counted from, when the start days the Coming back table reads reach back before it;
 * null when they do not, or the report does not say.
 */
export function guestsFrom(r) {
  r = safe(r);
  return r.since && lastDays(r.today, r.days + 31)[0] < r.since ? r.since : null;
}

/** The first minutes of a first visit, each step with its share of the one before. */
export function funnel(r) {
  r = safe(r);
  const steps = [['Opened for the first time', total(r, 'open.first')], ['Game loaded', total(r, 'ready.first')], ['Pressed Start', total(r, 'start')],
    ['Picked up logs', total(r, 'tutorial', '1')], ['Logs on the saw', total(r, 'tutorial', '2')], ['First sale', total(r, 'tutorial', '3')], ['First worker hired', total(r, 'tutorial', '4')]];
  return steps.map(([label, n], i) => ({ label, n, share: i === 0 ? (n > 0 ? 1 : 0) : share(n, steps[i - 1][1]) }));
}

/** How far players got: each step of each ladder as a share of all players (those on yard 1), with the middle play time in minutes. */
export function ladders(r) {
  const out = { yards: [], rank: [], launches: [] };
  const steps = rowsOf(r?.steps);
  const all = Number(steps.find(s => s[0] === 'yards' && s[1] === 1)?.[2]) || 0;
  for (const [ladder, step, n, mid] of steps) if (Object.hasOwn(out, ladder)) out[ladder].push({ step, n, share: share(Number(n) || 0, all), mid: mid == null ? null : Number(mid) });
  return out;
}

const BANDS = [['u1', 'under 1 minute'], ['u5', '1 to 5 minutes'], ['u15', '5 to 15 minutes'], ['u30', '15 to 30 minutes'], ['u60', '30 to 60 minutes'], ['over', 'over an hour']];
/** Visits: the average is the seconds the game was shown over its openings; the bands count unbroken stretches. */
export function visits(r) {
  r = safe(r);
  const get = index(r.counts), days = window_(r);
  const openings = total(r, 'open'), seconds = days.reduce((s, d) => s + get(d, 'visit').total, 0);
  const loads = total(r, 'ready'), loadSeconds = days.reduce((s, d) => s + get(d, 'ready').total, 0);
  return { openings, seconds, average: Math.round(share(seconds, openings)), load: Math.round(share(loadSeconds, loads)),
    bands: BANDS.map(([part, label]) => ({ label, n: total(r, 'visit', part) })) };
}

const pct = v => Math.round(v * 100) + '%';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** The first day of the month after the one `day` is in, as '1 Jan 2027'. */
const nextMonthName = day => { const d = new Date(at(monthOf(day))); d.setUTCMonth(d.getUTCMonth() + 1); return `1 ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
/** Where the business plan's four gates stand (docs/business/BUSINESS_PLAN.md), each in a sentence. */
export function gates(r) {
  r = safe(r);
  const get = index(r.counts), rows = startWeeks(r);
  const weigh = k => { let came = 0, from = 0; for (const w of rows) { came += w[k][0]; from += w[k][1]; } return share(came, from); };
  const d1 = weigh(1), d30 = weigh(30), done = share(total(r, 'tutorial', '4'), total(r, 'start')), players = Number(r.totals?.players) || 0;
  const last = monthBefore(r.today), thisMonth = monthOf(r.today);
  // A last month that ended before the counting began cannot be read: a guest of it who made an account this month,
  // before the counting, is among this month's returners and never among its starters. G2 then shows no share. The
  // month the counting began in has its guests' month rows (the migration wrote them), so it reads both kinds.
  const unread = !!r.since && last < monthOf(r.since);
  const month = (born, day) => rowsOf(r.back).filter(b => b[0] === 'month' && b[1] === born && b[2] === day).reduce((s, b) => s + (Number(b[4]) || 0), 0);
  const stayed = share(month(last, thisMonth), month(last, last)), mau = get(thisMonth, 'players.month').n;
  const g2 = unread
    ? { name: 'G2', met: false, text: `can be read from ${nextMonthName(r.since)}, since the counting began this month and last month's starters were not all counted` }
    : { name: 'G2', met: stayed >= 0.1, text: `${pct(stayed)} of last month's starters played this month (needs 10%)` };
  return [
    { name: 'G1', met: players >= 500 && d1 >= 0.2 && done >= 0.6, text: `${players.toLocaleString('en')} players (needs 500), day 1 at ${pct(d1)} (needs 20%), tutorial finished by ${pct(done)} (needs 60%)` },
    g2,
    { name: 'G3', met: mau >= 5000, text: `${mau.toLocaleString('en')} players this month (needs 5,000)` },
    { name: 'G4', met: d30 >= 0.016, text: `day 30 at ${(d30 * 100).toFixed(1)}% (needs 1.6%)` },
  ];
}

/** The share of visits that drew under 30 pictures a second, and the graphics levels the game settled on. */
export function health(r) {
  r = safe(r);
  const all = total(r, 'smooth');
  return { slow: share(total(r, 'smooth', 'u20') + total(r, 'smooth', 'u30'), all), levels: parts(r.counts, 'level', window_(r)) };
}
