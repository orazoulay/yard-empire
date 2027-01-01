// The goals a player sees ahead of the purchase in hand: how much of the world is open and which place comes next,
// how long the money for the next purchase is away, and the gate that shows its price one purchase before its turn.
// Pure: no DOM and no three.js, so the tests and the tools read the same rules the game plays by.

export const GOALS = {
  wait: { least: 20, most: 12 * 3600 },   // seconds: a wait shorter than this is "nearly there" and needs no words; a longer one is not a promise anybody can keep
  gate: { before: 1 },                    // how many purchases stand before the gate when it starts to show its price
};

/**
 * How much of the world is open, and the place that comes next.
 * @param yards  the yards of the world in their order: [{ open: boolean, place: string }]; `place` is the name of the
 *               district (or, in the first world, of the location) the yard belongs to
 * @returns {{ open: number, total: number, share: number, next: { name: string, ahead: number, at: number }|null }}
 *          next: the first place none of whose yards is open; ahead: how many yards are still to open until its first
 *          is; at: where it begins on a bar of the whole world, 0 to 1. null when every place has an open yard.
 */
export function worldProgress(yards) {
  const list = Array.isArray(yards) ? yards : [], total = list.length, open = list.filter(y => y.open).length;
  const reached = new Set(list.filter(y => y.open).map(y => y.place));
  const first = list.findIndex(y => !y.open && y.place && !reached.has(y.place));
  const next = first < 0 ? null : { name: list[first].place, ahead: list.slice(0, first + 1).filter(y => !y.open).length, at: total ? first / total : 0 };
  return { open, total, share: total ? open / total : 0, next };
}

/** The words of the yard list's note and of the chip for the place that comes next: "Next: Industrial City, 2 yards ahead". '' when there is none. */
export function nextPlaceText(next) {
  if (!next) return '';
  return `Next: ${next.name}, ${next.ahead === 1 ? 'the next yard' : next.ahead + ' yards ahead'}`;
}

/**
 * How long the money that is missing takes to come in, at what the company earns now.
 * @param need  dollars still missing
 * @param rate  dollars a second the company keeps, after its costs
 * @returns seconds, or null when nothing honest can be said: no income, nothing missing, a wait too short to name or too long to promise
 */
export function waitFor(need, rate) {
  if (!(need > 0) || !(rate > 0) || !Number.isFinite(rate)) return null;
  const s = need / rate;
  return s >= GOALS.wait.least && s <= GOALS.wait.most ? s : null;
}

/** A wait in words, in whole minutes so that it does not change with every sale: "under a minute", "about 3 min", "about 2 h". */
export function waitText(seconds) {
  if (!(seconds > 0)) return '';
  if (seconds < 50) return 'under a minute';
  const min = Math.round(seconds / 60);
  if (min < 90) return `about ${Math.max(1, min)} min`;
  return `about ${Math.round(min / 60)} h`;
}

/**
 * The gate that shows its price before its turn.
 * @param left  the purchases of the yard that are not bought yet, in their order: [{ id, gate?: boolean }]
 * @returns the gate, when it is the last of them and exactly `GOALS.gate.before` purchases stand before it; otherwise
 *          null (with more to buy it is too far to matter, and once it is the next one its own plot shows the price)
 */
export function gateAhead(left) {
  const list = Array.isArray(left) ? left : [], last = list[list.length - 1];
  return last && last.gate && list.length === GOALS.gate.before + 1 ? last : null;
}
