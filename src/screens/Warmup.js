import React, { useEffect, useRef, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import * as Speech from 'expo-speech';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '../theme';
import { Figure } from '../figure';
import { Btn, Head, T } from '../ui';
import { useStore } from '../store';

const MOVES = [['Easy jog', 'Run slowly in one place', 45, 'jog'], ['Arm circles', 'Forward, then backward', 30, 'arms'], ['Shoulder rolls', 'Lift, roll back, drop', 25, 'shoulders'], ['Wrist circles', 'Turn both ways, keep hands loose', 25, 'wrists'], ['Side steps', 'Quick feet, knees a little bent', 40, 'side'], ['Lunges', 'Big step, front knee above the foot', 40, 'lunge'], ['Star jumps', 'Land softly on your toes', 35, 'star'], ['Practice smash', 'Swing without the shuttle', 40, 'smash'], ['Easy rally', 'Hit gently with a partner', 60, 'rally']];
export default function Warmup({ go }) {
  const X = useStore(), i = useSafeAreaInsets(), { height } = useWindowDimensions(), [k, setK] = useState(0), [left, setL] = useState(MOVES[0][2]), [run, setRun] = useState(true), end = useRef(Date.now() + MOVES[0][2] * 1000), m = MOVES[k];
  const say = t => { if (X.S.set.voice) try { Speech.stop(); Speech.speak(t, { language: 'en-IN' }); } catch {} };
  const to = n => { if (n >= MOVES.length) { say('Warm-up done. Have a good game.'); X.setting({ warm: new Date().toDateString() }); return go('home'); } setK(n); setL(MOVES[n][2]); end.current = Date.now() + MOVES[n][2] * 1000; say(MOVES[n][0] + '. ' + MOVES[n][1]); };
  useEffect(() => { say(m[0] + '. ' + m[1]); activateKeepAwakeAsync('warm').catch(() => {}); return () => { try { Speech.stop(); } catch {} Promise.resolve().then(() => deactivateKeepAwake('warm')).catch(() => {}); }; }, []);
  useEffect(() => { if (!run) return; const t = setInterval(() => { const s = Math.ceil((end.current - Date.now()) / 1000); s <= 0 ? to(k + 1) : setL(s); }, 250); return () => clearInterval(t); }, [k, run]);
  return <View style={{ flex: 1, backgroundColor: '#fff' }}><Head title="Warm-up" onBack={() => go('home')} right={<T f={F.bold}>{k + 1} of {MOVES.length}</T>} />
    <View style={{ flexDirection: 'row', gap: 4, paddingHorizontal: 20 }}>{MOVES.map((x, n) => <View key={n} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: n <= k ? C.coral : C.line }} />)}</View>
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 20 }}><View style={{ backgroundColor: C.soft, borderRadius: 32, alignSelf: 'stretch', alignItems: 'center', paddingVertical: 10, marginBottom: 10 }}><Figure key={k} move={m[3]} size={Math.min(320, height * .36)} run={run} /></View><T s={38} f={F.num} a="center">{m[0]}</T><T s={18} a="center">{m[1]}</T><T s={76} f={F.num} c={C.coral}>{left}</T><T s={14} c={C.mut} a="center">Stop if anything hurts.</T></View>
    <View style={{ flexDirection: 'row', gap: 10, padding: 20, paddingBottom: i.bottom + 20 }}><Btn outer={{ flex: 1 }} title={run ? 'Pause' : 'Continue'} onPress={() => { if (run) setRun(false); else { end.current = Date.now() + left * 1000; setRun(true); } }} /><Btn kind="go" outer={{ flex: 1 }} title={k + 1 < MOVES.length ? 'Next' : 'Finish'} onPress={() => to(k + 1)} testID="wnext" /></View></View>;
}
