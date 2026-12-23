import React, { useEffect, useState } from 'react';
import { AppState, Platform, View } from 'react-native';
import { C, F } from '../theme';
import { Icon, Shuttle } from '../art';
import { Btn, Card, Seg, Sheet, T, st } from '../ui';
import { addMin, clock, keyOf } from '../plan';
import { alarmStatus, alarmTimes, allowed, isRinging, openSettings, stopRing, testAlarm } from '../alarm';
import { useStore } from '../store';
import { Step } from './Plan';

export const answersOf = X => X.me ? Object.fromEntries(Object.entries(X.S.att).filter(([, d]) => typeof d[X.me]?.c === 'boolean').map(([k, d]) => [k, d[X.me].c])) : {};
export const nextAlarm = X => alarmTimes({ plan: X.plan, answers: answersOf(X), wake: X.S.set.wake, wakeOn: X.S.set.wakeOn, wakeAll: X.S.set.wakeAll })[0] ?? null;
export const alarmText = a => { if (!a) return ''; const d = new Date(a.at), n = new Date(), k = keyOf(d); return `${k === keyOf(n) ? 'today' : k === keyOf(new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1)) ? 'tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'long' })}, ${clock(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`)}`; };

export default function AlarmSheet({ open, onClose, openPlan }) { return <Sheet open={open} onClose={onClose}><Body onClose={onClose} openPlan={openPlan} /></Sheet>; }
function Body({ onClose, openPlan }) {
  const X = useStore(), { S, plan } = X, [s, setS] = useState(null), [left, setLeft] = useState(0), next = nextAlarm(X), look = () => alarmStatus().then(setS);
  useEffect(() => { allowed(true).then(look); const a = AppState.addEventListener('change', x => x === 'active' && look()); return () => a.remove(); }, []);
  useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [left]);
  const test = async () => { if (await testAlarm(10)) setLeft(10); else X.toast('The alarm works only in the installed app.'); };
  const fix = (bad, title, text, kind) => bad && <Card bg="#f8ebe8" style={{ gap: 10 }}><T f={F.bold} c="#a82416">{title}</T><T s={15}>{text}</T><Btn kind="go" title="Open settings" onPress={() => openSettings(kind)} /></Card>;
  // High up, so that nobody misses it: what is blocked, and a way to try the alarm.
  const check = <>{s && fix(!s.allowed, 'Notifications are blocked', 'The alarm cannot ring until you allow notifications for this app.', 'notifications')}
    {s?.allowed && fix(!s.exact, 'Alarms are blocked', 'Allow “Alarms and reminders”, or the alarm may be late.', 'exact')}
    <Btn icon="bell" title={left > 0 ? `Rings in ${left}. Lock your phone now` : 'Test: ring in 10 seconds'} onPress={test} disabled={left > 0} testID="testalarm" /></>;
  return <><T s={30} f={F.head}>Morning alarm</T>
    {!plan ? <><T c={C.mut}>{X.owner ? 'First tell the app when you play.' : `Ask ${X.boss} to set the playing time first.`}</T>{X.owner && <Btn kind="go" title="Set playing time" onPress={() => { onClose(); openPlan(); }} />}{check}</> : <>
      <Card bg={S.set.wakeOn ? C.sunL : C.soft} style={{ alignItems: 'center', gap: 4 }}><Icon n="bell" size={30} /><T s={56} f={F.num} c={S.set.wakeOn ? C.ink : C.mut}>{clock(addMin(plan.start, -S.set.wake))}</T><T f={F.bold} testID="nextalarm" a="center">{!S.set.wakeOn ? 'The alarm is off' : next ? `Next alarm: ${alarmText(next)}` : 'No alarm is set'}</T></Card>
      <Seg opts={[[true, 'Alarm on'], [false, 'Alarm off']]} value={S.set.wakeOn} onChange={v => X.setting({ wakeOn: v })} />
      {check}
      {S.set.wakeOn && <><Step id="wake" label="Ring at" value={clock(addMin(plan.start, -S.set.wake))} onMinus={() => S.set.wake < 240 && X.setting({ wake: S.set.wake + 5 })} onPlus={() => S.set.wake > 5 && X.setting({ wake: S.set.wake - 5 })} />
        <View style={{ gap: 6 }}><T f={F.bold}>Which days?</T><Seg opts={[['a', 'Every playing day'], ['y', 'Only if I say yes']]} value={S.set.wakeAll ? 'a' : 'y'} onChange={v => X.setting({ wakeAll: v === 'a' })} /><T s={14} c={C.mut}>{S.set.wakeAll ? 'It does not ring on a day when you say you are not coming.' : 'It rings only after you tap “Yes, I’m coming”.'}</T></View></>}
      <View style={{ gap: 6 }}><T f={F.bold}>Ask me the evening before</T><Seg opts={[['y', 'Yes'], ['n', 'No']]} value={S.set.askOn ? 'y' : 'n'} onChange={v => X.setting({ askOn: v === 'y' })} />{S.set.askOn && <><Step id="askat" label="Ask at" value={clock(S.set.askAt)} onMinus={() => S.set.askAt > '12:00' && X.setting({ askAt: addMin(S.set.askAt, -30) })} onPlus={() => S.set.askAt < '22:00' && X.setting({ askAt: addMin(S.set.askAt, 30) })} /><T s={14} c={C.mut}>You get a notification with Yes and No buttons. If you do not answer, it asks once more after an hour.</T></>}</View></>}
    <T s={14} c={C.mut}>The alarm uses your phone’s alarm volume, so it rings in silent mode too.{Platform.OS === 'android' ? ' Some phones (Xiaomi, Oppo, Vivo, Realme) also need “Autostart” switched on for this app in the phone’s settings.' : ''}</T>
    <Btn kind="go" title="Done" onPress={onClose} testID="wakedone" /></>;
}

// Shown over everything while the alarm rings.
export function Ringing() {
  const X = useStore(), [on, setOn] = useState(false);
  useEffect(() => { if (Platform.OS !== 'android') return; const look = () => setOn(isRinging()); look(); const t = setInterval(look, 1000); return () => clearInterval(t); }, []);
  if (!on) return null;
  const end = later => { stopRing(later); setOn(false); }, n = new Date();
  return <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 50, backgroundColor: C.coral, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 }}>
    <Shuttle size={130} tilt={24} /><T s={84} f={F.num} c="#fff">{clock(`${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`)}</T><T s={28} f={F.head} c="#fff" a="center">Time for badminton</T>{X.plan && <T s={18} f={F.bold} c="#fff" a="center">Starts at {clock(X.plan.start)}{X.plan.place ? `, ${X.plan.place}` : ''}</T>}
    <View style={{ alignSelf: 'stretch', maxWidth: 460, width: '100%', marginTop: 20, gap: 12 }}><Btn kind="white" title="I’m awake. Stop" onPress={() => end(false)} style={{ minHeight: 72 }} testID="ringstop" /><Btn kind="dark" title="5 more minutes" onPress={() => end(true)} testID="ringlater" /></View></View>;
}
