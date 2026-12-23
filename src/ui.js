import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Image, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, TINT, avColor } from './theme';
import { Icon } from './art';
import * as Haptics from 'expo-haptics';

export const T = ({ s = 16, f = F.body, c = C.ink, a, style, children, ...p }) =>
  <Text maxFontSizeMultiplier={1.25} {...p} style={[{ fontFamily: f, fontSize: s, lineHeight: Math.round(s * (s > 24 ? 1.08 : 1.35)), color: c, textAlign: a }, style]}>{children}</Text>;

export const Bg = ({ children, style }) => <View style={[{ flex: 1, backgroundColor: C.bg }, style]}>{children}</View>;

export function Tap({ onPress, style, children, label, disabled, scale = .96, ...p }) {
  const v = useRef(new Animated.Value(1)).current, to = x => Animated.spring(v, { toValue: x, useNativeDriver: Platform.OS !== 'web', speed: 40, bounciness: 6 }).start();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled, ...(p.selected === undefined ? {} : { selected: p.selected }) }} disabled={disabled} onPress={onPress} onPressIn={() => to(scale)} onPressOut={() => to(1)} testID={p.testID} style={p.outer}>
    <Animated.View style={[disabled && { opacity: .45 }, style, { transform: [{ scale: v }] }]}>{children}</Animated.View></Pressable>;
}

const KIND = { go: [C.coral, '#fff'], dark: [C.ink, '#fff'], white: ['#fff', C.coral], soft: [C.soft, C.ink], blue: [C.blue, '#fff'] };
export function Btn({ title, onPress, icon, kind = 'soft', style, outer, disabled, busy, testID }) {
  const [bg, col] = KIND[kind];
  return <Tap onPress={kind === 'go' && Platform.OS !== 'web' ? () => { Haptics.selectionAsync().catch(() => {}); onPress?.(); } : onPress} disabled={disabled || busy} testID={testID} outer={outer} style={[st.btn, { backgroundColor: bg }, style]}>
    {busy ? <ActivityIndicator color={col} /> : <>{icon && <Icon n={icon} size={20} color={col} w={2.4} />}<T f={F.bold} c={col} s={17} a="center" style={{ flexShrink: 1 }}>{title}</T></>}</Tap>;
}

// Photos that people added themselves, by account id.
export const FaceCtx = createContext({});
export function Avatar({ p, size = 44, ring }) {
  const img = useContext(FaceCtx)[p?.u];
  return <View style={{ padding: ring ? Math.max(2, size * .045) : 0, borderRadius: size, backgroundColor: ring || 'transparent' }}><View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: avColor(p) }}>
    {img ? <Image source={{ uri: img }} style={{ width: size, height: size }} accessibilityIgnoresInvertColors testID="photo" /> : <Text allowFontScaling={false} style={{ fontFamily: F.bold, fontSize: size * .36, color: '#fff', letterSpacing: .5 }}>{initials(p?.name)}</Text>}</View></View>;
}
const initials = n => { const w = (n || '?').trim().split(/\s+/); return (w.length > 1 ? w[0][0] + w[1][0] : [...w[0]].slice(0, 2).join('')).toUpperCase(); };

export const Card = ({ style, children, bg = C.soft }) => <View style={[st.card, { backgroundColor: bg }, style]}>{children}</View>;
export const Tile = ({ v, l, c = 0, style }) => <Card bg={TINT[c][0]} style={[{ flex: 1, alignItems: 'center', paddingHorizontal: 4, paddingVertical: 12 }, style]}><T s={36} f={F.num} c={TINT[c][1]} numberOfLines={1} adjustsFontSizeToFit>{v}</T><T s={14} f={F.bold} c={TINT[c][1]} a="center">{l}</T></Card>;

export const Seg = ({ opts, value, onChange, style }) => (
  <View style={[st.seg, style]}>{opts.map(([v, l]) => <Pressable key={String(v)} testID={'seg-' + v} accessibilityRole="button" accessibilityState={{ selected: v === value }} onPress={() => onChange(v)} style={[st.segi, v === value && { backgroundColor: '#fff', ...st.lift }]}>
    <T s={15} f={F.bold} c={v === value ? C.ink : C.mut} numberOfLines={1}>{l}</T></Pressable>)}</View>);

export const Head = ({ title, onBack, right }) => { const i = useSafeAreaInsets(); return <View style={[st.row, { paddingTop: i.top + 12, paddingHorizontal: 20, paddingBottom: 10, gap: 10, minHeight: i.top + 66 }]}>
  {onBack && <Tap onPress={onBack} label="Back" testID="back" style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><Icon n="back" /></Tap>}<T s={36} f={F.num} style={{ flex: 1 }} numberOfLines={1} adjustsFontSizeToFit accessibilityRole="header">{title}</T>{right}</View>; };
export function Page({ title, right, onBack, children, top, bar = true }) {
  const i = useSafeAreaInsets();
  return <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: (bar ? 100 : 30) + i.bottom, alignItems: 'center' }}>
    <View style={{ width: '100%', maxWidth: 640 }}>{top}{title && <Head title={title} right={right} onBack={onBack} />}<View style={{ paddingHorizontal: 20, paddingTop: top ? 20 : 6, gap: 22 }}>{children}</View></View></ScrollView>;
}
export const H = ({ children, right }) => <View style={[st.row, { justifyContent: 'space-between', minHeight: 44, marginBottom: -12 }]}><T s={26} f={F.head} accessibilityRole="header">{children}</T>{right}</View>;
export const Row = ({ icon, title, sub, onPress, right, color = C.ink, testID }) => <Tap onPress={onPress} disabled={!onPress} testID={testID} scale={.98} style={[st.row, { opacity: 1, gap: 14, minHeight: 62, paddingVertical: 8, borderBottomWidth: 1, borderColor: C.line }]}><View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><Icon n={icon} size={21} color={color} /></View><View style={{ flex: 1 }}><T s={17} f={F.bold} c={color}>{title}</T>{!!sub && <T s={14} c={C.mut}>{sub}</T>}</View>{right ?? (onPress && <Icon n="right" size={19} color={C.mut} />)}</Tap>;

export function Sheet({ open, onClose, children }) {
  const i = useSafeAreaInsets(), { height } = useWindowDimensions();
  return <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: '#13201d99' }}>
      <Pressable accessibilityLabel="Close" style={StyleSheet.absoluteFill} onPress={() => { Keyboard.dismiss(); onClose(); }} />
      <View style={{ width: '100%', maxWidth: 640, maxHeight: height * .9, borderTopLeftRadius: 30, borderTopRightRadius: 30, backgroundColor: '#fff' }}>
        <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: '#d5d8e3', marginTop: 10 }} />
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: 24 + i.bottom, gap: 18 }}>{open ? children : null}</ScrollView>
      </View>
    </KeyboardAvoidingView></Modal>;
}

export const Input = ({ style, ...p }) => <TextInput placeholderTextColor="#767b91" selectionColor={C.coral} maxFontSizeMultiplier={1.25} {...p} style={[st.input, style]} />;

export function Pop({ children, k, style, when = true }) { // springs whenever k changes
  const v = useRef(new Animated.Value(1)).current, first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } if (!when) return; v.setValue(1.35); Animated.spring(v, { toValue: 1, useNativeDriver: Platform.OS !== 'web', friction: 4, tension: 120 }).start(); }, [k]);
  return <Animated.View style={[style, { transform: [{ scale: v }] }]}>{children}</Animated.View>;
}
export function Float({ children, style, by = 10 }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.loop(Animated.sequence([1, 0].map(x => Animated.timing(v, { toValue: x, duration: 1700, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' })))); a.start(); return () => a.stop(); }, []);
  return <Animated.View style={[style, { transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -by] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-4deg', '6deg'] }) }] }]}>{children}</Animated.View>;
}
export function Confetti() {
  const { width, height } = useWindowDimensions();
  const [bits] = useState(() => [...Array(26)].map((_, i) => ({ x: Math.random(), d: Math.random() * 900, r: 200 + Math.random() * 700, w: 5 + Math.random() * 4, c: [C.sun, '#fff', '#f7dc97'][i % 3], v: new Animated.Value(0) })));
  useEffect(() => { const a = Animated.parallel(bits.map(b => Animated.timing(b.v, { toValue: 1, delay: b.d, duration: 2600, easing: Easing.in(Easing.quad), useNativeDriver: Platform.OS !== 'web' }))); a.start(); return () => a.stop(); }, []);
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>{bits.map((b, i) => <Animated.View key={i} style={{ position: 'absolute', left: b.x * width, top: -20, width: b.w, height: b.w * 1.6, borderRadius: 2, backgroundColor: b.c, transform: [{ translateY: b.v.interpolate({ inputRange: [0, 1], outputRange: [0, height + 60] }) }, { rotate: b.v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', b.r + 'deg'] }) }] }} />)}</View>;
}

export const st = StyleSheet.create({
  btn: { borderRadius: 18, minHeight: 54, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 10 },
  lift: { shadowColor: '#13201d', shadowOpacity: .14, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  card: { borderRadius: 24, padding: 16, overflow: 'hidden' },
  seg: { flexDirection: 'row', backgroundColor: C.soft, borderRadius: 16, padding: 4 }, segi: { flex: 1, minHeight: 44, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', borderRadius: 13 },
  input: { minHeight: 54, borderRadius: 16, borderWidth: 1.5, borderColor: '#c9cddb', backgroundColor: '#fff', color: C.ink, fontFamily: F.body, fontSize: 17, paddingHorizontal: 15, paddingVertical: 10 },
  row: { flexDirection: 'row', alignItems: 'center' },
});

export const Field = ({ label, right, ...p }) => <View style={{ gap: 6 }}><T s={15} f={F.bold}>{label}</T><View><Input accessibilityLabel={label} {...p} style={right && { paddingRight: 70 }} />{right && <View style={{ position: 'absolute', right: 4, top: 4 }}>{right}</View>}</View></View>;
export const Faces = ({ ids, players, size = 36, ring = '#fff' }) => <View style={st.row}>{ids.map((i, k) => <View key={i} style={{ marginLeft: k ? -size * .3 : 0 }}><Avatar p={players[i]} size={size} ring={ring} /></View>)}</View>;

// Two or more answers in one control. The chosen one fills with colour, and tapping another moves the choice.
export function Choice({ opts, value, onChange, dark }) {
  return <View style={{ flexDirection: 'row', gap: 6, padding: 6, borderRadius: 22, backgroundColor: dark ? '#00000038' : C.soft }}>{opts.map(([v, l, icon, id, bg = C.coral]) => { const on = v === value; return <Tap key={String(v)} testID={id} selected={on} label={l} outer={{ flex: 1 }} onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); if (!on) onChange(v); }} style={[st.row, { justifyContent: 'center', gap: 8, minHeight: 58, borderRadius: 17, paddingHorizontal: 6, backgroundColor: on ? (dark ? '#fff' : bg) : dark ? '#ffffff14' : '#fff' }]}>
    <Pop k={on} when={on}><View style={{ width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? (dark ? bg : '#ffffff40') : 'transparent', borderWidth: on ? 0 : 2, borderColor: dark ? '#ffffff90' : '#b9c2c0' }}>{on && <Icon n={icon} size={15} color="#fff" w={3.4} />}</View></Pop><T s={17} f={F.bold} c={on ? (dark ? C.ink : '#fff') : dark ? '#fff' : C.ink} numberOfLines={1}>{l}</T></Tap>; })}</View>;
}
