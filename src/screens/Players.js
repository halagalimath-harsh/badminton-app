import React, { useState } from 'react';
import { View } from 'react-native';
import { C, F } from '../theme';
import { Icon } from '../art';
import { Avatar, Btn, Card, Input, Page, T, Tap, st } from '../ui';
import { addNames, today, useStore } from '../store';
import { table } from '../rules';
import Backup from './Backup';

export default function Players({ who }) {
  const X = useStore(), { S, R } = X, [v, setV] = useState(''), [bk, setBk] = useState(false), tb = Object.fromEntries(table(S.matches).map(x => [x.id, x])), off = Object.entries(S.players).filter(([, p]) => p.off);
  const add = () => { if (addNames(X, v)) setV(''); };
  const here = id => { const a = new Set(X.away); a.has(id) ? a.delete(id) : a.add(id); X.setting({ away: { day: today(), ids: [...a] } }); };
  return <Page title="Players">
    <View style={{ gap: 8 }}><View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Input testID="names" value={v} onChangeText={setV} placeholder="Ravi, Asha, Kiran" accessibilityLabel="Player names" onSubmitEditing={add} returnKeyType="done" autoCapitalize="words" /></View><Btn kind="go" icon="plus" title="Add" onPress={add} testID="add" /></View><T s={14} c={C.mut}>Add many at once with commas. “Pick for us” uses only players marked here today.</T></View>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{X.active.map(p => { const x = tb[p.id], on = !X.away.includes(p.id); return <Card key={p.id} style={{ flexGrow: 1, flexBasis: '45%', maxWidth: X.active.length % 2 ? '48.3%' : undefined, alignItems: 'center', gap: 10, padding: 14 }}>
      <Tap onPress={() => who(p.id)} testID="pl" label={'Profile of ' + p.name} style={{ alignItems: 'center', gap: 6 }}><Avatar p={p} size={72} ring={on ? '#5ff0b0' : '#ffffff33'} /><T s={20} f={F.bold} numberOfLines={1}>{p.name}</T><T s={14} c={C.mut}>{x ? `${x.w} of ${x.n} won` : 'No matches yet'}</T>{x && <T s={30} f={F.num} c={C.gold}>{Math.round(R.r[p.id])}<T s={14} c={C.mut}>  rating</T></T>}</Tap>
      <Tap outer={{ alignSelf: 'stretch' }} selected={on} onPress={() => here(p.id)} style={{ minHeight: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? '#0f9d78' : '#02151988' }}><T f={F.bold} s={15} c={on ? '#fff' : C.mut}>{on ? 'Here today' : 'Away'}</T></Tap></Card>; })}</View>
    {off.length > 0 && <Card style={{ gap: 10 }}><T s={22} f={F.head}>Removed players</T>{off.map(([id, p]) => <View key={id} style={[st.row, { gap: 10 }]}><Avatar p={p} size={36} /><T style={{ flex: 1 }}>{p.name}</T><Btn title="Bring back" onPress={() => X.putPlayer(id, { ...p, off: false })} /></View>)}</Card>}
    <Btn icon="share" title="Back up or move to another phone" onPress={() => setBk(true)} testID="backup" />
    <Backup open={bk} onClose={() => setBk(false)} />
  </Page>;
}
