// Tournament fixtures. A cup holds only its teams; results come from the saved matches, so two phones never disagree.
const won = m => m.games.filter(g => g.a > g.b).length * 2 > m.games.length;
// Balanced pairs: strongest with weakest, by rating.
export function makePairs(ids, r = {}, shift = 0) { const s = [...ids].sort((a, b) => (r[b] ?? 1000) - (r[a] ?? 1000) || (a < b ? -1 : 1)), n = s.length / 2, top = s.slice(0, n), low = s.slice(n).reverse(); return top.map((x, i) => [x, low[(i + shift) % n]]); }
// Everyone meets everyone once (circle method).
export function league(n) { const t = [...Array(n).keys()]; if (n % 2) t.push(-1); const m = t.length, R = []; for (let r = 0; r < m - 1; r++) { const g = []; for (let i = 0; i < m / 2; i++) { const a = t[i], b = t[m - 1 - i]; if (a >= 0 && b >= 0) g.push([Math.min(a, b), Math.max(a, b)]); } R.push(g); t.splice(1, 0, t.pop()); } return R; }
const seeds = n => { let s = [0]; while (s.length < n) { const m = s.length * 2; s = s.flatMap(x => [x, m - 1 - x]); } return s; };
export const gameCount = (n, type) => type === 'ko' ? n - 1 : n * (n - 1) / 2 + (n > 2 ? 1 : 0);

export function cupState(cup, matches) {
  const n = cup.teams.length, res = {};
  // Points are read by team, because a match may list the sides the other way round.
  for (const m of matches) if (m.cup === cup.id && m.fx) { const k = x => [...x].sort().join('|'), i = cup.teams.findIndex(t => k(t) === k(m.a)), j = cup.teams.findIndex(t => k(t) === k(m.b)); if (i < 0 || j < 0) continue; const w = won(m); res[m.fx] = { m, win: w ? i : j, pts: { [i]: m.games.reduce((s, g) => s + g.a, 0), [j]: m.games.reduce((s, g) => s + g.b, 0) } }; }
  const fit = (key, a, b) => { const r = res[key]; return { key, a, b, r: r && a !== null && b !== null && a in r.pts && b in r.pts ? r : null }; };
  const rounds = []; let table = null, winner = null;
  if (cup.type === 'ko') {
    let size = 2; while (size < n) size *= 2; let slots = seeds(size).map(s => s < n ? s : -1); const total = Math.log2(size);
    for (let r = 0; r < total; r++) {
      const games = [], next = [];
      for (let i = 0; i < slots.length; i += 2) { const [a, b] = [slots[i], slots[i + 1]]; if (a === -1 || b === -1) { next.push(a === -1 ? b : a); continue; } const g = fit(`k${r}-${i / 2}`, a, b); games.push(g); next.push(g.r ? g.r.win : null); }
      const left = total - r; rounds.push({ name: left === 1 ? 'Final' : left === 2 ? 'Semi-finals' : left === 3 ? 'Quarter-finals' : `Round ${r + 1}`, games }); slots = next;
    }
    winner = slots[0] ?? null;
  } else {
    const all = league(n); all.forEach((g, r) => rounds.push({ name: all.length > 1 ? `Round ${r + 1}` : 'Final', games: g.map(([a, b]) => fit(`l${a}-${b}`, a, b)) }));
    table = cup.teams.map((_, i) => ({ i, n: 0, w: 0, d: 0, p: 0 })); const played = rounds.flatMap(r => r.games).filter(g => g.r);
    for (const g of played) for (const [x, y] of [[g.a, g.b], [g.b, g.a]]) { const t = table[x]; t.n++; t.w += g.r.win === x ? 1 : 0; t.d += g.r.pts[x] - g.r.pts[y]; t.p += g.r.pts[x]; }
    const met = (x, y) => played.find(g => (g.a === x && g.b === y) || (g.a === y && g.b === x));
    table.sort((x, y) => y.w - x.w || y.d - x.d || y.p - x.p || (met(x.i, y.i)?.r.win === y.i ? 1 : met(x.i, y.i)?.r.win === x.i ? -1 : x.i - y.i));
    const over = played.length === rounds.flatMap(r => r.games).length;
    if (n === 2) winner = over ? table[0].i : null;
    else { const f = fit('final', over ? table[0].i : null, over ? table[1].i : null); rounds.push({ name: 'Final', games: [f] }); winner = f.r ? f.r.win : null; }
  }
  const games = rounds.flatMap(r => r.games);
  return { rounds, table, winner, next: games.find(g => !g.r && g.a !== null && g.b !== null) ?? null, done: games.filter(g => g.r).length, total: games.length };
}
