import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ratings } from './rules';
import { cleanPlan, keyOf, noTime } from './plan';
import { CUR } from './money';
import { N_COLORS } from './theme';
import { cleanAtt, cleanExtra, cleanLive, cleanMatch, cleanPlayer } from './clean';
import { sb, useCloud } from './cloud';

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

const EMPTY = { players: {}, matches: [], live: null, att: {}, extra: {}, set: { dbl: true, target: 21, best: 1, voice: true, shots: false, range: 'today', sel: [], wake: 30, wakeOn: true, wakeAll: true, askAt: '20:30', askOn: true, warm: '' } };
// This month's attendance, and the week before it, is kept on the phone.
const since = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), -7); };
const months = ms => { const o = {}; for (const m of ms) (o[dayOf(m.ts).slice(0, 7)] ??= []).push(m); return o; };
const byTime = ms => ms.sort((a, b) => a.ts - b.ts);

// Saved on the phone, under one prefix per group. Matches use one key per month, so years of play stay fast.
const box = gid => gid ? `group:${gid}:` : 'badminton:';
async function load(P) {
  const keys = (await AsyncStorage.getAllKeys()).filter(k => k.startsWith(P));
  const got = Object.fromEntries((await AsyncStorage.multiGet(keys)).map(([k, v]) => [k.slice(P.length), JSON.parse(v)]));
  const core = got.core ?? {};
  if (core.demo) { await AsyncStorage.multiRemove(keys); return { s: EMPTY, out: {}, cur: null }; } // sample data of the first version
  const matches = byTime(Object.keys(got).filter(k => k.startsWith('m:')).flatMap(k => got[k]));
  const y = since(); // older days of attendance stay online only
  const att = Object.fromEntries(Object.entries(core.att ?? {}).filter(([d]) => P === box(null) || d >= keyOf(y)));
  return { s: { ...EMPTY, ...core, att, set: { ...EMPTY.set, ...core.set }, matches }, out: got.out ?? {}, cur: got.cur ?? null };
}
async function save(P, prev, next) {
  const { matches, ...core } = next;
  if (matches !== prev.matches) {
    const a = months(prev.matches), b = months(matches);
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const x = a[k], y = b[k];
      if (!y) await AsyncStorage.removeItem(P + 'm:' + k);
      else if (!x || x.length !== y.length || x.some((m, i) => m !== y[i])) await AsyncStorage.setItem(P + 'm:' + k, JSON.stringify(y));
    }
  }
  await AsyncStorage.setItem(P + 'core', JSON.stringify(core));
}
export const localData = async () => { try { return (await load(box(null))).s; } catch { return EMPTY; } };

// What changed, as rows to send: p:<player>, m:<match>, live.
function changes(prev, next) {
  const o = {};
  if (prev.players !== next.players) for (const k in next.players) if (prev.players[k] !== next.players[k]) o['p:' + k] = next.players[k];
  if (prev.matches !== next.matches) {
    const a = new Map(prev.matches.map(m => [m.id, m]));
    for (const m of next.matches) { if (a.get(m.id) !== m) o['m:' + m.id] = m; a.delete(m.id); }
    for (const [id, m] of a) o['m:' + id] = { ...m, gone: true };
  }
  if (prev.live !== next.live) o.live = next.live;
  if (prev.extra !== next.extra) { for (const k in next.extra) if (prev.extra[k] !== next.extra[k]) o['x:' + k] = next.extra[k]; for (const k in prev.extra) if (!(k in next.extra)) o['x:' + k] = { ...prev.extra[k], gone: true }; }
  if (prev.att !== next.att) for (const d in next.att) for (const i in next.att[d]) if (prev.att[d]?.[i] !== next.att[d][i]) o[`a:${d}:${i}`] = next.att[d][i];
  return o;
}

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ gid = null, children }) {
  const { user, group, refresh } = useCloud(), P = box(gid);
  const [S, setS] = useState(null), [msg, setMsg] = useState(null), [err, setErr] = useState(''), [net, setNet] = useState('ok'), [fresh, setFresh] = useState(false);
  const ref = useRef(null), q = useRef(Promise.resolve()), t = useRef(), out = useRef({}), cur = useRef(null), busy = useRef(false), dead = useRef(false), cloud = useRef({});
  const toast = (text, undo) => { clearTimeout(t.current); setMsg({ text, undo }); t.current = setTimeout(() => setMsg(null), undo ? 7000 : 3000); };
  const keep = (prev, next) => {
    ref.current = next; if (!dead.current) setS(next);
    const o = JSON.stringify(out.current), c = JSON.stringify(cur.current);
    q.current = q.current.then(async () => { if (gid) await AsyncStorage.setItem(P + 'out', o); await save(P, prev, next); if (gid) await AsyncStorage.setItem(P + 'cur', c); }).catch(() => toast('Could not save. Check that your phone has free space.'));
  };
  const change = f => {
    const prev = ref.current, next = { ...prev, ...f(prev) };
    if (gid) out.current = { ...out.current, ...changes(prev, next) };
    keep(prev, next); cloud.current.push?.();
  };

  useEffect(() => {
    dead.current = false;
    load(P).then(x => { if (dead.current) return; out.current = x.out; cur.current = x.cur; ref.current = x.s; setS(x.s); if (gid && sb) start(); })
      .catch(() => Platform.OS === 'web' ? (ref.current = EMPTY, setS(EMPTY), gid && sb && start()) : setErr('Your saved matches could not be opened. Close the app fully and open it again. Nothing has been deleted.'));
    let poll, retry, ch, app;
    // Rows from other phones. Anything still waiting to be sent from this phone wins until it is sent.
    const take = (players, matches, live, att = [], extra = []) => {
      const prev = ref.current, next = { ...prev }, wait = out.current;
      const ps = players.filter(r => !(('p:' + r.id) in wait)).map(r => [r.id, cleanPlayer(r.data)]).filter(([i, p]) => p && JSON.stringify(p) !== JSON.stringify(prev.players[i]));
      if (ps.length) next.players = { ...prev.players, ...Object.fromEntries(ps) };
      const ms = matches.filter(r => !(('m:' + r.id) in wait));
      if (ms.length) {
        const map = new Map(prev.matches.map(m => [m.id, m])); let hit = false;
        for (const r of ms) { const m = r.deleted ? null : cleanMatch({ ...r.data, id: r.id }), old = map.get(r.id); if (!m) hit = map.delete(r.id) || hit; else if (JSON.stringify(m) !== JSON.stringify(old)) { map.set(r.id, m); hit = true; } }
        if (hit) next.matches = byTime([...map.values()]);
      }
      if (live && !('live' in wait)) { const L = cleanLive(live.data); if (JSON.stringify(L) !== JSON.stringify(prev.live)) next.live = L; }
      const as = att.filter(x => !((`a:${x.day}:${x.player_id}`) in wait)).map(x => [x.day, x.player_id, cleanAtt(x)]).filter(([d, i, x]) => JSON.stringify(x) !== JSON.stringify(prev.att[d]?.[i]));
      if (as.length) { next.att = { ...prev.att }; for (const [d, i, x] of as) next.att[d] = { ...next.att[d], [i]: x }; }
      const xs = extra.filter(x => !(('x:' + x.id) in wait)).map(x => [x.id, x.deleted ? null : (q => q && x.by_user ? { ...q, u: x.by_user } : q)(cleanExtra(x.data))]).filter(([i, x]) => JSON.stringify(x ?? undefined) !== JSON.stringify(prev.extra[i]));
      if (xs.length) { next.extra = { ...prev.extra }; for (const [i, x] of xs) if (x) next.extra[i] = x; else delete next.extra[i]; }
      if (next.extra !== prev.extra || next.att !== prev.att || next.players !== prev.players || next.matches !== prev.matches || next.live !== prev.live) keep(prev, next);
    };
    const pull = async () => {
      const g = x => sb.from(x).select(x === 'live' ? 'data' : x === 'players' ? 'id,data' : 'id,data,deleted,updated_at').eq('group_id', gid);
      const y = since();
      const [p, l, w] = await Promise.all([g('players'), g('live').maybeSingle(), sb.from('attendance').select('*').eq('group_id', gid).gte('day', keyOf(y)).order('day', { ascending: false }).limit(1000)]); if (p.error || l.error || w.error) throw p.error || l.error || w.error;
      let from = cur.current ? new Date(+new Date(cur.current) - 120000).toISOString() : '1970-01-01T00:00:00Z', all = [];
      for (let i = 0; ; i += 1000) { const r = await g('matches').gte('updated_at', from).order('updated_at').order('id').range(i, i + 999); if (r.error) throw r.error; all = all.concat(r.data); if (r.data.length < 1000) break; }
      let ex = []; for (let i = 0; ; i += 1000) { const r = await sb.from('extras').select('id,data,deleted,by_user').eq('group_id', gid).order('id').range(i, i + 999); if (r.error) throw r.error; ex = ex.concat(r.data); if (r.data.length < 1000) break; }
      if (dead.current) return;
      // Nothing comes back for someone who was taken out of the group.
      if (!p.data.length && Object.keys(ref.current.players).length && !Object.keys(out.current).length) refresh?.();
      if (all.length) cur.current = all[all.length - 1].updated_at;
      take(p.data, all, l.data ?? { data: null }, w.data, ex); setFresh(true);
    };
    const push = async () => {
      if (busy.current || dead.current) return; busy.current = true; clearTimeout(retry);
      try {
        for (let ks; (ks = Object.keys(out.current)).length && !dead.current;) {
          setNet(n => n === 'off' ? n : 'busy');
          const kind = ks[0][0], batch = (kind === 'l' ? ks.slice(0, 1) : ks.filter(k => k[0] === kind).slice(0, 200)).map(k => [k, out.current[k]]);
          const rows = batch.map(([k, x]) => { if (kind === 'l') return { group_id: gid, data: x }; if (kind === 'x') { const { gone, ...data } = x; return { group_id: gid, id: k.slice(2), data, deleted: !!gone }; } if (kind === 'a') return { group_id: gid, day: k.slice(2, 12), player_id: k.slice(13), coming: x.c, here_at: x.h ? new Date(x.h).toISOString() : null, late: x.l ?? null }; const id = k.slice(2); if (kind === 'p') return { group_id: gid, id, data: x }; const { gone, ...data } = x; return { group_id: gid, id, data, deleted: !!gone }; });
          const save = r => sb.from(kind === 'l' ? 'live' : kind === 'a' ? 'attendance' : kind === 'x' ? 'extras' : kind === 'p' ? 'players' : 'matches').upsert(r);
          let { error } = await save(rows); if (kind === 'a' && error?.code === 'PGRST204') ({ error } = await save(rows.map(({ late, ...r }) => r))); // a database without the newest update
          if (error) throw error;
          const left = { ...out.current }; for (const [k, x] of batch) if (left[k] === x) delete left[k]; out.current = left;
          const o = JSON.stringify(left); q.current = q.current.then(() => AsyncStorage.setItem(P + 'out', o)).catch(() => {});
        }
        setNet('ok');
      } catch (e) {
        const lost = e?.code === '42501';
        setNet(lost ? 'lost' : 'off'); if (lost) refresh?.(); if (!lost) retry = setTimeout(push, 6000);
      } finally { busy.current = false; }
    };
    let last = 0;
    const sync = async () => { last = Date.now(); try { await push(); await pull(); setNet(n => n === 'lost' || Object.keys(out.current).length ? n : 'ok'); } catch { setNet('off'); } };
    const start = () => {
      cloud.current = { push, sync }; sync();
      let joined = false;
      const on = (tb, f) => ({ event: '*', schema: 'public', table: tb, filter: `group_id=eq.${gid}` });
      ch = sb.channel('group-' + gid)
        .on('postgres_changes', on('players'), x => x.new?.id && take([x.new], [], null))
        .on('postgres_changes', on('matches'), x => x.new?.id && take([], [x.new], null))
        .on('postgres_changes', on('attendance'), x => x.new?.player_id && take([], [], null, [x.new]))
        .on('postgres_changes', on('extras'), x => x.new?.id && take([], [], null, [], [x.new]))
        .on('postgres_changes', on('live'), x => x.new?.group_id && take([], [], x.new))
        .subscribe(s => { joined = s === 'SUBSCRIBED'; if (joined) sync(); });
      // Without the live connection, ask for news every few seconds while the app is open.
      poll = setInterval(() => { if (AppState.currentState !== 'background' && Date.now() - last > (joined ? 60000 : 5000)) sync(); }, 2500);
      app = AppState.addEventListener('change', s => { if (s === 'active') sync(); });
    };
    return () => { dead.current = true; clearInterval(poll); clearTimeout(retry); app?.remove(); if (ch) sb.removeChannel(ch); };
  }, []);

  const v = useMemo(() => {
    if (!S) return { S, err };
    const name = i => S.players[i]?.name ?? 'Unknown', R = ratings(S.matches);
    return {
      S, R, msg, err, net, fresh, gid, change, toast, closeToast: () => setMsg(null), name, sync: () => cloud.current.sync?.(), waiting: () => Object.keys(out.current).length,
      me: user ? Object.keys(S.players).find(i => S.players[i].u === user.id && !S.players[i].off) ?? null : null,
      team: ids => ids.map(name).join(' & '),
      active: Object.entries(S.players).filter(([, p]) => !p.off).map(([id, p]) => ({ id, ...p })).sort((a, b) => a.name.localeCompare(b.name)),
      conf: (gid ? group?.settings : S.set.plan) || {}, cur: CUR.includes((gid ? group?.settings : S.set.plan)?.cur) ? (gid ? group.settings : S.set.plan).cur : '₹',
      costs: Object.entries(S.extra).filter(([, x]) => x.k === 'cost').map(([id, x]) => ({ id, ...x })).sort((a, b) => b.ts - a.ts), cups: Object.entries(S.extra).filter(([, x]) => x.k === 'cup').map(([id, x]) => ({ id, ...x })).sort((a, b) => b.ts - a.ts),
      // What this person may change. The database has the same rules.
      owner: !gid || group?.owner === user?.id, code: group?.code, boss: Object.values(S.players).find(p => p.u && p.u === group?.owner && !p.off)?.name ?? 'the group owner',
      canMatch: m => !gid || group?.owner === user?.id || m.ts > Date.now() - 864e5, canDay: d => !gid || group?.owner === user?.id || d >= dayOf(Date.now() - 864e5), canExtra: x => !gid || group?.owner === user?.id || (!!x?.u && x.u === user?.id),
      putExtra: (id, x) => change(s => ({ extra: { ...s.extra, [id]: user && !x.u ? { ...x, u: user.id } : x } })), delExtra: id => change(s => { const { [id]: _, ...extra } = s.extra; return { extra }; }),
      plan: cleanPlan(gid ? group?.settings : S.set.plan), att: d => S.att[d] ?? {},
      mark: (d, i, o) => change(s => ({ att: { ...s.att, [d]: { ...s.att[d], [i]: { c: null, h: null, ...s.att[d]?.[i], ...o } } } })),
      cameMany: (d, ids) => change(s => ({ att: { ...s.att, [d]: { ...s.att[d], ...Object.fromEntries(ids.filter(i => !s.att[d]?.[i]?.h).map(i => [i, { c: null, ...s.att[d]?.[i], h: noTime(d) }])) } } })),
      hereAt: d => Object.fromEntries(Object.entries(S.att[d] ?? {}).filter(([i, x]) => x.h && S.players[i] && !S.players[i].off).map(([i, x]) => [i, x.h])),
      setting: o => change(s => ({ set: { ...s.set, ...o } })),
      putPlayer: (id, p) => change(s => ({ players: { ...s.players, [id]: p } })),
      putMatch: m => change(s => ({ matches: byTime([...s.matches.filter(x => x.id !== m.id), m]) })),
      delMatch: id => change(s => ({ matches: s.matches.filter(x => x.id !== id) })),
      setLive: live => change(() => ({ live })),
    };
  }, [S, msg, err, net, fresh, user, group]);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}

export function addNames(st, text, guest, day) {
  guest = guest || !st.owner; // members add guests, the owner adds regular players
  const have = new Set(Object.values(st.S.players).map(p => p.name.toLowerCase())), add = {}, skip = [], back = [];
  let n = Object.keys(st.S.players).length;
  for (const x of text.split(/[,\n]/).map(s => s.trim().slice(0, 18)).filter(Boolean)) {
    if (have.has(x.toLowerCase())) { if (guest) back.push(Object.keys(st.S.players).find(i => st.S.players[i].name.toLowerCase() === x.toLowerCase())); else skip.push(x); continue; }
    have.add(x.toLowerCase()); add[uid()] = { name: x, c: n++ % N_COLORS, off: false, ...(guest ? { g: true } : {}) };
  }
  const k = Object.keys(add).length;
  const ids = [...Object.keys(add), ...back].filter(Boolean);
  if (ids.length) st.change(s => ({ players: { ...s.players, ...add }, ...(day ? { att: { ...s.att, [day]: { ...s.att[day], ...Object.fromEntries(ids.map((i, q) => [i, { c: null, h: Date.now() + q }])) } } } : {}) }));
  st.toast(skip.length ? `${skip.join(', ')} already in the list` : k ? `${plural(k, 'player')} added` : 'Type a name first');
  return ids.length;
}
