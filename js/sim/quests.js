// The chain of short quests on the yard floor: one is always on the objective card, each asks for a little of what a
// player does anyway (pick up, bring to a machine, sell by hand), and each pays a small sum when it is done. The chain
// belongs to a visit: it starts again with the page, is kept in no save, and nothing is lost by ignoring it.
// Pure: no DOM and no three.js, so the tests read the same rules the game plays by.

export const QUESTS = {
  kinds: [
    { kind: 'collect', base: 10, text: n => `Pick up ${n} goods` },
    { kind: 'carry', base: 10, text: n => `Bring ${n} goods to a machine` },
    { kind: 'sell', base: 10, text: n => `Sell ${n} goods by hand` },
  ],
  grow: 0.25,                        // every round of the three asks for a quarter of the first round more
  most: 40,                          // and never for more than this
  reward: { seconds: 2, least: 2 },  // what a quest pays: this many seconds of what the workers bring in, and never less than this many products of the yard
  pause: 2.2,                        // seconds a finished quest stays on the card before the next one stands there
  stale: 90,                         // a quest nobody moved for this long, in a yard that is played, gives way to the next (nothing is paid, nothing is lost)
};

/** The quest at `step` of the chain (from 0): { step, kind, target, text }. The three kinds take turns, and the targets grow by rounds, in fives. */
export function questAt(step) {
  const s = Math.max(0, Math.floor(Number(step) || 0)), k = QUESTS.kinds[s % QUESTS.kinds.length], round = Math.floor(s / QUESTS.kinds.length);
  const target = Math.min(QUESTS.most, Math.round(k.base * (1 + QUESTS.grow * round) / 5) * 5);
  return { step: s, kind: k.kind, target, text: k.text(target) };
}

/**
 * What a finished quest pays, in dollars: a few seconds of what the workers bring in, and never less than a few of the
 * yard's products, so that a yard with no workers yet still pays something that can be seen.
 * @param rate   dollars a second the workers bring in, without the timed boosts (the calm rate)
 * @param price  what one product of the yard sells for
 */
export function questReward(rate, price) {
  const r = QUESTS.reward;
  return Math.max(1, Math.round(Math.max(r.least * Math.max(0, Number(price) || 0), r.seconds * Math.max(0, Number(rate) || 0))));
}

export class QuestChain {
  constructor() { this.quest = questAt(0); this.have = 0; this.rest = 0; this.idle = 0; this.done = 0; }
  /**
   * Something the chain counts happened `n` times. @returns the quest when this finished it (the game pays it), else null.
   * A kind the quest does not ask for is not counted, and nothing is while a finished quest still stands on the card.
   */
  note(kind, n = 1) {
    if (this.rest > 0 || kind !== this.quest.kind || !(n > 0)) return null;
    this.idle = 0;
    this.have = Math.min(this.quest.target, this.have + n);
    if (this.have < this.quest.target) return null;
    this.rest = QUESTS.pause; this.done++;
    return this.quest;
  }
  /** Time of a yard that is played goes by. @returns true when another quest stands on the card now */
  tick(dt) {
    if (!(dt > 0)) return false;
    if (this.rest > 0) { this.rest -= dt; if (this.rest > 0) return false; }
    else { this.idle += dt; if (this.idle < QUESTS.stale) return false; }
    this.quest = questAt(this.quest.step + 1); this.have = 0; this.rest = 0; this.idle = 0;
    return true;
  }
  /** What the card shows: { text, have, target, share, finished }. */
  get view() {
    const q = this.quest;
    return { text: q.text, have: this.have, target: q.target, share: q.target > 0 ? this.have / q.target : 0, finished: this.rest > 0 };
  }
}
