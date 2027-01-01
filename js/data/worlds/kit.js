// @ts-check
// The small words a later world's table is written in (js/data/worlds/w2.js and the ones after it). Data helpers only:
// js/data/worlds.js turns a table into yards, goods and recipes of the same shape as those of js/data/areas.js.

/** How a good looks when it is carried or stacked (js/gfx/products.js). `model`: a product model that is there already, in this good's colour. */
export const box = (color, finish = null, size = [0.5, 0.3, 0.36], model = null) => ({ shape: 'box', size, color, ...(finish ? { finish } : {}), ...(model ? { model } : {}) });
export const cyl = (color, finish = null, r = 0.2, h = 0.5, model = null) => ({ shape: 'cyl', r, h, color, ...(finish ? { finish } : {}), ...(model ? { model } : {}) });
export const rock = (color, r = 0.3) => ({ shape: 'rock', r, color, finish: 'stone' });
export const gem = (color, r = 0.26) => ({ shape: 'gem', r, color, finish: 'gem' });
export const ring = (color, r = 0.22, finish = 'metal') => ({ shape: 'torus', r, color, step: 0.18, finish });
export const log = color => ({ shape: 'log', color, step: 0.34 });

/**
 * A yard with a raw material of its own, like the Stone Quarry.
 * @param id       the yard's id, which is also its recipe's: letters and digits, beginning with the world's key ('w2...')
 * @param name     the yard's name
 * @param like     the yard of the first world it is dressed like (its floor, fence, outfits, shop paint and what stands along its fences: js/data/looks.js)
 * @param raw      [id, label, icon, mesh, pile ('heap' or 'field'), prop ('none', 'mound' or 'derrick')]: what lies in its pile
 * @param good     [id, label, icon, mesh]: what it makes and sells
 * @param machine  [name, model (a machine of js/gfx/machines.js), body colour, accent colour, seconds a batch, goods a batch (1 when left out)]
 * @param more     { ground: colour of the floor (the liked yard's when left out), shop: the sign over the counter }
 */
export const source = (id, name, like, raw, good, machine, more = {}) => ({ id, name, like, raw, good, machine, ...more });
/**
 * A yard that works on what the yard before it makes, like the Carpentry: its workers fetch it next door.
 * @param uses  how many of the earlier yard's good one batch takes
 */
export const chain = (id, name, like, uses, good, machine, more = {}) => ({ id, name, like, uses, good, machine, ...more });

// ---------------------------------------------------------------------------------------------- the short form
// The worlds after the second are written shorter: a good as 'label|icon|shape|colour|finish|model' (colour in hex
// without the 0x; finish and model may be left out), a machine as 'name|model|seconds|goods a batch' (the last two may
// be left out). What is not said is worked out: ids from the labels (with an x before them, so that no good has the id of a yard), the machine's body from its model and its accent
// from the good, the kind of pile from the yard it is dressed like.
const BODY = { saw: 0x2f8f83, workshop: 0x9c6b3c, cutter: 0x7f8a94, mill: 0xe9dcc0, oven: 0xc97b4a, kiln: 0x4a90b8, smelter: 0x4b4f57, forge: 0x5a5f68,
  goldsmelter: 0x5d6470, steelmill: 0x39404a, jeweler: 0xefe6f7, gemcutter: 0x7a52c7, refinery: 0xd9dde2, generator: 0x3d4652, reactor: 0xe8eef2,
  assembly: 0x2c3e50, engineline: 0x4a5560, carline: 0xdfe6ee, robotline: 0xdfe6ee, giftcounter: 0xf2e6d0, fuelmix: 0xd9e2ea, testbed: 0x4a525c,
  stageline: 0xf2f4f6, payloadbay: 0x1d2a44 };
const PROP = { quarry: 'mound', ironmine: 'mound', goldmine: 'mound', gemmine: 'mound', oilfield: 'derrick' };
function mesh(shape, color, finish, model) {
  switch (shape) {
    case 'cyl': return cyl(color, finish || null, 0.2, 0.5, model || null);
    case 'rock': return rock(color);
    case 'gem': return gem(color);
    case 'ring': return ring(color, 0.22, finish || 'metal');
    case 'log': return log(color);
    case 'box': return box(color, finish || null, [0.5, 0.3, 0.36], model || null);
    default: throw new Error('A good has no shape called ' + shape);
  }
}
/**
 * The two words of a world's table in the short form, for the world whose ids begin with `key`:
 *   S(id, name, like, raw, good, machine)    a yard with a pile of its own
 *   C(id, name, like, uses, good, machine)   a yard that works on the good of the yard before it
 */
export function yards(key) {
  const thing = text => {
    const [label, icon, shape, color, finish, model] = text.split('|');
    if (!label || !icon || !/^[0-9a-f]{6}$/.test(color || '')) throw new Error(`World ${key}: a good is written 'label|icon|shape|colour': ${text}`);
    return [key + 'x' + label.toLowerCase().replace(/[^a-z0-9]/g, ''), label, icon, mesh(shape, parseInt(color, 16), finish, model)];
  };
  const machine = (text, good, fed) => {
    const [name, model, time, out] = text.split('|');
    if (!BODY[model]) throw new Error(`World ${key}: there is no machine model called ${model}`);
    return [name, model, BODY[model], good[3].color, time ? +time : fed ? 2.5 : 1.9, out ? +out : 1];
  };
  return {
    S: (id, name, like, raw, good, mach) => { const g = thing(good); return source(key + id, name, like, [...thing(raw), like === 'farm' ? 'field' : 'heap', PROP[like] || 'none'], g, machine(mach, g, false)); },
    C: (id, name, like, uses, good, mach) => { const g = thing(good); return chain(key + id, name, like, uses, g, machine(mach, g, true)); },
  };
}
