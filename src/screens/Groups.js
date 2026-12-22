import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, N_COLORS } from '../theme';
import { Avatar, Btn, Field, Seg, Sheet, T, Tap, st } from '../ui';
import { localData, plural, uid, useStore } from '../store';
import { useCloud } from '../cloud';
import { Hero } from './Auth';
import { PlanFields } from './Plan';
import { NEW_PLAN, cleanPlan } from '../plan';

export function GroupForm({ onDone }) {
  const c = useCloud(), [t, setT] = useState('new'), [v, setV] = useState(''), [er, setE] = useState(''), [busy, setB] = useState(false), [p, setP] = useState(NEW_PLAN);
  const go = async () => { if (busy) return; const x = v.trim(); if (!x) return setE(t === 'new' ? 'Give your group a name.' : 'Enter the code your friend sent you.'); setE(''); setB(true); const r = await (t === 'new' ? c.createGroup(x, cleanPlan({ ...p, place: p.place.trim() })) : c.joinGroup(x)); setB(false); if (r.error) setE(r.error); else onDone?.(); };
  return <View style={{ gap: 16 }}><Seg opts={[['new', 'Start a group'], ['join', 'Join a group']]} value={t} onChange={x => { setT(x); setV(''); setE(''); }} />
    <Field key={t} label={t === 'new' ? 'Group name, for example Morning Smashers' : 'Invite code from your friend'} value={v} onChangeText={setV} testID="gname" maxLength={t === 'new' ? 30 : 12} autoCapitalize={t === 'new' ? 'words' : 'characters'} autoCorrect={false} onSubmitEditing={go} />
    {t === 'new' && <PlanFields p={p} set={setP} />}
    {!!er && <T f={F.bold} c={C.coral} testID="err">{er}</T>}<Btn kind="go" title={t === 'new' ? 'Start group' : 'Join group'} onPress={go} busy={busy} testID="gogroup" /></View>;
}
export function GroupGate() {
  const c = useCloud(), i = useSafeAreaInsets(), { height } = useWindowDimensions();
  return <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: '#fff' }}><StatusBar style="light" /><ScrollView keyboardShouldPersistTaps="handled"><Hero h={Math.min(height * .34, 300)} /><View style={{ padding: 22, gap: 18, paddingBottom: i.bottom + 24, width: '100%', maxWidth: 520, alignSelf: 'center' }}><View style={{ gap: 6 }}><T s={36} f={F.num}>Hi {c.name}, who do you play with?</T><T c={C.mut}>Scores are shared only with the people in your group.</T></View><GroupForm /><Btn kind="white" title="Log out" onPress={c.logOut} /></View></ScrollView></KeyboardAvoidingView>;
}

// After joining or starting a group: bring old scores along, then say which player you are.
export function LinkMe({ open, isNew, onDone }) {
  const X = useStore(), c = useCloud(), [old, setOld] = useState(undefined), free = X.active.filter(p => !p.u);
  useEffect(() => { if (!open) return; if (!isNew) return setOld(null); localData().then(s => setOld(Object.keys(s.players).length ? s : null)); }, [open, isNew]);
  const take = id => { X.putPlayer(id, { ...X.S.players[id], u: c.user.id }); onDone(); };
  const add = () => { let n = c.name || 'Player'; const has = x => X.active.some(p => p.name.toLowerCase() === x.toLowerCase()); for (let k = 2; has(n); k++) n = c.name.slice(0, 15) + ' ' + k; X.putPlayer(uid(), { name: n, c: X.active.length % N_COLORS, off: false, u: c.user.id }); onDone(); };
  const go = open && old !== undefined && X.fresh; useEffect(() => { if (go && !old && !free.length) add(); }, [go, old]);
  if (!go || (!old && !free.length)) return null;
  return <Sheet open onClose={() => {}}>{old ? <><T s={30} f={F.head}>Bring your scores along?</T><T c={C.mut}>This phone has {plural(Object.keys(old.players).length, 'player')} and {plural(old.matches.length, 'match', 'matches')} from before. Everyone in the group will see them.</T><Btn kind="go" title="Yes, bring them" testID="bring" onPress={() => { X.change(s => ({ players: { ...old.players, ...s.players }, matches: [...s.matches, ...old.matches], extra: { ...old.extra, ...s.extra } })); setOld(null); }} /><Btn title="No, start fresh" testID="nobring" onPress={() => setOld(null)} /></>
    : <><T s={30} f={F.head}>Which player are you?</T><T c={C.mut}>Then the app can show your own wins.</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{free.map(p => <Tap key={p.id} testID="iam" onPress={() => take(p.id)} style={[st.row, { gap: 9, backgroundColor: C.soft, borderRadius: 30, padding: 6, paddingRight: 16 }]}><Avatar p={p} size={42} /><T f={F.bold}>{p.name}</T></Tap>)}</View><Btn kind="go" icon="plus" title={`I am new: add ${c.name}`} onPress={add} testID="iamnew" /></>}</Sheet>;
}
