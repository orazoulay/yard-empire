// Money formatting: full digits while small, then K, M, B, T (trillion), Qa (quadrillion), Qi (quintillion), and on
// through the short scale for the sums of the later worlds: Sx, Sp, Oc, No, then Dc (decillion, 1e33), UDc, DDc ... Vg
// (vigintillion, 1e63) ... up to NoNg (1e300). One cash runs through every world (docs/business/WORLDS.md).
const ONES = ['', 'U', 'D', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'], TENS = ['', 'Dc', 'Vg', 'Tg', 'Qd', 'Qq', 'Sg', 'St', 'Og', 'Ng'];
const SMALL = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'];
/** The name of 1000^(k+1): K for k = 0, M for 1, and so on. */
const unitName = k => (k < SMALL.length ? SMALL[k] : ONES[k % 10] + TENS[Math.floor(k / 10)]);
const UNITS = Array.from({ length: 100 }, (_, k) => [Number('1e' + (k + 1) * 3), unitName(k)]).reverse();

export function fmt(n) {
  n = Math.floor(n);
  if (!Number.isFinite(n)) return n > 0 ? '∞' : '0';
  if (n < 10000) return n.toLocaleString('en-US');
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
