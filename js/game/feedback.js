// What the player sees, hears and feels when something happens: pop-ins and shock rings, the hooks stations and
// areas call (pickup, batch, built, hired, sale, a good put aboard at the quay, payment), the cards and confetti for what the
// company reports, and feel().
import * as THREE from 'three';
import { RANKS, PORT, milestoneText } from '../data/company.js';
import { ITEMS } from '../data/areas.js';
import { fmt } from '../format.js';
import { MOMENTS, feelOf } from '../ui-logic.js';
import { EFFECT_ICON } from '../icons.js';
import { reachesNext } from '../sim/floor.js';

const SHOCK_RING = new THREE.RingGeometry(0.86, 1, 48);   // the shape of every ring that spreads over the ground (shock)
// What a fall of worker motivation says, by the state it fell to; 'empty' is the meter at zero (js/sim/company.js, wearBy).
const MOTIVATION_CARDS = {
  steady: { symbol: 'steady', title: 'The workers are no longer keen', desc: 'They work at their usual pace. A barbecue would lift them.' },
  worn: { symbol: 'worn', title: 'The workers are worn out', desc: 'They slow down, and more the longer it lasts. Hold something for them at the Workers\' Park.' },
  empty: { symbol: 'worn', title: 'The workers are at half their pace', desc: 'Every yard works at half speed until something is held for them.' },
};
// What an activity held at the park left the workers as, by the state after it (Company.buyActivity's `to`).
const ACTIVITY_LEAVES = { keen: 'The workers are keen: a tenth faster.', steady: 'The workers are steady again.', worn: 'The workers are still worn out, but less so.' };
const OFFER_AFTER = 7;                 // seconds from a purchase to the offer of an account: the cards about it come first

/** The feedback of the Game. */
export class FeedbackMethods {
  /** Scale a freshly built object up from nothing with a little overshoot. */
  popIn(group, dur = 0.5) {
    group.scale.setScalar(0.01);
    this.tweens.push({ t: 0, dur, step: k => {
      const c1 = 1.70158, c3 = c1 + 1, e = 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);   // easeOutBack
      group.scale.setScalar(Math.max(0.01, e));
    } });
  }

  /** A ring that spreads over the ground from a point: something big just happened here. */
  shock(x, z, color = 0xffffff, size = 7) {
    // A few rings are made once and used again: a burst of purchases makes no garbage and uploads nothing.
    this.rings ||= [];
    let ring = this.rings.find(r => !r.visible);
    if (!ring) {
      ring = new THREE.Mesh(SHOCK_RING, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false }));
      ring.rotation.x = -Math.PI / 2; this.scene.add(ring); this.rings.push(ring);
    }
    ring.visible = true; ring.material.color.setHex(color); ring.position.set(x, 0.07, z); ring.updateMatrix();
    this.tweens.push({ t: 0, dur: 0.75, step: k => {
      ring.scale.setScalar(0.5 + (1 - Math.pow(1 - k, 3)) * size); ring.material.opacity = 0.9 * (1 - k);
      if (k >= 1) ring.visible = false;
    } });
  }

  onPickup(ch) {
    if (ch !== this.player) return;
    this.sfx.pickup(ch.carry.count); this.settings.buzz(6);
    this.questNote?.('collect');   // the quest on the card may count it (js/game/quests.js)
  }
  onDrop(ch) { if (ch === this.player) { this.sfx.drop(); this.questNote?.('carry'); } }
  onBatch(station, batches = 1) {
    this.company.batch(station.area, station.recipeId, batches);
    if (!this.near(station.x, station.z)) return;
    this.particles.emit({ x: station.x + 1.2, y: 1.9, z: station.z + 0.6 },
      { count: 5, color: ITEMS[station.recipe.output].mesh.color, speed: 2.2, up: 3.2, life: 0.55, size: 0.13 });
    const d = Math.hypot(station.x - this.player.pos.x, station.z - this.player.pos.z);
    if (d < 16) this.sfx.machine(1 - d / 16);
  }
  onBuilt(station) {
    this._blocks = null;
    this.popIn(station.group);
    this.shock(station.x, station.z + 0.9, 0xffffff, 8); this.punch = 1;   // the camera pushes in for a moment
    this.particles.emit({ x: station.x, y: 0.2, z: station.z + 1 },
      { count: 30, color: 0xffffff, speed: 7, up: 2.5, life: 0.7, size: 0.24, gravity: 4, spread: 2, ring: true });
  }
  onHired(worker) {
    this.shock(worker.pos.x, worker.pos.z, 0xfff3b0, 3.5); this.punch = 0.6;
    this.particles.emit({ x: worker.pos.x, y: 0.4, z: worker.pos.z },
      { count: 16, color: 0xfff3b0, speed: 3.5, up: 4, life: 0.6, size: 0.16, spread: 0.6 });
  }

  onSell(item, ch, shop) {
    // The company decides: sold for cash, or stocked in the warehouse for a running contract.
    const mine = ch === this.player, head = ch.headPos, before = this.econ.cash;
    const sale = this.company.sale(item, shop.area, mine), price = sale.price;
    // Pay for time away is measured at the normal price, not the market's: leaving at a high price must not pay it for hours.
    const normal = this.econ.price(item);
    const paid = !sale.stocked || !!sale.space;   // a part that goes to the spaceport is paid its price as it comes (Company.sale), so it is shown as a sale
    shop.showSale(item, ch, paid);   // the item slides over the counter; a coin jumps out of the till when it was paid for
    if (!paid) {
      if (mine) { this.fx.sum('stored', head.clone().add(new THREE.Vector3(0.8, 0.6, 0)), 1); this.sfx.drop(); this.settings.buzz(6); }
      else this.meter.add(normal);   // what workers bring in counts toward the pay for time away, sold or stocked
      return;
    }
    this.hud.setCash(this.econ.cash);
    this.life.sold(shop);   // now and then a customer comes for what was sold
    if (mine) {
      this.fx.money(head, () => this.hud.bumpCash());
      this.fx.sum('cash', head.clone().add(new THREE.Vector3(0.8, 0.6, 0)), sale.space ? sale.cash : price);   // yard interface: sales in a row add up to one number
      this.sfx.cash(this.fx.sums.cash?.tally.count || 1); this.settings.buzz(8);
      this.questNote?.('sell');   // each good of a run rings a little higher, as the stack does when it is picked up
      // the two sales that stand out (js/game/floor.js): a new player's first, and the one that brings the cash up to the price of the yard's next purchase
      const next = this.econ.nextUpgrade(this.playerArea.id);
      if (!this.firstSold && this.tutorial.firstSale) this.firstSaleMoment(ch);
      else if (next && !this.econ.lockOf(next.id) && reachesNext(before, this.econ.cash, this.econ.remaining(next.id))) this.bigSaleMoment();
    } else {
      this.meter.add(normal);   // only worker sales count toward offline earnings
      if (this.near(ch.pos.x, ch.pos.z)) this.fx.money(head, () => this.hud.bumpCash());
    }
    if (this.near(ch.pos.x, ch.pos.z)) this.saleBurst(ch.pos, shop.tillAt, mine);   // a few sparks, or the Sale effect of the credits store (js/game/looks.js)
    this.refreshPlots();
  }
  /** The player put a good down at the quay: it is in a ship's hold now, not sold. */
  onLoad(item, ch, quay) {
    if (!this.company.loadByHand(item, quay.area)) return;
    this.fx.sum('stored', ch.headPos.clone().add(new THREE.Vector3(0.8, 0.6, 0)), 1);
    this.sfx.drop(); this.settings.buzz(6);
  }
  onPay(plot, r) {
    this.hud.setCash(this.econ.cash);
    this.refreshPlots();
    const u = plot.upgrade;
    this.sfx.pay(1 - this.econ.remaining(u.id) / u.cost);
    if (!r.completed) return;
    const area = this.area(plot.area);
    this.feel(u.gate ? 'gate' : 'upgrade');
    this.particles.emit({ x: plot.x, y: 0.3, z: plot.z }, { count: 22, color: 0xffd23f, speed: 4, up: 6, life: 0.8, size: 0.16, spread: 1.5 });
    area.applyUpgrade(u, false);
    area.spawnNextPlot();
    this.hud.unlock({ symbol: EFFECT_ICON[u.effect.type], title: u.label, desc: u.desc, kicker: u.gate ? 'New area' : 'Unlocked' });
    this._views = null;
    this.company.refreshCosts(); this.company.sync();
    this.celebrate();
    this.save();
    this.offerIn = OFFER_AFTER;   // a guest who has just bought something has something to keep: the account is offered soon (accountOffer)
    if (!area.plot && this.areas.every(a => a.open && !a.plot)) {
      setTimeout(() => { this.hud.unlock({ icon: '🏆', title: 'Everything built!', desc: 'You own every yard on the map', kicker: 'Tycoon' }); this.feel('everything'); }, 3200);
    }
  }
  refreshPlots() { for (const a of this.areas) if (a.open && a.plot) a.plot.refresh(this.econ); }

  /** Turn what the company reports (founded, milestone, new rank, order ready) into cards, sound and confetti. */
  celebrate() {
    const events = this.company.takeEvents(), founding = events.some(e => e.type === 'founded');
    for (const e of events) {
      let card = null;
      if (founding && e.type !== 'founded') continue;   // one card for the founding, not three
      // What each event says; how it sounds, buzzes and shows is one table for the whole game (MOMENTS in js/ui-logic.js).
      if (e.type === 'founded') {
        card = { symbol: 'hq', title: 'Company founded', desc: `You are a ${RANKS[this.company.rank].name} now. Open your Headquarters at the top.`, kicker: 'New' };
      } else if (e.type === 'milestone') {
        const m = e.milestone;
        card = { title: milestoneText(m, fmt), desc: `+${m.xp} experience`, kicker: 'Milestone' };
      } else if (e.type === 'rank') {
        const r = RANKS[e.rank];
        card = { title: r.name, desc: 'You reached a new rank', kicker: 'Promoted' };
        this.refreshPlots();   // a gate that waited for this rank shows its price as one to pay at once
      } else if (e.type === 'ready') {
        if (this.company.mods.autoDeliver) continue;   // the Warehouse Manager is about to deliver it
        card = { title: 'Order ready', desc: `Deliver it to ${e.contract.client} in your Headquarters`, kicker: 'Contract' };
      } else if (e.type === 'delivered') {
        card = { title: `Delivered to ${e.contract.client}`, desc: `Your Warehouse Manager collected $${fmt(e.reward.cash)}`, kicker: 'Contract' };
        this.hud.setCash(this.econ.cash); this.hud.bumpCash();
      } else if (e.type === 'achievement') {
        const a = e.achievement;
        card = { title: a.name, desc: `${a.desc} · +${a.xp} experience`, kicker: 'Achievement' };
      } else if (e.type === 'goal') {
        card = { title: e.period === 'daily' ? 'Daily goal done' : 'Weekly goal done', desc: 'Collect your reward in the Headquarters', kicker: 'Goal' };
      } else if (e.type === 'site') {   // the building site (js/data/builds.js): it opened, a stage was finished, a build was finished
        card = { symbol: 'construction', title: 'The building site is open', desc: 'Build a house from what your yards make. See Construction in your Headquarters, or walk in through the opening in the store\'s east fence.', kicker: 'Building site' };
        this.showSite(false);
      } else if (e.type === 'stage') {
        card = { symbol: 'construction', title: e.stage.done, desc: `${e.build.name}: stage ${e.index + 1} of ${e.build.stages.length} is finished`, kicker: 'Building site' };
        this.showSite(false);
      } else if (e.type === 'built') {
        card = { symbol: 'construction', title: `${e.build.name} is finished`, desc: `+$${fmt(e.cash)} and +${fmt(e.xp)} experience`, kicker: 'Built' };
        // the Workers' Park starts the meter: one line more, and the way to its card
        if (e.build.id === 'park') Object.assign(card, { desc: card.desc + '\nYour workers now have a Motivation meter. Work wears it; the park lifts it.', ...this.parkButton() });
        this.hud.setCash(this.econ.cash); this.hud.bumpCash(); this.showSite(false);
      } else if (e.type === 'missionStage') {   // the spaceport (js/sim/spaceport.js): a stage of the mission has its parts, and the rocket grows
        card = { symbol: 'spaceport', title: e.stage.done, desc: `${e.mission.name}: stage ${e.index + 1} of ${e.mission.stages.length} is finished`, kicker: 'Spaceport' };
        this.syncPad();
        if (this.onIsland) this.showPad(false);   // shown to a player on the island; from the mainland the card says it
      } else if (e.type === 'launch') {   // the last stage has its parts: the launch is paid now, and the rocket lifts off after its count
        // its card and its confetti come at liftoff, ten seconds on (js/game/spaceport.js, liftoffNow)
        this.hud.setCash(this.econ.cash); this.hud.bumpCash();
        this.startLaunch(e);
      } else if (e.type === 'motivation') {   // worker motivation fell to a lower state (Company.wearBy): told on the way down only
        if (MOTIVATION_CARDS[e.state]) card = { ...MOTIVATION_CARDS[e.state], kicker: 'Motivation', ...this.parkButton() };
      } else if (e.type === 'activity') {   // an activity was held at the Workers' Park (Company.buyActivity)
        // what it left them as, in the words of the chip's state: a barbecue below 25 leaves them worn out still
        card = { symbol: e.to, title: `${e.activity.name} at the Workers' Park`, desc: ACTIVITY_LEAVES[e.to] || '', kicker: 'Motivation' };
        this.parkShow?.(e.activity);   // the park's picture of it, where there is one
      } else if (e.type === 'ship') {   // a ship of the Port is back from its voyage (Company.shipsHome): the sum is in the cash
        const route = PORT.routes.find(r => r.id === e.route)?.name || 'its voyage';
        card = { symbol: 'logistics', title: `Your ship is home from ${route}`, desc: `+$${fmt(e.pay)} for ${fmt(e.goods)} goods sold overseas`, kicker: 'Port' };
        this.hud.setCash(this.econ.cash); this.hud.bumpCash();
      } else if (e.type === 'refit') {   // a refit of the Port's ships has all its ship parts (Company.giveRefit)
        card = { symbol: 'logistics', title: e.refit.name, desc: e.refit.desc, kicker: 'Refit done' };
      } else if (e.type === 'notice') card = e.card;   // more to do: hints, price alerts, rush orders, regular clients: the company words them itself
      if (!card) continue;
      if (MOMENTS[e.type]) this.feel(e.type);
      this.hud.unlock(card);
      // Headquarters: the kind of event picks the icon of the line; an activity's is the face of the state it left the workers in
      if (this.hqOpen) this.hq.toast(`${card.kicker}: ${card.title}`, e.type === 'activity' ? 'activity-' + e.to : e.type);
    }
  }

  onHqToggle(open) { this.hqOpen = open; this.hqCover(); this.sfx.click(); }
  /**
   * Whether the open Headquarters hides the whole yard: on a phone its panel is the size of the screen and not
   * see-through, so the yard under it is not drawn (`unseen`, js/game/loop.js); on a wide screen the yard shows around
   * it and is drawn as ever. Asked when it opens or closes and when the window changes its size. The panel's own size
   * is read (its opening slide moves it by a few pixels, and does not change its size).
   */
  hqCover() {
    const panel = this.hqOpen ? document.querySelector('#hq .hq') : null;
    this.hqCovers = !!panel && panel.offsetWidth >= innerWidth - 1 && panel.offsetHeight >= innerHeight - 1;
  }
  /** Open the Headquarters on the Construction tab, where the Workers' Park card is: the Motivation chip and the notices lead there. */
  openPark() { if (this.company.founded) this.hq.open('construction'); }
  /** The button of a notice about worker motivation. */
  parkButton() { return { action: 'Open the park', onAction: () => this.openPark() }; }

  /**
   * One moment, felt the way its size says (js/ui-logic.js, FEEL and MOMENTS): a sound, a buzz, confetti and,
   * for the big ones, the camera pushing in. Less motion turns the confetti and the push off by itself.
   */
  feel(moment) {
    const f = feelOf(moment);
    this.sfx[f.sound]?.();
    if (f.buzz) this.settings.buzz(f.buzz);
    if (f.confetti) this.fx.confetti(f.confetti);
    if (f.punch) this.punch = Math.max(this.punch, f.punch);
  }
}
