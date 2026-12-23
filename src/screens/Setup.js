import React, { useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '../theme';
import { Icon } from '../art';
import { Avatar, Bg, Btn, H, Head, Seg, Sheet, T, Tap, st } from '../ui';
import { dayOf, inRange, niceDay, today, uid, useStore } from '../store';
import Score from './Score';
import { burst, cheer } from '../motion';
import { moment, nextGame } from '../plan';
import { avg, table, winChance } from '../rules';

export default function Setup({ go, past }) {
  const X = useStore(), { S, R } = X, i = useSafeAreaInsets(), low = useWindowDimensions().height < 700, { dbl, best } = S.set, target = 21, n = dbl ? 4 : 2, h = n / 2;
  const sel = [...Array(n)].map((_, k) => { const id = S.set.sel[k]; return id && S.players[id] && !S.players[id].off ? id : null; });
  const full = sel.every(Boolean), A = sel.slice(0, h), B = sel.slice(h), [q, setQ] = useState(false), [opt, setOpt] = useState(false), [ago, setAgo] = useState(0);
  const played = Object.fromEntries(table(inRange(S.matches, 'today')).map(x => [x.id, x.n])), put = s => X.setting({ sel: s });
  const pick = id => { const s = [...sel], k = s.indexOf(id); if (k >= 0) s[k] = null; else { const e = s.indexOf(null); if (e < 0) return X.toast('The court is full. First tap a player on it to take them out.'); s[e] = id; } put(s); };
  const pa = full && S.matches.length ? Math.round(100 * winChance(avg(A, R.r), avg(B, R.r))) : null;
  const start = () => { if (S.live) { X.toast('A game is already on in this group.'); return go('live'); } X.setLive({ id: uid(), start: Date.now(), a: A, b: B, target, best, first: 'A', games: [''] }); X.setting({ sel: [] }); burst('Play!'); go(best === 3 ? 'live' : 'home'); };
  const day = [moment(X.plan).day, today()].find(d => Object.keys(X.hereAt(d)).length) ?? today(), here = X.hereAt(day), some = Object.keys(here).length > 1, [all, setAll] = useState(!some), list = X.active.filter(p => all || here[p.id] || sel.includes(p.id));
  const mix = () => { if (full && !dbl) return put([sel[1], sel[0]]); if (full) { const [p, q, s, t] = sel; return put([p, s, t, q]); } const g = nextGame({ here: some ? here : Object.fromEntries(X.active.map((p, k) => [p.id, k])), games: inRange(S.matches, 'today'), r: R.r, rot: X.plan?.rot }); g && g.a.length === h ? put([...g.a, ...g.b]) : X.toast(`Tap ${n} players to begin.`); };
  const ts = () => { if (!ago) return Date.now(); const d = new Date(), t = X.plan ? X.plan.start : '20:00'; return +new Date(d.getFullYear(), d.getMonth(), d.getDate() - ago, +t.slice(0, 2), +t.slice(3) + 1) + Date.now() % 3e6; };
  const saveQ = (a, b) => { const win = a > b ? 'A' : 'B'; if (!ago) X.cameMany(day, sel); X.putMatch({ id: uid(), ts: ts(), a: A, b: B, target, games: [{ a, b }] }); put([]); setQ(false); X.toast(past ? 'Score saved. Add another, or go back' : 'Score saved'); if (!past) { cheer({ ids: win === 'A' ? A : B, side: win, score: a + b === 1 ? '' : a > b ? `${a}–${b}` : `${b}–${a}` }); go('home'); } };
  const side = (s, off) => <View style={{ flexDirection: 'row', backgroundColor: C[s][1], borderRadius: 26 }}>
    {(s === 'A' ? [...Array(h).keys()].reverse() : [...Array(h).keys()]).map((j, k) => { const id = sel[off + j]; return <Tap key={j} outer={{ flex: 1, borderLeftWidth: k ? 2 : 0, borderColor: '#ffffff80' }} disabled={!id} onPress={() => pick(id)} label={id ? 'Remove ' + X.name(id) : 'Empty place'} style={{ height: low ? 92 : 112, alignItems: 'center', justifyContent: 'center', gap: 4, opacity: 1 }}>
      {id ? <><Avatar p={S.players[id]} size={low ? 42 : 52} ring="#fff" /><T s={17} f={F.bold} c="#fff" numberOfLines={1}>{X.name(id)}</T></> : <><View style={{ width: 46, height: 46, borderRadius: 23, borderWidth: 2, borderStyle: 'dashed', borderColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icon n="plus" color="#fff" /></View><T s={15} f={F.bold} c="#fff">Tap a name</T></>}</Tap>; })}</View>;
  const sum = `${dbl ? 'Doubles, 2 against 2' : 'Singles, 1 against 1'}${best === 3 ? ', best of 3 games' : ''}`;
  return <Bg><View style={{ width: '100%', maxWidth: 640, alignSelf: 'center' }}><Head title={past ? 'Add a score' : 'Change players'} onBack={() => go('home')} /></View>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, gap: 20, paddingBottom: 24, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
      {past && <View style={{ gap: 8 }}><T f={F.bold}>When did you play?</T><ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>{[...Array(14).keys()].map(k => { const d = new Date(); d.setDate(d.getDate() - k); return <Tap key={k} testID={'ago' + k} selected={k === ago} onPress={() => setAgo(k)} style={{ minHeight: 46, paddingHorizontal: 16, borderRadius: 23, justifyContent: 'center', backgroundColor: k === ago ? C.ink : C.soft }}><T s={15} f={F.bold} c={k === ago ? '#fff' : C.ink}>{niceDay(dayOf(d))}</T></Tap>; })}</ScrollView></View>}
      <View style={{ gap: 8 }}>{side('B', h)}{side('A', 0)}</View>
      {pa !== null && <View style={{ gap: 6 }}><View style={{ flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', gap: 2 }}><View style={{ flex: pa, backgroundColor: C.A[1] }} /><View style={{ flex: 100 - pa, backgroundColor: C.B[1] }} /></View>
        <View style={[st.row, { justifyContent: 'space-between' }]}><T s={15} f={F.bold} c={C.A[1]}>{pa}%</T><T s={15} c={C.mut}>{Math.abs(pa - 50) < 6 ? 'Equal teams' : 'Chance to win'}</T><T s={15} f={F.bold} c={C.B[1]}>{100 - pa}%</T></View></View>}
      <Btn icon="shuffle" title={full ? 'Mix the teams' : 'Choose for us'} onPress={mix} testID="auto" />
      <View style={{ gap: 20 }}><H right={some && <Tap onPress={() => setAll(!all)} style={{ padding: 10, marginRight: -10 }}><T f={F.bold} c={C.coral}>{all ? 'Only who came' : 'Show everyone'}</T></Tap>}>Players</H>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{list.map(p => { const k = sel.indexOf(p.id), s = k < 0 ? null : k < h ? 'A' : 'B'; return <Tap key={p.id} testID="chip" selected={!!s} onPress={() => pick(p.id)} label={`${p.name}, ${played[p.id] ?? 0} played today`} style={[st.row, { gap: 8, borderRadius: 30, padding: 5, paddingRight: 15, backgroundColor: s ? C[s][1] : C.soft }]}>
          <Avatar p={p} size={40} ring={s ? '#fff' : undefined} /><View><T s={16} f={F.bold} c={s ? '#fff' : C.ink}>{p.name}</T><T s={13} c={s ? '#fff' : C.mut}>{`${played[p.id] ?? 0} ${played[p.id] === 1 ? 'game' : 'games'} today`}</T></View></Tap>; })}</View>
        {X.active.length < n && <Btn icon="plus" title="Add more players" onPress={() => go('group')} />}</View>
      <Tap onPress={() => setOpt(true)} testID="opts" style={[st.row, { backgroundColor: C.soft, borderRadius: 20, padding: 16, gap: 12 }]}><View style={{ flex: 1 }}><T f={F.bold}>Game type</T><T s={15} c={C.mut}>{sum}</T></View><T f={F.bold} c={C.coral}>Change</T></Tap>
    </ScrollView>
    <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: i.bottom + 14, width: '100%', maxWidth: 640, alignSelf: 'center', borderTopWidth: 1, borderColor: C.line }}>{!full ? <Btn kind="go" title={`Choose ${sel.filter(x => !x).length} more`} disabled testID="start" /> : <View style={{ flexDirection: 'row', gap: 10 }}>{!past && <Btn kind="go" outer={{ flex: 1.3 }} icon="play" title="Start game" onPress={start} testID="start" />}<Btn kind={past ? 'go' : 'soft'} outer={{ flex: 1 }} title="Write score" onPress={() => setQ(true)} testID="quick" /></View>}</View>
    <Sheet open={opt} onClose={() => setOpt(false)}><T s={30} f={F.head}>Game type</T>{[['Players', [[true, 'Doubles'], [false, 'Singles']], dbl, v => X.setting({ dbl: v, sel: v ? [sel[0], null, sel[1], null] : [sel[0], sel[2]] })], ['Games', [[1, 'One game'], [3, 'Best of 3']], best, v => X.setting({ best: v })], ...(dbl ? [['When counting points, ask who hit the winning shot', [['ask', 'Ask'], ['no', 'Don’t ask']], S.set.shots ? 'ask' : 'no', v => X.setting({ shots: v === 'ask' })]] : [])].map(([l, o, v, f]) => <View key={l} style={{ gap: 6 }}><T s={15} f={F.bold}>{l}</T><Seg opts={o} value={v} onChange={x => x !== v && f(x)} /></View>)}<Btn kind="go" title="Done" onPress={() => setOpt(false)} testID="optdone" /></Sheet>
    <Sheet open={q} onClose={() => setQ(false)}>{full && <Score a={A} b={B} target={target} quick onSave={saveQ} />}</Sheet>
  </Bg>;
}
