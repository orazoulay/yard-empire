// The worlds in the game: which one a save loads, and travelling from one to another. A world is a map of its own
// (js/data/worlds.js), and only one is loaded: to change world the game saves, notes in the save where it is going,
// and loads the page again. The rules of opening a world are the company's (js/sim/company.js, openWorld).
import { firstYard, worldInfo } from '../data/worlds.js';

/**
 * The world the save under `saveKey` says to load: the first, unless the save was made in a later world that exists and
 * is open in it. Read before the game is built, since its yards are what everything is built from.
 */
export function worldToLoad(saveKey, storage = globalThis.localStorage) {
  try {
    const save = JSON.parse(storage.getItem(saveKey)), n = Math.floor(Number(save?.world)), first = n > 1 ? firstYard(n) : null;
    return first && Array.isArray(save.areas) && save.areas.includes(first) ? n : 1;
  } catch { return 1; }
}

/** The worlds of the Game. */
export class WorldMethods {
  /**
   * Travel to world `n`, which must be open. The world that is left keeps working as it was seen last: its rate goes
   * into the save with what its yards cost (the managers' pay is charged where the company is, so it is left out).
   * @returns false when there is nowhere to go; otherwise the page loads again and this never returns to the game
   */
  goToWorld(n) {
    const c = this.company;
    if (n === this.econ.world || !worldInfo(n) || !c.worldOpen(n) || this.offlineOpen) return false;
    this.save();   // the rate the workers had, and the time, as every save has them
    if (!this.econ.travel(n, Math.max(0, c.costPerSec - c.salaryPerSec))) return false;
    try { localStorage.setItem(this.saveKey, JSON.stringify(this.econ)); } catch { return false; }
    this.noSave = true;   // the save that leaving the page makes would write this world's rate as the next one's
    location.reload();
    return true;
  }
}
