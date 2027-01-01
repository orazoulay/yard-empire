// @ts-check
// Play statistics: short nameless notes to the game's own server (supabase/functions/stats), so that the owner can see
// how many people open the game, where new players stop, how long a visit lasts and what goes wrong.
//
// What a note may be is a closed list, checked on the server (supabase/functions/_shared/statscheck.js). No note
// carries a number that identifies a device or a player, none is sent with the player's pass, and nothing is stored on
// the device for counting: the notes wait in memory, and one that was not sent before the game closed is lost.
// "Play statistics" in the settings switches all of it off. The design: docs/superpowers/specs/2026-12-08-analytics-design.md.
//
// This file imports the configuration and nothing else, so the loading screen can use it before the game has arrived.
import { CLOUD } from './config.js';

const SETTINGS_KEY = 'lumber-tycoon-settings';   // where js/settings.js keeps the switch
const DEBUG_KEY = 'yard-debug';                  // 'stats' here lets the test tools send from a spare port (tools/bench/flows/stats.mjs)
const EVERY = 20000;       // ms between requests while something waits
const AWAY = 30 * 60000;   // shown again after this long hidden is a new opening
const MOST = 20;           // notes in one request: the server reads no more
const KEPT = 60;           // notes waiting at most; the oldest go first
const ERRORS = 5;          // errors noted in one visit, so that one on every frame is not a flood
const WAIT = 8000;         // ms a request may take, as the game's other requests (js/cloud.js); then the notes wait for the next try
const CODE = /^[a-z0-9_-]{1,20}$/;

const stored = (win, key) => { try { return win.localStorage?.getItem(key) ?? null; } catch { return null; } };
const native = win => { try { return win.Capacitor?.isNativePlatform?.() === true; } catch { return false; } };

/** True where the game is the released one: a host named in the configuration, the Android app, or a page the test tools marked. */
export function released(cfg, win) {
  if (!cfg?.url) return false;
  if (native(win)) return true;
  if ((cfg.statsHosts || []).includes(win.location?.hostname)) return true;
  return stored(win, DEBUG_KEY) === 'stats';
}
/** 'app' in the Android app, 'installed' when opened from the home screen, else 'web'. */
export function whereOf(win) {
  if (native(win)) return 'app';
  try {
    if (win.navigator?.standalone === true || win.matchMedia?.('(display-mode: standalone)').matches || win.matchMedia?.('(display-mode: fullscreen)').matches) return 'installed';
  } catch { /* an old browser: a tab */ }
  return 'web';
}

export class Stats {
  /** @param {{ cfg?: any, win?: any, fetch?: Function, now?: () => number }} [o]  the pieces a test replaces */
  constructor({ cfg = CLOUD, win = globalThis, fetch: fetch_ = (...a) => fetch(...a), now = () => Date.now() } = {}) {
    this.cfg = cfg; this.win = win; this.fetch = fetch_; this.now = now;
    this.here = released(cfg, win);
    this.list = [];          // the notes that wait: [name, value?, more?]
    this.dead = false;       // the server has no such function, or said stop: nothing more in this visit
    this.busy = false; this.timer = 0;
    this.muted = false;      // the player's switch is off as the game holds it (js/main.js): also where the storage cannot be read
    this.first = false;      // this page load began as a first visit: the notes of the first minutes are for those
    this.again = false;      // an opening after a long time hidden: not a first visit any more
    this.shownAt = now(); this.hiddenAt = 0;
    this.errors = 0; this.fpsSum = 0; this.fpsN = 0;
    this.startedAt = 0;      // when Start was pressed in this page load: the steps of the first minutes are timed from it
    /** @type {Set<string>} */
    this.told = new Set();   // the steps of the first minutes noted in this page load: each is noted once
    /** @type {(() => void) | null} */
    this.onLeave = null;     // called as the game is hidden, before the request: the game adds what it measured (js/main.js)
  }
  /**
   * False off the released hosts, once the server said stop, and while the player has the switch off: in the storage,
   * or in the game's own settings, which keep the choice in memory where the storage cannot be written.
   */
  get on() {
    if (!this.here || this.dead || this.muted) return false;
    try { return JSON.parse(stored(this.win, SETTINGS_KEY) || 'null')?.stats !== false; } catch { return true; }
  }
  /** What every request says about the game: its version, where it runs, a first visit, the link's code, the site it came from. */
  about() {
    const w = this.win, loc = w.location;
    let src = '', from = '';
    try { const s = new URLSearchParams(loc?.search || '').get('src') || ''; if (CODE.test(s)) src = s; } catch { /* no code */ }
    try { const h = w.document?.referrer ? new URL(w.document.referrer).hostname.toLowerCase() : ''; if (h && h !== loc?.hostname) from = h.slice(0, 60); } catch { /* no site */ }
    const commit = w.yardEmpireVersion?.commit;
    return { version: typeof commit === 'string' ? commit.slice(0, 7) : '', where: whereOf(w), first: this.first && !this.again, src, from };
  }
  /** Keep one note for the next request. */
  note(name, a, b) {
    if (name === 'start' && !this.startedAt) this.startedAt = this.now();   // kept with the switch off too: it is sent nowhere
    if (!this.on) return;
    this.list.push(b !== undefined ? [name, a, b] : a !== undefined ? [name, a] : [name]);
    if (this.list.length > KEPT) this.list.splice(0, this.list.length - KEPT);
    this.plan();
  }
  plan() {
    if (this.timer || !this.list.length || typeof setTimeout !== 'function') return;
    this.timer = setTimeout(() => { this.timer = 0; this.send(); }, EVERY);
    this.timer?.unref?.();   // in tests (Node) the timer must not keep the run alive
  }
  /** The page started. `first`: nobody has pressed Start in this browser yet. */
  open(first) { this.first = !!first; this.note('open'); this.send(); }
  /** Whole seconds since Start was pressed; undefined before it, so that a note is then sent without a time. */
  since() { return this.startedAt ? Math.max(0, Math.round((this.now() - this.startedAt) / 1000)) : undefined; }
  /**
   * A step of the first minutes outside the tutorial was reached: 'move' (the player walked for the first time) or 'yard'
   * (the second yard opened). Noted once, with the seconds since Start, and only in the page load that began as a first
   * visit: the owner's page reads from it how many of those who open the game start to play, and how soon.
   */
  step(name) {
    if (!this.first || this.told.has(name)) return;
    this.told.add(name);
    this.note('first', name, this.since());
  }
  /** The error dialog showed something (js/errors.js). */
  error(text, place) {
    if (this.errors++ >= ERRORS) return;
    const origin = this.win.location?.origin || '';
    this.note('error', String(text || '').slice(0, 160), String(place || '').replace(origin, '').slice(0, 80));
  }
  /** One reading of the frame meter, taken while the game draws at its own pace (js/main.js). */
  sample(fps) { if (fps > 0) { this.fpsSum += fps; this.fpsN++; } }
  /** Note the average of the readings since the last time, with the graphics level; fewer than three say too little. */
  smooth(level) {
    if (this.fpsN >= 3) this.note('smooth', Math.round(this.fpsSum / this.fpsN), level);
    this.fpsSum = 0; this.fpsN = 0;
  }
  /** Send what waits, at most 20 notes. `leaving`: the game is being hidden, so the request must outlive the page. */
  async send(leaving = false) {
    if (!this.on) { this.list = []; return; }
    if ((this.busy && !leaving) || !this.list.length) return;
    const batch = this.list.splice(0, MOST);
    this.busy = true;
    // A request that never answers must not hold the notes for good: after WAIT it is given up, as if it had failed.
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    let timer;
    const late = new Promise((_, no) => { timer = setTimeout(() => { ctl?.abort(); no(new Error('no answer')); }, WAIT); });
    const ask = (async () => {
      const res = await this.fetch(this.cfg.url.replace(/\/+$/, '') + '/functions/v1/stats', {
        method: 'POST', headers: { apikey: this.cfg.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ v: 1, about: this.about(), notes: batch }), cache: 'no-store', keepalive: leaving, signal: ctl?.signal,
      });
      return res.status === 404 || (res.ok && (await res.json().catch(() => null))?.off === true);
    })();
    ask.catch(() => {});   // given up: what it does later is of no interest
    try {
      if (await Promise.race([ask, late])) this.dead = true;
    } catch {
      if (!leaving) { this.list.unshift(...batch); if (this.list.length > KEPT) this.list.splice(0, this.list.length - KEPT); }   // no connection: they wait for the next try, the oldest go first
    } finally { clearTimeout(timer); this.busy = false; }
    if (this.dead) this.list = []; else this.plan();
  }
  /** Follow the page: a visit ends when the game is hidden, and an error the dialog shows is noted. */
  watch(doc = this.win.document) {
    if (!doc?.addEventListener) return;
    doc.addEventListener('visibilitychange', () => {
      const t = this.now();
      if (doc.hidden) {
        this.hiddenAt = t;
        this.note('visit', Math.round((t - this.shownAt) / 1000));
        try { this.onLeave?.(); } catch { /* counting never breaks the game */ }
        this.send(true);
      } else {
        if (this.hiddenAt && t - this.hiddenAt >= AWAY) { this.again = true; this.note('open'); this.send(); }
        this.shownAt = t;
      }
    });
    this.win.addEventListener?.('yard:error', e => this.error(e?.detail?.text, e?.detail?.place));
  }
}

export const stats = new Stats();
if (typeof document !== 'undefined') stats.watch(document);
