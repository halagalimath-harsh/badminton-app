import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { C, F } from '../theme';
import { Shuttle } from '../art';
import { Avatar, Btn, Card, Page, T, Tap, st } from '../ui';
import { dayOf, niceDay, plural, useStore } from '../store';
import { table } from '../rules';
import MatchCard from '../MatchCard';

export default function History({ edit }) {
  const X = useStore(), { S } = X, [f, setF] = useState(null), [n, setN] = useState(7), D = {};
  for (const m of S.matches) if (!f || m.a.includes(f) || m.b.includes(f)) (D[dayOf(m.ts)] ??= []).push(m);
  const ds = Object.keys(D).sort().reverse();
  return <Page title="History">
    {S.matches.length > 0 && <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 18 }}>{[{ id: null, name: 'Everyone' }, ...X.active].map(p => <Tap key={p.id ?? 'all'} selected={f === p.id} onPress={() => setF(p.id)} style={[st.row, { gap: 7, minHeight: 44, borderRadius: 24, paddingHorizontal: p.id ? 5 : 16, paddingRight: 14, backgroundColor: f === p.id ? '#fff' : C.card2 }]}>{p.id && <Avatar p={p} size={34} />}<T f={F.bold} s={15} c={f === p.id ? C.dark : C.ink}>{p.name}</T></Tap>)}</ScrollView>}
    {!ds.length && <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 34 }}><Shuttle size={90} tilt={25} /><T s={28} f={F.head}>No matches yet</T><T c={C.mut} a="center">Every match you save is kept here, day by day.</T></Card>}
    {ds.slice(0, n).map(d => { const t = table(D[d])[0]; return <View key={d} style={{ gap: 10 }}><View style={[st.row, { justifyContent: 'space-between', gap: 10 }]}><View><T s={28} f={F.head}>{niceDay(d)}</T><T s={15} c={C.mut}>{plural(D[d].length, 'match', 'matches')}</T></View>{!f && <View style={[st.row, { gap: 8, flexShrink: 1 }]}><View style={{ alignItems: 'flex-end', flexShrink: 1 }}><T s={14} c={C.mut}>Best of the day</T><T f={F.bold} c={C.gold} numberOfLines={1}>{X.name(t.id)}</T></View><Avatar p={S.players[t.id]} size={40} ring={C.gold} /></View>}</View>
      {D[d].slice().reverse().map(m => <MatchCard key={m.id} m={m} onPress={() => edit(m)} />)}</View>; })}
    {ds.length > n && <Btn title="Show older days" onPress={() => setN(n + 14)} />}
    {ds.length > 0 && <T s={14} c={C.mut} a="center">Tap a match to correct or delete it.</T>}
  </Page>;
}
