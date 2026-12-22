import React, { useState } from 'react';
import { View } from 'react-native';
import { C, F } from '../theme';
import { Btn, Field, Seg, Sheet, T, Tap, st } from '../ui';
import { NEW_PLAN, addMin, cleanPlan, clock, span } from '../plan';
import { useStore } from '../store';
import { useCloud } from '../cloud';

export const Step = ({ label, value, onMinus, onPlus, id }) => <View style={[st.row, { justifyContent: 'space-between', gap: 10 }]}><T f={F.bold} style={{ flex: 1 }}>{label}</T>{[['−', onMinus, 'less'], null, ['+', onPlus, 'more']].map((b, k) => b ? <Tap key={k} testID={id + b[2]} label={`${label}, ${b[2]}`} onPress={b[1]} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><T s={26} f={F.bold} c={C.coral}>{b[0]}</T></Tap> : <T key={k} s={24} f={F.num} a="center" style={{ minWidth: 92 }} testID={id}>{value}</T>)}</View>;
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const daysText = d => d.length === 7 ? 'every day' : d.map(i => DAY[i]).join(', ');

export function PlanFields({ p, set, more }) {
  const mv = (k, d) => set({ ...p, [k]: addMin(p[k], d) }), len = span(p);
  return <View style={{ gap: 16 }}>
    <Step id="start" label="Starts" value={clock(p.start)} onMinus={() => set({ ...p, start: addMin(p.start, -15), end: addMin(p.end, -15) })} onPlus={() => set({ ...p, start: addMin(p.start, 15), end: addMin(p.end, 15) })} />
    <Step id="end" label="Ends" value={clock(p.end)} onMinus={() => len > 30 && mv('end', -15)} onPlus={() => len < 360 && mv('end', 15)} />
    <View style={{ gap: 8 }}><T f={F.bold}>Days</T><View style={{ flexDirection: 'row', gap: 5 }}>{[1, 2, 3, 4, 5, 6, 0].map(d => { const on = p.days.includes(d); return <Tap key={d} selected={on} label={DAY[d]} testID={'day' + d} outer={{ flex: 1 }} onPress={() => { const x = on ? p.days.filter(k => k !== d) : [...p.days, d].sort(); if (x.length) set({ ...p, days: x }); }} style={{ minHeight: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.blue : C.soft }}><T s={14} f={F.bold} c={on ? '#fff' : C.mut}>{DAY[d]}</T></Tap>; })}</View></View>
    <Field label="Place (optional)" value={p.place} onChangeText={place => set({ ...p, place })} testID="place" maxLength={40} autoCapitalize="words" />
    {more && <><View style={{ gap: 6 }}><T f={F.bold}>Points in a game</T><Seg opts={[[11, '11'], [15, '15'], [21, '21']]} value={p.target} onChange={target => set({ ...p, target })} /></View>
      <View style={{ gap: 6 }}><T f={F.bold}>After a game</T><Seg opts={[['fair', 'Fair turns'], ['win', 'Winners stay']]} value={p.rot} onChange={rot => set({ ...p, rot })} /><T s={14} c={C.mut}>{p.rot === 'fair' ? 'Whoever has waited longest plays next.' : 'The winning pair stays on, for three games at most.'}</T></View></>}
  </View>;
}
export function PlanSheet({ open, onClose }) {
  const X = useStore(); return <Sheet open={open} onClose={onClose}><T s={30} f={F.head}>When do you play?</T><PlanForm start={X.plan} onDone={onClose} /></Sheet>;
}
function PlanForm({ start, onDone }) {
  const X = useStore(), c = useCloud(), [p, set] = useState(start ?? NEW_PLAN), [busy, setB] = useState(false), [er, setE] = useState('');
  const save = async () => { const v = cleanPlan({ ...p, place: p.place.trim() }); const all = { ...X.conf, ...v }; if (!X.gid) X.setting({ plan: all }); else { setB(true); const r = await c.savePlan(X.gid, all); setB(false); if (r.error) return setE(r.error); } onDone(); X.toast('Saved for ' + (X.gid ? 'everyone in the group' : 'this phone')); };
  return <><PlanFields p={p} set={set} more />{!!er && <T f={F.bold} c={C.coral}>{er}</T>}<Btn kind="go" title="Save" onPress={save} busy={busy} testID="saveplan" /></>;
}
