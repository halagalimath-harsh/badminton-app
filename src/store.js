import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ratings, table, split } from './rules';
import { N_COLORS } from './theme';

const pad = n => String(n).padStart(2, '0');
export const dayOf = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const today = () => dayOf(Date.now());
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const niceDay = k => {
  if (k === today()) return 'Today';
  const y = new Date(); y.setDate(y.getDate() - 1);
  if (k === dayOf(y)) return 'Yesterday';
  const [a, b, c] = k.split('-').map(Number), d = new Date(a, b - 1, c);
  return `${DAYS[d.getDay()].slice(0, 3)} ${c} ${MON[b - 1]}${a === new Date().getFullYear() ? '' : ' ' + a}`;
};
export const longToday = () => { const d = new Date(); return `${DAYS[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}`; };
export const plural = (n, w, q = w + 's') => `${n} ${n === 1 ? w : q}`;

export const RANGES = [['today', 'Today'], ['week', '7 days'], ['month', '30 days'], ['all', 'All time']];
export function inRange(ms, r) {
  if (r === 'all') return ms;
  const d = new Date(); d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - (r === 'today' ? 0 : r === 'week' ? 6 : 29));
  return ms.filter(m => m.ts >= +d);
}

const EMPTY = { players: {}, matches: [], live: null, demo: false, set: { dbl: true, target: 21, best: 1, voice: true, track: true, range: 'today', sel: [], away: { day: '', ids: [] } } };
const CORE = 'badminton:core', MONTH = 'badminton:m:';
const months = ms => { const o = {}; for (const m of ms) (o[dayOf(m.ts).slice(0, 7)] ??= []).push(m); return o; };

// Matches are saved one key per month, so years of play stay fast to save and load.
async function load() {
  const keys = (await AsyncStorage.getAllKeys()).filter(k => k.startsWith('badminton:'));
  const got = Object.fromEntries((await AsyncStorage.multiGet(keys)).map(([k, v]) => [k, JSON.parse(v)]));
  const core = got[CORE] ?? {};
  const matches = Object.keys(got).filter(k => k.startsWith(MONTH)).flatMap(k => got[k]).sort((a, b) => a.ts - b.ts);
  return { ...EMPTY, ...core, set: { ...EMPTY.set, ...core.set }, matches };
}
async function save(prev, next) {
  const { matches, ...core } = next;
  if (matches !== prev.matches) {
    const a = months(prev.matches), b = months(matches);
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const x = a[k], y = b[k];
      if (!y) await AsyncStorage.removeItem(MONTH + k);
      else if (!x || x.length !== y.length || x.some((m, i) => m !== y[i])) await AsyncStorage.setItem(MONTH + k, JSON.stringify(y));
    }
  }
  await AsyncStorage.setItem(CORE, JSON.stringify(core));
}

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }) {
  const [S, setS] = useState(null), [msg, setMsg] = useState(null), [err, setErr] = useState('');
  const ref = useRef(null), q = useRef(Promise.resolve()), t = useRef();
  useEffect(() => {
    load().then(s => { ref.current = s; setS(s); }).catch(() => Platform.OS === 'web' ? (ref.current = EMPTY, setS(EMPTY)) : setErr('Your saved matches could not be opened. Close the app fully and open it again. Nothing has been deleted.'));
  }, []);
  const change = f => {
    const prev = ref.current, next = { ...prev, ...f(prev) };
    ref.current = next; setS(next);
    q.current = q.current.then(() => save(prev, next)).catch(() => toast('Could not save. Check that your phone has free space.'));
  };
  const toast = (text, undo) => { clearTimeout(t.current); setMsg({ text, undo }); t.current = setTimeout(() => setMsg(null), undo ? 7000 : 3000); };
  const v = useMemo(() => {
    if (!S) return { S, err };
    const name = i => S.players[i]?.name ?? 'Unknown', R = ratings(S.matches);
    return {
      S, R, msg, err, change, toast, closeToast: () => setMsg(null), name,
      team: ids => ids.map(name).join(' & '),
      active: Object.entries(S.players).filter(([, p]) => !p.off).map(([id, p]) => ({ id, ...p })).sort((a, b) => a.name.localeCompare(b.name)),
      away: S.set.away.day === today() ? S.set.away.ids : [],
      setting: o => change(s => ({ set: { ...s.set, ...o } })),
      putPlayer: (id, p) => change(s => ({ players: { ...s.players, [id]: p } })),
      putMatch: m => change(s => ({ matches: [...s.matches.filter(x => x.id !== m.id), m].sort((a, b) => a.ts - b.ts) })),
      delMatch: id => change(s => ({ matches: s.matches.filter(x => x.id !== id) })),
      setLive: live => change(() => ({ live })),
    };
  }, [S, msg, err]);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}

export function addNames(st, text) {
  const have = new Set(Object.values(st.S.players).map(p => p.name.toLowerCase())), add = {}, skip = [];
  let n = Object.keys(st.S.players).length;
  for (const x of text.split(/[,\n]/).map(s => s.trim().slice(0, 18)).filter(Boolean)) {
    if (have.has(x.toLowerCase())) { skip.push(x); continue; }
    have.add(x.toLowerCase()); add[uid()] = { name: x, c: n++ % N_COLORS };
  }
  const k = Object.keys(add).length;
  if (k) st.change(s => ({ players: { ...s.players, ...add } }));
  st.toast(skip.length ? `${skip.join(', ')} already in the list` : k ? `${plural(k, 'player')} added` : 'Type a name first');
  return k;
}

// Fewest matches today first, then whoever has waited longest, split into the most even teams.
export function suggest(st, n) {
  const T = Object.fromEntries(table(inRange(st.S.matches, 'today')).map(x => [x.id, x.n])), last = {};
  st.S.matches.forEach(m => [...m.a, ...m.b].forEach(i => { last[i] = m.ts; }));
  const pool = st.active.map(p => p.id).filter(i => !st.away.includes(i));
  if (pool.length < n) return null;
  pool.sort((x, y) => (T[x] ?? 0) - (T[y] ?? 0) || (last[x] ?? 0) - (last[y] ?? 0));
  return split(pool.slice(0, n), st.R.r).flat();
}

export function demoData() {
  const names = ['Arjun', 'Priya', 'Karthik', 'Sneha', 'Rahul', 'Divya'], P = {}, ids = names.map((n, i) => { P['demo' + i] = { name: n, c: i }; return 'demo' + i; });
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, power = [.62, .55, .52, .47, .45, .4], ms = [];
  for (let d = 6; d >= 0; d--) for (let k = 0; k < 5; k++) {
    const s = [...ids].sort(() => rnd() - .5).slice(0, 4), a = s.slice(0, 2), b = s.slice(2), pw = t => t.reduce((n, i) => n + power[ids.indexOf(i)], 0), p = pw(a) / (pw(a) + pw(b));
    let x = 0, y = 0, log = '';
    while (!((x >= 21 || y >= 21) && Math.abs(x - y) >= 2) && x < 30 && y < 30) { if (rnd() < p) { x++; log += 'A'; } else { y++; log += 'B'; } }
    const t = new Date(); t.setDate(t.getDate() - d); t.setHours(0, 0, 0, 0);
    ms.push({ id: `d${d}${k}`, ts: +t + (d ? 19 * 36e5 : 0) + k * 6e4, a, b, target: 21, games: [{ a: x, b: y, log, sh: [...log].map((c, q) => '12e1-2e12'[(q * 7 + d + k * 3) % 9]).join('') }] });
  }
  return { players: P, matches: ms, demo: true, live: null };
}
export const clearAll = st => st.change(s => ({ ...EMPTY, set: { ...EMPTY.set, voice: s.set.voice } }));
