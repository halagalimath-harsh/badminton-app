import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const P = await import('data:text/javascript;base64,' + readFileSync(new URL('../src/plan.js', import.meta.url)).toString('base64'));
const plan = P.cleanPlan({ start: '06:30', end: '07:30' }), D = (d, h, m) => new Date(2026, 11, d, h, m);
test('the day moves from question to play and on to tomorrow', () => {
  assert.deepEqual(P.moment(plan, D(22, 20, 0)), { phase: 'ask', day: '2026-12-23', left: 60, wait: 630 });
  assert.equal(P.moment(plan, D(23, 5, 30)).phase, 'ask'); assert.equal(P.moment(plan, D(23, 6, 0)).phase, 'play');
  assert.equal(P.moment(plan, D(23, 7, 10)).left, 20); assert.equal(P.moment(plan, D(23, 7, 30)).day, '2026-12-24');
});
test('any days, and a game past midnight', () => {
  const w = P.cleanPlan({ start: '23:00', end: '00:30', days: [6] }); // Saturday
  assert.equal(P.moment(w, D(22, 9, 0)).day, '2026-12-26'); const m = P.moment(w, D(27, 0, 10)); assert.deepEqual([m.phase, m.day, m.left], ['play', '2026-12-26', 20]);
  assert.equal(P.cleanPlan({ start: '25:00', end: '07:00' }), null); assert.equal(P.clock('00:05'), '12:05 AM');
});
const sim = (n, rot, rounds, late) => { const here = {}, games = [], out = {}, c = {}; let sat = 0; for (let i = 0; i < n; i++) here['p' + i] = i; for (let k = 0; k < rounds; k++) { if (late && k === 2) here.late = 150; const g = P.nextGame({ here, games, rot }); for (const i in here) { if ([...g.a, ...g.b].includes(i)) { c[i] = (c[i] || 0) + 1; out[i] = 0; } else sat = Math.max(sat, out[i] = (out[i] || 0) + 1); } games.push({ ts: 100 + k * 100, a: g.a, b: g.b, games: [{ a: 15, b: 9 }] }); if (late && k === 2) c.lateFirst = [...g.a, ...g.b].includes('late'); } return { c, sat }; };
test('six players: nobody sits out twice in a row, and turns are equal', () => { const { c, sat } = sim(6, 'fair', 6); assert.equal(sat, 1); assert.deepEqual(new Set(Object.values(c)), new Set([4])); });
test('five and seven players stay fair', () => { assert.equal(sim(5, 'fair', 5).sat, 1); assert.equal(sim(7, 'fair', 7).sat, 1); assert.deepEqual(new Set(Object.values(sim(7, 'fair', 7).c)), new Set([4])); });
test('a late player joins the line', () => { const { c } = sim(6, 'fair', 6, true); assert.ok(c.late >= 2); });
test('winners stay, at most three games', () => { const here = { a: 1, b: 2, c: 3, d: 4, e: 5, f: 6 }, g = [{ ts: 10, a: ['a', 'b'], b: ['c', 'd'], games: [{ a: 15, b: 3 }] }]; const x = P.nextGame({ here, games: g, rot: 'win' }); assert.deepEqual([x.a, x.b.sort()], [['a', 'b'], ['e', 'f']]); assert.ok(sim(6, 'win', 9).c.p5 > 0); });
test('two or three players get singles, and a waiting player keeps score', () => { const x = P.nextGame({ here: { a: 1, b: 2, c: 3 }, games: [] }); assert.deepEqual([x.a, x.b, x.keeper], [['a'], ['b'], 'c']); assert.equal(P.nextGame({ here: { a: 1 }, games: [] }), null); });
test('short games near the end', () => assert.deepEqual([60, 12, 5].map(l => P.fitTarget(21, l)), [21, 15, 11]));
