// The camera and what the camera can see: the eased follow of the player (with the look-ahead, the push-in of a big
// moment, the pan over a new yard and the view from above when the player zooms far out), near() and seen() for what
// is worth animating, and the less-motion switch.
import * as THREE from 'three';
import { overviewBlend } from '../sim/yard.js';

const _focus = new THREE.Vector3(), _to = new THREE.Vector3(), _look = new THREE.Vector3(), _eye = new THREE.Vector3();   // used again every frame: the camera makes no garbage
// The air a launch climbs into: the game's air is the grass's green (js/sky.js), which seen from the side over the far
// ground is a green wall behind the rocket; while the camera follows a launch it turns toward a sky's blue, darker at
// night. js/sky.js paints the air afresh every frame before the camera moves, so however the follow ends, the air is
// the game's own again in the next frame.
const AIR_UP = new THREE.Color(0x9fd2f2), AIR_UP_NIGHT = new THREE.Color(0x2c4470), _air = new THREE.Color();
// From above (js/game/overview.js) a worker or a customer is a few pixels tall: what reaches no further than this from
// its spot (js/characters.js asks with 3.5, js/customers.js with 3) is neither drawn nor animated there. Measured with
// every yard open, in a headless Chrome at phone size: about 670 of the 3200 draws of the view from above, a fifth of
// the frame's work. Machines, shops and trucks ask with more and stay.
const PERSON = 4;
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/**
 * How far a yard's data shifts the camera's focus from the player, in metres: `view` of the yard (view only: the Port
 * looks out over its quay to the ship), or nothing. A yard without it gets exactly the focus it always had.
 */
const NONE = Object.freeze({ x: 0, z: 0 }), views = new WeakMap();   // made once for each yard: the camera makes no garbage
export function viewOf(cfg) {
  if (!cfg?.view) return NONE;
  let v = views.get(cfg);
  if (!v) views.set(cfg, v = Object.freeze({ x: cfg.view.x ?? 0, z: cfg.view.z ?? 0 }));
  return v;
}
/** One frame of the shift eased toward `want` at `ease` (0..1), as the look-ahead is; it settles exactly on nothing. */
export function easeView(view, want, ease) {
  view.x += (want.x - view.x) * ease; view.z += (want.z - view.z) * ease;
  if (!want.x && !want.z && Math.abs(view.x) < 1e-3 && Math.abs(view.z) < 1e-3) view.x = view.z = 0;
  return view;
}

/** The camera of the Game. */
export class CameraMethods {
  near(x, z, dist = 28) { return Math.hypot(x - this.camFocus.x, z - this.camFocus.z) < dist * Math.max(1, this.zoom.value); }   // zoomed out, more is near
  /** True when something r wide at (x, z) may be in the camera's sight. What is not is neither animated nor drawn (js/view.js). */
  seen(x, z, r) { return (!this.labels.far || r > PERSON) && this.view.sees(x, z, r); }
  /** True for players who asked for less motion, in the game's settings (if it has the switch) or on their device. */
  get calm() { return !!this.settings.reduceMotion || this.lessMotion.matches; }

  /**
   * One frame of the camera, from the player p, for dt seconds.
   * It follows the player with an eased lag, looks a little ahead of where they are really going, pulls back a touch
   * while they run and comes closer when they stand, pushes in for a big moment, and pans over a new yard. Players who
   * asked for less motion get the plain follow: no pull-back, half the look-ahead.
   */
  moveCamera(dt, p) {
    const calm = this.calm;
    this.stillFor = p.moving > 0.2 ? 0 : this.stillFor + dt;
    const wantZoom = calm ? 1 : p.moving > 0.2 ? 1.05 : this.stillFor > 1.5 ? 0.93 : 1;
    this.camZoom += (wantZoom - this.camZoom) * (1 - Math.exp(-dt * 1.4));
    this.punch = Math.max(0, this.punch - dt * 2.2);   // a short push in for a big moment
    const over = this.overview(innerWidth / innerHeight);   // how far the zoom may go out: every open yard from above
    this.zoom.setMax(over.fit);
    const own = this.zoom.step(dt);   // the player's own zoom, under the camera's
    let zoom = this.camZoom * own * (1 - 0.07 * this.punch * this.punch);
    // Look ahead by where the player is really going, not by where they face: pushing against a fence does not move
    // the camera, and a quick change of direction swings it gently, because the look-ahead is eased on its own before
    // the camera follows it. At a run it is 1.8 ahead, as it always was.
    const lead = this.camLead ||= { x: 0, z: 0, px: p.pos.x, pz: p.pos.z };
    let vx = dt > 0 ? (p.pos.x - lead.px) / dt : 0, vz = dt > 0 ? (p.pos.z - lead.pz) / dt : 0;
    lead.px = p.pos.x; lead.pz = p.pos.z;
    const pace = Math.hypot(vx, vz);
    if (pace > p.speed * 3) vx = vz = 0;                                             // a jump to another yard is not a run
    else if (pace > p.speed) { vx *= p.speed / pace; vz *= p.speed / pace; }         // a frame that caught up on several steps
    const ahead = (calm ? 0.9 : 1.8) / p.speed, ease = 1 - Math.exp(-dt * 3.5);
    lead.x += (vx * ahead - lead.x) * ease; lead.z += (vz * ahead - lead.z) * ease;
    // A yard may ask the camera to look a little past the player (the Port: out to its quay and the ship); walking in or
    // out eases it like the look-ahead, and the view from above and a reveal take it away with the rest of the focus.
    // In the Payload Hall, near its south fence, it looks out over the fence to the spaceport's pad (js/game/spaceport.js, padLook).
    const view = easeView(this.camView ||= { x: 0, z: 0 }, this.padLook(p) || viewOf(this.playerArea?.cfg), ease);
    const focus = _focus.set(p.pos.x + lead.x + view.x, 0, p.pos.z + lead.z + view.z);
    // Zoomed out past the usual limit, the camera leaves the player for the middle of the company, all the way at the
    // zoom where every open yard fits (js/sim/yard.js, overviewBlend). this.far says the view is from above: the labels
    // of machines and plots give way to the yards' names (js/labels.js, js/game/overview.js).
    // The camera's own small zooms (closer when the player stands) fade out on the way, so the fitted zoom is the zoom.
    const k = overviewBlend(own, over.fit);
    if (k > 0) { focus.lerp(_to.set(over.box.cx, 0, over.box.cz), k); zoom *= 1 + (1 / this.camZoom - 1) * k; }
    this.setFar(k > 0.35);
    this.labels.zoom = own;   // past twice the usual distance the small labels step aside (js/sim/yard.js, labelView)
    let follow = null, fk = 0;
    if (this.reveal) {
      const r = this.reveal; r.t += dt;
      const x = r.t / r.dur, k = smooth(0, 0.25, x) * (1 - smooth(0.78, 1, x));
      focus.lerp(_to.set(r.target.x, 0, r.target.z), k);
      zoom = this.camZoom * own + (r.zoom ?? 0.55) * k;   // how far the camera pulls back: a yard fits with 0.55, the building site asks for more on a wide screen
      if (r.follow) { follow = r.follow(); fk = k; }   // a launch: the camera follows the rocket up (js/game/spaceport.js), and comes back with the rest of the reveal
      if (r.t >= r.dur) this.reveal = null;
      this.camFocus.copy(focus);
    } else {
      this.camFocus.lerp(focus, 1 - Math.exp(-dt * 5));
    }
    this.updateCamera(this.camFocus, innerWidth / innerHeight, zoom);
    if (follow && fk > 0) {
      // The camera of the launch (js/sim/rocket.js, followView): south of the pad and back, looking north at the middle
      // of the pad and the climb, less steeply down the higher the rocket is; eased from the game's own view by the
      // reveal's k. The air thickens with the distance from the camera, which is further from the pad now: the fog and
      // the far plane are pushed back by as much.
      const c = this.camera, look = _look.set(this.camFocus.x, 0, this.camFocus.z - 1.5), base = c.position.distanceTo(look);
      _eye.set(follow.x, follow.lookY + follow.dist * Math.sin(follow.pitch), follow.z + follow.dist * Math.cos(follow.pitch));
      c.position.lerp(_eye, fk);
      look.lerp(_to.set(follow.x, follow.lookY, follow.z), fk);
      c.lookAt(look);
      const more = Math.max(0, c.position.distanceTo(_to.set(follow.x, 0, follow.z)) - base), fog = this.scene.fog;   // as far as the pad is now
      fog.near += more; fog.far += more; c.far += more; c.userData.fogFar = fog.far;
      fog.color.lerp(_air.copy(AIR_UP).lerp(AIR_UP_NIGHT, this.sky?.night || 0), fk * 0.9); this.scene.background?.copy(fog.color);
      c.updateProjectionMatrix(); c.updateMatrixWorld();
    }
    // the labels fade out while the camera follows a launch: seen from the side, the yards' far up the screen pile up over the climb
    const shown = follow ? Math.round((1 - fk) * 10) / 10 : 1;
    if (shown !== this.labelsShown) { this.labelsShown = shown; this.labels.container.style.opacity = shown >= 1 ? '' : String(shown); }
  }
}
