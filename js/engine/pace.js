// @ts-check
// How often the game draws. A phone gets warm from the pictures it draws: each one is a full yard in 3D, and by itself
// the browser asks for one at every refresh of the screen (60 a second, 90 or 120 on newer phones) for as long as the
// game is open. The rules of the game run in steps of their own (js/game/loop.js) and do not care how many pictures
// there are, so drawing fewer costs the player nothing but smoothness:
//   - while somebody plays, every refresh is drawn; on a phone 60 a second at most (`cap`), whatever its screen can do;
//   - ten seconds after the last touch the game rests: 30 pictures a second, until the next touch;
//   - a minute after the last touch it rests deeply: 20 a second, and the game draws fewer pixels (PACE.deepRatio,
//     js/game/graphics.js). An idle game is one somebody leaves open for hours: time away pays a two-hundredth;
//   - with the Battery saver of the settings on, 30 pictures a second at most, and 20 while it rests;
//   - under a sheet that stops the game (the settings, the account, the welcome back) the yard stands still: 5 a second;
//   - in standby (js/standby.js: a dark screen over a game nobody has touched for minutes) nothing is drawn at all, and
//     10 frames a second keep the rules running.
//
// A pace is kept by drawing every second (third, fourth...) refresh, so the pictures come evenly; on a screen whose
// refresh does not divide into the pace it draws a little less often, never more (a 90 Hz phone held to 60 draws 45).
//
// Pure logic, no page: tests/pace.test.mjs runs it in Node.

/**
 * Pictures a second: a phone's most while somebody plays, with the Battery saver, while resting, while resting deeply,
 * while resting with the saver, under a sheet that stops the game, and the frames of the rules in standby; the seconds
 * with no touch before a rest, a deep rest and standby; and the most screen pixels per CSS pixel drawn in a deep rest.
 */
export const PACE = { play: 60, saver: 30, rest: 30, deepRest: 20, saverRest: 20, sheet: 5, standby: 10, restAfter: 10, deepAfter: 60, standbyAfter: 180, deepRatio: 1.5 };

const TOLERANCE = 3;        // ms: a refresh this little ahead of its time is on time (the screen's clock wobbles)
// ms, for a phone's 60 while somebody plays: a screen of up to about 80 Hz is drawn at every refresh (75 Hz would else
// draw 37 pictures), a 90 Hz one at every second (45), 120 at every second (60), 144 at every second (72)
const PLAY_TOLERANCE = 4;

export class FramePace {
  /** @param o {{ saver?: boolean, cap?: number }}  saver: the Battery saver of the settings; cap: the most pictures a second while somebody plays (0 = every refresh) */
  constructor({ saver = false, cap = 0 } = {}) {
    this.saver = saver;
    this.cap = cap;
    this.awake = false;     // true = never rest (the benchmark, which measures a minute and more without a touch)
    this.sheet = false;     // a sheet that stops the game covers the yard (set by the game at every refresh)
    this.standby = false;   // the standby screen is shown (set by js/standby.js)
    this.touchedAt = 0;     // ms, on the clock of due(): when the player last did something
    this.drawnAt = -Infinity;   // ms: the refresh that was last drawn
    this.gap = 0;           // ms between pictures at the pace of the last due(); 0 = every refresh
    this.stage = 0;         // at the last due(): 0 somebody plays, 1 resting, 2 resting deeply
    this.cost = 0;          // ms: see due()
    this.fresh = false;     // the refresh after a drawn one has not come yet
    this.steadyRate = -1; this.steadySince = 0;   // the pace of the last due(), and since when it is that one
  }
  /** The player did something (a finger, a key, the wheel), or is steering. */
  touch(now) { this.touchedAt = now; }
  /** Milliseconds since the player last did something. */
  idle(now) { return now - this.touchedAt; }
  /** True once nobody has touched the game for PACE.restAfter seconds. */
  resting(now) { return !this.awake && this.idle(now) > PACE.restAfter * 1000; }
  /** True once nobody has touched it for PACE.deepAfter seconds: fewer pictures still, and fewer pixels. */
  deep(now) { return !this.awake && this.idle(now) > PACE.deepAfter * 1000; }
  /** The pictures a second wanted at `now`; 0 means every refresh of the screen. */
  rate(now) {
    if (this.standby) return PACE.standby;
    if (this.sheet) return PACE.sheet;
    const resting = this.resting(now);
    if (this.saver) return resting ? PACE.saverRest : PACE.saver;
    return this.deep(now) ? PACE.deepRest : resting ? PACE.rest : this.cap;
  }
  /**
   * Asked at every refresh of the screen, with its time in ms: true when this one is to be drawn.
   *
   * It also measures what a picture costs this device, for the automatic graphics level (js/engine/quality.js): `cost`
   * is the time from the refresh that was last drawn to the very next refresh, drawn or not. A device that draws in
   * time is back for the next refresh of its screen; one that is too slow comes back late, whatever the pace. The time
   * between two drawn pictures would not say that: at 30 a second it is 33 ms on the fastest phone.
   */
  due(now) {
    if (this.fresh) { this.cost = now - this.drawnAt; this.fresh = false; }
    const fps = this.rate(now);
    if (fps !== this.steadyRate) { this.steadyRate = fps; this.steadySince = now; }
    this.stage = this.standby || this.sheet ? 0 : this.deep(now) ? 2 : this.resting(now) ? 1 : 0;
    this.gap = fps ? 1000 / fps : 0;
    const playing = fps === this.cap && !this.saver && !this.standby && !this.sheet && !this.stage;
    // counted from the picture that was really drawn: nothing is caught up after a pause, and a quicker pace (a touch, a sheet that closes) begins at once
    if (this.gap && now < this.drawnAt + this.gap - (playing ? PLAY_TOLERANCE : TOLERANCE)) return false;
    this.drawnAt = now; this.fresh = true;
    return true;
  }
  /**
   * For how many ms the game has drawn at the pace of somebody playing, with nothing holding it back: the play
   * statistics (js/stats.js) read how smoothly a device draws, and a rest, a sheet or the Battery saver is no measure of it.
   */
  playingFor(now) {
    if (this.saver || this.standby || this.sheet || this.resting(now) || this.steadyRate !== this.cap) return 0;
    return now - this.steadySince;
  }
  /** For the diagnostics: 'every refresh', '60 a second', '30 a second (battery saver)', '20 a second (resting deeply)'. */
  describe(now) {
    const fps = this.rate(now);
    if (!fps) return 'every refresh';
    const why = this.standby ? ['standby'] : this.sheet ? ['under a sheet'] : [this.saver ? 'battery saver' : '', this.deep(now) ? 'resting deeply' : this.resting(now) ? 'resting' : ''].filter(Boolean);
    return `${fps} a second${why.length ? ` (${why.join(', ')})` : ''}`;
  }
}
