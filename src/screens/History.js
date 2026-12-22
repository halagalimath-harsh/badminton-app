import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { C, F } from '../theme';
import { Player } from '../art';
import { Avatar, Btn, Card, Page, T, Tap, st } from '../ui';
import { dayOf, niceDay, plural, useStore } from '../store';
import { table } from '../rules';
import MatchCard from '../MatchCard';

export default function History({ edit, go }) {
  const X = useStore(), { S } = X, [f, setF] = useState(null), [n, setN] = useState(7), D = {};
  for (const m of S.matches) if (!f || m.a.includes(f) || m.b.includes(f)) (D[dayOf(m.ts)] ??= []).push(m);
  const ds = Object.keys(D).sort().reverse();
  return <Page title="Matches" right={X.active.length > 1 && <Btn kind="go" icon="plus" title="Add score" onPress={() => go('add')} style={{ minHeight: 46 }} testID="addpast" />}>
    {S.matches.length > 0 && <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>{[{ id: null, name: 'Everyone' }, ...X.active].map(p => <Tap key={p.id ?? 'all'} selected={f === p.id} onPress={() => setF(p.id)} style={[st.row, { gap: 7, minHeight: 46, borderRadius: 24, paddingLeft: p.id ? 6 : 16, paddingRight: 16, backgroundColor: f === p.id ? C.ink : C.soft }]}>{p.id && <Avatar p={p} size={34} />}<T f={F.bold} s={15} c={f === p.id ? '#fff' : C.ink}>{p.name}</T></Tap>)}</ScrollView>}
    {!ds.length && <Card bg="#e6efff" style={{ alignItems: 'center', gap: 8, paddingTop: 20, paddingBottom: 28 }}><Player size={120} shirt={C.blue} skin="#e0a27a" hair="#3b1c12" flip /><T s={30} f={F.num}>No matches yet</T><T a="center">Every match you save is kept here, day by day.</T><Btn kind="go" title="Start match" onPress={() => go('play')} style={{ marginTop: 8, paddingHorizontal: 26 }} /></Card>}
    {ds.slice(0, n).map(d => { const t = table(D[d])[0]; return <View key={d} style={{ gap: 10 }}><View style={[st.row, { justifyContent: 'space-between', gap: 10 }]}><View><T s={27} f={F.head}>{niceDay(d)}</T><T s={15} c={C.mut}>{plural(D[d].length, 'match', 'matches')}</T></View>{!f && <View style={[st.row, { gap: 8, flexShrink: 1 }]}><View style={{ alignItems: 'flex-end', flexShrink: 1 }}><T s={14} c={C.mut}>Best of the day</T><T f={F.bold} numberOfLines={1}>{X.name(t.id)}</T></View><Avatar p={S.players[t.id]} size={40} ring={C.sun} /></View>}</View>
      {D[d].slice().reverse().map(m => <MatchCard key={m.id} m={m} onPress={() => edit(m)} />)}</View>; })}
    {ds.length > n && <Btn title="Show older days" onPress={() => setN(n + 14)} />}
    {ds.length > 0 && <T s={14} c={C.mut} a="center">Tap a match to correct or delete it.</T>}
  </Page>;
}
