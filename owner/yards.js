// @ts-check
// The game's yards as the owner's page needs them for "Where players stop" (owner/report.js, stops): every yard of
// every world in the order they open, each with the names of its purchases in the order they are bought. A yard's
// purchases are bought one after the other and its gate last (Economy.nextUpgrade), and the last yard of a world is
// followed by the price of the next world (Company.openWorld keeps it among the purchases as 'world:<n>'), so a save's
// count of purchases names the one its player has not made yet. Tested in tests/owner.test.mjs.
import { allUpgrades } from '../js/data/areas.js';
import { WORLDS, worldContent } from '../js/data/worlds.js';

/** @returns {{ name: string, buys: string[] }[]} */
export function gameYards() {
  return WORLDS.flatMap((w, i) => {
    const areas = worldContent(w.id).areas, all = allUpgrades(areas), next = WORLDS[i + 1];
    return areas.map((a, k) => ({
      name: w.id === 1 ? a.name : `${a.name} (${w.name})`,
      buys: [...all.filter(u => u.area === a.id).map(u => String(u.label)), ...(k === areas.length - 1 && next ? [`Open ${next.name}`] : [])],
    }));
  });
}
