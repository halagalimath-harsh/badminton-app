import React, { useEffect, useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '../theme';
import { Icon } from '../art';
import { Avatar, Bg, Btn, H, Head, Input, Seg, Sheet, T, Tap, st } from '../ui';
import { inRange, suggest, uid, useStore } from '../store';
import { avg, split, table, winChance } from '../rules';

export const parse = v => /^\d{1,2}$/.test(v.trim()) ? +v : null;
export const scoreError = (a, b) => a === null || b === null ? 'Enter both scores.' : a === b ? 'A game cannot end level. Check the scores.' : '';

export default function Setup({ go, pick: first }) {
  const X = useStore(), { S, R } = X, i = useSafeAreaInsets(), low = useWindowDimensions().height < 700, { dbl, target, best } = S.set, n = dbl ? 4 : 2, h = n / 2;
  const sel = [...Array(n)].map((_, k) => { const id = S.set.sel[k]; return id && S.players[id] && !S.players[id].off ? id : null; });
  const full = sel.every(Boolean), A = sel.slice(0, h), B = sel.slice(h), [q, setQ] = useState(false), [opt, setOpt] = useState(false), [qa, setA] = useState(''), [qb, setB] = useState(''), [er, setE] = useState('');
  const played = Object.fromEntries(table(inRange(S.matches, 'today')).map(x => [x.id, x.n])), put = s => X.setting({ sel: s });
  const pick = id => { const s = [...sel], k = s.indexOf(id); if (k >= 0) s[k] = null; else { const e = s.indexOf(null); if (e < 0) return X.toast('Court is full. Tap a player on it to remove them.'); s[e] = id; } put(s); };
  const pa = full && S.matches.length ? Math.round(100 * winChance(avg(A, R.r), avg(B, R.r))) : null;
  const start = () => { if (S.live) { X.toast('A match is already on in this group.'); return go('live'); } X.setLive({ id: uid(), start: Date.now(), a: A, b: B, target, best, first: 'A', games: [''] }); go('live'); };
  const auto = () => { const s = suggest(X, n); s ? put(s) : X.toast(`Mark at least ${n} players as here today.`); };
  useEffect(() => { if (first) { const s = suggest(X, n); if (s) put(s); } }, []);
  const saveQ = () => { const a = parse(qa), b = parse(qb), e = scoreError(a, b); setE(e); if (e) return; X.putMatch({ id: uid(), ts: Date.now(), a: A, b: B, target, games: [{ a, b }] }); put([]); setQ(false); setA(''); setB(''); X.toast('Match saved'); go('home'); };
  const side = (s, off) => <View style={{ flexDirection: 'row', backgroundColor: C[s][1], borderRadius: 26 }}>
    {(s === 'A' ? [...Array(h).keys()].reverse() : [...Array(h).keys()]).map((j, k) => { const id = sel[off + j]; return <Tap key={j} outer={{ flex: 1, borderLeftWidth: k ? 2 : 0, borderColor: '#ffffff80' }} disabled={!id} onPress={() => pick(id)} label={id ? 'Remove ' + X.name(id) : 'Empty place'} style={{ height: low ? 92 : 112, alignItems: 'center', justifyContent: 'center', gap: 4, opacity: 1 }}>
      {id ? <><Avatar p={S.players[id]} size={low ? 42 : 52} ring="#fff" /><T s={17} f={F.bold} c="#fff" numberOfLines={1}>{X.name(id)}</T></> : <><View style={{ width: 46, height: 46, borderRadius: 23, borderWidth: 2, borderStyle: 'dashed', borderColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icon n="plus" color="#fff" /></View><T s={15} f={F.bold} c="#fff">Pick a player</T></>}</Tap>; })}</View>;
  const sum = `${dbl ? 'Doubles' : 'Singles'}, ${target} points, ${best === 3 ? 'best of 3' : 'one game'}`;
  return <Bg><View style={{ width: '100%', maxWidth: 640, alignSelf: 'center' }}><Head title="New match" onBack={() => go('home')} /></View>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, gap: 20, paddingBottom: 24, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
      <View style={{ gap: 8 }}>{side('B', h)}{side('A', 0)}</View>
      {pa !== null && <View style={{ gap: 6 }}><View style={{ flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', gap: 2 }}><View style={{ flex: pa, backgroundColor: C.A[1] }} /><View style={{ flex: 100 - pa, backgroundColor: C.B[1] }} /></View>
        <View style={[st.row, { justifyContent: 'space-between' }]}><T s={15} f={F.bold} c={C.A[1]}>{pa}%</T><T s={15} c={C.mut}>{Math.abs(pa - 50) < 6 ? 'An even match' : 'Chance to win'}</T><T s={15} f={F.bold} c={C.B[1]}>{100 - pa}%</T></View></View>}
      <View style={{ flexDirection: 'row', gap: 10 }}><Btn outer={{ flex: 1 }} icon="shuffle" title="Pick for us" onPress={auto} testID="auto" /><Btn outer={{ flex: 1 }} icon="swap" title="Even teams" disabled={!full} onPress={() => put(split(sel, R.r).flat())} /></View>
      <View style={{ gap: 20 }}><H>Players</H>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{X.active.map(p => { const k = sel.indexOf(p.id), s = k < 0 ? null : k < h ? 'A' : 'B'; return <Tap key={p.id} testID="chip" selected={!!s} onPress={() => pick(p.id)} label={`${p.name}, ${played[p.id] ?? 0} played today`} style={[st.row, { gap: 8, borderRadius: 30, padding: 5, paddingRight: 15, backgroundColor: s ? C[s][1] : C.soft }]}>
          <Avatar p={p} size={40} ring={s ? '#fff' : undefined} /><View><T s={16} f={F.bold} c={s ? '#fff' : C.ink}>{p.name}</T><T s={13} c={s ? '#fff' : C.mut}>{X.away.includes(p.id) ? 'Away today' : `${played[p.id] ?? 0} played today`}</T></View></Tap>; })}</View>
        {X.active.length < n && <Btn icon="plus" title="Add more players" onPress={() => go('players')} />}</View>
      <Tap onPress={() => setOpt(true)} testID="opts" style={[st.row, { backgroundColor: C.soft, borderRadius: 20, padding: 16, gap: 12 }]}><View style={{ flex: 1 }}><T f={F.bold}>Match rules</T><T s={15} c={C.mut}>{sum}</T></View><T f={F.bold} c={C.coral}>Change</T></Tap>
      <Btn title="Already played? Enter the score" disabled={!full} onPress={() => setQ(true)} testID="quick" />
    </ScrollView>
    <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: i.bottom + 14, width: '100%', maxWidth: 640, alignSelf: 'center', borderTopWidth: 1, borderColor: C.line }}><Btn kind="go" title={full ? 'Start scoring' : `Pick ${sel.filter(x => !x).length} more`} disabled={!full} onPress={start} testID="start" /></View>
    <Sheet open={opt} onClose={() => setOpt(false)}><T s={30} f={F.head}>Match rules</T>{[['Players', [[true, 'Doubles'], [false, 'Singles']], dbl, v => X.setting({ dbl: v, sel: v ? [sel[0], null, sel[1], null] : [sel[0], sel[2]] })], ['Points in a game', [[11, '11'], [15, '15'], [21, '21']], target, v => X.setting({ target: v })], ['Games', [[1, 'One game'], [3, 'Best of 3']], best, v => X.setting({ best: v })], ...(dbl ? [['After each point, ask who hit the winning shot', [['ask', 'Ask'], ['no', 'Don’t ask']], S.set.track ? 'ask' : 'no', v => X.setting({ track: v === 'ask' })]] : [])].map(([l, o, v, f]) => <View key={l} style={{ gap: 6 }}><T s={15} f={F.bold}>{l}</T><Seg opts={o} value={v} onChange={x => x !== v && f(x)} /></View>)}<Btn kind="go" title="Done" onPress={() => setOpt(false)} testID="optdone" /></Sheet>
    <Sheet open={q} onClose={() => setQ(false)}><T s={30} f={F.head}>Final score</T><View style={{ flexDirection: 'row', gap: 12 }}>{[['A', A, qa, setA], ['B', B, qb, setB]].map(([s, ids, v, f]) => <View key={s} style={{ flex: 1, borderRadius: 24, padding: 14, gap: 10, backgroundColor: C[s][1] }}><T f={F.bold} c="#fff" numberOfLines={2} style={{ minHeight: 44 }}>{X.team(ids.filter(Boolean))}</T><Input testID={'q' + s} accessibilityLabel={X.team(ids.filter(Boolean)) + ' score'} value={v} onChangeText={f} keyboardType="number-pad" maxLength={2} style={{ fontFamily: F.num, fontSize: 44, textAlign: 'center' }} /></View>)}</View>
      {!!er && <T f={F.bold} c={C.coral} accessibilityLiveRegion="polite">{er}</T>}<Btn kind="go" title="Save match" onPress={saveQ} testID="qsave" /></Sheet>
  </Bg>;
}
