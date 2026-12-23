import React from 'react';
import { View } from 'react-native';
import { C, F } from './theme';
import { useStore } from './store';
import { noPts, winner } from './rules';
import { Faces, T, Tap, st } from './ui';

export default function MatchCard({ m, onPress }) {
  const { S, team } = useStore(), w = winner(m), bare = noPts(m), log = m.games.map(g => g.log || '').join('');
  const line = s => { const ids = s === 'A' ? m.a : m.b, win = s === w; return (
    <View style={[st.row, { gap: 10 }]}>
      <Faces ids={ids} players={S.players} size={32} ring={C[s][1]} />
      <T s={17} f={win ? F.bold : F.body} c={win ? C.ink : C.mut} style={{ flex: 1 }} numberOfLines={1}>{team(ids)}</T>
      {bare ? win && <View style={{ backgroundColor: '#dff7ec', borderRadius: 11, paddingHorizontal: 11, paddingVertical: 4 }}><T s={15} f={F.bold} c="#08694d">Won</T></View> : m.games.map((g, k) => <T key={k} s={30} f={F.num} c={win ? C.ink : '#767b91'} style={{ minWidth: 34, textAlign: 'right' }}>{s === 'A' ? g.a : g.b}</T>)}
    </View>); };
  return <Tap onPress={onPress} scale={.98} label={`${team(m.a)} against ${team(m.b)}, ${bare ? team(w === 'A' ? m.a : m.b) + ' won' : m.games.map(g => g.a + ' ' + g.b).join(', ')}. Edit`} testID="match" style={[st.lift, { gap: 6, padding: 14, borderRadius: 22, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line }]}>
    {line('A')}{line('B')}
    {!!log && <View style={{ flexDirection: 'row', height: 7, borderRadius: 4, overflow: 'hidden', marginTop: 4 }}>{[...log].map((c, i) => <View key={i} style={{ flex: 1, backgroundColor: C[c][1] }} />)}</View>}
  </Tap>;
}
