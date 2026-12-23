import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { C, F } from './theme';
import { Crown, Player, Shuttle } from './art';
import { Btn, Confetti, Faces, T } from './ui';
import { useStore } from './store';

// People who turned off animations on their phone get none here either.
let calm = false; AccessibilityInfo.isReduceMotionEnabled?.().then(v => { calm = !!v; }).catch(() => {});
const nat = Platform.OS !== 'web', run = (v, toValue, duration, delay = 0, easing = Easing.out(Easing.cubic)) => Animated.timing(v, { toValue, duration, delay, easing, useNativeDriver: nat });
const mix = (v, a, b) => v.interpolate({ inputRange: [0, 1], outputRange: [a, b] });

// A page slides in a little from the side it comes from.
export function Enter({ children, dir = 1 }) {
  const v = useRef(new Animated.Value(calm ? 1 : 0)).current;
  useEffect(() => { if (!calm) run(v, 1, 240).start(); }, []);
  return <Animated.View style={{ flex: 1, opacity: v, transform: [{ translateX: mix(v, 26 * dir, 0) }] }}>{children}</Animated.View>;
}
// One thing after another: n is its place in the line.
export function Rise({ children, n = 0, by = 26, style }) {
  const v = useRef(new Animated.Value(calm ? 1 : 0)).current;
  useEffect(() => { if (!calm) Animated.spring(v, { toValue: 1, delay: Math.min(n, 9) * 55, friction: 7, tension: 70, useNativeDriver: nat }).start(); }, []);
  return <Animated.View style={[style, { opacity: v.interpolate({ inputRange: [0, .6], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ translateY: mix(v, by, 0) }, { scale: mix(v, .9, 1) }] }]}>{children}</Animated.View>;
}
export function CountUp({ v, ...p }) {
  const [n, setN] = useState(calm ? v : 0);
  useEffect(() => { if (calm || v < 1) return setN(v); let k = 0; const t = setInterval(() => { k++; setN(Math.round(v * Math.min(1, k / 12))); if (k >= 12) clearInterval(t); }, 40); return () => clearInterval(t); }, [v]);
  return <T {...p}>{n}</T>;
}

// Shown over everything for a moment: cheer() after a win, burst() when a game starts.
let tell = null; const show = x => (x.k === 'cheer' || !calm) && tell?.({ ...x, id: Date.now() });
export const cheer = x => show({ k: 'cheer', ...x }), burst = text => show({ k: 'burst', text });
export function Moments() {
  const X = useStore(), [m, setM] = useState(null), v = useRef(new Animated.Value(0)).current, { width: w } = useWindowDimensions();
  useEffect(() => { tell = setM; return () => { if (tell === setM) tell = null; }; }, []);
  const close = () => run(v, 0, 180).start(() => setM(null));
  useEffect(() => { if (!m) return; v.setValue(calm ? 1 : 0); if (!calm) Animated.spring(v, { toValue: 1, friction: 6, tension: 80, useNativeDriver: nat }).start(); const t = setTimeout(close, m.k === 'cheer' ? 2600 : 850); return () => clearTimeout(t); }, [m?.id]);
  if (!m) return null;
  const fade = v.interpolate({ inputRange: [0, .5], outputRange: [0, 1], extrapolate: 'clamp' });
  if (m.k === 'burst') return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: fade, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e8402dd9', zIndex: 30 }]}><Animated.View style={{ transform: [{ translateX: mix(v, -w, 0) }, { rotate: '-6deg' }], alignItems: 'center' }}><Shuttle size={110} tilt={60} /><T s={92} f={F.num} c="#fff">{m.text}</T></Animated.View></Animated.View>;
  return <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade, zIndex: 30, backgroundColor: C[m.side][1] }]}>{!calm && <Confetti />}<Pressable testID="cheer" accessibilityRole="button" accessibilityLabel={`${X.team(m.ids)} won. Close`} onPress={close} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}><Animated.View style={{ alignItems: 'center', gap: 10, transform: [{ scale: mix(v, .5, 1) }] }}>
    <Crown size={84} /><Faces ids={m.ids} players={X.S.players} size={104} ring={C.sun} /><T s={50} f={F.num} c="#fff" a="center">{X.team(m.ids)}</T><T s={26} f={F.head} c="#fff" a="center">won the game!</T>{!!m.score && <T s={64} f={F.num} c={C.sun}>{m.score}</T>}</Animated.View></Pressable></Animated.View>;
}

// The first time the app opens each day: a short rally, then the name of the app.
const KEY = 'intro-day', day = () => new Date().toDateString();
const seen = AsyncStorage.getItem(KEY).catch(() => day());
export function Intro({ skip }) {
  const { width: w, height: h } = useWindowDimensions(), [on, setOn] = useState(null), t = useRef(new Animated.Value(0)).current, up = useRef(new Animated.Value(0)).current;
  useEffect(() => { seen.then(d => { const go = d !== day() && !calm && !skip; setOn(go); if (go) AsyncStorage.setItem(KEY, day()).catch(() => {}); }); }, []);
  const end = () => run(up, 1, 380, 0, Easing.in(Easing.cubic)).start(() => setOn(false));
  useEffect(() => { if (!on) return; const a = run(t, 1, 1750, 0, Easing.linear); a.start(({ finished }) => finished && setTimeout(end, 420)); return () => a.stop(); }, [on]);
  if (on === false) return null;
  const p = Math.min(w * .3, 170), at = (a, b, x, y) => t.interpolate({ inputRange: [0, a, b, 1], outputRange: [x, x, y, y] }), base = h * .74;
  // Left racket, over to the right, back up to the middle.
  const I = [0, .18, .27, .36, .45, .54, .62, .7, 1], sx = [-.31, -.31, -.12, .1, .31, .16, .04, 0, 0].map(k => k * Math.min(w, 560)), sy = [.5, .5, .33, .33, .5, .3, .2, .22, .22].map(k => k * h);
  return <Animated.View style={[StyleSheet.absoluteFill, { zIndex: 40, backgroundColor: C.hero, overflow: 'hidden', transform: [{ translateY: mix(up, 0, -h * 1.05) }] }]}>{on && <Pressable testID="intro" accessibilityRole="button" accessibilityLabel="Daily Badminton. Open the app" onPress={end} style={{ flex: 1 }}>
    <Animated.View style={{ position: 'absolute', alignSelf: 'center', left: w / 2 - h * .36, top: h * .1, width: h * .72, height: h * .72, borderRadius: h, backgroundColor: C.heroL, transform: [{ scale: at(0, .3, .2, 1) }] }} />
    <View style={{ position: 'absolute', left: 0, right: 0, top: base + p * .1, bottom: 0, backgroundColor: C.blue, borderTopWidth: 5, borderColor: '#fff' }} />
    <Animated.View style={{ position: 'absolute', left: w / 2 - Math.min(w, 560) * .4 - p * .3, top: base - p * 1.2, transform: [{ translateX: at(0, .15, -w * .6, 0) }, { translateY: t.interpolate({ inputRange: [0, .13, .2, .28, 1], outputRange: [0, 0, -26, 0, 0] }) }] }}><Player size={p} /></Animated.View>
    <Animated.View style={{ position: 'absolute', right: w / 2 - Math.min(w, 560) * .4 - p * .3, top: base - p * 1.2, transform: [{ translateX: at(0, .15, w * .6, 0) }, { translateY: t.interpolate({ inputRange: [0, .37, .45, .53, 1], outputRange: [0, 0, -26, 0, 0] }) }] }}><Player size={p} flip shirt={C.ink} shorts={C.blue} skin="#e0a27a" hair="#3b1c12" /></Animated.View>
    <Animated.View style={{ position: 'absolute', left: w / 2 - 35, top: -35, opacity: t.interpolate({ inputRange: [0, .1, .18, 1], outputRange: [0, 0, 1, 1] }), transform: [{ translateX: t.interpolate({ inputRange: I, outputRange: sx }) }, { translateY: t.interpolate({ inputRange: I, outputRange: sy }) }, { rotate: t.interpolate({ inputRange: [0, .18, .45, .46, .7, 1], outputRange: ['240deg', '240deg', '300deg', '60deg', '20deg', '20deg'] }) }, { scale: t.interpolate({ inputRange: [0, .5, .72, .8, 1], outputRange: [1, 1, 2, 1.7, 1.7] }) }] }}><Shuttle size={70} /></Animated.View>
    <View style={{ position: 'absolute', left: 0, right: 0, top: h * .31, alignItems: 'center' }}>{['Daily', 'Badminton'].map((s, k) => <Animated.View key={s} style={{ opacity: at(.62, .7, 0, 1), transform: [{ translateX: at(.62 + k * .05, .78 + k * .05, k ? w : -w, 0) }] }}><T s={Math.min(k ? 72 : 56, w * (k ? .175 : .135))} f={F.num} c="#fff" style={{ textShadowColor: '#0003', textShadowRadius: 12 }}>{s}</T></Animated.View>)}</View></Pressable>}</Animated.View>;
}

// One broken page must not take the whole app down.
export class Safe extends React.Component {
  state = { er: null };
  static getDerivedStateFromError(er) { return { er }; }
  render() {
    if (!this.state.er) return this.props.children;
    return <View style={{ flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 30 }}><Shuttle size={80} tilt={140} /><T s={28} f={F.head} a="center">This page did not open</T><T c={C.mut} a="center">Your scores are safe. Please try again.</T><Btn kind="go" title="Try again" testID="again" onPress={() => { this.setState({ er: null }); this.props.onReset?.(); }} style={{ paddingHorizontal: 30 }} /></View>;
  }
}
