// @ts-check
// A recipe's materials (js/data/areas.js, RECIPES): `input`/`inCount`, and for a machine that takes more than one,
// `input2`/`inCount2`, `input3`/`inCount3`, `input4`/`inCount4`. Everything that asks what a machine takes asks here,
// so that a machine of four materials (the World Hub of stage 5) is read the same way as one of one.

const KEYS = [['input', 'inCount'], ['input2', 'inCount2'], ['input3', 'inCount3'], ['input4', 'inCount4']];

/** @returns {Array<[string, number]>} the materials in order, with how many of each one batch takes */
export function materialsOf(recipe) {
  /** @type {Array<[string, number]>} */
  const out = [];
  for (const [item, count] of KEYS) if (recipe?.[item]) out.push([recipe[item], recipe[count] || 1]);
  return out;
}
