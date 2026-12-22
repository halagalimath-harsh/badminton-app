// Checks data that comes from other phones or from a backup, so a bad row can never crash the app.
const okScore = n => Number.isInteger(n) && n >= 0 && n < 100;
const okIds = a => Array.isArray(a) && a.length > 0 && a.length < 3 && a.every(i => typeof i === 'string');
export const cleanPlayer = p => typeof p?.name === 'string' && p.name.trim() ? { name: p.name.trim().slice(0, 18), c: Math.abs(parseInt(p.c, 10)) || 0, off: !!p.off, ...(p.g ? { g: true } : {}), ...(typeof p.u === 'string' ? { u: p.u } : {}) } : null;
export function cleanMatch(m) {
  if (typeof m?.id !== 'string' || !Number.isFinite(m.ts) || !okIds(m.a) || !okIds(m.b) || !Array.isArray(m.games) || !m.games.length || m.games.length > 3 || !m.games.every(g => okScore(g?.a) && okScore(g?.b) && g.a !== g.b)) return null;
  return { id: m.id, ts: m.ts, a: m.a, b: m.b, target: m.target, games: m.games.map(g => /^[AB]+$/.test(g.log || '') ? { a: g.a, b: g.b, log: g.log, ...(/^[12e-]+$/.test(g.sh || '') && g.sh.length === g.log.length ? { sh: g.sh } : {}) } : { a: g.a, b: g.b }) };
}
export const cleanAtt = r => ({ c: typeof r?.coming === 'boolean' ? r.coming : null, h: r?.here_at && +new Date(r.here_at) || null });
export function cleanLive(L) {
  if (!L || typeof L.id !== 'string' || !okIds(L.a) || !okIds(L.b) || L.a.length !== L.b.length || ![11, 15, 21].includes(L.target) || !['A', 'B'].includes(L.first) || !Array.isArray(L.games) || !L.games.length || L.games.length > 3 || !L.games.every(g => typeof g === 'string' && /^[AB]{0,60}$/.test(g))) return null;
  const same = (x, y) => Array.isArray(x) && [...x].sort().join() === [...y].sort().join();
  return { id: L.id, start: L.start, a: L.a, b: L.b, target: L.target, best: L.best === 3 ? 3 : 1, first: L.first, games: L.games, shots: Array.isArray(L.shots) ? L.shots.map(s => String(s || '')) : [],
    fix: Array.isArray(L.fix) ? L.fix.filter(f => ['A', 'B'].includes(f?.srv) && Number.isInteger(f.g) && Number.isInteger(f.n) && same(f.pos?.A, L.a) && same(f.pos?.B, L.b)) : [] };
}
