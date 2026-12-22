import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '../theme';
import { Crown, Hall, Shuttle } from '../art';
import { Avatar, Btn, Card, Float, Page, T, Tap, st } from '../ui';
import { clearAll, demoData, inRange, longToday, plural, useStore } from '../store';
import { liveState, table } from '../rules';
import MatchCard from '../MatchCard';

export default function Home({ go, edit }) {
  const X = useStore(), { S, name, team } = X, i = useSafeAreaInsets(), { width } = useWindowDimensions(), w = Math.min(width, 620);
  const ms = inRange(S.matches, 'today'), tb = table(ms), top = tb[0], none = !X.active.length;
  const hi = Math.max(0, ...ms.flatMap(m => m.games.flatMap(g => [g.a, g.b]))), pts = ms.flatMap(m => m.games).reduce((n, g) => n + g.a + g.b, 0);
  const L = S.live && liveState(S.live);
  return <Page pad={false}>
    <View style={{ height: 330 + i.top, overflow: 'hidden' }}>
      <Hall width={w} height={330 + i.top} />
      <Float style={{ position: 'absolute', right: w * .16, top: i.top + 44 }}><Shuttle size={74} tilt={62} /></Float>
      <LinearGradient colors={['#04262b00', '#04262b']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 130 }} />
      <View style={{ position: 'absolute', left: 18, right: 18, bottom: 6 }}>
        <T c={C.ink} f={F.bold}>{longToday()}</T>
        <T s={50} f={F.num} style={{ textShadowColor: '#021519', textShadowRadius: 12 }}>Daily Badminton</T>
      </View>
    </View>
    <View style={{ paddingHorizontal: 18, gap: 18, paddingTop: 10 }}>
      {S.demo && <Card colors={['#6b4a12', '#4a3410']} style={[st.row, { gap: 12, paddingVertical: 10 }]}><T style={{ flex: 1 }} s={15}>These are sample players and scores.</T><Btn title="Clear" testID="clear" onPress={() => { clearAll(X); go('players'); }} /></Card>}
      {L && <Tap onPress={() => go('live')} testID="resume" style={st.glow}><LinearGradient colors={[C.A[1], '#7a2f86', C.B[1]]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ borderRadius: 22, padding: 16, gap: 4 }}>
        <T f={F.bold} s={15}>Match in progress. Tap to continue</T>
        <View style={[st.row, { justifyContent: 'space-between', gap: 10 }]}><T style={{ flex: 1 }} f={F.bold}>{team(S.live.a)}</T><T s={40} f={F.num}>{L.g.A} : {L.g.B}</T><T style={{ flex: 1 }} a="right" f={F.bold}>{team(S.live.b)}</T></View>
      </LinearGradient></Tap>}
      {none ? <Card style={{ gap: 14 }}><T s={28} f={F.head}>Who plays with you?</T><T c={C.mut}>Add your group once. After that, starting a match takes two taps.</T>
        <Btn kind="go" icon="plus" title="Add players" onPress={() => go('players')} testID="addp" /><Btn title="Look around with sample players" onPress={() => X.change(() => demoData())} testID="demo" /></Card>
        : <Btn kind="go" title={L ? 'Continue match' : 'Start a match'} onPress={() => go(L ? 'live' : 'setup')} testID="startm" />}
      {top && <Tap onPress={() => go('ranking')} scale={.98} style={st.glow}><LinearGradient colors={['#ffe07a', '#f7a928', '#e8622f']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 24, padding: 18, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', right: -24, bottom: -34, opacity: .35 }}><Shuttle size={170} tilt={-28} /></View>
        <View style={[st.row, { gap: 16 }]}><View style={{ alignItems: 'center' }}><Crown size={40} /><Avatar p={S.players[top.id]} size={74} ring="#fff" /></View>
          <View style={{ flex: 1 }}><T f={F.bold} c={C.dark}>Today’s top performer</T><T s={42} f={F.num} c={C.dark} numberOfLines={1} adjustsFontSizeToFit>{name(top.id)}</T>
            <T f={F.bold} c={C.dark}>{top.w} of {top.n} won, {top.pf} points</T></View></View>
      </LinearGradient></Tap>}
      {!none && <View style={{ flexDirection: 'row', gap: 10 }}>{[[ms.length, 'Matches'], [pts, 'Rallies'], [hi || '–', 'Best team score']].map(([v, l], k) => <Card key={l} style={{ flex: 1, alignItems: 'center', paddingHorizontal: 6 }}><T s={40} f={F.num} c={[C.B[0], '#ffa27c', C.gold][k]}>{v}</T><T s={14} c={C.mut} a="center">{l}</T></Card>)}</View>}
      {!!S.matches.length && <View style={{ gap: 10 }}><View style={[st.row, { justifyContent: 'space-between' }]}><T s={26} f={F.head}>Latest matches</T><Tap onPress={() => go('history')} style={{ padding: 10 }}><T f={F.bold} c={C.gold}>See all</T></Tap></View>
        {S.matches.slice(-3).reverse().map(m => <MatchCard key={m.id} m={m} onPress={() => edit(m)} />)}</View>}
      {!none && !S.matches.length && <T c={C.mut} a="center">{plural(X.active.length, 'player')} ready. Your first match will appear here.</T>}
    </View>
  </Page>;
}
