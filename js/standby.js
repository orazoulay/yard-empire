// Standby: a dark screen over a game nobody has touched for a few minutes. Time away pays a two-hundredth
// (js/sim/offline.js), so a player who wants the yards to work leaves the game open, for hours, and a phone that
// draws a yard in 3D for hours gets warm and empties its battery. In standby the yards work on and pay in full, as
// they do while the game is watched: the rules run in their steps of a sixtieth (js/game/loop.js), ten frames a second
// (PACE.standby, js/engine/pace.js). What stops is the drawing: the yard is not drawn at all (`unseen`), and the page
// shows a black sheet with the cash, what the company makes a minute, and how to come back. Black is also the cheapest
// thing a phone's screen can show. Any touch, key or movement of the mouse wakes the game, and the touch that wakes it
// is spent on waking: it presses nothing that lies under the dark.
//
// It is a switch of the settings ("Standby screen"), on until the player switches it off.
import { PACE } from './engine/pace.js';
import { fmt } from './format.js';
import { rateText } from './ui-logic.js';

const LEAVE_MS = 320;   // the dark fades for this long, and takes the waking touch for as long

/**
 * Where the words stand in minute `n` of a standby, as a shift from the middle in hundredths of the screen: they move
 * once a minute, so that no part of a screen that shows them for a night shows the same thing all night.
 */
export function driftAt(n) {
  const k = Math.max(0, Math.floor(n));
  return { x: [0, 9, -9, 5, -5, 12, -12][k % 7], y: [0, -14, 10, -7, 16, -18, 6, 13, -11][k % 9] };
}

/**
 * Whether the game may go dark now: the switch is on, nobody has touched it for PACE.standbyAfter seconds, it is
 * shown, and no sheet has stopped it (under a sheet the yards stand still, and the dark would say they work).
 * @param o {{ enabled: boolean, pace: import('./engine/pace.js').FramePace, now: number, hidden: boolean, paused: boolean, busy: boolean }}
 *   busy: the game shows something that has to be seen (the loading screen, the camera's own ride)
 */
export function standbyDue({ enabled, pace, now, hidden, paused, busy }) {
  return !!enabled && !pace.awake && !hidden && !paused && !busy && pace.idle(now) > PACE.standbyAfter * 1000;
}

export class Standby {
  /** @param game  reads game.pace, game.settings, game.econ, game.company, game.paused and game.reveal */
  constructor(game) {
    this.game = game;
    this.on = false;
    this.el = document.getElementById('standby');
    this.cash = document.getElementById('standby-cash');
    this.rate = document.getElementById('standby-rate');
    this.box = this.el.querySelector('.standby-box');
    this.loading = document.getElementById('loading');   // the loading screen and the start of a first visit: nothing goes dark over them
    this.since = 0; this.shown = -1; this.hide = 0;
    // The touch that wakes the game lands on the dark, and stays there.
    for (const type of ['pointerdown', 'pointerup', 'click', 'contextmenu']) this.el.addEventListener(type, e => { e.preventDefault(); e.stopPropagation(); });
    // A key that wakes it is spent on waking as well: registered on the window before the page's own key handlers run.
    addEventListener('keydown', e => { if (this.on || this.hide) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  }
  /** Asked at every refresh of the screen, before the pace is: go dark, come back, and keep the figures fresh. */
  tick(now) {
    const g = this.game;
    const want = standbyDue({ enabled: g.settings.standby, pace: g.pace, now, hidden: document.hidden, paused: g.paused, busy: !!g.reveal || !!this.loading && !this.loading.classList.contains('done') });
    if (want && !this.on) this.enter(now);
    else if (!want && this.on) this.leave();
    g.pace.standby = this.on;
    if (this.on) this.show(now);
  }
  enter(now) {
    this.on = true; this.since = now; this.shown = -1;
    clearTimeout(this.hide); this.hide = 0;
    this.el.classList.remove('leaving'); this.el.hidden = false;
  }
  leave() {
    this.on = false;
    this.el.classList.add('leaving');
    this.hide = setTimeout(() => { this.hide = 0; this.el.hidden = true; this.el.classList.remove('leaving'); }, LEAVE_MS);
  }
  /** The figures, once a second; and the place of the words, once a minute. */
  show(now) {
    const second = Math.floor((now - this.since) / 1000);
    if (second === this.shown) return;
    this.shown = second;
    const g = this.game;
    this.cash.textContent = '$' + fmt(g.econ.cash);
    const r = g.company.founded ? rateText(g.company.summary().profit) : null;
    this.rate.hidden = !r;
    if (r) { this.rate.textContent = r.text.replace('/min', ' a minute'); this.rate.className = 'standby-rate ' + r.tone; }
    const at = driftAt(second / 60);
    this.box.style.transform = `translate(${at.x}vw, ${at.y}vh)`;
  }
}
