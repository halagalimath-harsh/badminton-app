import React from 'react';
import { View } from 'react-native';
import { C, F, TINT } from '../theme';
import { Icon } from '../art';
import { Btn, Page, T, st } from '../ui';
import { Rise } from '../motion';
import { useStore } from '../store';

const STEPS = [
  ['check', 'Say Yes or No', 'Each evening, tell your friends if you are coming tomorrow.'],
  ['bell', 'Wake up', 'The alarm rings before you play. It stays quiet if you said No.'],
  ['people', 'Tap who came', 'At the court, tap each face. This is also your attendance.'],
  ['play', 'Start the game', 'The app makes the teams. People who waited longest play next.'],
  ['star', 'Tap who won', 'Then tap the points. Don’t remember the points? Save only the winner.'],
];
export default function Help({ go }) {
  const X = useStore();
  return <Page title="How to use" onBack={() => go('me')} bar={false}><View style={{ gap: 12 }}>{STEPS.map(([i, t, s], k) => <Rise key={t} n={k}><View style={[st.row, { gap: 16, backgroundColor: TINT[k % 4][0], borderRadius: 26, padding: 16 }]}><View style={{ width: 62, height: 62, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icon n={i} size={32} color={TINT[k % 4][1]} w={2.4} /><View style={{ position: 'absolute', left: -7, top: -7, width: 28, height: 28, borderRadius: 14, backgroundColor: TINT[k % 4][1], alignItems: 'center', justifyContent: 'center' }}><T s={16} f={F.num} c="#fff">{k + 1}</T></View></View><View style={{ flex: 1 }}><T s={21} f={F.bold}>{t}</T><T s={15} c={C.ink}>{s}</T></View></View></Rise>)}</View>
    <Btn kind="go" title="Okay, go to Today" testID="helpok" onPress={() => { X.setting({ help: true }); go('home'); }} /></Page>;
}
