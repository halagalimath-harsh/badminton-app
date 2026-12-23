import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Line, Polygon } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '../theme';
import { Icon, Player, Shuttle, Trophy } from '../art';
import { Avatar, Bg, Btn, Confetti, Float, Pop, Sheet, T, Tap, st } from '../ui';
import { uid, useStore } from '../store';
import Score from './Score';
import { liveState, other, over, replay, serveFix, serving } from '../rules';

const hush = () => { try { Promise.resolve(Speech.stop()).catch(() => {}); } catch {} };
const speak = t => { try { Speech.speak(t, { language: 'en-IN', rate: .95 }); } catch {} };
const buzz = f => { if (Platform.OS !== 'web') f().catch(() => {}); };

// The rallies after taking the last point away, or null when there is none.
const back = all => { const g = [...all]; if (!g.at(-1) && g.length > 1) g.pop(); if (!g.at(-1)) return null; g[g.length - 1] = g.at(-1).slice(0, -1); return g; };
const SIDE = { A: 'Red', B: 'Blue' };

// Diagonal arrow from the server to the receiver.
function Arrow({ g }) {
  const [z, setZ] = useState(null), up = g.srv === 'A', right = (g.side === 0) === up; // server's half of the screen
  let art = null;
  if (z) {
    const x1 = z.width * (right ? .8 : .2), x2 = z.width - x1, e = z.height < 330 ? .62 : z.height < 480 ? .69 : .8, y1 = z.height * (up ? e : 1 - e), y2 = z.height - y1, d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, tip = [x2 + ux * 14, y2 + uy * 14];
    art = <Svg width={z.width} height={z.height}><Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.sun} strokeWidth={5} strokeDasharray="13 9" strokeLinecap="round" opacity={.9} /><Circle cx={x1} cy={y1} r={8} fill={C.sun} />
      <Polygon points={`${tip} ${x2 - uy * 13},${y2 + ux * 13} ${x2 + uy * 13},${y2 - ux * 13}`} fill={C.sun} /></Svg>;
  }
  return <View pointerEvents="none" onLayout={e => setZ(e.nativeEvent.layout)} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>{art}</View>;
}

function ServeSheet({ g, open, onClose, onSet }) {
  const X = useStore(), now = serving(g), [from, setF] = useState(null), [to, setTo] = useState(null);
  useEffect(() => { if (open) { setF(now.from); setTo(now.to); } }, [open]);
  const f = from ?? now.from, fs = g.pos.A.includes(f) ? 'A' : 'B', opp = g.pos[other(fs)], t = opp.includes(to) ? to : opp[0];
  const pick = (id, s, on, press, test) => <Tap key={id} testID={test} outer={{ flexBasis: '46%', flexGrow: 1 }} selected={on} onPress={press} style={[st.row, { gap: 10, minHeight: 58, borderRadius: 16, paddingHorizontal: 10, backgroundColor: C[s][1], borderWidth: 3, borderColor: on ? C.sun : 'transparent', opacity: on ? 1 : .45 }]}><Avatar p={X.S.players[id]} size={38} ring="#fff" /><T f={F.bold} c="#fff" numberOfLines={1} style={{ flex: 1 }}>{X.name(id)}</T></Tap>;
  const wrap = { flexDirection: 'row', flexWrap: 'wrap', gap: 10 };
  return <Sheet open={open} onClose={onClose}><T s={30} f={F.head}>Who serves now?</T><View style={wrap}>{['A', 'B'].flatMap(s => g.pos[s].map(id => pick(id, s, id === f, () => setF(id), 'from')))}</View>
    {opp.length > 1 && <><T s={22} f={F.head}>Who receives?</T><View style={wrap}>{opp.map(id => pick(id, other(fs), id === t, () => setTo(id), 'to'))}</View></>}
    <Btn kind="go" title={`${X.name(f)} serves to ${X.name(t)}`} testID="setserve" onPress={() => { onSet(serveFix(g, f, t)); onClose(); }} />
    <View style={{ gap: 6 }}><T f={F.bold}>The serve rule</T><T s={15} c={C.mut}>You get the point: the same player serves again, from the other side.</T><T s={15} c={C.mut}>You lose the point: the other team serves.</T><T s={15} c={C.mut}>Your score is 0, 2, 4…: serve from the right. 1, 3, 5…: serve from the left.</T></View></Sheet>;
}

function Half({ s, g, onPoint, single }) {
  const X = useStore(), ids = g.pos[s], small = useWindowDimensions().height < 740;
  // Red is the near side, so its right court is on the right. Blue faces us, so it is mirrored.
  const court = i => { const id = single ? (i === g.side ? ids[0] : null) : ids[i], on = id && i === g.side, sv = on && g.srv === s;
    return <View key={i} style={{ flex: 1, padding: small ? 8 : 12, backgroundColor: sv ? '#ffffff30' : 'transparent', justifyContent: s === 'A' ? 'flex-end' : 'flex-start', alignItems: (s === 'A') === (i === 0) ? 'flex-end' : 'flex-start' }}>
      {id && <View style={{ gap: 5, alignItems: (s === 'A') === (i === 0) ? 'flex-end' : 'flex-start', flexDirection: s === 'A' ? 'column-reverse' : 'column' }}>
        <View style={[st.row, { gap: 8, flexDirection: (s === 'A') === (i === 0) ? 'row-reverse' : 'row' }]}><Avatar p={X.S.players[id]} size={42} ring={on ? C.sun : '#ffffff80'} /><T f={F.bold} s={18} c="#fff" numberOfLines={1} style={{ maxWidth: 110 }}>{X.name(id)}</T></View>
        {on && <View style={[st.row, { backgroundColor: sv ? C.sun : '#171a2bb0', borderRadius: 20, paddingLeft: sv ? 4 : 11, paddingRight: 11, paddingVertical: 2, gap: 2 }]}>{sv && <Shuttle size={24} tilt={20} />}<T s={15} f={F.bold} c={sv ? C.ink : '#fff'}>{sv ? 'Serve' : 'Receive'}</T></View>}
      </View>}</View>; };
  return <Pressable testID={'pt' + s} accessibilityRole="button" accessibilityLabel={`Point to ${X.team(ids)}. Score ${g[s]}`} onPress={() => onPoint(s)} style={({ pressed }) => ({ flex: 1, opacity: pressed ? .86 : 1 })}>
    <LinearGradient colors={C[s]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, flexDirection: 'row', borderRadius: 28, overflow: 'hidden' }}>
      <View pointerEvents="none" style={{ position: 'absolute', left: '50%', marginLeft: -1.5, width: 3, top: 0, bottom: 0, backgroundColor: '#ffffff59' }} />
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, height: 3, [s === 'A' ? 'top' : 'bottom']: '22%', backgroundColor: '#ffffff59' }} />
      {s === 'A' ? [court(1), court(0)] : [court(0), court(1)]}
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: s === 'A' ? 0 : 34, bottom: s === 'A' ? 34 : 0, alignItems: 'center', justifyContent: 'center' }}>
        <Pop k={g[s]}><T testID={'sc' + s} allowFontScaling={false} s={small ? 104 : 150} f={F.num} c="#fff" style={{ lineHeight: small ? 112 : 160, paddingRight: 12 }}>{g[s]}</T></Pop></View>
    </LinearGradient></Pressable>;
}

export default function Live({ go }) {
  const X = useStore(), L = X.S.live, i = useSafeAreaInsets(), last = useRef(0), [stop, setStop] = useState(false), [fixing, setFix] = useState(false), [gone, setGone] = useState([]), ph = Math.min(useWindowDimensions().height * .24, 210), voice = X.S.set.voice;
  useEffect(() => { activateKeepAwakeAsync('live').catch(() => {}); return () => { Promise.resolve().then(() => deactivateKeepAwake('live')).catch(() => {}); hush(); }; }, []);
  if (!L) return <Bg />;
  // Redo is offered only while nothing else has changed the score, here or on another phone.
  const cup = L.cup ? { cup: L.cup, fx: L.fx } : {};
  const canRedo = !!gone[0] && gone[0].id === L.id && JSON.stringify(back(gone[0].games)) === JSON.stringify(L.games);
  const S = liveState(L), g = S.g, zero = L.games.length === 1 && !L.games[0], single = L.a.length === 1;
  const ids = s => s === 'A' ? L.a : L.b, up = o => X.setLive({ ...L, ...o });
  const gamePt = (z, s) => over(z.A + (s === 'A'), z.B + (s === 'B'), L.target);
  const say = t => { if (voice) { hush(); speak(t); } };
  const point = s => {
    const now = Date.now(); if (now - last.current < 300 || g.over) return; last.current = now; setGone([]);
    const games = [...L.games], marks = [...(L.shots || [])], k = games.length - 1; marks[k] = (marks[k] || '').padEnd(games[k].length, '-') + '-'; games[k] += s; const n = { ...L, games, shots: marks }, z = liveState(n), h = z.g;
    X.setLive(n);
    if (h.over) { buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)); say(`${z.done ? 'Game' : 'Game'} won by ${X.team(ids(h.win))}. ${Math.max(h.A, h.B)} ${Math.min(h.A, h.B)}`); }
    else { buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)); const r = other(h.srv), lead = gamePt(h, h.srv) || gamePt(h, r); const who = X.name(serving(h).from); say(`${h.srv !== g.srv ? 'Serve changes. ' : ''}${h[h.srv]}, ${h[r] === h[h.srv] ? 'all' : h[r]}. ${who} serves${lead ? (z.w[gamePt(h, h.srv) ? h.srv : r] + 1 >= z.need ? '. One point to win' : '. One point to win') : ''}`); }
  };
  const undo = () => { const games = back(L.games); if (!games) return; setGone([L, ...(canRedo ? gone : [])]); buzz(() => Haptics.selectionAsync());
    const k = games.length - 1, n = games[k].length; up({ games, shots: games.map((x, j) => (L.shots?.[j] || '').slice(0, x.length)), fix: (L.fix || []).filter(f => f.g < k || (f.g === k && f.n <= n)) }); };
  const redo = () => { if (!canRedo) return; buzz(() => Haptics.selectionAsync()); X.setLive(gone[0]); setGone(gone.slice(1)); };
  const setServe = f => { const k = L.games.length - 1, n = L.games[k].length; up({ fix: [...(L.fix || []).filter(x => x.g !== k || x.n !== n), { g: k, n, ...f }] }); };
  const mark = c => { const k = L.games.length - 1, sh = [...(L.shots || [])], old = (sh[k] || '').padEnd(L.games[k].length, '-'); sh[k] = old.slice(0, -1) + (old.at(-1) === c ? '-' : c); buzz(() => Haptics.selectionAsync()); up({ shots: sh }); };
  const finish = again => {
    X.putMatch({ id: L.id, ts: Date.now(), st: L.start, a: L.a, b: L.b, target: L.target, ...cup, games: S.gs.map((x, k) => ({ a: x.A, b: x.B, log: L.games[k], ...(/[12e]/.test(L.shots?.[k] || '') ? { sh: L.shots[k].padEnd(L.games[k].length, '-') } : {}) })) });
    X.setLive(again ? { ...L, id: uid(), start: Date.now(), games: [''], shots: [], fix: [], first: S.done } : null);
    if (!again) { X.setting({ sel: [] }); go(L.cup ? 'cup' : 'home'); } X.toast('Score saved');
  };
  const typed = (a, b) => { const gs = [...S.gs.filter(x => x.over).map((x, k) => ({ a: x.A, b: x.B, log: L.games[k] })), { a, b }]; if (gs.filter(x => x.a > x.b).length * 2 === gs.length) { setStop(false); return X.toast('Each side has won one game. Play the third game first.'); }
    X.putMatch({ id: L.id, ts: Date.now(), st: L.start, a: L.a, b: L.b, target: L.target, ...cup, games: gs }); X.setLive(null); X.setting({ sel: [] }); go(L.cup ? 'cup' : 'home'); X.toast('Score saved'); };
  const past = S.gs.filter(x => x.over);
  if (g.over) return <View style={{ flex: 1, backgroundColor: C[g.win][1], overflow: 'hidden' }}><ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: i.top + 16, paddingBottom: i.bottom + 18, paddingHorizontal: 20, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, paddingBottom: 16 }}>
      <View style={{ width: ph * 1.25, height: ph * 1.25, alignItems: 'center', justifyContent: 'flex-end' }}><View style={{ position: 'absolute', bottom: 0, width: ph * 1.06, height: ph * 1.06, borderRadius: ph, backgroundColor: '#ffffff2e' }} /><Player cheer size={ph * .8} /><View style={{ position: 'absolute', left: -4, bottom: 0 }}><Trophy size={ph * .42} /></View></View>
      <T s={18} f={F.bold} c="#fff">{S.done ? 'Winners' : `Game ${L.games.length} won by`}</T><T s={46} f={F.num} c="#fff" a="center">{X.team(ids(g.win))}</T>
      <View style={{ backgroundColor: '#fff', borderRadius: 22, paddingHorizontal: 22, paddingVertical: 6 }}><T s={past.length > 2 ? 34 : 52} f={F.num} c={C[g.win][1]}>{past.map(x => `${x.A}–${x.B}`).join('   ')}</T></View><T c="#fff" a="center" f={F.bold}>Against {X.team(ids(other(g.win)))}</T></View>
    <View style={{ gap: 10 }}>{S.done ? <><Btn kind="white" title="Save score" onPress={() => finish(false)} testID="save" />{!L.cup && <Btn kind="dark" title="Same teams again" onPress={() => finish(true)} testID="rematch" />}</> : <Btn kind="white" title={`Start game ${L.games.length + 1}`} onPress={() => up({ games: [...L.games, ''] })} testID="nextg" />}<Tap onPress={undo} testID="undo" style={[st.row, { justifyContent: 'center', gap: 8, minHeight: 46 }]}><Icon n="undo" size={20} color="#fff" /><T f={F.bold} c="#fff">Take back last point</T></Tap></View></ScrollView>
    {S.done && <Confetti key={L.id} />}
  </View>;
  const a = gamePt(g, 'A'), b = gamePt(g, 'B'), gp = a ? 'A' : 'B', dq = g.A === g.B && g.A >= L.target - 1;
  const note = a && b ? 'Next point wins' : a || b ? (S.w[gp] + 1 >= S.need ? '1 point to win' : '1 point to win') : dq ? 'Lead by 2 to win' : 'Tap who got the point';
  const sv = serving(g), log = L.games.at(-1), lp = log.at(-1), court = g.side ? 'left' : 'right', k = L.games.length - 1, fixed = (L.fix || []).some(f => f.g === k && f.n === log.length);
  const before = lp && replay(log.slice(0, -1), S.gs[k - 1]?.win ?? L.first, L.a, L.b, L.target, (L.fix || []).filter(f => f.g === k)).srv;
  const why = !lp ? `First serve, from the ${court}` : fixed ? `From the ${court}` : before === lp ? `${SIDE[lp]} got the point. Same player serves, from the ${court}` : `${SIDE[lp]} got the serve. From the ${court}`;
  const ask = X.S.set.shots && !single, lw = lp === 'A' ? L.a : L.b, m = (L.shots?.[k] || '').padEnd(log.length, '-').at(-1);
  return <Bg><View style={{ flex: 1, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
    <View style={[st.row, { paddingTop: i.top + 6, paddingHorizontal: 10, paddingBottom: 8, justifyContent: 'space-between' }]}>
      <Tap onPress={() => go('home')} label="Back. The game stays on" testID="leave" style={{ padding: 11 }}><Icon n="back" size={26} /></Tap>
      <View style={{ alignItems: 'center', flex: 1 }}><T s={26} f={F.num} c={a || b || dq ? C.coral : C.ink} testID="note" accessibilityLiveRegion="polite">{note}</T>{L.best === 3 && <T s={14} c={C.mut}>{`Game ${L.games.length} of 3${past.length ? ', ' + past.map(x => `${x.A}–${x.B}`).join(', ') : ''}`}</T>}</View>
      <Tap onPress={() => { if (voice) hush(); X.setting({ voice: !voice }); X.toast(voice ? 'Voice off' : 'Voice on: the score is read aloud'); }} label={voice ? 'Turn voice off' : 'Turn voice on'} style={{ padding: 11 }}><Icon n={voice ? 'sound' : 'mute'} size={26} color={voice ? C.blue : C.mut} /></Tap></View>
    <Tap onPress={() => setFix(true)} testID="serve" scale={.98} label={`${X.name(sv.from)} serves to ${X.name(sv.to)}, from the ${court}. Tap to change`} outer={{ marginHorizontal: 12, marginBottom: 8 }}><View style={[st.row, { borderRadius: 22, paddingVertical: 9, paddingHorizontal: 12, gap: 12, backgroundColor: C.sunL }]}>
      <Avatar p={X.S.players[sv.from]} size={46} ring={C[g.srv][1]} /><View style={{ flex: 1 }}><T s={25} f={F.num} c={C.ink} numberOfLines={1} adjustsFontSizeToFit testID="who">{X.name(sv.from)} serves to {X.name(sv.to)}</T><T s={14} f={F.bold} c={C.ink} testID="why">{why}</T></View><T s={15} f={F.bold} c={C.coral}>Fix</T></View></Tap>
    <View style={{ flex: 1, marginHorizontal: 12, gap: 8 }}>
      <Half s="B" g={g} onPoint={point} single={single} />
      <Half s="A" g={g} onPoint={point} single={single} /><Arrow g={g} /></View>
    {ask && <View style={{ paddingHorizontal: 12, paddingTop: 8, minHeight: 72, justifyContent: 'center', gap: 5 }}>{lp ? <><T s={14} c={C.mut}>Who hit the winning shot? You can skip this.</T><View style={{ flexDirection: 'row', gap: 8 }}>{[['1', X.name(lw[0])], ['2', X.name(lw[1])], ['e', 'Their mistake']].map(([c, l]) => <Tap key={c} testID={'shot' + c} selected={m === c} outer={{ flex: 1 }} onPress={() => mark(c)} style={{ minHeight: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, backgroundColor: m === c ? C.ink : C.soft }}><T s={15} f={F.bold} numberOfLines={1} c={m === c ? '#fff' : C.ink}>{l}</T></Tap>)}</View></> : <T a="center" c={C.mut}>Tap red or blue when they get the point</T>}</View>}
    <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 14, paddingTop: 12, paddingBottom: i.bottom + 12 }}><Btn outer={{ flex: 1 }} icon="undo" title="Undo" disabled={zero} onPress={undo} testID="undo" style={{ paddingHorizontal: 8 }} /><Btn outer={{ flex: 1 }} icon="redo" title="Redo" disabled={!canRedo} onPress={redo} testID="redo" style={{ paddingHorizontal: 8 }} /><Btn outer={{ flex: 1 }} title="Finish" style={{ paddingHorizontal: 8 }} onPress={() => setStop(true)} testID="stop" /></View>
    </View><ServeSheet g={g} open={fixing} onClose={() => setFix(false)} onSet={setServe} />
    <Sheet open={stop} onClose={() => setStop(false)}><Score a={L.a} b={L.b} target={L.target} quick={L.best === 1 && !L.cup} onSave={typed} /><Btn title="Cancel this game" testID="kill" onPress={() => { const k = L; go('home'); X.setLive(null); X.toast('Game cancelled', () => X.change(() => ({ live: k }))); }} /></Sheet>
  </Bg>;
}
