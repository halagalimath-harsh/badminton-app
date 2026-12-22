import React from 'react';
import { Share, View } from 'react-native';
import { C, F, TINT } from '../theme';
import { Crown, Icon, Player } from '../art';
import { Avatar, Btn, Card, Faces, H, Page, T, Tap, st } from '../ui';
import { RANGES, dayOf, inRange, longToday, niceDay, plural, today, useStore } from '../store';
import { monthly, records, table } from '../rules';

const Range = ({ X }) => <View style={{ flexDirection: 'row', gap: 6 }}>{RANGES.map(([v, l]) => { const on = v === X.S.set.range; return <Tap key={v} testID={'seg-' + v} selected={on} outer={{ flex: 1 }} onPress={() => X.setting({ range: v })} style={{ minHeight: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: on ? C.coral : C.line, backgroundColor: on ? C.coral : '#fff' }}><T s={15} f={F.bold} c={on ? '#fff' : C.mut} numberOfLines={1}>{l}</T></Tap>; })}</View>;
const Empty = ({ go }) => <Card bg={C.sunL} style={{ alignItems: 'center', gap: 8, paddingTop: 20, paddingBottom: 28 }}><Player size={120} cheer shirt={C.coral} /><T s={30} f={F.num} a="center">No games here yet</T><T a="center">Write a score, and the winners show here.</T><Btn kind="go" title="Go to Today" onPress={() => go('home')} style={{ marginTop: 8, paddingHorizontal: 26 }} /></Card>;

export default function Winners({ who, go }) {
  const X = useStore(), { S, name, team } = X, r = S.set.range, ms = inRange(S.matches, r), tb = table(ms).filter(x => !S.players[x.id]?.g), pod = [tb[1], tb[0], tb[2]], step = [['#cfe0ff', 84], [C.sun, 122], ['#ffcabf', 60]];
  const share = () => Share.share({ message: [`*Badminton, ${r === 'today' ? longToday() : RANGES.find(k => k[0] === r)[1].toLowerCase()}*`, `${plural(ms.length, 'game')} played`, '', `Best player: *${name(tb[0].id)}* (won ${tb[0].w} of ${tb[0].n})`, '', ...tb.map((t, i) => `${i + 1}. ${name(t.id)}: ${t.w} won, ${t.n - t.w} lost`), ...(r === 'today' ? ['', ...ms.map(m => `${team(m.a)}  ${m.games.map(g => `${g.a}–${g.b}`).join(', ')}  ${team(m.b)}`)] : [])].join('\n') }).catch(() => X.toast('Sharing is not available here.'));
  return <Page title="Winners" right={tb.length > 0 && <Btn icon="share" title="Share" onPress={share} style={{ minHeight: 46 }} />}><Range X={X} />
    {!tb.length ? <Empty go={go} /> : <>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>{pod.map((x, k) => <View key={k} style={{ flex: 1 }}>{x && <Tap onPress={() => who(x.id)} testID="pod" style={{ alignItems: 'center', gap: 5 }}>
        {k === 1 && <Crown size={42} />}<Avatar p={S.players[x.id]} size={k === 1 ? 82 : 62} ring={step[k][0]} /><T f={F.bold} s={17} numberOfLines={1}>{name(x.id)}</T>
        <View style={{ alignSelf: 'stretch', height: step[k][1], backgroundColor: step[k][0], borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}><T s={k === 2 ? 28 : 40} f={F.num}>{[2, 1, 3][k]}</T><T s={15} f={F.bold}>{x.w} won</T></View></Tap>}</View>)}</View>
      <View>{tb.map((x, k) => { const me = x.id === X.me; return <Tap key={x.id} testID="rk" onPress={() => who(x.id)} scale={.98} style={[st.row, { gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderColor: C.line, ...(me ? { backgroundColor: '#fff3f0', marginHorizontal: -20, paddingHorizontal: 20 } : {}) }]}>
        <T s={28} f={F.num} c={k < 3 ? C.coral : C.mut} style={{ width: 26 }}>{k + 1}</T><Avatar p={S.players[x.id]} size={46} /><T s={18} f={F.bold} numberOfLines={1} style={{ flex: 1 }}>{name(x.id)}{me ? ' (you)' : ''}</T>
        {[[x.w, 'won', '#08694d'], [x.n - x.w, 'lost', '#b92a1a']].map(([v, l, c]) => <View key={l} style={{ alignItems: 'center', width: 44 }}><T s={26} f={F.num} c={c}>{v}</T><T s={13} c={C.mut}>{l}</T></View>)}</Tap>; })}</View>
      <T s={15} c={C.mut} a="center">Most games won comes first. If equal, the one who lost less comes first. Guests are not counted.</T></>}
    <Btn icon="fire" title="See best records" onPress={() => go('records')} testID="torec" /></Page>;
}

export function Records({ go }) {
  const X = useStore(), { S, name, team } = X, ms = inRange(S.matches, S.set.range), rec = records(ms, t => niceDay(dayOf(t)), team), skip = i => !!S.players[i]?.g || !S.players[i], M = monthly(S.matches, today().slice(0, 7), t => dayOf(t).slice(0, 7), dayOf, {}, skip);
  const month = [M.top && { k: 'star', t: 'Player of the month', ids: [M.top.id], s: `${name(M.top.id)} won ${M.top.w} of ${plural(M.top.n, 'game')}` }, M.up && { k: 'chart', t: 'Getting better fast', ids: [M.up.id], s: name(M.up.id) }, M.pair && { k: 'pair', t: 'Best pair', ids: M.pair.ids, s: `${team(M.pair.ids)} won ${M.pair.w} of ${M.pair.n}` }].filter(Boolean);
  return <Page title="Best records" onBack={() => go('me')} bar={false}><Range X={X} />{!ms.length && <Empty go={go} />}
    {[['Players', rec.people], ['Games to remember', rec.games], ['This month', month]].map(([h, list], g) => list.length > 0 && <View key={h} style={{ gap: 12 }}><H>{h}</H><View />
    {list.map((q, k) => { const [bg, c] = TINT[(k + g * 3) % 4]; return <Card key={q.t} bg={bg} style={[st.row, { gap: 14 }]}><View style={{ width: 66, alignItems: 'center' }}><Faces ids={q.ids} players={S.players} size={q.ids.length > 1 ? 38 : 52} /></View>
      <View style={{ flex: 1, gap: 2 }}><View style={[st.row, { gap: 6 }]}><Icon n={q.k} size={17} color={c} /><T s={15} f={F.bold} c={c} style={{ flex: 1 }}>{q.t}</T></View><T s={18} f={F.bold}>{q.s}</T>{(q.day || q.why) && <T s={14} c={C.mut}>{[q.day, q.why].filter(Boolean).join('. ')}</T>}</View></Card>; })}</View>)}</Page>;
}
