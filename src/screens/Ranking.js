import React, { useState } from 'react';
import { Share, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F } from '../theme';
import { Crown, Icon, Trophy } from '../art';
import { Avatar, Btn, Card, Page, Seg, T, Tap, st } from '../ui';
import { RANGES, dayOf, inRange, longToday, niceDay, plural, useStore } from '../store';
import { records, shots, table } from '../rules';

export default function Ranking({ who }) {
  const X = useStore(), { S, R, name, team } = X, r = S.set.range, ms = inRange(S.matches, r), tb = table(ms), rec = records(ms, t => niceDay(dayOf(t)), team), sh = shots(ms), [tab, setTab] = useState('rank'), pod = [tb[1], tb[0], tb[2]];
  const share = () => {
    if (!tb.length) return X.toast('No matches to share in this period.');
    const x = [`*Badminton, ${r === 'today' ? longToday() : RANGES.find(k => k[0] === r)[1].toLowerCase()}*`, `${plural(ms.length, 'match', 'matches')} played`, '', `Top performer: *${name(tb[0].id)}* (${tb[0].w} of ${tb[0].n} won)`, '', ...tb.map((t, i) => `${i + 1}. ${name(t.id)}: ${t.w} won, ${t.n - t.w} lost, ${t.pf} points`), '', ...[...rec.people.slice(1), ...rec.games.slice(0, 2)].map(q => `${q.t}: ${q.s}`), ...(r === 'today' ? ['', ...ms.map(m => `${team(m.a)}  ${m.games.map(g => `${g.a}–${g.b}`).join(', ')}  ${team(m.b)}`)] : [])].join('\n');
    Share.share({ message: x }).catch(() => X.toast('Sharing is not available here.'));
  };
  const MC = [C.silver, C.gold, C.bronze], H = [86, 122, 62], G = [['#c9dbe2', '#6f8f9c'], ['#ffe07a', '#e58a1c'], ['#f0b48a', '#a85f34']];
  return <Page title={tab === 'rank' ? 'Ranking' : 'Records'} right={<Btn icon="share" title="Share" onPress={share} />}>
    <Seg opts={[['rank', 'Ranking'], ['rec', 'Records']]} value={tab} onChange={setTab} />
    <Seg opts={RANGES} value={r} onChange={v => X.setting({ range: v })} />
    {!tb.length ? <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 34 }}><Trophy size={96} /><T s={28} f={F.head} a="center">The top spot is open</T><T c={C.mut} a="center">Save a match in this period to see the ranking.</T></Card> : tab === 'rec' ? <Records rec={rec} /> : <>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingTop: 8 }}>{pod.map((x, k) => <View key={k} style={{ flex: 1 }}>{x && <Tap onPress={() => who(x.id)} testID="pod" style={{ alignItems: 'center', gap: 5 }}>
        {k === 1 && <Crown size={44} />}<Avatar p={S.players[x.id]} size={k === 1 ? 84 : 64} ring={MC[k]} /><T f={F.bold} s={17} numberOfLines={1}>{name(x.id)}</T>
        <LinearGradient colors={G[k]} style={{ alignSelf: 'stretch', height: H[k] + 24, borderTopLeftRadius: 16, borderTopRightRadius: 16, alignItems: 'center', paddingTop: 6 }}><T s={44} f={F.num} c={C.dark}>{[2, 1, 3][k]}</T><T s={15} f={F.bold} c={C.dark}>{x.w} won</T></LinearGradient></Tap>}</View>)}</View>
      <Card style={{ paddingVertical: 4, marginTop: -18 }}>{tb.map((x, k) => { const d = x.pf - x.pa; return <Tap key={x.id} testID="rk" onPress={() => who(x.id)} scale={.98} style={{ paddingVertical: 12, gap: 8, borderTopWidth: k ? 1 : 0, borderColor: '#ffffff1c' }}>
        <View style={[st.row, { gap: 12 }]}><T s={26} f={F.num} c={k < 3 ? [C.gold, C.silver, C.bronze][k] : C.mut} style={{ width: 24 }}>{k + 1}</T><Avatar p={S.players[x.id]} size={42} /><View style={{ flex: 1 }}><T s={18} f={F.bold} numberOfLines={1}>{name(x.id)}</T><T s={14} c={C.mut}>{sh[x.id] ? `${sh[x.id]} winning shots, ` : ''}points {d < 0 ? '−' : '+'}{Math.abs(d)}</T></View><View style={{ alignItems: 'flex-end' }}><T s={26} f={F.num}>{x.w}/{x.n}</T><T s={14} c={C.mut}>{Math.round(100 * x.w / x.n)}% won</T></View></View>
        <View style={{ height: 7, borderRadius: 4, backgroundColor: '#02151988', marginLeft: 36, overflow: 'hidden' }}><LinearGradient colors={['#ffe07a', C.goldD]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 7, borderRadius: 4, width: `${100 * x.w / x.n}%` }} /></View></Tap>; })}</Card>
      <Card style={{ gap: 6 }}><T f={F.bold}>How the ranking works</T><T s={15} c={C.mut}>The player with the most wins is first. If wins are equal, the better win rate is first, then the better points difference.</T><T s={15} c={C.mut}>In doubles both partners always get the same win and the same points. It does not matter who served.</T></Card></>}
  </Page>;
}

function Records({ rec }) {
  const { S } = useStore();
  return [['Players', rec.people], ['Games to remember', rec.games]].map(([h, list], g) => list.length > 0 && <View key={h} style={{ gap: 10 }}><T s={28} f={F.head}>{h}</T>
    {list.map((q, k) => <Card key={q.t} colors={(g ? [['#1f56a8', '#123359'], ['#a3283f', '#4a1f36']] : [['#14786c', '#0b4744'], ['#9a5a17', '#50331a']])[k % 2]} style={[st.row, { gap: 14 }]}>
      <View style={{ width: 62, alignItems: 'center' }}><View style={st.row}>{q.ids.map((i, n) => <View key={i} style={{ marginLeft: n ? -16 : 0 }}><Avatar p={S.players[i]} size={q.ids.length > 1 ? 38 : 52} ring="#ffffffcc" /></View>)}</View></View>
      <View style={{ flex: 1, gap: 2 }}><View style={[st.row, { gap: 6 }]}><Icon n={q.k} size={17} color={C.gold} /><T s={15} f={F.bold} c={C.gold}>{q.t}</T></View><T s={18} f={F.bold}>{q.s}</T>{(q.day || q.why) && <T s={14} c="#ffffffcc">{[q.day, q.why].filter(Boolean).join('. ')}</T>}</View></Card>)}</View>);
}
