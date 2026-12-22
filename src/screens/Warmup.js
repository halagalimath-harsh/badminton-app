import React, { useEffect, useRef, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import * as Speech from 'expo-speech';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '../theme';
import { Player } from '../art';
import { Btn, Float, Head, T } from '../ui';
import { useStore } from '../store';

const MOVES = [['Easy jog', 'Jog slowly on the spot', 45], ['Arm circles', 'Forward, then backward', 30], ['Shoulder rolls', 'Slow and wide', 25], ['Wrist circles', 'Both ways, loose grip', 25], ['Side steps', 'Quick feet across the court', 40], ['Lunges', 'One leg, then the other', 40], ['Star jumps', 'Land softly', 35], ['Shadow smashes', 'Swing without the shuttle', 40], ['Easy rally', 'Hit gently with a partner', 60]];
export default function Warmup({ go }) {
  const X = useStore(), i = useSafeAreaInsets(), { height } = useWindowDimensions(), [k, setK] = useState(0), [left, setL] = useState(MOVES[0][2]), [run, setRun] = useState(true), end = useRef(Date.now() + MOVES[0][2] * 1000), m = MOVES[k];
  const say = t => { if (X.S.set.voice) try { Speech.stop(); Speech.speak(t, { language: 'en-IN' }); } catch {} };
  const to = n => { if (n >= MOVES.length) { say('Warm-up done. Have a good game.'); X.setting({ warm: new Date().toDateString() }); return go('home'); } setK(n); setL(MOVES[n][2]); end.current = Date.now() + MOVES[n][2] * 1000; say(MOVES[n][0] + '. ' + MOVES[n][1]); };
  useEffect(() => { say(m[0] + '. ' + m[1]); activateKeepAwakeAsync('warm').catch(() => {}); return () => { try { Speech.stop(); } catch {} Promise.resolve().then(() => deactivateKeepAwake('warm')).catch(() => {}); }; }, []);
  useEffect(() => { if (!run) return; const t = setInterval(() => { const s = Math.ceil((end.current - Date.now()) / 1000); s <= 0 ? to(k + 1) : setL(s); }, 250); return () => clearInterval(t); }, [k, run]);
  return <View style={{ flex: 1, backgroundColor: C.sunL }}><Head title="Warm-up" onBack={() => go('home')} right={<T f={F.bold}>{k + 1} of {MOVES.length}</T>} />
    <View style={{ flexDirection: 'row', gap: 4, paddingHorizontal: 20 }}>{MOVES.map((x, n) => <View key={n} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: n <= k ? C.coral : '#fff' }} />)}</View>
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 20 }}><Float by={14}><Player size={Math.min(170, height * .2)} shirt={C.coral} cheer={k % 2 === 1} flip={k % 3 === 2} /></Float><T s={44} f={F.num} a="center">{m[0]}</T><T s={18} a="center">{m[1]}</T><T s={96} f={F.num} c={C.coral}>{left}</T><T s={14} c={C.mut} a="center">Stop if anything hurts.</T></View>
    <View style={{ flexDirection: 'row', gap: 10, padding: 20, paddingBottom: i.bottom + 20 }}><Btn kind="white" outer={{ flex: 1 }} title={run ? 'Pause' : 'Continue'} onPress={() => { if (run) setRun(false); else { end.current = Date.now() + left * 1000; setRun(true); } }} /><Btn kind="go" outer={{ flex: 1 }} title={k + 1 < MOVES.length ? 'Next' : 'Finish'} onPress={() => to(k + 1)} testID="wnext" /></View></View>;
}
