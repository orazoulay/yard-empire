// Money formatting: full digits while small, then K, M, B, T (trillion), Qa (quadrillion), Qi (quintillion), and on
// through the short scale for the sums of the later worlds: Sx, Sp, Oc, No, then Dc (decillion, 1e33), UDc, DDc ... Vg
// (vigintillion, 1e63) ... up to NoNg (1e300). One cash runs through every world (docs/business/WORLDS.md).
const ONES = ['', 'U', 'D', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'], TENS = ['', 'Dc', 'Vg', 'Tg', 'Qd', 'Qq', 'Sg', 'St', 'Og', 'Ng'];
const SMALL = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'];
/** The name of 1000^(k+1): K for k = 0, M for 1, and so on. */
const unitName = k => (k < SMALL.length ? SMALL[k] : ONES[k % 10] + TENS[Math.floor(k / 10)]);
const UNITS = Array.from({ length: 100 }, (_, k) => [Number('1e' + (k + 1) * 3), unitName(k)]).reverse();

/** From this sum on, the switch "Numbers as powers of ten" changes how a sum is written: 1e15 is the first name most players have to look up (Qa). */
export const POWERS_FROM = 1e15;
let powers = false;
/**
 * Write the big sums as powers of ten ("1.5e45") in place of the short scale's names ("1.5QaDc"): a switch of the
 * settings, for the sums of the later worlds. Sums below POWERS_FROM are written as ever. @returns whether it changed
 */
export function bigNumbers(on) { const was = powers; powers = !!on; return was !== powers; }

export function fmt(n) {
  n = Math.floor(n);
  if (!Number.isFinite(n)) return n > 0 ? '∞' : '0';
  if (n < 10000) return n.toLocaleString('en-US');
  if (powers && n >= POWERS_FROM) {
    // the digits are cut, never rounded up, as the names are: a sum is never shown as more than it is
    const [m, e] = n.toExponential(9).split('e+');
    return (Math.floor(Number(m) * 10) / 10).toFixed(1).replace(/\.0$/, '') + 'e' + e;
  }
  for (const [v, s] of UNITS) {
    if (n >= v) {
      const x = n / v;
      const str = x >= 100 ? Math.floor(x).toString() : (Math.floor(x * 10) / 10).toFixed(1).replace(/\.0$/, '');
      return str + s;
    }
  }
  return String(n);
}

/** An amount of money with its sign in front: $1.2K, −$340. `plus` puts a + before a gain, for figures that are changes. */
export function money(n, { plus = false } = {}) {
  n = Math.round(n);
  if (n < 0) return '−$' + fmt(-n);
  return (plus && n > 0 ? '+$' : '$') + fmt(n);
}
