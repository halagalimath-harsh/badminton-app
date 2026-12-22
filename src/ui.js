import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, avColor } from './theme';
import { Icon } from './art';

export const T = ({ s = 16, f = F.body, c = C.ink, a, style, children, ...p }) =>
  <Text maxFontSizeMultiplier={1.25} {...p} style={[{ fontFamily: f, fontSize: s, lineHeight: Math.round(s * (s > 24 ? 1.08 : 1.35)), color: c, textAlign: a }, style]}>{children}</Text>;

export const Bg = ({ children }) => <LinearGradient colors={[C.bg0, C.bg1, C.bg2]} locations={[0, .45, 1]} style={{ flex: 1 }}>{children}</LinearGradient>;

export function Tap({ onPress, style, children, label, disabled, scale = .96, ...p }) {
  const v = useRef(new Animated.Value(1)).current, to = x => Animated.spring(v, { toValue: x, useNativeDriver: Platform.OS !== 'web', speed: 40, bounciness: 6 }).start();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled, ...(p.selected === undefined ? {} : { selected: p.selected }) }} disabled={disabled} onPress={onPress} onPressIn={() => to(scale)} onPressOut={() => to(1)} testID={p.testID} style={p.outer}>
    <Animated.View style={[style, { transform: [{ scale: v }] }, disabled && { opacity: .45 }]}>{children}</Animated.View></Pressable>;
}

export function Btn({ title, onPress, icon, kind = 'ghost', style, outer, disabled, testID }) {
  const g = kind === 'go' ? ['#ffe07a', C.goldD] : kind === 'A' ? C.A : kind === 'B' ? C.B : null, col = kind === 'go' ? C.dark : C.ink;
  const inner = <>{icon && <Icon n={icon} size={20} color={col} w={2.4} />}<T f={F.bold} c={col} s={16}>{title}</T></>;
  return <Tap onPress={onPress} disabled={disabled} testID={testID} outer={outer} style={[st.btn, !g && st.ghost, g && st.glow, style]}>
    {g ? <LinearGradient colors={g} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.bi}>{inner}</LinearGradient> : <View style={st.bi}>{inner}</View>}</Tap>;
}

export const Avatar = ({ p, size = 44, ring }) => (
  <View style={{ padding: ring ? 3 : 0, borderRadius: size, backgroundColor: ring || 'transparent' }}>
    <LinearGradient colors={avColor(p)} start={{ x: .1, y: 0 }} end={{ x: .9, y: 1 }} style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <View style={{ position: 'absolute', top: -size * .5, left: -size * .2, width: size * 1.4, height: size, borderRadius: size, backgroundColor: '#fff', opacity: .16 }} />
      <Text allowFontScaling={false} style={{ fontFamily: F.num, fontSize: size * .5, color: '#fff', textShadowColor: '#0006', textShadowRadius: 4, textShadowOffset: { width: 0, height: 1 }, paddingRight: size * .04 }}>{initials(p?.name)}</Text>
    </LinearGradient>
  </View>);
const initials = n => { const w = (n || '?').trim().split(/\s+/); return (w.length > 1 ? w[0][0] + w[1][0] : [...w[0]].slice(0, 2).join('')).toUpperCase(); };

export const Card = ({ style, children, colors }) => <LinearGradient colors={colors ?? [C.card2, C.card]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[st.card, style]}>{children}</LinearGradient>;

export const Seg = ({ opts, value, onChange, style }) => (
  <View style={[st.seg, style]}>{opts.map(([v, l]) => <Pressable key={String(v)} testID={'seg-' + v} accessibilityRole="button" accessibilityState={{ selected: v === value }} onPress={() => onChange(v)} style={[st.segi, v === value && { backgroundColor: C.ink }]}>
    <T s={15} f={F.bold} c={v === value ? C.dark : C.mut} numberOfLines={1}>{l}</T></Pressable>)}</View>);

export function Page({ title, right, children, pad = true }) {
  const i = useSafeAreaInsets();
  return <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 + i.bottom, alignItems: 'center' }}>
    <View style={{ width: '100%', maxWidth: 620 }}>
      {title && <View style={{ paddingTop: i.top + 14, paddingHorizontal: 18, paddingBottom: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><T s={38} f={F.num}>{title}</T>{right}</View>}
      <View style={pad && { paddingHorizontal: 18, gap: 18 }}>{children}</View>
    </View></ScrollView>;
}

export function Sheet({ open, onClose, children }) {
  const i = useSafeAreaInsets(), { height } = useWindowDimensions();
  return <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: '#010d10b0' }}>
      <Pressable accessibilityLabel="Close" style={StyleSheet.absoluteFill} onPress={() => { Keyboard.dismiss(); onClose(); }} />
      <LinearGradient colors={['#13524f', C.bg1]} style={{ width: '100%', maxWidth: 620, maxHeight: height * .88, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, borderBottomWidth: 0, borderColor: C.line }}>
        <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: '#ffffff55', marginTop: 10 }} />
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: 24 + i.bottom, gap: 18 }}>{open ? children : null}</ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView></Modal>;
}

export const Input = ({ style, ...p }) => <TextInput placeholderTextColor="#7fb0aa" selectionColor={C.gold} maxFontSizeMultiplier={1.25} {...p} style={[st.input, style]} />;

export function Pop({ children, k, style }) { // springs whenever k changes
  const v = useRef(new Animated.Value(1)).current, first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } v.setValue(1.35); Animated.spring(v, { toValue: 1, useNativeDriver: Platform.OS !== 'web', friction: 4, tension: 120 }).start(); }, [k]);
  return <Animated.View style={[style, { transform: [{ scale: v }] }]}>{children}</Animated.View>;
}
export function Float({ children, style, by = 10 }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.loop(Animated.sequence([1, 0].map(x => Animated.timing(v, { toValue: x, duration: 1700, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' })))); a.start(); return () => a.stop(); }, []);
  return <Animated.View style={[style, { transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -by] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-4deg', '6deg'] }) }] }]}>{children}</Animated.View>;
}
export function Confetti() {
  const { width, height } = useWindowDimensions();
  const [bits] = useState(() => [...Array(36)].map((_, i) => ({ x: Math.random(), d: Math.random() * 900, r: 200 + Math.random() * 700, w: 7 + Math.random() * 7, c: [C.gold, C.A[0], C.B[0], '#fff', '#5ff0b0'][i % 5], v: new Animated.Value(0) })));
  useEffect(() => { const a = Animated.parallel(bits.map(b => Animated.timing(b.v, { toValue: 1, delay: b.d, duration: 2600, easing: Easing.in(Easing.quad), useNativeDriver: Platform.OS !== 'web' }))); a.start(); return () => a.stop(); }, []);
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>{bits.map((b, i) => <Animated.View key={i} style={{ position: 'absolute', left: b.x * width, top: -20, width: b.w, height: b.w * 1.6, borderRadius: 2, backgroundColor: b.c, transform: [{ translateY: b.v.interpolate({ inputRange: [0, 1], outputRange: [0, height + 60] }) }, { rotate: b.v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', b.r + 'deg'] }) }] }} />)}</View>;
}

export const st = StyleSheet.create({
  btn: { borderRadius: 16, minHeight: 50 }, bi: { borderRadius: 15, minHeight: 50, flex: 1, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 10 },
  ghost: { borderWidth: 1.5, borderColor: '#ffffff38', backgroundColor: '#ffffff12' }, glow: { shadowColor: '#000', shadowOpacity: .35, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 6 },
  card: { borderRadius: 22, padding: 16, borderWidth: 1, borderColor: '#ffffff1c', overflow: 'hidden' },
  seg: { flexDirection: 'row', backgroundColor: '#02151999', borderRadius: 14, padding: 4 }, segi: { flex: 1, minHeight: 42, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', borderRadius: 11 },
  input: { minHeight: 50, borderRadius: 14, borderWidth: 1.5, borderColor: '#ffffff45', backgroundColor: '#02151999', color: '#fff', fontFamily: F.body, fontSize: 17, paddingHorizontal: 14, paddingVertical: 10 },
  row: { flexDirection: 'row', alignItems: 'center' },
});
