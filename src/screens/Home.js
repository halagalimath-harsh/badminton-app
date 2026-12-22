import React from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '../theme';
import { Crown, Icon, Player, Shuttle } from '../art';
import { Avatar, Btn, Card, Float, H, Page, T, Tap, Tile, st } from '../ui';
import { inRange, longToday, plural, today, useStore } from '../store';
import { useCloud } from '../cloud';
import { liveState, table } from '../rules';
import MatchCard from '../MatchCard';

export const toggleHere = (X, id) => { const a = new Set(X.away); a.has(id) ? a.delete(id) : a.add(id); X.setting({ away: { day: today(), ids: [...a] } }); };

export default function Home({ go, edit, who }) {
  const X = useStore(), cloud = useCloud(), { S, name, team } = X, i = useSafeAreaInsets(), w = Math.min(useWindowDimensions().width, 640), h = Math.min(w * .84, 380);
  const ms = inRange(S.matches, 'today'), tb = table(ms), top = tb[0], mine = tb.find(x => x.id === X.me), few = X.active.length < 2, L = S.live && liveState(S.live);
  const hi = Math.max(0, ...ms.flatMap(m => m.games.flatMap(g => [g.a, g.b]))), pts = ms.flatMap(m => m.games).reduce((n, g) => n + g.a + g.b, 0), art = Math.min(h * .62, 210);
  const hero = <View style={{ height: h + i.top, backgroundColor: C.hero, borderBottomLeftRadius: 38, borderBottomRightRadius: 38, overflow: 'hidden' }}>
    <View style={{ position: 'absolute', right: -h * .2, top: i.top + h * .16, width: h, height: h, borderRadius: h, backgroundColor: C.heroL }} />
    <Player size={art} style={{ position: 'absolute', right: 2, bottom: 6 }} />
    <Float style={{ position: 'absolute', right: art * .6, top: i.top + 14 }}><Shuttle size={46} tilt={-42} /></Float>
    <View style={{ flex: 1, paddingTop: i.top + 18, paddingLeft: 22, paddingBottom: 26, justifyContent: 'space-between', width: w * .62 }}>
      <View style={{ maxWidth: w * .5 }}><T s={18} f={F.bold} c="#fff" numberOfLines={1}>{X.me ? 'Hi ' + name(X.me) : 'Daily Badminton'}</T><T s={15} f={F.bold} c="#fff" numberOfLines={1}>{cloud.group?.name ?? longToday()}</T></View>
      {L ? <View><T s={18} f={F.bold} c="#fff">Match is on</T><T s={74} f={F.num} c="#fff">{L.g.A}–{L.g.B}</T></View> : <T s={Math.min(46, w * .117)} f={F.num} c="#fff">{few ? 'Add your friends and play' : 'Ready for today’s game?'}</T>}
      <Btn kind="white" title={L ? 'Open match' : few ? 'Add players' : 'Start match'} onPress={() => go(L ? 'live' : few ? 'players' : 'setup')} testID={L ? 'resume' : 'startm'} outer={{ alignSelf: 'flex-start' }} style={{ paddingHorizontal: 24 }} />
    </View></View>;
  return <Page top={hero}>
    {L && <T a="center" f={F.bold} style={{ marginBottom: -8 }}>{team(S.live.a)} against {team(S.live.b)}</T>}
    <View style={{ gap: 22 }}><H>Today</H><View style={{ flexDirection: 'row', gap: 10 }}><Tile v={ms.length} l="Matches" c={0} /><Tile v={pts} l="Points played" c={1} />{X.me ? <Tile v={mine ? `${mine.w} of ${mine.n}` : '0'} l="You won" c={2} /> : <Tile v={hi} l="Best score" c={2} />}</View></View>
    {top && <Tap onPress={() => who(top.id)} scale={.98} testID="top"><Card bg={C.ink} style={[st.row, { gap: 16, padding: 18 }]}><View style={{ position: 'absolute', right: -30, top: -34, width: 150, height: 150, borderRadius: 75, backgroundColor: '#262b45' }} /><View style={{ alignItems: 'center' }}><Crown size={34} /><Avatar p={S.players[top.id]} size={62} ring={C.sun} /></View><View style={{ flex: 1 }}><T s={15} f={F.bold} c={C.sun}>Top performer today</T><T s={38} f={F.num} c="#fff" numberOfLines={1} adjustsFontSizeToFit>{name(top.id)}</T><T s={15} c="#d5d9ea">{plural(top.pf, 'team point')}</T></View><View style={{ alignItems: 'center' }}><T s={46} f={F.num} c="#fff">{top.w}</T><T s={15} f={F.bold} c="#fff">won</T></View></Card></Tap>}
    {X.active.length > 0 && <View style={{ gap: 20 }}><H>Who is here today?</H><ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>{X.active.map(p => { const on = !X.away.includes(p.id); return <Tap key={p.id} selected={on} label={`${p.name}, ${on ? 'here' : 'away'}`} testID="here" onPress={() => toggleHere(X, p.id)} style={{ alignItems: 'center', width: 70, gap: 4 }}><View style={{ opacity: on ? 1 : .35 }}><Avatar p={p} size={56} ring={on ? '#20b486' : C.line} /></View>{on && <View style={{ position: 'absolute', right: 2, top: 42, width: 22, height: 22, borderRadius: 11, backgroundColor: '#0b8a68', borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icon n="check" size={12} color="#fff" w={4} /></View>}<T s={15} f={F.bold} c={on ? C.ink : C.mut} numberOfLines={1}>{p.name}</T></Tap>; })}
      <Tap onPress={() => go('players')} testID="addp" style={{ alignItems: 'center', width: 70, gap: 4 }}><View style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><Icon n="plus" size={26} color={C.coral} /></View><T s={15} f={F.bold} c={C.coral}>Add</T></Tap></ScrollView></View>}
    {S.matches.length > 0 ? <View style={{ gap: 12 }}><H right={<Tap onPress={() => go('history')} style={{ padding: 10, marginRight: -10 }}><T f={F.bold} c={C.coral}>See all</T></Tap>}>Latest matches</H><View />{S.matches.slice(-3).reverse().map(m => <MatchCard key={m.id} m={m} onPress={() => edit(m)} />)}</View>
      : <Card style={{ gap: 14 }}><T s={24} f={F.head}>How it works</T>{['Add the names of everyone who plays', 'Pick two or four players and start', 'Tap the side that wins each point'].map((t, k) => <View key={t} style={[st.row, { gap: 12 }]}><View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: [C.coral, C.blue, '#0b8a68'][k], alignItems: 'center', justifyContent: 'center' }}><T f={F.bold} c="#fff">{k + 1}</T></View><T style={{ flex: 1 }}>{t}</T></View>)}</Card>}
  </Page>;
}
