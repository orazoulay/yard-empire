// The chain of short quests on the yard floor, on the game's side: what counts toward the quest on the card, and how a
// finished one is paid. The rules and their numbers are js/sim/quests.js.
import * as THREE from 'three';
import { fmt } from '../format.js';
import { QuestChain, questReward } from '../sim/quests.js';

/** The quests of the Game. */
export class QuestMethods {
  initQuests() { this.quests = new QuestChain(); }
  /** Quests run with the floor's gifts (the test tools play without both: tools/bench/browser.mjs), and never over the tutorial's own card. */
  get questsOn() { return !!this.gifts && !this.tutorial.active; }
  /** What the quest on the card would pay now: by the yard the player stands in. */
  questPay() {
    const m = this.yardMachine(this.playerArea);
    return questReward(this.calmRate.rate, m ? this.econ.price(m.recipe.output) : 0);
  }
  /** The player did something a quest may count: 'collect', 'carry' or 'sell'. */
  questNote(kind) {
    if (!this.questsOn) return;
    if (this.quests.note(kind)) this.payQuest();
  }
  /** A finished quest is paid: earned cash (not a sale of this moment), two coins to the cash and the sum over the player's head. */
  payQuest() {
    const sum = this.questPay(), head = this.player.headPos;
    this.company.earn(sum);
    this.hud.setCash(this.econ.cash);
    for (let i = 0; i < 2; i++) setTimeout(() => this.fx.money(head, () => this.hud.bumpCash()), i * 90);
    this.fx.text(head.clone().add(new THREE.Vector3(0, 0.9, 0)), 'Quest +$' + fmt(sum), '#ffe58a');
    this.feel('quest');
    this.refreshPlots();
  }
  /** Once a step of the rules, while the yard is played (the floor's own quiet holds it still under a sheet, on the site and in the far view). */
  questStep(dt) { if (this.questsOn && !this.floorQuiet()) this.quests.tick(dt); }
  /** The quest's line of the objective card, or null when none shows. */
  questCard() {
    if (!this.questsOn) return null;
    const v = this.quests.view;
    return { text: v.finished ? 'Quest done' : v.text, count: v.finished ? '' : `${v.have}/${v.target}`, share: v.share, reward: '+$' + fmt(this.questPay()), finished: v.finished };
  }
}
