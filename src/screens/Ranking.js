import React, { useState } from 'react';
import { Share, View } from 'react-native';
import { C, F, TINT } from '../theme';
import { Crown, Icon, Player } from '../art';
import Month from './Month';
import Time from './Time';
import { Avatar, Btn, Card, Faces, H, Page, Seg, T, Tap, st } from '../ui';
import { RANGES, dayOf, inRange, longToday, niceDay, plural, useStore } from '../store';
import { records, shots, table } from '../rules';

export default function Ranking({ who, go, first = 'rank', openPlan }) {
  const X = useStore(), { S, R, name, team } = X, r = S.set.range, ms = inRange(S.matches, r), tb = table(ms).filter(x => !S.players[x.id]?.g), rec = records(ms, t => niceDay(dayOf(t)), team), sh = shots(ms), [tab, setTab] = useState(first), pod = [tb[1], tb[0], tb[2]];
  const share = () => {
    if (!tb.length) return X.toast('No matches to share in this period.');
    const x = [`*Badminton, ${r === 'today' ? longToday() : RANGES.find(k => k[0] === r)[1].toLowerCase()}*`, `${plural(ms.length, 'match', 'matches')} played`, '', `Top performer: *${name(tb[0].id)}* (${tb[0].w} of ${tb[0].n} won)`, '', ...tb.map((t, i) => `${i + 1}. ${name(t.id)}: ${t.w} won, ${t.n - t.w} lost`), '', ...[...rec.people.slice(1), ...rec.games.slice(0, 2)].map(q => `${q.t}: ${q.s}`), ...(r === 'today' ? ['', ...ms.map(m => `${team(m.a)}  ${m.games.map(g => `${g.a}–${g.b}`).join(', ')}  ${team(m.b)}`)] : [])].join('\n');
    Share.share({ message: x }).catch(() => X.toast('Sharing is not available here.'));
  };
  const step = [['#cfe0ff', 84], [C.sun, 122], ['#ffcabf', 60]];
  return <Page title={{ rank: 'Ranking', rec: 'Records', mon: 'Attendance', time: 'Court time' }[tab]} right={!['mon', 'time'].includes(tab) && <Btn icon="share" title="Share" onPress={share} style={{ minHeight: 46 }} />}>
    <View style={{ gap: 10 }}><Seg opts={[['rank', 'Ranking'], ['rec', 'Records'], ['mon', 'Days'], ['time', 'Time']]} value={tab} onChange={setTab} />
      {!['mon', 'time'].includes(tab) && <View style={{ flexDirection: 'row', gap: 6 }}>{RANGES.map(([v, l]) => <Tap key={v} testID={'seg-' + v} selected={v === r} outer={{ flex: 1 }} onPress={() => X.setting({ range: v })} style={{ minHeight: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: v === r ? C.coral : C.line, backgroundColor: v === r ? C.coral : '#fff' }}><T s={15} f={F.bold} c={v === r ? '#fff' : C.mut} numberOfLines={1}>{l}</T></Tap>)}</View>}</View>
    {tab === 'mon' ? <Month who={who} /> : tab === 'time' ? <Time openPlan={openPlan} /> : !tb.length ? <Card bg={C.sunL} style={{ alignItems: 'center', gap: 8, paddingTop: 20, paddingBottom: 28 }}><Player size={120} cheer shirt={C.coral} /><T s={30} f={F.num} a="center">The top spot is open</T><T a="center">Save a match in this period to see it here.</T><Btn kind="go" title="Start match" onPress={() => go('play')} style={{ marginTop: 8, paddingHorizontal: 26 }} /></Card> : tab === 'rec' ? <Records rec={rec} S={S} /> : <>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>{pod.map((x, k) => <View key={k} style={{ flex: 1 }}>{x && <Tap onPress={() => who(x.id)} testID="pod" style={{ alignItems: 'center', gap: 5 }}>
        {k === 1 && <Crown size={42} />}<Avatar p={S.players[x.id]} size={k === 1 ? 82 : 62} ring={step[k][0]} /><T f={F.bold} s={17} numberOfLines={1}>{name(x.id)}</T>
        <View style={{ alignSelf: 'stretch', height: step[k][1], backgroundColor: step[k][0], borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}><T s={k === 2 ? 28 : 40} f={F.num}>{[2, 1, 3][k]}</T><T s={15} f={F.bold}>{x.w} won</T></View></Tap>}</View>)}</View>
      <View>{tb.map((x, k) => { const d = x.pf - x.pa, me = x.id === X.me; return <Tap key={x.id} testID="rk" onPress={() => who(x.id)} scale={.98} style={{ paddingVertical: 12, gap: 8, borderBottomWidth: 1, borderColor: C.line, ...(me ? { backgroundColor: '#fff3f0', marginHorizontal: -20, paddingHorizontal: 20 } : {}) }}>
        <View style={[st.row, { gap: 12 }]}><T s={28} f={F.num} c={k < 3 ? C.coral : C.mut} style={{ width: 26 }}>{k + 1}</T><Avatar p={S.players[x.id]} size={46} /><View style={{ flex: 1 }}><T s={18} f={F.bold} numberOfLines={1}>{name(x.id)}{me ? ' (you)' : ''}</T><T s={14} c={C.mut}>{sh[x.id] ? `${plural(sh[x.id], 'winning shot')}, ` : ''}{d < 0 ? '−' : '+'}{Math.abs(d)} points</T></View><View style={{ alignItems: 'flex-end' }}><T s={19} f={F.bold}>{x.w} of {x.n}</T><T s={14} c={C.mut}>{Math.round(100 * x.w / x.n)}% won</T></View></View>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: C.soft, marginLeft: 38, overflow: 'hidden' }}><View style={{ height: 8, borderRadius: 4, width: `${100 * x.w / x.n}%`, backgroundColor: k ? C.blue : C.coral }} /></View></Tap>; })}</View>
      <Card style={{ gap: 6 }}><T f={F.bold}>How the ranking works</T><T s={15} c={C.mut}>Most wins is first. If wins are equal, the better win rate is first, then the better points difference.</T><T s={15} c={C.mut}>In doubles both partners always get the same win and the same points. It does not matter who served. Guests are not ranked.</T></Card></>}
  </Page>;
}
function Records({ rec, S }) {
  return [['Players', rec.people], ['Games to remember', rec.games]].map(([h, list], g) => list.length > 0 && <View key={h} style={{ gap: 12 }}><H>{h}</H><View />
    {list.map((q, k) => { const [bg, c] = TINT[(k + g * 3) % 4]; return <Card key={q.t} bg={bg} style={[st.row, { gap: 14 }]}><View style={{ width: 66, alignItems: 'center' }}><Faces ids={q.ids} players={S.players} size={q.ids.length > 1 ? 38 : 52} /></View>
      <View style={{ flex: 1, gap: 2 }}><View style={[st.row, { gap: 6 }]}><Icon n={q.k} size={17} color={c} /><T s={15} f={F.bold} c={c} style={{ flex: 1 }}>{q.t}</T></View><T s={18} f={F.bold}>{q.s}</T>{(q.day || q.why) && <T s={14} c={C.mut}>{[q.day, q.why].filter(Boolean).join('. ')}</T>}</View></Card>; })}</View>);
}
