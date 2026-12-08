// The spaceport in the world: keeping the pad's picture and sign in step with the company, showing the pad to the
// player (the camera goes to the plot and back, as for the building site), the launch (the count on the sign, the
// climb with its smoke and the camera following it up), and where the guide arrow leads for it.
// The rules of the pad are in js/sim/spaceport.js; what it shows is worked out in js/sim/rocket.js and drawn by js/rocket.js.
import { SPACE } from '../data/missions.js';
import { AREAS, ITEMS } from '../data/areas.js';
import { PAD_AT, padSign, padKey, padArrival, lookWeight, followView, launchHeight, rocketParts, COUNTDOWN, FOLLOW, GONE } from '../sim/rocket.js';
import { fmt } from '../format.js';
import { ISLAND_PLACES } from '../world.js';

const HALL = AREAS.find(a => a.id === SPACE.opensWith);
// Where the player stands to look at the pad: in the Payload Hall, just inside its south fence and west of its shop,
// the plot right in front. The guide arrow ends here when a mission can be started, and "Go to the spaceport" leads here.
export const PAD_SPOT = { x: -7, z: HALL.bounds.maxZ - 1.6 };
const ROCKET_SMOKE = { color: 0xeeeeee, size: 2.4, life: 3.4, rise: 0.5 };   // the park's thick smoke (SMOKE_UP in js/game/site.js), made larger: a trail that hangs where the rocket passed
const GROUND_SMOKE = { color: 0xe2e0dc, size: 3, life: 3, rise: 0.9 };      // and the cloud that rolls over the pad at liftoff
/** How tall the whole rocket of a mission stands, its tower included. */
const rocketTop = m => Math.max(...rocketParts(m, m.stages.length).map(q => q.y + q.h));
const LOOK_FROM = 14, LOOK_FAR = 15, LOOK = { x: 0, z: 0 };   // padLook: from 14 m inside the hall's south fence, the camera looks up to 15 m past the player, and over toward the pad
const LABELS = Object.fromEntries(Object.entries(ITEMS).map(([id, it]) => [id, it.label]));

/** The spaceport of the Game. */
export class SpaceportMethods {
  /** The rocket on the pad as the company has it: the one being counted down or flying, else the one being built. */
  syncPad() {
    const c = this.company, l = this.liftoff, mission = l ? l.mission : c.mission();
    const stages = l ? l.mission.stages.length : c.space.stage, open = c.spaceOpen || !!l;
    this.spacePad.sync(open, mission, stages, padKey(open, mission, stages));
  }
  /**
   * Once a second (and when the count changes): what the sign over the pad says; and a player who has walked to the
   * pad's spot because the arrow led there (a mission can be started) finds the Spaceport tab open, once for each
   * arrival (js/sim/rocket.js, padArrival).
   */
  padChores() {
    const c = this.company, l = this.liftoff;
    const sign = padSign({ space: c.space, needs: c.spaceNeeds(), open: c.spaceOpen || !!l, labels: LABELS, count: l && l.t < 0 ? -l.t : null, launching: l?.mission || null });
    this.spaceSign.update(sign, this.playerArea?.id === HALL.id);   // held in sight, with each part listed, for a player in the Payload Hall
    const p = this.player.pos, dist = Math.hypot(p.x - PAD_SPOT.x, p.z - PAD_SPOT.z);
    const free = !this.hqOpen && !this.reveal && !this.paused && !this.tutorial.active && !c.tabLock('spaceport');
    const r = padArrival(this.padAsked, { dist, wanted: !!this.padObjective(), free });
    this.padAsked = r.asked;
    if (r.open) this.hq.open('spaceport');
  }
  /** Where the guide arrow leads for the spaceport: to the pad's spot while a mission can be started and none runs. */
  padObjective() {
    const c = this.company;
    if (!c.spaceOpen || c.space.at || this.liftoff) return null;
    const ready = c.missionList().find(m => m.state === 'ready');
    return ready ? { mode: 'pad', mission: ready.mission, zone: PAD_SPOT } : null;
  }

  /** How the camera frames the pad: the plot and the rocket that stands on it, the tallest one too. */
  padView() {
    const l = this.liftoff, m = l ? l.mission : this.company.mission() || this.company.missionList().find(x => x.state !== 'done')?.mission;
    const top = m ? rocketTop(m) : 8, wide = innerWidth > innerHeight;
    // The camera looks north and down: a tall rocket reaches up the screen, so the camera looks a little north of the
    // pad and pulls back with the height. A wide screen shows less depth and pulls back further.
    return { target: { x: PAD_AT.x, z: PAD_AT.z - top * 0.18 }, zoom: (wide ? 1.4 : 0.55) + top / 26 };
  }
  /**
   * Show the spaceport: the camera goes to the plot and comes back.
   * @param fromHq  the player asked for it in the Headquarters ("Go to the spaceport"), which closes, and the player is
   *                taken to the pad's spot in the Payload Hall, as "Go to the site" takes them to the site. When the game
   *                shows the pad by itself, an open Headquarters stays open, and nothing moves the camera while a reveal
   *                runs or for a player who stands at the pad already.
   * @returns whether the camera went
   */
  showPad(fromHq = true) {
    const c = this.company, hall = this.area(HALL.id);
    if (!c.spaceOpen || !hall?.open) return false;
    this.syncPad();   // what the camera is about to show is what the company has now
    if (fromHq) {
      this.hq.close();
      this.padAsked = true;   // the player left the tab to look: standing on the spot does not open it again
      this.player.pos.set(PAD_SPOT.x, 0, PAD_SPOT.z);
      this.playerArea = hall;
      this.camFocus.set(PAD_SPOT.x, 0, PAD_SPOT.z);
      this.particles.emit({ x: PAD_SPOT.x, y: 0.3, z: PAD_SPOT.z }, { count: 18, color: 0xffffff, speed: 4, up: 4, life: 0.6, size: 0.18, spread: 0.8 });
    } else if (this.hqOpen || this.reveal || this.playerArea?.id === HALL.id) return false;
    this.reveal = { t: 0, dur: 4.4, ...this.padView() };
    return true;
  }
  /** The reveal when the Payload Hall opens: the yard and, south of it, the spaceport's plot that opens with it. */
  padReveal(area) {
    const v = this.padView();
    return { t: 0, dur: 4.4, target: { x: area.center.x, z: (area.center.z + v.target.z) / 2 }, zoom: v.zoom + 0.35 };
  }
  /**
   * How far past the player the camera looks, for the camera's frame (js/game/camera.js): in the Payload Hall, as the
   * player nears its south fence, out over it to the pad (the camera looks north, so the pad behind the fence would
   * be at the foot of the screen or below it). Only near the pad's spot, or anywhere while a launch is counted down or
   * climbs (js/sim/rocket.js, lookWeight): the hall's shop is near the fence too, and keeps the yard's own view.
   * Elsewhere null: the yard's own view, as before.
   */
  padLook(p) {
    if (this.playerArea?.id !== HALL.id || !this.company.spaceOpen) return null;
    const x = Math.max(0, Math.min(1, (p.pos.z - (HALL.bounds.maxZ - LOOK_FROM)) / (LOOK_FROM - 2)));
    const w = x > 0 ? lookWeight(Math.hypot(p.pos.x - PAD_SPOT.x, p.pos.z - PAD_SPOT.z), !!this.liftoff) : 0;
    if (w <= 0) return null;
    const k = x * x * (3 - 2 * x) * w;
    LOOK.z = LOOK_FAR * k; LOOK.x = (PAD_AT.x - p.pos.x) * 0.6 * k;
    return LOOK;
  }
  /** The player is on the island (Global Logistics or the Space Industry): close enough to watch a launch. */
  get onIsland() { return ISLAND_PLACES.includes(this.playerArea?.cfg.location); }

  /**
   * A mission has its last stage's parts (the company's `launch` event, which has paid it already): the rocket stays on
   * the pad, whole, while the sign counts down from ten, then it climbs out of sight, and its card comes at liftoff.
   * A picture only, never saved: a page loaded during it finds the pad empty, as it is after the climb. A launch while
   * another is on the pad or in the air waits for that one to be out of sight.
   */
  startLaunch(e) {
    if (this.liftoff) { this.launches.push(e); return; }
    const card = { symbol: 'spaceport', title: e.mission.done, desc: `+$${fmt(e.cash)} and +${fmt(e.xp)} experience`, kicker: 'Liftoff' };
    this.liftoff = { mission: e.mission, t: -COUNTDOWN, smoke: 0, shown: -1, card };
    this.syncPad(); this.padChores();
  }
  /** One frame of the launch, or nothing: the count, then the climb by launchHeight, the smoke and the camera. */
  padFrame(dt) {
    const l = this.liftoff;
    if (!l) return;
    const before = l.t;
    l.t += dt;
    if (l.t < 0) {
      if (Math.ceil(-l.t) !== l.shown) { l.shown = Math.ceil(-l.t); this.padChores(); }   // the sign: "Liftoff in 9", "in 8"
      this.spacePad.swing(Math.max(0, Math.min(1, 1 + l.t)));   // the tower's arms swing back over the last second
      return;
    }
    if (before < 0) this.liftoffNow();
    const y = launchHeight(l.t), gone = l.t >= GONE;
    this.spacePad.lift(y, gone);
    if (gone) {
      this.liftoff = null;
      if (this.launches.length) this.startLaunch(this.launches.shift());   // the next one on the pad
      else { this.syncPad(); this.padChores(); }
      return;
    }
    // smoke: a cloud over the pad as it leaves, then a trail where the rocket has been, while it can be seen from near
    if (!this.near(PAD_AT.x, PAD_AT.z, 60) || (l.smoke -= dt) > 0) return;
    l.smoke = this.lowGraphics ? 0.16 : 0.07;
    if (l.t < 1.6) { const a = Math.random() * Math.PI * 2, r = 1.5 + Math.random() * 3; this.particles.puff(PAD_AT.x + Math.cos(a) * r, 0.6, PAD_AT.z + Math.sin(a) * r, GROUND_SMOKE); }
    if (y < 140) this.particles.puff(PAD_AT.x + (Math.random() - 0.5) * 0.8, 0.8 + y, PAD_AT.z + (Math.random() - 0.5) * 0.8, ROCKET_SMOKE);
  }
  /**
   * The moment of liftoff: the sign goes, the launch's card and its confetti come (wherever the player is), and for a
   * player on the island the camera follows the rocket up for FOLLOW seconds.
   */
  liftoffNow() {
    const l = this.liftoff;
    this.padChores();
    this.shock(PAD_AT.x, PAD_AT.z, 0xfff3b0, 12);
    this.punch = Math.max(this.punch, 0.8);
    this.feel('launch');
    this.hud.unlock(l.card);
    if (this.hqOpen) this.hq.toast(`${l.card.kicker}: ${l.card.title}`, 'launch');
    if (!this.onIsland || this.hqOpen || this.reveal || this.paused) return;
    // South of the pad and back, looking less steeply down as the rocket climbs (js/sim/rocket.js, followView): eased
    // in over the first quarter, held, and eased back over the last fifth (js/game/camera.js), so it follows the rocket
    // until it is nearly out of sight (FOLLOW), and comes back down as it goes. It keeps its own launch: one
    // that waits after it never moves this camera.
    const top = rocketTop(l.mission), view = { x: PAD_AT.x, z: PAD_AT.z, lookY: 0, dist: 0, pitch: 0 };
    this.reveal = {
      t: 0, dur: FOLLOW + 1.6, target: { x: PAD_AT.x, z: PAD_AT.z }, zoom: 0.35,
      follow: () => Object.assign(view, followView(launchHeight(Math.min(l.t, FOLLOW + 1.6)), top, this.camera.fov * Math.PI / 360)),
    };
  }
}
