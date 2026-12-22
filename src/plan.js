// The group's playing plan, and who plays next. Pure functions, tested in test/plan.test.mjs.
const HM = /^([01]\d|2[0-3]):[0-5]\d$/, pad = n => String(n).padStart(2, '0');
export const NEW_PLAN = { place: '', start: '06:30', end: '07:30', days: [0, 1, 2, 3, 4, 5, 6], target: 15, rot: 'fair' };
export function cleanPlan(p) {
  if (!p || !HM.test(p.start) || !HM.test(p.end) || p.start === p.end) return null;
  const days = Array.isArray(p.days) ? [...new Set(p.days)].filter(d => Number.isInteger(d) && d >= 0 && d < 7).sort() : [];
  return { place: String(p.place || '').slice(0, 40), start: p.start, end: p.end, days: days.length ? days : NEW_PLAN.days, target: [11, 15, 21].includes(p.target) ? p.target : 15, rot: p.rot === 'win' ? 'win' : 'fair' };
}
export const mins = t => +t.slice(0, 2) * 60 + +t.slice(3);
export const addMin = (t, d) => { const m = (mins(t) + d + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
export const clock = t => { const h = +t.slice(0, 2); return `${h % 12 || 12}:${t.slice(3)} ${h < 12 ? 'AM' : 'PM'}`; };
export const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const at = (day, t, add = 0) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, 0, mins(t) + add); };
const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const span = p => (mins(p.end) - mins(p.start) + 1440) % 1440; // also right for a game past midnight

// Where we are now: before a playing day ("ask"), or in it ("play", from 45 minutes before the start).
export function moment(plan, now = new Date()) {
  if (!plan) return { phase: 'play', day: keyOf(now), left: null, wait: 0 };
  for (let i = -1; i < 9; i++) {
    const d = plus(now, i); if (!plan.days.includes(d.getDay())) continue;
    const day = keyOf(d), from = at(day, plan.start), to = new Date(+from + span(plan) * 6e4); if (now >= to) continue;
    return { phase: now >= +from - 45 * 6e4 ? 'play' : 'ask', day, left: Math.ceil((to - Math.max(now, from)) / 6e4), wait: Math.max(0, Math.ceil((from - now) / 6e4)) };
  }
}
export const nextDays = (plan, now, n) => { const o = []; for (let i = 0; i < 60 && o.length < n; i++) { const d = plus(now, i); if (plan.days.includes(d.getDay()) && at(keyOf(d), plan.start) > now) o.push(keyOf(d)); } return o; };

// Points for the next game that still fit. Rough guides: 21 points about 14 minutes, 15 about 10, 11 about 7.
export const fitTarget = (target, left) => left === null || left === undefined ? target : left >= 14 ? target : left >= 10 ? Math.min(target, 15) : 11;

const avg = (ids, r) => ids.reduce((n, i) => n + (r[i] ?? 1000), 0) / ids.length;
const won = m => m.games.filter(g => g.a > g.b).length * 2 > m.games.length ? m.a : m.b;
// here: {id: time of arrival}. games: today's matches, oldest first. r: ratings.
export function nextGame({ here, games, r = {}, rot = 'fair' }) {
  const ids = Object.keys(here), last = {}, n = {}, pair = {}, k = t => [...t].sort().join('|');
  for (const m of games) { for (const i of [...m.a, ...m.b]) { last[i] = m.ts; n[i] = (n[i] || 0) + 1; } for (const t of [m.a, m.b]) if (t.length === 2) pair[k(t)] = (pair[k(t)] || 0) + 1; }
  // Longest wait first, then fewest games today, then who came first.
  const line = ids.sort((x, y) => (last[x] ?? here[x]) - (last[y] ?? here[y]) || (n[x] || 0) - (n[y] || 0) || here[x] - here[y] || (x < y ? -1 : 1));
  if (line.length < 2) return null;
  const done = (a, b) => { const wait = line.filter(i => !a.includes(i) && !b.includes(i)); return { a, b, wait, keeper: wait.at(-1) ?? null }; };
  if (line.length < 4) return done([line[0]], [line[1]]);
  if (rot === 'win' && games.length) {
    const g = games.at(-1), w = won(g); let run = 0; for (let i = games.length - 1; i >= 0 && k(won(games[i])) === k(w); i--) run++;
    if (w.length === 2 && run < 3 && w.every(i => i in here)) return done(w, line.filter(i => !w.includes(i)).slice(0, 2));
  }
  const [p, q, s, t] = line, best = [[[p, q], [s, t]], [[p, s], [q, t]], [[p, t], [q, s]]].map(x => [x, Math.abs(avg(x[0], r) - avg(x[1], r)) + 60 * ((pair[k(x[0])] || 0) + (pair[k(x[1])] || 0))]).sort((x, y) => x[1] - y[1])[0][0];
  return done(...best);
}

// Attendance of one month. A person "came" when marked at the court or when they played a match.
// "Missed" counts only days when the group did play. Planned days when nobody played are "none".
export function attendance({ matches, att, plan, key, now = new Date(), ids }) {
  const came = {}, first = {}, add = (d, i) => { (came[d] ??= new Set()).add(i); if (!first[i] || d < first[i]) first[i] = d; };
  for (const m of matches) { const d = keyOf(new Date(m.ts)); for (const i of [...m.a, ...m.b]) add(d, i); }
  for (const d in att) for (const i in att[d]) if (att[d][i]?.h) add(d, i);
  const all = Object.keys(came).sort(), start = all[0], [y, mo] = key.split('-').map(Number), tod = keyOf(now), dates = [];
  for (let n = 1; n <= new Date(y, mo, 0).getDate(); n++) {
    const d = `${key}-${pad(n)}`, on = !!plan?.days.includes(new Date(y, mo - 1, n).getDay()), over = d < tod || (d === tod && plan && now >= +at(d, plan.start) + span(plan) * 6e4);
    dates.push({ d, n, s: came[d] ? 'play' : !over ? (d === tod ? 'today' : 'next') : on && start && d > start ? 'none' : 'off' });
  }
  const by = {}; for (const i of ids) { const c = dates.filter(x => came[x.d]?.has(i)).map(x => x.d), m = dates.filter(x => x.s === 'play' && !came[x.d].has(i) && x.d >= (first[i] ?? start) && (x.d < tod || dates.find(q => q.d === tod && plan && now >= +at(tod, plan.start) + span(plan) * 6e4))).map(x => x.d); by[i] = { came: c, missed: m }; }
  return { dates, by, came, played: dates.filter(x => x.s === 'play').length, none: dates.filter(x => x.s === 'none').length };
}
