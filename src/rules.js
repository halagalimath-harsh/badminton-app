// ---------- Badminton rules and statistics (pure functions) ----------
const CAP={21:30,15:21,11:15}, other=s=>s==='A'?'B':'A';
function over(a,b,t){const h=Math.max(a,b);return h>=t&&(Math.abs(a-b)>=2||h>=CAP[t])}
// The winner's points, from the loser's points and the game length.
function winPoints(lost, t) { return lost <= t - 2 ? t : Math.min(CAP[t], lost + 2); }
// Replays a rally log such as "AABAB". Position 0 = right service court, 1 = left.
// fix = corrections made during play: from point n on, use this server and these positions.
function replay(log, first, A, B, t, fix = []) {
  const s = { A: 0, B: 0 }; let pos = { A: [...A], B: [...B] }, srv = first;
  const mend = n => { for (const f of fix) if (f.n === n) { srv = f.srv; pos = { A: [...f.pos.A], B: [...f.pos.B] }; } };
  mend(0);
  [...log].forEach((p, i) => { if (p === srv) pos[p].reverse(); else srv = p; s[p]++; mend(i + 1); });
  return { A: s.A, B: s.B, srv, pos, side: s[srv] % 2, over: over(s.A, s.B, t), win: s.A > s.B ? 'A' : 'B' };
}
// Who serves and who receives (always diagonally opposite).
function serving(g) {
  const k = ids => ids.length === 1 ? ids[0] : ids[g.side];
  return { from: k(g.pos[g.srv]), to: k(g.pos[other(g.srv)]) };
}
// A correction that puts these two players in the right courts for the current score.
function serveFix(g, from, to) {
  const srv = g.pos.A.includes(from) ? 'A' : 'B', k = g[srv] % 2;
  const seat = (ids, id) => ids.length === 1 || ids[k] === id ? [...ids] : [...ids].reverse();
  const pos = { [srv]: seat(g.pos[srv], from), [other(srv)]: seat(g.pos[other(srv)], to) };
  return { srv, pos };
}
function liveState(L) {
  let first = L.first, g; const w = { A: 0, B: 0 }, need = L.best === 3 ? 2 : 1, gs = [];
  L.games.forEach((log, i) => { g = replay(log, first, L.a, L.b, L.target, (L.fix || []).filter(f => f.g === i)); gs.push(g); if (g.over) { w[g.win]++; first = g.win; } });
  return { g, gs, w, need, done: w.A >= need ? 'A' : w.B >= need ? 'B' : null };
}
// Winning shots per player. g.sh has one mark per rally: 1 or 2 = that partner of the side that won it, e = opponents' mistake, - = not noted.
function shots(ms) {
  const o = {};
  for (const m of ms) for (const g of m.games) if (g.sh && g.log) [...g.sh].forEach((c, i) => { const id = (g.log[i] === 'A' ? m.a : m.b)[c - 1]; if (id) o[id] = (o[id] || 0) + 1; });
  return o;
}
// Only the winner was saved, not the points. It is kept as 1-0, a score no real game can end with.
export const noPts = m => m.games.every(g => g.a + g.b === 1);
function winner(m){let a=0,b=0;for(const g of m.games)g.a>g.b?a++:b++;return a>b?'A':'B'}
const exp=(x,y)=>1/(1+10**((y-x)/400)), avg=(ids,r)=>ids.reduce((n,i)=>n+(r[i]??1000),0)/ids.length;
function ratings(ms){const r={},h={};for(const m of ms){const e=exp(avg(m.a,r),avg(m.b,r)),d=32*((winner(m)==='A'?1:0)-e);
  for(const i of m.a){r[i]=(r[i]??1000)+d;(h[i]??=[]).push(r[i])}for(const i of m.b){r[i]=(r[i]??1000)-d;(h[i]??=[]).push(r[i])}}return{r,h}}
function table(ms){const T={};for(const m of ms){const w=winner(m);let a=0,b=0;if(!noPts(m))for(const g of m.games){a+=g.a;b+=g.b}
  for(const[s,ids,f,ag]of[['A',m.a,a,b],['B',m.b,b,a]])for(const i of ids){const x=T[i]??={id:i,n:0,w:0,pf:0,pa:0,form:[]};x.n++;x.pf+=f;x.pa+=ag;const W=s===w;if(W)x.w++;x.form.push(W)}}
  return Object.values(T).sort((x,y)=>y.w-x.w||y.w/y.n-x.w/x.n||(y.pf-y.pa)-(x.pf-x.pa))}
function streak(form){let c=0,b=0;for(const f of form){c=f?c+1:0;b=Math.max(b,c)}return{best:b,now:c}}
function pairs(ms){const P={};for(const m of ms){const w=winner(m);for(const[s,t]of[['A',m.a],['B',m.b]])if(t.length===2){const k=[...t].sort().join('|'),x=P[k]??={ids:t,n:0,w:0};x.n++;if(s===w)x.w++}}return Object.values(P)}
function split(ids,r){ // most even teams
  if(ids.length===2)return[[ids[0]],[ids[1]]];
  const[a,b,c,d]=ids;return[[[a,b],[c,d]],[[a,c],[b,d]],[[a,d],[b,c]]].map(t=>[t,Math.abs(avg(t[0],r)-avg(t[1],r))]).sort((x,y)=>x[1]-y[1])[0][0]}

// Records as plain sentences. team(ids) turns player ids into names.
export function records(ms, day, team) {
  if (!ms.length) return { people: [], games: [] };
  const people = [], games = [], T = table(ms), n = (x, w, q) => x + ' ' + (x === 1 ? w : q), M = x => n(x, 'game', 'games');
  const most = T[0]; if (most.w) people.push({ k: 'star', t: 'Most games won', ids: [most.id], s: `${team([most.id])} won ${most.w} of ${M(most.n)}` });
  const rate = T.filter(x => x.n >= 5).sort((a, b) => b.w / b.n - a.w / a.n || b.n - a.n)[0];
  if (rate) people.push({ k: 'run', t: 'Wins most often', ids: [rate.id], s: `${team([rate.id])} wins ${Math.round(100 * rate.w / rate.n)} of 100 games`, why: 'Only players with 5 games or more' });
  const D = {}; for (const m of ms) for (const i of [...m.a, ...m.b]) (D[i] ??= new Set()).add(day(m.ts));
  const reg = Object.entries(D).sort((a, b) => b[1].size - a[1].size)[0];
  if (reg[1].size > 1) people.push({ k: 'sun', t: 'Comes most often', ids: [reg[0]], s: `${team([reg[0]])} played on ${reg[1].size} days` });
  const st = T.map(x => [streak(x.form).best, x.id]).sort((a, b) => b[0] - a[0])[0];
  if (st[0] > 1) people.push({ k: 'fire', t: 'Most wins in a row', ids: [st[1]], s: `${team([st[1]])} won ${st[0]} games in a row` });
  const p = pairs(ms).filter(x => x.n >= 3 && x.w).sort((a, b) => b.w / b.n - a.w / a.n || b.n - a.n)[0];
  if (p) people.push({ k: 'pair', t: 'Best partners', ids: p.ids, s: `${team(p.ids)} won ${p.w} of ${M(p.n)} together`, why: 'Only pairs with 3 games or more' });
  const sh = Object.entries(shots(ms)).sort((a, b) => b[1] - a[1])[0];
  if (sh) people.push({ k: 'bolt', t: 'Most winning shots', ids: [sh[0]], s: `${team([sh[0]])} hit ${n(sh[1], 'winning shot', 'winning shots')}`, why: 'Counted when you tap who hit the winning shot' });
  let hi, big, close, back = { d: 0 }, run = { n: 0 };
  for (const m of ms) if (!noPts(m)) for (const g of m.games) {
    const aw = g.a > g.b, x = { m, h: Math.max(g.a, g.b), l: Math.min(g.a, g.b), w: aw ? m.a : m.b, v: aw ? m.b : m.a }; x.d = x.h - x.l;
    if (!hi || x.h > hi.h || (x.h === hi.h && x.l > hi.l)) hi = x;
    if (!big || x.d > big.d) big = x;
    if (!close || x.d < close.d || (x.d === close.d && x.h > close.h)) close = x;
    let a = 0, b = 0; for (const c of g.log || '') { c === 'A' ? a++ : b++; const d = aw ? b - a : a - b; if (d > back.d) back = { ...x, d, at: aw ? a + '–' + b : b + '–' + a }; }
    for (const r of (g.log || '').match(/A+|B+/g) || []) if (r.length > run.n) run = { n: r.length, w: r[0] === 'A' ? m.a : m.b, v: r[0] === 'A' ? m.b : m.a, m };
  }
  if (!hi) return { people, games: [] };
  const vs = x => `${team(x.w)} beat ${team(x.v)} ${x.h}–${x.l}`;
  if (back.d >= 3) games.push({ k: 'run', t: 'Best fight back', ids: back.w, s: `${team(back.w)} ${back.w.length > 1 ? 'were' : 'was'} ${back.at} down and still won ${back.h}–${back.l}`, m: back.m });
  if (big !== close) games.push({ k: 'clock', t: 'Closest game', ids: close.w, s: vs(close), m: close.m });
  games.push({ k: 'bolt', t: 'Biggest win', ids: big.w, s: vs(big) + `, by ${n(big.d, 'point', 'points')}`, m: big.m });
  if (run.n > 2) games.push({ k: 'fire', t: 'Most points in a row', ids: run.w, s: `${team(run.w)} won ${run.n} points in a row against ${team(run.v)}`, m: run.m });
  games.push({ k: 'star', t: 'Highest score', ids: hi.w, s: `${team(hi.w)} scored ${hi.h} in one game, against ${team(hi.v)}`, why: 'The whole team’s points, whoever was serving', m: hi.m });
  return { people, games: games.map(({ m, ...r }) => ({ ...r, day: day(m.ts) })) };
}
// One month. key is "2026-12". here: {player: days marked as present}, when it is known.
function monthly(all, key, monthOf, dayOf, here = {}, skip = () => false) {
  const ms = all.filter(m => monthOf(m.ts) === key), days = {}, open = new Set();
  for (const m of ms) { const d = dayOf(m.ts); open.add(d); for (const i of [...m.a, ...m.b]) (days[i] ??= new Set()).add(d); }
  for (const i in here) for (const d of here[i]) { (days[i] ??= new Set()).add(d); open.add(d); }
  const att = Object.entries(days).filter(([i]) => !skip(i)).map(([id, s]) => ({ id, n: s.size })).sort((a, b) => b.n - a.n || (a.id < b.id ? -1 : 1));
  const T = table(ms), was = ratings(all.filter(m => monthOf(m.ts) < key)).r, now = ratings(all.filter(m => monthOf(m.ts) <= key)).r;
  const up = T.filter(x => x.n >= 5 && !skip(x.id)).map(x => ({ id: x.id, d: Math.round(now[x.id] - (was[x.id] ?? 1000)) })).filter(x => x.d > 0).sort((a, b) => b.d - a.d)[0] || null;
  const pair = pairs(ms).filter(x => x.n >= 3 && x.w && !x.ids.some(skip)).sort((a, b) => b.w / b.n - a.w / a.n || b.n - a.n)[0] || null;
  return { ms, days: open.size, att, top: T.find(x => !skip(x.id) && x.w) || null, up, pair, points: ms.filter(m => !noPts(m)).flatMap(m => m.games).reduce((n, g) => n + g.a + g.b, 0) };
}
export { monthly, winPoints, serving, serveFix, shots, CAP, other, over, replay, liveState, winner, exp as winChance, avg, ratings, table, streak, pairs, split };
