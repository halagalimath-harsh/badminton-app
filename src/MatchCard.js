import React from 'react';
import { View } from 'react-native';
import { C, F } from './theme';
import { useStore } from './store';
import { winner } from './rules';
import { Avatar, Card, T, Tap, st } from './ui';

export default function MatchCard({ m, onPress }) {
  const { S, team } = useStore(), w = winner(m), log = m.games.map(g => g.log || '').join('');
  const line = s => { const ids = s === 'A' ? m.a : m.b, win = s === w; return (
    <View style={[st.row, { gap: 10 }]}>
      <View style={{ width: 5, height: 34, borderRadius: 3, backgroundColor: C[s][1] }} />
      <View style={st.row}>{ids.map((i, k) => <View key={i} style={{ marginLeft: k ? -10 : 0 }}><Avatar p={S.players[i]} size={32} /></View>)}</View>
      <T f={win ? F.bold : F.body} c={win ? C.ink : C.mut} style={{ flex: 1 }} numberOfLines={1}>{team(ids)}</T>
      {m.games.map((g, k) => <T key={k} s={28} f={F.num} c={win ? C.gold : C.mut} style={{ minWidth: 34, textAlign: 'right' }}>{s === 'A' ? g.a : g.b}</T>)}
    </View>); };
  return <Tap onPress={onPress} scale={.98} label={`${team(m.a)} against ${team(m.b)}, ${m.games.map(g => g.a + ' ' + g.b).join(', ')}. Edit`} testID="match"><Card style={{ gap: 8, padding: 14 }}>
    {line('A')}{line('B')}
    {!!log && <View style={{ flexDirection: 'row', height: 6, gap: 1, marginTop: 2 }}>{[...log].map((c, i) => <View key={i} style={{ flex: 1, borderRadius: 1, backgroundColor: C[c][c === 'A' ? 1 : 0] }} />)}</View>}
  </Card></Tap>;
}
