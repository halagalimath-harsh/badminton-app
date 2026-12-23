import React, { useEffect, useState } from 'react';
import { AppState, BackHandler, Platform, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarlowCondensed_800ExtraBold_Italic } from '@expo-google-fonts/barlow-condensed/800ExtraBold_Italic';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { Barlow_500Medium } from '@expo-google-fonts/barlow/500Medium';
import { Barlow_700Bold } from '@expo-google-fonts/barlow/700Bold';
import { C, F } from './src/theme';
import { Icon, Shuttle } from './src/art';
import { Bg, Btn, Pop, Sheet, T, Tap, st } from './src/ui';
import { StoreProvider, today, useStore } from './src/store';
import { CloudProvider, useCloud } from './src/cloud';
import Home, { answer } from './src/screens/Home';
import Setup from './src/screens/Setup';
import Live from './src/screens/Live';
import Winners, { Records } from './src/screens/Ranking';
import Month from './src/screens/Month';
import Time from './src/screens/Time';
import History from './src/screens/History';
import Costs from './src/screens/Costs';
import Cup from './src/screens/Cup';
import Nearby from './src/screens/Nearby';
import Help from './src/screens/Help';
import { Enter, Intro, Moments, Safe } from './src/motion';
import { isRinging } from './src/alarm';
import Warmup from './src/screens/Warmup';
import AlarmSheet, { Ringing, answersOf } from './src/screens/Alarm';
import { PlanSheet } from './src/screens/Plan';
import { allowed, onAnswer, reschedule } from './src/alarm';
import { moment } from './src/plan';
import More, { Account } from './src/screens/Me';
import Auth from './src/screens/Auth';
import { GroupGate, GroupPage, LinkMe, useLink } from './src/screens/Groups';
import { EditMatch, Profile } from './src/screens/Sheets';

SplashScreen.preventAutoHideAsync().catch(() => {});
const TABS = [['home', 'Today', 'home'], ['days', 'Attendance', 'cal'], ['ranking', 'Winners', 'rank'], ['history', 'Games', 'hist'], ['me', 'More', 'more']];
const Wait = ({ children }) => <Bg style={{ alignItems: 'center', justifyContent: 'center', gap: 16, padding: 30 }}><Shuttle size={90} />{children}</Bg>;

const late = { now: null };
function Shell({ jump, jumped }) {
  const X = useStore(), c = useCloud(), i = useSafeAreaInsets(), [v, setV] = useState('home'), [dir, setDir] = useState(1), [plan, setPlan] = useState(false), [bell, setBell] = useState(false), [seen, setSeen] = useState(0), [tap, setTap] = useState(0), [ed, setEd] = useState(null), [pl, setPl] = useState(null), [link, setLink] = useState(false);
  const at = TABS.map(t => t[0]), go = to => setV(o => { const n = to === 'play' ? 'home' : to, a = at.indexOf(o), b = at.indexOf(n); setDir(b < 0 ? 1 : a < 0 || b < a ? -1 : 1); return n; });
  // Keep this phone's reminders in step with the plan and with who said yes.
  const answers = X.S ? answersOf(X) : {}, m = X.S && X.plan ? moment(X.plan) : null, here = m && X.me && X.S.att[m.day]?.[X.me]?.h ? m.day : null;
  const want = X.S ? JSON.stringify([X.plan, answers, here, X.S.set.wake, X.S.set.wakeOn, X.S.set.wakeAll, X.S.set.askOn, X.S.set.askAt, c.group?.name, today(), seen]) : '';
  useEffect(() => { if (!want) return; const t = setTimeout(() => reschedule({ gid: X.gid, plan: X.plan, group: c.group?.name, answers, here, wake: X.S.set.wake, wakeOn: X.S.set.wakeOn, wakeAll: X.S.set.wakeAll, askOn: X.S.set.askOn, askAt: X.S.set.askAt }), 800); return () => clearTimeout(t); }, [want]);
  useEffect(() => { const a = AppState.addEventListener('change', s => { if (s === 'active') setSeen(n => n + 1); }); return () => a.remove(); }, []);
const loaded = !!X.S, has = !!X.plan;
  // Without this permission nobody would see the evening question.
  useEffect(() => { if (loaded && has) allowed(true).then(() => setSeen(n => n + 1)); }, [loaded, has]);
  // An answer tapped on the notification may belong to another group: open that group first, then save it.
  useEffect(() => { if (!loaded) return; return onAnswer((gid, day, yes) => { late.now = { gid, day, yes }; if (gid && gid !== X.gid && c.groups?.some(g => g.id === gid)) c.pickGroup(gid); else setTap(n => n + 1); }); }, [loaded]);
  useEffect(() => { const p = late.now; if (!loaded || !p || p.gid !== X.gid) return; setV('home'); if (p.yes === null) late.now = null; else if (X.me) { late.now = null; answer(X, p.day, p.yes); } }, [loaded, X.me, tap]);
  useEffect(() => { if (!loaded || !jump || jump.gid !== X.gid) return; setEd(null); setPl(null); setPlan(false); setBell(false); go(jump.view); jumped(); }, [loaded, jump]);
  useEffect(() => { const b = BackHandler.addEventListener('hardwareBackPress', () => { if (v === 'home') return false; go(['group', 'account', 'time', 'records', 'costs', 'cup', 'nearby', 'help'].includes(v) ? 'me' : 'home'); return true; }); return () => b.remove(); }, [v]);
  if (X.err) return <Wait><T s={20} a="center">{X.err}</T></Wait>;
  if (!X.S) return <Wait />;
  const view = v === 'live' && !X.S.live ? 'home' : v, full = ['setup', 'add', 'live', 'group', 'account', 'time', 'records', 'warmup', 'costs', 'cup', 'nearby', 'help'].includes(view), over = view === 'home';
  const linking = X.gid && !X.me && (link || c.link?.gid === X.gid), n = X.gid ? X.waiting() : 0;
  const note = X.net === 'lost' ? 'You are no longer in this group.' : X.net === 'off' ? (n ? `Offline. ${n} ${n === 1 ? 'change' : 'changes'} will be sent later.` : 'Offline. Showing saved scores.') : '';
  return <View style={{ flex: 1, backgroundColor: '#fff' }}><StatusBar style={over ? 'light' : 'dark'} />
    <View style={{ flex: 1 }}><Enter key={view} dir={dir}><Safe onReset={() => go('home')}>{view === 'setup' ? <Setup key="s" go={go} /> : view === 'add' ? <Setup key="a" go={go} past /> : view === 'live' ? <Live go={go} /> : view === 'home' ? <Home go={go} edit={setEd} who={setPl} openPlan={() => setPlan(true)} openAlarm={() => setBell(true)} /> : view === 'help' ? <Help go={go} /> : view === 'warmup' ? <Warmup go={go} /> : view === 'costs' ? <Costs go={go} /> : view === 'cup' ? <Cup go={go} /> : view === 'nearby' ? <Nearby go={go} /> : view === 'days' ? <Month who={setPl} /> : view === 'time' ? <Time go={go} openPlan={() => setPlan(true)} /> : view === 'ranking' ? <Winners who={setPl} go={go} /> : view === 'records' ? <Records go={go} /> : view === 'history' ? <History edit={setEd} go={go} /> : view === 'group' ? <GroupPage key={X.gid} go={go} who={setPl} openPlan={() => setPlan(true)} /> : view === 'account' ? <Account go={go} who={setPl} link={() => setLink(true)} /> : <More go={go} openAlarm={() => setBell(true)} />}</Safe></Enter></View>
    {!!note && view !== 'live' && <View style={{ backgroundColor: C.sunL, paddingVertical: 8, paddingHorizontal: 16, marginBottom: full ? 0 : 70 + i.bottom }}><T s={14} f={F.bold} a="center" testID="net">{note}</T></View>}
    {!full && <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', backgroundColor: '#fff', borderTopWidth: 1, borderColor: C.line }}>
      <View style={{ width: '100%', maxWidth: 640, flexDirection: 'row', alignItems: 'flex-end', paddingBottom: i.bottom + 6, paddingTop: 6 }}>
        {TABS.map(t => <Tap key={t[0]} outer={{ flex: 1 }} testID={'tab-' + t[0]} selected={view === t[0]} onPress={() => go(t[0])} style={{ alignItems: 'center', gap: 2, paddingVertical: 6, minHeight: 56 }}><Pop k={view === t[0]} when={view === t[0]} style={{ width: 56, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: view === t[0] ? C.goL : '#ffffff' }}><Icon n={t[2]} color={view === t[0] ? C.coral : C.mut} w={view === t[0] ? 2.6 : 2} /></Pop><T s={12} f={F.bold} maxFontSizeMultiplier={1.1} c={view === t[0] ? C.coral : C.mut} numberOfLines={1}>{t[1]}</T></Tap>)}
      </View></View>}
    <Sheet open={!!ed} onClose={() => setEd(null)}>{ed && <EditMatch key={ed.id} m={ed} close={() => setEd(null)} />}</Sheet>
    <Sheet open={!!pl} onClose={() => setPl(null)}>{pl && <Profile key={pl} id={pl} close={() => setPl(null)} />}</Sheet>
    <Moments /><Ringing />
    <AlarmSheet open={bell} onClose={() => setBell(false)} openPlan={() => setPlan(true)} />
    <PlanSheet open={plan} onClose={() => setPlan(false)} />
    <LinkMe open={!!linking} isNew={!!c.link?.isNew && c.link.gid === X.gid} onDone={() => { const first = c.link?.isNew; setLink(false); c.linked(); if (first) go('group'); }} />
    {X.msg && <View pointerEvents="box-none" style={{ position: 'absolute', left: 14, right: 14, bottom: i.bottom + 88, alignItems: 'center', zIndex: 20 }}><View accessibilityLiveRegion="polite" style={[st.row, st.lift, { backgroundColor: C.ink, borderRadius: 18, paddingHorizontal: 18, minHeight: 50, gap: 14, maxWidth: 560 }]}><T s={15} f={F.bold} c="#fff" style={{ flexShrink: 1, paddingVertical: 8 }}>{X.msg.text}</T>{X.msg.undo && <Tap testID="tundo" onPress={() => { X.closeToast(); X.msg.undo(); }} style={{ padding: 10 }}><T f={F.bold} s={15} c={C.sun}>Undo</T></Tap>}</View></View>}
  </View>;
}

// Login first, then a group, then the app. Without Supabase settings the app opens directly.
function Gate() {
  const c = useCloud(), l = useLink();
  if (!c.on) return <StoreProvider><Shell /></StoreProvider>;
  if (!c.ready) return <Wait />;
  if (!c.user || c.recover) return <Auth joining={l.waiting} />;
  if (!c.groups) return <Wait>{c.fail ? <><T a="center">Your groups could not be loaded. Check your internet connection.</T><Btn kind="go" title="Try again" onPress={() => c.refresh()} /></> : <T c={C.mut}>Getting your scores…</T>}</Wait>;
  if (!c.gid) return <><GroupGate />{l.sheet}</>;
  return <><StoreProvider key={c.gid} gid={c.gid}><Shell jump={l.view} jumped={l.done} /></StoreProvider>{l.sheet}</>;
}

const ringing = (() => { try { return Platform.OS === 'android' && isRinging(); } catch { return false; } })();
export default function App() {
  const [ok, err] = useFonts({ BC800i: BarlowCondensed_800ExtraBold_Italic, BC700: BarlowCondensed_700Bold, B500: Barlow_500Medium, B700: Barlow_700Bold });
  useEffect(() => { if (ok || err) SplashScreen.hideAsync().catch(() => {}); }, [ok, err]);
  if (!ok && !err) return null;
  return <SafeAreaProvider><View style={{ flex: 1, backgroundColor: C.hero }}><Safe><CloudProvider><Gate /></CloudProvider></Safe><Intro skip={ringing} /></View></SafeAreaProvider>;
}
