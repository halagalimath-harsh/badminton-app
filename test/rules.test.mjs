import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const R = await import('data:text/javascript;base64,' + readFileSync(new URL('../src/rules.js', import.meta.url)).toString('base64'));
const g = (log, t = 21) => R.replay(log, 'A', ['a1', 'a2'], ['b1', 'b2'], t), at20 = 'AB'.repeat(20);
test('two clear points, with a cap', () => {
  assert.equal(g(at20 + 'A').over, false); assert.equal(g(at20 + 'AA').over, true);
  assert.equal(g('AB'.repeat(29) + 'A').over, true); assert.equal(g('AB'.repeat(20) + 'A', 15).over, true);
});
test('server and court', () => assert.deepEqual(['', 'A', 'AB', 'ABB', 'ABBA'].map(l => { const x = g(l); return x.pos[x.srv][x.side]; }), ['a1', 'a1', 'b2', 'b2', 'a2']));
test('best of three', () => { const L = { a: ['x'], b: ['y'], target: 11, best: 3, first: 'A', games: ['A'.repeat(11)] }; assert.equal(R.liveState(L).done, null); assert.equal(R.liveState({ ...L, games: [L.games[0], L.games[0]] }).done, 'A'); });
test('ranking order', () => { const m = (a, b, x, y) => ({ id: '1', ts: 1, a, b, games: [{ a: x, b: y }] }); const t = R.table([m(['x'], ['y'], 21, 10), m(['x'], ['z'], 21, 5), m(['y'], ['z'], 21, 19)]); assert.deepEqual(t.map(r => r.id), ['x', 'y', 'z']); });
test('serve correction', () => {
  const args = ['ABB', 'A', ['a1', 'a2'], ['b1', 'b2'], 21], x = R.replay(...args), f = R.serveFix(x, 'b1', 'a2'), y = R.replay(...args, [{ n: 3, ...f }]);
  assert.deepEqual(R.serving(y), { from: 'b1', to: 'a2' }); assert.deepEqual([y.A, y.B], [1, 2]);
  const z = R.replay('ABBB', 'A', ['a1', 'a2'], ['b1', 'b2'], 21, [{ n: 3, ...f }]); assert.equal(R.serving(z).from, 'b1'); assert.equal(R.serving(z).to, 'a1');
});
test('winning shots', () => assert.deepEqual(R.shots([{ a: ['p', 'q'], b: ['r', 's'], games: [{ a: 2, b: 2, log: 'ABAB', sh: '12e1' }] }]), { p: 1, s: 1, r: 1 }));
test('comeback record', () => { const m = { ts: 1, a: ['p'], b: ['q'], games: [{ a: 11, b: 6, log: 'BBBBBB' + 'A'.repeat(11) }] }; const r = R.records([m], String, i => i.join()); assert.match(r.games[0].s, /^p was 0–6 down and still won 11–6/); });
test('winner points from loser points', () => assert.deepEqual([[9, 15], [13, 15], [14, 15], [19, 15], [20, 15], [20, 21], [29, 21]].map(x => R.winPoints(...x)), [15, 15, 16, 21, 21, 22, 30]));
test('a game saved with only the winner counts as a win, and adds no points', () => {
  const m = [{ id: 'q', ts: 1, a: ['p', 'q'], b: ['r', 's'], target: 21, games: [{ a: 1, b: 0 }] }], T = R.table(m);
  assert.deepEqual([T[0].w, T[0].pf, T.find(x => x.id === 'r').pa], [1, 0, 0]);
  assert.deepEqual(R.records(m, String, i => i.join()).games, []);
  assert.equal(R.noPts({ games: [{ a: 21, b: 19 }] }), false);
});
