// Shared costs. Amounts are whole paise (cents), so sums are always exact.
export const CUR = ['₹', '$', '€', '£', 'Rs', 'RM', 'S$', 'Rp', '฿', '₱', '¥', '₩', 'AED'];
export function parseMoney(t) { const s = t.replace(/[,\s]/g, ''); if (!/^\d{1,7}(\.\d{1,2})?$/.test(s)) return null; const [a, b = ''] = s.split('.'), n = +a * 100 + +b.padEnd(2, '0'); return n > 0 ? n : null; }
export function money(n, cur = '₹') { const v = Math.abs(n), w = Math.floor(v / 100), r = v % 100, g = cur === '₹' ? String(w).replace(/(\d)(?=(\d\d)+\d$)/g, '$1,') : String(w).replace(/\B(?=(\d{3})+$)/g, ','); return cur + (cur.length > 1 && cur !== 'S$' ? ' ' : '') + g + (r ? '.' + String(r).padStart(2, '0') : ''); }
// Equal shares in whole rupees where possible. When it does not divide evenly, some pay one rupee more.
// "turn" moves that extra rupee to other people each time, so it is not always the same ones.
export function shares(amt, ids, turn = 0) { const s = [...ids].sort(), n = s.length, unit = amt % 100 === 0 && amt >= n * 100 ? 100 : 1, t = amt / unit, q = Math.floor(t / n), r = t - q * n, o = Math.floor(Math.abs(turn) / 1000) % n; return Object.fromEntries(s.map((i, k) => [i, (q + ((k + o) % n < r ? 1 : 0)) * unit])); }
// Above zero: should get money back. Below zero: owes money.
export function balances(costs) { const b = {}; for (const c of costs) { b[c.by] = (b[c.by] || 0) + c.amt; for (const [i, n] of Object.entries(shares(c.amt, c.for, c.ts || 0))) b[i] = (b[i] || 0) - n; } return b; }
// Few payments that settle everything.
export function settle(b) {
  const get = [], pay = [], out = []; for (const [i, n] of Object.entries(b)) if (n > 0) get.push([i, n]); else if (n < 0) pay.push([i, -n]);
  // Equal pairs first, then the largest amounts.
  for (const p of pay) { const g = get.find(x => x[1] === p[1] && x[1] > 0); if (g) { out.push({ from: p[0], to: g[0], amt: p[1] }); g[1] = 0; p[1] = 0; } }
  const big = (x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1);
  for (;;) { get.sort(big); pay.sort(big); if (!get[0]?.[1] || !pay[0]?.[1]) return out; const n = Math.min(get[0][1], pay[0][1]); out.push({ from: pay[0][0], to: get[0][0], amt: n }); get[0][1] -= n; pay[0][1] -= n; }
}
