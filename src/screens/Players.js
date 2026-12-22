import React, { useState } from 'react';
import { View } from 'react-native';
import { C, F } from '../theme';
import { Avatar, Btn, Card, H, Input, Page, T, Tap, st } from '../ui';
import { addNames, useStore } from '../store';
import { table } from '../rules';

export default function Players({ who, go }) {
  const X = useStore(), { S, R } = X, [v, setV] = useState(''), tb = Object.fromEntries(table(S.matches).map(x => [x.id, x])), off = Object.entries(S.players).filter(([, p]) => p.off);
  const add = () => { if (addNames(X, v)) setV(''); };
  return <Page title="Players" onBack={() => go('home')} bar={false}>
    <View style={{ gap: 8 }}><T f={F.bold}>Add names, with commas between them</T><View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Input testID="names" value={v} onChangeText={setV} accessibilityLabel="Player names" onSubmitEditing={add} returnKeyType="done" autoCapitalize="words" autoFocus={!X.active.length} /></View><Btn kind="go" icon="plus" title="Add" onPress={add} testID="add" /></View></View>
    {X.active.length > 0 && <View>{X.active.map(p => { const x = tb[p.id]; return <Tap key={p.id} onPress={() => who(p.id)} testID="pl" scale={.98} label={'Profile of ' + p.name} style={[st.row, { gap: 14, paddingVertical: 10, borderBottomWidth: 1, borderColor: C.line }]}><Avatar p={p} size={54} /><View style={{ flex: 1 }}><T s={19} f={F.bold} numberOfLines={1}>{p.name}{p.id === X.me ? ' (you)' : p.g ? ' (guest)' : ''}</T><T s={15} c={C.mut}>{x ? `${x.w} of ${x.n} won` : 'No matches yet'}</T></View>{x && <View style={{ alignItems: 'center' }}><T s={28} f={F.num} c={C.blue}>{Math.round(R.r[p.id])}</T><T s={13} c={C.mut}>rating</T></View>}</Tap>; })}</View>}
    {X.active.length >= 2 && <Btn kind="go" title="Done" onPress={() => go('home')} testID="pstart" />}
    {off.length > 0 && <Card style={{ gap: 12 }}><H>Removed</H>{off.map(([id, p]) => <View key={id} style={[st.row, { gap: 10 }]}><Avatar p={p} size={36} /><T style={{ flex: 1 }}>{p.name}</T><Btn kind="white" title="Bring back" onPress={() => X.putPlayer(id, { ...p, off: false })} /></View>)}</Card>}
  </Page>;
}
