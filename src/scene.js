import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, G, Line, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';
import { C, F } from './theme';
import { Rise, calmNow } from './motion';
import { Avatar, T, Tap } from './ui';

export const hello = h => h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
// A court under the hall lights. The light is a little warmer in the morning and evening.
export function Hall({ w, h, hour = 12, id = 'h' }) {
  const warm = hour < 9 || hour >= 16;
  return <Svg pointerEvents="none" width={w} height={h} viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" style={{ position: 'absolute', top: 0, left: 0 }}>
    <Defs><LinearGradient id={id + 'a'} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#072a22" /><Stop offset=".55" stopColor={C.hero} /><Stop offset="1" stopColor="#0f5745" /></LinearGradient><RadialGradient id={id + 'b'} cx=".82" cy="0" r=".95"><Stop offset="0" stopColor={warm ? '#f3cf85' : '#d5efe4'} stopOpacity=".5" /><Stop offset="1" stopColor="#0b3d31" stopOpacity="0" /></RadialGradient></Defs>
    <Rect x="-300" y="-300" width="1000" height="301" fill="#072a22" /><Rect x="-300" width="1000" height="260" fill={`url(#${id}a)`} />
    <G stroke="#fff" strokeWidth="1.600" opacity=".13"><Path d="M60 128H340L430 262H-30ZM82 128L8 262M318 128L392 262M46 150H354M200 150V262M20 196H380" fill="none" /></G>
    <Rect x="-300" y="-40" width="1000" height="300" fill={`url(#${id}b)`} /></Svg>;
}

const Ring = ({ color, size }) => { // a quiet pulse while the game is on
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (calmNow()) return; const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: 1900, easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== 'web' }), { iterations: 40 }); a.start(); return () => a.stop(); }, []);
  return <Animated.View style={{ position: 'absolute', width: size, height: size, borderRadius: size, borderWidth: 3, borderColor: color, opacity: v.interpolate({ inputRange: [0, .1, 1], outputRange: [0, .8, 0] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] }) }] }} />;
};
// Minutes and seconds since the game started.
function Clock({ from }) {
  const [n, setN] = useState(Date.now()); useEffect(() => { const t = setInterval(() => setN(Date.now()), 1000); return () => clearInterval(t); }, []);
  const s = Math.max(0, Math.floor((n - from) / 1000));
  return <T s={20} f={F.num} c="#fff" testID="timer">{Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}</T>;
}

// The court from above, with the faces of the people on it. Those who wait sit below.
export function Court({ X, a, b, bench = [], score, onPress, onEmpty, note, live, from }) {
  const w = Math.min(useWindowDimensions().width, 640) - 40, h = Math.min(w * .84, 420), size = Math.min(w * .175, 84);
  const spot = (id, k, n, team) => {
    const near = team === 'A', x = n === 1 ? .5 : k ? (near ? .73 : .68) : (near ? .27 : .32), y = near ? .585 : .115, s = near ? size : size * .86;
    return <Tap key={team + k} onPress={() => id ? onPress?.(id) : onEmpty?.()} disabled={id ? !onPress : !onEmpty} testID={id ? 'oncourt' : 'empty'} label={id ? `${X.name(id)}, on court` : 'Free place'} outer={{ position: 'absolute', left: w * x - 60, top: h * y, width: 120 }} style={{ alignItems: 'center', opacity: 1 }}>
      {id ? <Rise key={id} n={k + (near ? 2 : 0)} by={14} style={{ alignItems: 'center' }}><View style={{ alignItems: 'center', justifyContent: 'center' }}>{live && <Ring color={team === 'A' ? '#ffb3a4' : '#a9c8ff'} size={s + 6} />}<Avatar p={X.S.players[id]} size={s} ring={onEmpty || !team ? '#fff' : C[team][1]} /></View><View style={{ backgroundColor: '#ffffff', borderRadius: 9, paddingHorizontal: 9, paddingVertical: 1, marginTop: -8, maxWidth: 116 }}><T s={14} f={F.bold} numberOfLines={1}>{id === X.me ? 'You' : X.name(id)}</T></View></Rise>
        : <View style={{ width: s, height: s, borderRadius: s, borderWidth: 2, borderStyle: 'dashed', borderColor: '#ffffffb0', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff14' }}><T s={30} f={F.head} c="#ffffffd0">+</T></View>}</Tap>;
  };
  return <View style={{ borderRadius: 26, overflow: 'hidden', backgroundColor: '#0f3a30' }}>
    <View style={{ width: w, height: h }}>
      <Svg width={w} height={h} viewBox="0 0 400 368" preserveAspectRatio="none" style={{ position: 'absolute' }}>
        <Defs><LinearGradient id="mat" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#1b6b55" /><Stop offset="1" stopColor="#23876b" /></LinearGradient><RadialGradient id="lamp" cx=".5" cy=".35" r=".7"><Stop offset="0" stopColor="#fff" stopOpacity=".17" /><Stop offset="1" stopColor="#fff" stopOpacity="0" /></RadialGradient></Defs>
        <Rect width="400" height="368" fill="#0f3a30" /><Polygon points="62,20 338,20 390,356 10,356" fill="url(#mat)" /><Rect width="400" height="368" fill="url(#lamp)" />
        <G stroke="#fff" strokeWidth="2" opacity=".72"><Path d="M62 20H338L390 356H10Z" fill="none" /><Line x1="82" y1="20" x2="37" y2="356" /><Line x1="318" y1="20" x2="363" y2="356" /><Line x1="59" y1="38" x2="341" y2="38" /><Line x1="14" y1="332" x2="386" y2="332" /><Line x1="47" y1="126" x2="353" y2="126" /><Line x1="29" y1="236" x2="371" y2="236" /><Line x1="200" y1="20" x2="200" y2="126" /><Line x1="200" y1="236" x2="200" y2="356" /></G>
      </Svg>
      {b.map((id, k) => spot(id, k, b.length, 'B'))}
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: h * .435 }}><Svg width={w} height={h * .09} viewBox="0 0 400 34" preserveAspectRatio="none"><Rect x="28" y="0" width="4" height="34" fill="#dfe6e3" /><Rect x="368" y="0" width="4" height="34" fill="#dfe6e3" /><Rect x="32" y="3" width="336" height="25" fill="#061f19" opacity=".42" />{[...Array(48)].map((_, i) => <Line key={i} x1={35 + i * 7} y1="3" x2={35 + i * 7} y2="28" stroke="#fff" strokeWidth=".5" opacity=".4" />)}{[9, 15, 21].map(y => <Line key={y} x1="32" y1={y} x2="368" y2={y} stroke="#fff" strokeWidth=".5" opacity=".4" />)}<Rect x="32" y="1" width="336" height="3.500" fill="#fff" /></Svg></View>
      {a.map((id, k) => spot(id, k, a.length, 'A'))}
      {live && <View pointerEvents="none" style={{ position: 'absolute', alignSelf: 'center', top: h * .435 - 6, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#061f19', borderRadius: 14, paddingHorizontal: 13, paddingVertical: 5 }}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#ff6a55' }} /><Clock from={from} /></View>}
      {score && ['B', 'A'].map((s, i) => <View key={s} pointerEvents="none" style={{ position: 'absolute', alignSelf: 'center', left: w / 2 - 28, width: 56, top: i ? h * .66 : h * .17, backgroundColor: C[s][1], borderRadius: 12, alignItems: 'center' }}><T s={32} f={F.num} c="#fff">{score[s]}</T></View>)}
    </View>
    {bench.length > 0 && <View style={{ backgroundColor: '#ffffff12', padding: 14, gap: 10 }}><T s={14} f={F.bold} c="#d9e8e2">{note ?? 'Resting this game'}</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{bench.map(i => <Tap key={i} testID="bench" onPress={() => onPress?.(i)} label={X.name(i) + ', resting'} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#ffffff1f', borderRadius: 26, padding: 5, paddingRight: 14 }}><Avatar p={X.S.players[i]} size={40} /><T s={15} f={F.bold} c="#fff" numberOfLines={1}>{i === X.me ? 'You' : X.name(i)}</T></Tap>)}</View></View>}
  </View>;
}
