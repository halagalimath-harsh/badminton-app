import React, { useState } from 'react';
import { View } from 'react-native';
import { C, F } from '../theme';
import { Btn, Faces, Input, T, Tap, st } from '../ui';
import { useStore } from '../store';
import { winPoints } from '../rules';

export const parse = v => /^\d{1,2}$/.test(v.trim()) ? +v : null;
export const scoreError = (a, b) => a === null || b === null ? 'Write both scores.' : a === b ? 'Both scores are the same. Check again.' : '';

// Final score in two taps: who won, then the other side's points. The rules give the winner's points.
export default function Score({ a, b, target, onSave, side = null, quick }) {
  const X = useStore(), [w, setW] = useState(side), [type, setType] = useState(false), [qa, setA] = useState(''), [qb, setB] = useState(''), [er, setE] = useState('');
  const ids = { A: a, B: b }, lose = w === 'A' ? 'B' : 'A', save = n => { const p = winPoints(n, target); onSave(w === 'A' ? p : n, w === 'A' ? n : p); };
  const typed = () => { const x = parse(qa), y = parse(qb), e = scoreError(x, y); setE(e); if (!e) onSave(x, y); };
  const chip = n => <Tap key={n} testID={'p' + n} label={`${winPoints(n, target)} to ${n}`} outer={{ width: '20%', padding: 4 }} onPress={() => save(n)} style={{ height: 54, borderRadius: 16, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><T s={26} f={F.num}>{n}</T></Tap>;
  const grid = (from, to) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', margin: -4 }}>{[...Array(to - from + 1)].map((_, k) => chip(from + k))}</View>, [more, setMore] = useState(false), cap = { 11: 15, 15: 21, 21: 30 }[target];
  if (type) return <><T s={30} f={F.head}>Final score</T><View style={{ flexDirection: 'row', gap: 12 }}>{[['A', qa, setA], ['B', qb, setB]].map(([s, v, f]) => <View key={s} style={{ flex: 1, borderRadius: 24, padding: 14, gap: 10, backgroundColor: C[s][1] }}><T f={F.bold} c="#fff" numberOfLines={2} style={{ minHeight: 44 }}>{X.team(ids[s])}</T><Input testID={'f' + s} accessibilityLabel={X.team(ids[s]) + ' score'} value={v} onChangeText={f} keyboardType="number-pad" maxLength={2} style={{ fontFamily: F.num, fontSize: 44, textAlign: 'center' }} /></View>)}</View>{!!er && <T f={F.bold} c={C.coral} testID="err">{er}</T>}<Btn kind="go" title="Save" onPress={typed} testID="typed" /></>;
  if (!w) return <><T s={30} f={F.head}>Who won?</T>{['A', 'B'].map(s => <Tap key={s} testID={'win' + s} onPress={() => setW(s)} label={X.team(ids[s]) + ' won'} style={[st.row, { backgroundColor: C[s][1], borderRadius: 24, padding: 18, gap: 14, minHeight: 92 }]}><Faces ids={ids[s]} players={X.S.players} size={52} /><T s={22} f={F.bold} c="#fff" style={{ flex: 1 }} numberOfLines={2}>{X.team(ids[s])}</T></Tap>)}</>;
  return <><View style={{ gap: 4 }}><T s={28} f={F.head}>How many points did {X.team(ids[lose])} get?</T><T c={C.mut}>Tap the number. {X.team(ids[w])} won.</T></View>{grid(0, target - 2)}
    {quick && <Btn icon="check" title="I don’t remember. Save only the winner" onPress={() => onSave(w === 'A' ? 1 : 0, w === 'A' ? 0 : 1)} testID="nopts" />}
    {more ? <View style={{ gap: 8 }}><T f={F.bold}>It went past {target}: choose the score</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', margin: -4 }}>{[...Array(cap - target + 1)].map((_, k) => { const n = target - 1 + k; return <Tap key={n} testID={'p' + n} outer={{ width: '33.33%', padding: 4 }} onPress={() => save(n)} style={{ height: 54, borderRadius: 16, backgroundColor: C.sunL, alignItems: 'center', justifyContent: 'center' }}><T s={24} f={F.num}>{winPoints(n, target)}–{n}</T></Tap>; })}</View></View> : <Btn title={`It went past ${target}`} onPress={() => setMore(true)} testID="more" />}
    <View style={{ flexDirection: 'row', gap: 10 }}><Btn kind="white" outer={{ flex: 1 }} title="Back" onPress={() => setW(null)} /><Btn kind="white" outer={{ flex: 1 }} title="Type the score" onPress={() => setType(true)} testID="type" /></View></>;
}
