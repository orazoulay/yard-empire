// The game loop. One frame lets the player walk (stroll), runs the rules in steps of one fixed size (step), then draws
// once (present); FrameClock times the frames, TICK is the size of a step of the rules, and STEP and CATCH_UP say how
// long a piece of the walk may be and how much time one frame may catch up.
import { OFFLINE_MIN_SECONDS, OFFLINE_EFFICIENCY } from '../sim/offline.js';
import { SITE } from '../data/builds.js';
import { TUNING } from '../data/tuning.js';
import { groundAt } from '../sim/site.js';
import { timedFactor, calmStep } from '../sim/store.js';
import { stats } from '../stats.js';

/** Seconds between frames, read once a frame (THREE.Clock is deprecated since r183; this is all the game used of it). */
export class FrameClock {
  constructor() { this.last = performance.now(); }
  getDelta() { const now = performance.now(), d = (now - this.last) / 1000; this.last = now; return d; }
}
export const STEP = 0.05, CATCH_UP = 0.25;   // the longest piece of the walk (and of the rules, out of sight), and the most time caught up in one frame (seconds)
/**
 * The one size of a step of the rules while the game is shown, in seconds. What a company earns depends on the size of
 * the steps: a machine, a worker and a truck each start their next piece of work at a step, and two trucks that share a
 * maker split its goods by who asks first, so a few milliseconds more or less a step moved a finished company's income
 * by up to a tenth either way. While a step was as long as the frame, the Battery saver's 30 pictures a second and the
 * rest after a minute untouched (js/engine/pace.js) paid a company of 32 yards a tenth less than 60 pictures did, and
 * 20 pictures a fifth less (measured on 9 December 2026: docs/business/ECONOMY_DESIGN.md, "The same pay at every
 * pace"). A sixtieth is the step most screens gave the rules already.
 */
export const TICK = 1 / 60;

/** Frame, step, present, the frame measure and the pause flag, and the yard interaction of the player. */
export class LoopMethods {
  /** Count one frame for the diagnostics and, on 'auto', for the graphics level. */
  measure(gapMs, workMs) {
    this.stats.add(gapMs, workMs);
    if (this.settings.graphics !== 'auto') return;
    if (document.hidden || this.paused || this.unseen) { this.autoQuality.rest(); return; }   // a pause, a sheet over a still yard, or a yard that is not drawn, is no measure
    // what a picture costs this device, not the time between two pictures: drawing less often on purpose (a phone's 60, the Battery saver, a rest) is not read as a slow device
    if (this.autoQuality.frame(gapMs, workMs, this.pace.cost)) this.applyGraphics();
  }
  get paused() { return this.settingsOpen || this.offlineOpen || this.account.open; }
  /**
   * True while nothing of the yard can be seen: the Headquarters fills the whole screen (on a phone it does:
   * `hqCovers`, js/game/feedback.js), or the standby screen is shown (js/standby.js). The rules run on as they do, and
   * so does everything the page shows; only the picture of the yard is not drawn, which is most of a frame's work and
   * all of the graphics chip's. The canvas keeps the last picture, and the next one is drawn the moment the yard shows again.
   */
  get unseen() { return !!this.hqCovers || !!this.standby?.on; }

  interact(ch, dt) {
    const reach = ch === this.player ? this.company.mods.reach || 1 : 1;   // the player's Long reach (research): a pad is reached from a little further away
    for (const a of this.areas) {
      if (!a.open) continue;
      for (const s of a.stations) for (const z of s.zones) if (z.contains(ch.pos, reach)) { s.interact(ch, dt, this, z); break; }
      if (a.plot && a.plot.contains(ch.pos)) a.plot.interact(ch, dt, this);
    }
  }

  /**
   * One frame. The rules of the game run in steps of one size (TICK), however fast the device draws: a phone that draws
   * 20 frames a second runs three of them a frame and a screen of 120 one in every other frame, so both play at the
   * same speed and a company earns the same on both. What a frame leaves over, or runs ahead, is at most half a step
   * and is counted into the next (owed). The player's own walk is not a rule of the company: it takes the frame's own
   * time (stroll), so a fast screen shows every step of it. Up to a quarter of a second is
   * caught up at once; a longer gap is a pause (time away pays for anything past a minute). Then the picture is drawn
   * once (present), with the animation timed by the real time between frames, so it moves at the same speed everywhere.
   * Out of sight the yards slow right down. A hidden page is usually not drawn at all, and what it missed is paid on
   * return as time away, at OFFLINE_EFFICIENCY of what the workers earn. Where frames still arrive while the page is
   * hidden (a window inside another program), the rules run at that same share of the time that passed, so being
   * hidden pays the same either way and the return has nothing to pay back.
   */
  frame() {
    const began = performance.now();
    const raw = this.clock.getDelta();
    if (raw > OFFLINE_MIN_SECONDS && !this.awayHeld) this.checkOffline();   // the tab slept: treat the gap as time away (not while the page load's absence is held: it is paid once)
    const pace = document.hidden ? OFFLINE_EFFICIENCY : 1;
    const total = Math.min(raw * pace, CATCH_UP), parts = Math.max(1, Math.ceil(total / STEP - 1e-6));
    if (document.hidden) {   // out of sight nobody watches a walk, and the time is a two-hundredth: one small step, as before
      this.owed = 0;
      for (let i = 0; i < parts; i++) this.step(total / parts);
    } else {
      for (let i = 0; i < parts; i++) this.stroll(total / parts);
      this.owed = (this.owed || 0) + total;
      const ticks = Math.round(this.owed / TICK);
      this.owed -= ticks * TICK;
      for (let i = 0; i < ticks; i++) this.step(TICK, false);
    }
    if (!this.paused && this.company.founded) this.hud.setCash(this.econ.cash);   // wages and upkeep drain it all the time
    this.present(Math.min(raw, 0.1));
    const work = performance.now() - began;
    this.measure(raw * 1000, work);
    this.loopMs = (this.loopMs || 0) * 0.98 + work * 0.02;   // what a frame's work costs, smoothed: game.loopMs in the console
  }

  /** The player's own walk for dt seconds, with the dog behind: where the stick points, or nowhere under a sheet. */
  stroll(dt) {
    this._views = null;
    const frozen = this.paused || !!this.reveal || this.hqOpen;
    const v = frozen ? { x: 0, z: 0, len: 0 } : this.input.vector;
    const p = this.player;
    p.speed = TUNING.playerSpeed * (this.company.mods.playerSpeed || 1);   // Work boots (research) make the player's own walk a little faster
    if (v.len > 0) stats.step('move');   // play statistics: a new player's first push of the stick, noted once (js/stats.js)
    p.move(v.x, v.z, v.len, dt, (a, b) => this.clampPlayer(a, b));
    this.playerArea = this.areaAt(p.pos) || this.playerArea;
    this.pet.update(dt, p, this.credits.owns('dog'));
    // On the building site: the player stands on a foundation, not in it, and a building they walk into opens its front.
    const onSite = p.pos.x > SITE.gate.x && this.company.siteOpen;
    if (onSite || this.onSite) {
      this.onSite = onSite;
      p.pos.y = onSite ? groundAt(this.company.site, this.sitePart, p.pos.x, p.pos.z, this.parkLawn) : 0;
      this.syncSite();
    }
  }

  /**
   * The rules for dt seconds: the player walks and works, the workers move and work, the machines run, the company keeps
   * its books. A frame has walked the player already and passes `walk` false; a tool that plays the game by calling
   * step(dt) alone gets the walk with it.
   */
  step(dt, walk = true) {
    this._views = null;
    if (walk) this.stroll(dt);
    const p = this.player;
    if (!this.paused) {
      const workerSpeed = TUNING.workerSpeed * this.company.mods.workerSpeed;
      this.interact(p, dt);
      for (const a of this.areas) {
        if (!a.open) continue;
        for (const w of a.workers) { w.speed = workerSpeed; w.update(dt, this); }
        for (const w of a.crew) { w.speed = workerSpeed; w.update(dt, this); }   // the Bigger crew of the credits store
        if (a.runner) { a.runner.speed = workerSpeed; a.runner.update(dt, this); }   // and its Runner, in the yard the player stands in
        for (const s of a.stations) s.update(dt, this);
      }
      this.floorStep(dt);   // the golden log and the drone (js/game/floor.js)
      this.questStep(dt);   // the chain of short quests (js/game/quests.js)
      this.meter.tick(dt);
      this.carried.add(timedFactor(this.company.mods) * dt); this.carried.tick(dt);   // fed and ticked like the income meter, so it follows the price boosts' share of what it measured
      calmStep(this.calmRate, this.company.mods, this.meter.rate, this.carried.rate, dt);   // the rate without boosts, frozen while a rush is in the meter's memory
      this.company.tick(dt);
      this.company.runRoutes(dt, route => this.truck(route));
      this.trucks.update(dt);
      this.ships.update();
      this.builders.update(dt);
      this.chores -= dt;
      if (this.chores <= 0) { this.chores = 1; this.companyChores(); }
      this.celebrate();
    }
  }

  /** Everything that is only looked at, for dt seconds of real time: dust, effects, sky, labels, the camera, and the picture. */
  present(dt) {
    const p = this.player;
    // footstep dust, pop-in tweens, particles
    if (p.moving > 0.8) {
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.2;
        if ((this.stepCount = (this.stepCount || 0) + 1) % 2) this.sfx.step();
        this.particles.emit({ x: p.pos.x, y: 0.05, z: p.pos.z }, { count: 1, color: 0xf6f1dc, speed: 0.7, up: 1.1, life: 0.4, size: 0.16, gravity: 2.5, spread: 0.3 });
      }
    }
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      const tw = this.tweens[i]; tw.t += dt;
      tw.step(Math.min(1, tw.t / tw.dur));
      if (tw.t >= tw.dur) this.tweens.splice(i, 1);
    }
    this.particles.update(dt);
    // what the yard sounds like: the machines near the player, and the music
    let hum = 0;
    if (!this.paused) for (const s of this.playerArea.stations) if (s.type === 'processor' && s.power > 0.05) hum = Math.max(hum, s.power * (1 - Math.hypot(s.x - p.pos.x, s.z - p.pos.z) / 16));
    this.sfx.hum(hum); this.sfx.music();
    this.sky.update(dt, this.camFocus, this.zoom.value); this.sfx.rain(this.sky.rain);
    this.life.update(dt, this.paused);
    this.parkFrame(dt);   // the picture of an activity at the Workers' Park, while one shows
    this.floorFrame(dt);  // the golden log, the drone and the workers' bubbles (js/game/floor.js)
    this.padFrame(dt);    // and a launch at the spaceport, while one is counted down or climbs

    // yard interface: the carry bubble, the labels in the yard, the income and save status, being shown the way
    this.ui.frame(dt);

    const obj = this.objective();
    this.tutorial.update(obj);
    const target = this.tutorial.active ? this.tutorial.zone(obj) : this.goldZone() || obj?.zone;   // a golden log in hand is shown the way to the machine
    const aim = this.guideAim(target, p.pos);
    this.guide.update(dt, aim ? this.route(p.pos, this.waypoint(p.pos, aim)) : null);
    this.pulse.update(dt, this.tutorial.active ? target : null);
    this.objTimer -= dt;
    if (this.objTimer <= 0) {
      this.objTimer = 0.15;
      this.updateObjectiveCard(obj);
      this.hud.setArea(this.onSite ? (p.pos.z > SITE.park.minZ ? "Workers' Park" : 'Building site') : this.playerArea.cfg.name, this.worldGoal());
    }

    this.moveCamera(dt, p);
    this.view.update();
    this.labels.update(innerWidth, innerHeight);
    // the shadow map is drawn again every frame on the richer levels, every other frame on the cheaper ones
    const sm = this.renderer.shadowMap;
    sm.autoUpdate = false; sm.needsUpdate ||= (this.shadowFrame = (this.shadowFrame || 0) + 1) % (this.quality.shadowEvery || 1) === 0;
    // a minute untouched: fewer pixels until the next touch (js/game/graphics.js); the frames around the change are no measure of the device
    if (!!this.deepRest !== (this.pace.stage === 2)) { this.deepRest = !this.deepRest; this.applyGraphics(); this.autoQuality.rest(); }
    if (!this.renderer.lost && !this.unseen) this.renderer.render(this.scene, this.camera);   // while a phone has taken the graphics away, the rules still run
    this.hud.tick(dt);
    this.hq.tick(dt);
    this.ranking.sync();

    this.debug?.update(dt);

    this.saveTimer += dt;
    if (this.saveTimer > 2) { this.saveTimer = 0; this.save(); }
  }
}
