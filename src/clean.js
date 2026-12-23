// Checks data that comes from other phones or from a backup, so a bad row can never crash the app.
const okScore = n => Number.isInteger(n) && n >= 0 && n < 100;
const okIds = a => Array.isArray(a) && a.length > 0 && a.length < 3 && a.every(i => typeof i === 'string');
export const cleanPlayer = p => typeof p?.name === 'string' && p.name.trim() ? { name: p.name.trim().slice(0, 18), c: Math.abs(parseInt(p.c, 10)) || 0, off: !!p.off, ...(p.g ? { g: true } : {}), ...(typeof p.u === 'string' ? { u: p.u } : {}) } : null;
export function cleanMatch(m) {
  if (typeof m?.id !== 'string' || !Number.isFinite(m.ts) || !okIds(m.a) || !okIds(m.b) || !Array.isArray(m.games) || !m.games.length || m.games.length > 3 || !m.games.every(g => okScore(g?.a) && okScore(g?.b) && g.a !== g.b)) return null;
  return { id: m.id, ts: m.ts, ...(Number.isFinite(m.st) && m.st < m.ts ? { st: m.st } : {}), a: m.a, b: m.b, target: m.target, ...(typeof m.cup === 'string' && typeof m.fx === 'string' ? { cup: m.cup, fx: m.fx } : {}), games: m.games.map(g => /^[AB]+$/.test(g.log || '') ? { a: g.a, b: g.b, log: g.log, ...(/^[12e-]+$/.test(g.sh || '') && g.sh.length === g.log.length ? { sh: g.sh } : {}) } : { a: g.a, b: g.b }) };
}
export const cleanAtt = r => ({ c: typeof r?.coming === 'boolean' ? r.coming : null, h: r?.here_at && +new Date(r.here_at) || null, ...(Number.isInteger(r?.late) ? { l: r.late } : {}) });
export function cleanLive(L) {
  if (!L || typeof L.id !== 'string' || !okIds(L.a) || !okIds(L.b) || L.a.length !== L.b.length || ![11, 15, 21].includes(L.target) || !['A', 'B'].includes(L.first) || !Array.isArray(L.games) || !L.games.length || L.games.length > 3 || !L.games.every(g => typeof g === 'string' && /^[AB]{0,60}$/.test(g))) return null;
  const same = (x, y) => Array.isArray(x) && [...x].sort().join() === [...y].sort().join();
  return { id: L.id, start: L.start, ...(typeof L.cup === 'string' && typeof L.fx === 'string' ? { cup: L.cup, fx: L.fx } : {}), a: L.a, b: L.b, target: L.target, best: L.best === 3 ? 3 : 1, first: L.first, games: L.games, shots: Array.isArray(L.shots) ? L.shots.map(s => String(s || '')) : [],
    fix: Array.isArray(L.fix) ? L.fix.filter(f => ['A', 'B'].includes(f?.srv) && Number.isInteger(f.g) && Number.isInteger(f.n) && same(f.pos?.A, L.a) && same(f.pos?.B, L.b)) : [] };
}
// Shared costs and tournaments.
export function cleanExtra(x) {
  const strs = a => Array.isArray(a) && a.length > 0 && a.length <= 40 && a.every(i => typeof i === 'string') && new Set(a).size === a.length;
  if (!x || !Number.isFinite(x.ts)) return null;
  if (x.k === 'cost') return Number.isSafeInteger(x.amt) && x.amt > 0 && x.amt < 1e9 && typeof x.by === 'string' && strs(x.for) ? { k: 'cost', ts: x.ts, t: ['shuttle', 'court', 'pay'].includes(x.t) ? x.t : 'other', amt: x.amt, by: x.by, for: x.for, note: String(x.note || '').slice(0, 40) } : null;
  if (x.k === 'cup') { const t = x.teams; return Array.isArray(t) && t.length > 1 && t.length <= 16 && t.every(q => strs(q) && q.length < 3 && q.length === t[0].length) && strs(t.flat()) ? { k: 'cup', ts: x.ts, name: String(x.name || 'Tournament').slice(0, 30), type: x.type === 'ko' ? 'ko' : 'league', target: [11, 15, 21].includes(x.target) ? x.target : 15, teams: t, off: !!x.off } : null; }
  return null;
}
