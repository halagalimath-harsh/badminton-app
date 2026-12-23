import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';
import { C, F } from './theme';
import { Player, Shuttle } from './art';
import { Rise } from './motion';
import { Avatar, T, Tap } from './ui';

let risen = false; // the sun comes up once, when the app opens
// The sky follows the clock: sunrise, day, sunset, night.
const SKY = { dawn: ['#d93a2b', '#f56a3a', '#ff9d52'], day: ['#1c5fd6', '#3f95f2', '#a9dcff'], dusk: ['#7a2352', '#e2513c', '#ffb25e'], night: ['#0e1330', '#1d2a63', '#3d55a8'] };
export const partOf = h => h < 5 || h >= 19 ? 'night' : h < 9 ? 'dawn' : h < 16 ? 'day' : 'dusk';
export const hello = h => h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
export function Sky({ w, h, hour }) {
  const p = partOf(hour), c = SKY[p], dark = p === 'night', hill = { dawn: ['#b93629', '#8c2430'], day: ['#1f8f7a', '#14705f'], dusk: ['#6a1f45', '#451536'], night: ['#16204a', '#0c1230'] }[p];
  const sun = { dawn: [338, 122, 34], day: [338, 104, 26], dusk: [338, 126, 34], night: [338, 104, 22] }[p];
  const up = useRef(new Animated.Value(risen ? 1 : 0)).current; useEffect(() => { if (risen) return; risen = true; Animated.timing(up, { toValue: 1, duration: 1500, delay: 250, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start(); }, []);
  const box = { width: w, height: h, viewBox: '0 0 400 220', preserveAspectRatio: 'xMidYMax slice' }, on = { position: 'absolute', top: 0, left: 0 };
  return <View pointerEvents="none" style={on}><Svg {...box} style={on}>
    <Defs><LinearGradient id={'sky' + p} x1="0" y1="0" x2="0" y2="1">{c.map((k, i) => <Stop key={i} offset={i / 2} stopColor={k} />)}</LinearGradient></Defs>
    <Rect x="-200" y="-200" width="800" height="201" fill={c[0]} /><Rect x="-200" width="800" height="220" fill={`url(#sky${p})`} />
    {dark && [[30, 30], [80, 58], [140, 22], [205, 46], [250, 20], [368, 100], [20, 96], [172, 84], [272, 92]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={i % 3 ? 1.4 : 2.2} fill="#fff" opacity=".85" />)}
  </Svg>
  <Animated.View style={[on, { transform: [{ translateY: up.interpolate({ inputRange: [0, 1], outputRange: [h * .5, 0] }) }] }]}><Svg {...box}>
    {[2.1, 1.55, 1].map((k, i) => <Circle key={k} cx={sun[0]} cy={sun[1]} r={sun[2] * k} fill={dark ? '#dfe7ff' : '#fff3c4'} opacity={[.14, .24, 1][i]} />)}
    {dark && <Circle cx={sun[0] + 9} cy={sun[1] - 5} r={sun[2] * .86} fill="#1a2557" />}
  </Svg></Animated.View>
  <Svg {...box} style={on}>
    {!dark && [[246, 62, .9], [40, 134, .7]].map(([x, y, s], i) => <G key={i} opacity=".32" fill="#fff"><Ellipse cx={x} cy={y} rx={26 * s} ry={7 * s} /><Ellipse cx={x + 12 * s} cy={y - 6 * s} rx={14 * s} ry={8 * s} /></G>)}
    <Path d="M-200 176 Q-60 140 60 172 T260 160 T460 170 T640 160 V230 H-200Z" fill={hill[0]} />
    <G fill={hill[1]}><Path d="M226 206V160Q278 126 330 160V206Z" /><Rect x="216" y="186" width="124" height="40" />{[34, 366, 388].map(x => <G key={x}><Rect x={x} y="166" width="4" height="44" /><Path d={`M${x + 2} 168q-18-12-26 2q14-6 26-2q-10-20-22-18q16 2 22 18q10-20 22-18q-14 4-22 18q18-10 26 2q-14-6-26-2z`} /></G>)}</G>
    <G fill={dark ? '#ffd98a' : '#fff'} opacity={dark ? .9 : .28}>{[245, 267, 289, 311].map(x => <Rect key={x} x={x - 5} y="166" width="10" height="13" rx="2" />)}</G>
    <Path d="M-200 198 Q100 186 600 200 V230 H-200Z" fill={hill[1]} />
  </Svg></View>;
}

const SKIN = ['#a86742', '#e0a27a', '#8a5234', '#c98a5e'], HAIR = ['#2a1a18', '#3b1c12', '#1b1517'];
const Name = ({ children, me }) => <View style={{ backgroundColor: me ? C.sun : '#fff', borderRadius: 11, paddingHorizontal: 8, paddingVertical: 1, marginTop: -5, maxWidth: 104 }}><T s={14} f={F.bold} c={C.ink} numberOfLines={1}>{children}</T></View>;

// The court from above and behind. Players on court, waiting players on the bench.
export function Court({ X, a, b, bench = [], score, onPress, onEmpty, note, live }) {
  // While a game is on, the shuttle flies for a minute and the players jump for it.
  const fly = useRef(new Animated.Value(0)).current, nat = Platform.OS !== 'web';
  useEffect(() => { if (!live) return; fly.setValue(0); const l = Animated.loop(Animated.timing(fly, { toValue: 1, duration: 2600, easing: Easing.linear, useNativeDriver: nat }), { iterations: 24 }); l.start(); return () => l.stop(); }, [live]);
  const path = (k, o) => fly.interpolate({ inputRange: [0, .12, .25, .38, .5, .62, .75, .88, 1], outputRange: o.map(v => v * k) }), jump = team => fly.interpolate({ inputRange: [0, .08, .42, .5, .58, .92, 1], outputRange: team === 'A' ? [-9, 0, 0, 0, 0, 0, -9] : [0, 0, 0, -8, 0, 0, 0] });
  const w = Math.min(useWindowDimensions().width, 640) - 40, h = Math.min(w * .82, 400), fig = Math.min(w * .18, 88);
  const spot = (id, k, n, team) => {
    const near = team === 'A', x = n === 1 ? .5 : k ? (near ? .73 : .67) : (near ? .27 : .33), y = near ? .5 : .055, s = near ? fig : fig * .86;
    return <Tap key={team + k} onPress={() => id ? onPress?.(id) : onEmpty?.()} disabled={id ? !onPress : !onEmpty} testID={id ? 'oncourt' : 'empty'} label={id ? `${X.name(id)}, on court` : 'Free place'} outer={{ position: 'absolute', left: w * x - 55, top: h * y, width: 110 }} style={{ alignItems: 'center', opacity: 1 }}>
      {id ? <Rise key={id} n={k + (near ? 2 : 0)} by={-40} style={{ alignItems: 'center' }}><Animated.View style={live ? { transform: [{ translateY: jump(team) }] } : null}><Player size={s} shirt={team === 'A' ? '#ff5a45' : '#2f6bff'} skin={SKIN[(X.S.players[id]?.c ?? 0) % 4]} hair={HAIR[(X.S.players[id]?.c ?? 0) % 3]} shorts="#fff" band={C.sun} flip={k === 1} /></Animated.View><Name me={id === X.me}>{id === X.me ? 'You' : X.name(id)}</Name></Rise>
        : <View style={{ height: s * 1.5 + 14, alignItems: 'center', justifyContent: 'flex-end' }}><View style={{ width: 58, height: 58, borderRadius: 29, borderWidth: 2.5, borderStyle: 'dashed', borderColor: '#fff', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff22' }}><T s={26} f={F.num} c="#fff">?</T></View></View>}</Tap>;
  };
  return <View style={{ borderRadius: 28, overflow: 'hidden', backgroundColor: '#f3b06a' }}>
    <View style={{ width: w, height: h }}>
      <Svg width={w} height={h} viewBox="0 0 400 368" preserveAspectRatio="none" style={{ position: 'absolute' }}>
        <Defs><LinearGradient id="mat" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#0c8a78" /><Stop offset="1" stopColor="#12b095" /></LinearGradient><LinearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#d98a48" /><Stop offset="1" stopColor="#f6bb78" /></LinearGradient></Defs>
        <Rect width="400" height="368" fill="url(#wood)" />{[...Array(9)].map((_, i) => <Line key={i} x1={200 + (i - 4) * 38} y1="0" x2={200 + (i - 4) * 62} y2="368" stroke="#b96f33" strokeWidth="1.500" opacity=".45" />)}
        <Polygon points="62,22 338,22 388,356 12,356" fill="url(#mat)" stroke="#fff" strokeWidth="4" />
        <G stroke="#fff" strokeWidth="2.500" opacity=".9"><Line x1="82" y1="22" x2="38" y2="356" /><Line x1="318" y1="22" x2="362" y2="356" /><Line x1="59" y1="42" x2="341" y2="42" /><Line x1="15" y1="330" x2="385" y2="330" /><Line x1="46" y1="128" x2="354" y2="128" /><Line x1="30" y1="236" x2="370" y2="236" /><Line x1="200" y1="22" x2="200" y2="128" /><Line x1="200" y1="236" x2="200" y2="356" /></G>
      </Svg>
      {b.map((id, k) => spot(id, k, b.length, 'B'))}
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: h * .4 }}><Svg width={w} height={h * .115} viewBox="0 0 400 44" preserveAspectRatio="none"><Rect x="26" y="0" width="7" height="44" rx="3" fill="#ffc24a" /><Rect x="367" y="0" width="7" height="44" rx="3" fill="#ffc24a" /><Rect x="33" y="4" width="334" height="30" fill="#0a2b33" opacity=".38" />{[...Array(42)].map((_, i) => <Line key={i} x1={37 + i * 8} y1="4" x2={37 + i * 8} y2="34" stroke="#fff" strokeWidth=".8" opacity=".55" />)}{[12, 19, 26].map(y => <Line key={y} x1="33" y1={y} x2="367" y2={y} stroke="#fff" strokeWidth=".8" opacity=".55" />)}<Rect x="33" y="1" width="334" height="6" fill="#fff" /></Svg></View>
      {a.map((id, k) => spot(id, k, a.length, 'A'))}
      {live && <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -14, top: -14, transform: [{ translateX: path(w, [.34, .45, .56, .66, .73, .6, .5, .42, .34]) }, { translateY: path(h, [.5, .24, .08, .02, .08, .02, .12, .3, .5]) }, { rotate: fly.interpolate({ inputRange: [0, .25, .5, .51, .75, 1], outputRange: ['200deg', '240deg', '330deg', '20deg', '-10deg', '-40deg'] }) }] }}><Shuttle size={30} /></Animated.View>}
      {score && ['B', 'A'].map((s, i) => <View key={s} pointerEvents="none" style={{ position: 'absolute', right: 10, top: i ? h * .55 : h * .08, backgroundColor: C[s][1], borderRadius: 14, minWidth: 48, alignItems: 'center', paddingHorizontal: 8, borderWidth: 2, borderColor: '#fff' }}><T s={34} f={F.num} c="#fff">{score[s]}</T></View>)}
    </View>
    {bench.length > 0 && <View style={{ backgroundColor: '#f8c98f', paddingTop: 10, paddingBottom: 12, paddingHorizontal: 12 }}><T s={14} f={F.bold} c="#5f3410">{note ?? 'Waiting on the bench'}</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingTop: 8, paddingHorizontal: 6 }}>{bench.map(i => <Tap key={i} testID="bench" onPress={() => onPress?.(i)} label={X.name(i) + ', waiting'} style={{ alignItems: 'center', width: 58 }}><Avatar p={X.S.players[i]} size={44} ring="#fff" /><T s={13} f={F.bold} c="#3f220a" numberOfLines={1}>{i === X.me ? 'You' : X.name(i)}</T></Tap>)}</View>
      <View style={{ height: 9, borderRadius: 5, backgroundColor: '#8a4f1f', marginTop: 4 }} /><View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 22 }}>{[0, 1].map(k => <View key={k} style={{ width: 9, height: 12, backgroundColor: '#6b3b14' }} />)}</View></View>}
  </View>;
}
