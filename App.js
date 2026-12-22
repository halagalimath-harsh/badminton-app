import React, { useEffect, useState } from 'react';
import { BackHandler, View } from 'react-native';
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
import { Bg, Btn, Sheet, T, Tap, st } from './src/ui';
import { StoreProvider, useStore } from './src/store';
import { CloudProvider, useCloud } from './src/cloud';
import Home from './src/screens/Home';
import Setup from './src/screens/Setup';
import Live from './src/screens/Live';
import Ranking from './src/screens/Ranking';
import History from './src/screens/History';
import Players from './src/screens/Players';
import Me from './src/screens/Me';
import Auth from './src/screens/Auth';
import { GroupGate, LinkMe } from './src/screens/Groups';
import { EditMatch, Profile } from './src/screens/Sheets';

SplashScreen.preventAutoHideAsync().catch(() => {});
const TABS = [['home', 'Home', 'home'], ['ranking', 'Ranking', 'rank'], null, ['history', 'Matches', 'hist'], ['me', 'Me', 'me']];
const Wait = ({ children }) => <Bg style={{ alignItems: 'center', justifyContent: 'center', gap: 16, padding: 30 }}><Shuttle size={90} />{children}</Bg>;

function Shell() {
  const X = useStore(), c = useCloud(), i = useSafeAreaInsets(), [v, setV] = useState('home'), [auto, setAuto] = useState(false), [ed, setEd] = useState(null), [pl, setPl] = useState(null), [link, setLink] = useState(false);
  const play = () => X.S.live ? 'live' : X.active.length < 2 ? 'players' : 'setup';
  const go = (to, pick) => { setAuto(!!pick); setV(to === 'play' ? play() : to); };
  useEffect(() => { const b = BackHandler.addEventListener('hardwareBackPress', () => { if (v === 'home') return false; go('home'); return true; }); return () => b.remove(); }, [v]);
  if (X.err) return <Wait><T s={20} a="center">{X.err}</T></Wait>;
  if (!X.S) return <Wait />;
  const view = v === 'live' && !X.S.live ? 'home' : v, full = ['setup', 'live', 'players'].includes(view), over = view === 'home';
  const linking = X.gid && !X.me && (link || c.link?.gid === X.gid), n = X.gid ? X.waiting() : 0;
  const note = X.net === 'lost' ? 'You are no longer in this group.' : X.net === 'off' ? (n ? `Offline. ${n} ${n === 1 ? 'change' : 'changes'} will be sent later.` : 'Offline. Showing saved scores.') : '';
  return <View style={{ flex: 1, backgroundColor: '#fff' }}><StatusBar style={over ? 'light' : 'dark'} />
    <View style={{ flex: 1 }}>{view === 'setup' ? <Setup go={go} pick={auto} /> : view === 'live' ? <Live go={go} /> : view === 'home' ? <Home go={go} edit={setEd} who={setPl} /> : view === 'ranking' ? <Ranking who={setPl} go={go} /> : view === 'history' ? <History edit={setEd} go={go} /> : view === 'players' ? <Players who={setPl} go={go} /> : <Me go={go} who={setPl} link={() => setLink(true)} />}</View>
    {!!note && view !== 'live' && <View style={{ backgroundColor: C.sunL, paddingVertical: 8, paddingHorizontal: 16, marginBottom: full ? 0 : 74 + i.bottom }}><T s={14} f={F.bold} a="center" testID="net">{note}</T></View>}
    {!full && <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', backgroundColor: '#fff', borderTopWidth: 1, borderColor: C.line }}>
      <View style={{ width: '100%', maxWidth: 640, flexDirection: 'row', alignItems: 'flex-end', paddingBottom: i.bottom + 6, paddingTop: 6 }}>
        {TABS.map(t => t ? <Tap key={t[0]} outer={{ flex: 1 }} testID={'tab-' + t[0]} selected={view === t[0]} onPress={() => go(t[0])} style={{ alignItems: 'center', gap: 2, paddingVertical: 6, minHeight: 56 }}><Icon n={t[2]} color={view === t[0] ? C.coral : C.mut} w={view === t[0] ? 2.6 : 2} /><T s={13} f={F.bold} c={view === t[0] ? C.coral : C.mut} numberOfLines={1}>{t[1]}</T></Tap>
          : <Tap key="play" outer={{ marginTop: -34, paddingHorizontal: 2 }} testID="tab-play" label="Play" onPress={() => go('play')} style={[st.lift, { width: 74, height: 74, borderRadius: 37, borderWidth: 5, borderColor: '#fff', backgroundColor: C.coral, alignItems: 'center', justifyContent: 'center' }]}><Shuttle size={46} tilt={24} /></Tap>)}
      </View></View>}
    <Sheet open={!!ed} onClose={() => setEd(null)}>{ed && <EditMatch key={ed.id} m={ed} close={() => setEd(null)} />}</Sheet>
    <Sheet open={!!pl} onClose={() => setPl(null)}>{pl && <Profile key={pl} id={pl} close={() => setPl(null)} />}</Sheet>
    <LinkMe open={!!linking} isNew={!!c.link?.isNew && c.link.gid === X.gid} onDone={() => { setLink(false); c.linked(); }} />
    {X.msg && <View pointerEvents="box-none" style={{ position: 'absolute', left: 14, right: 14, top: i.top + 8, alignItems: 'center' }}><View accessibilityLiveRegion="polite" style={[st.row, st.lift, { backgroundColor: C.ink, borderRadius: 18, paddingHorizontal: 18, minHeight: 50, gap: 14, maxWidth: 560 }]}><T s={15} f={F.bold} c="#fff" style={{ flexShrink: 1, paddingVertical: 8 }}>{X.msg.text}</T>{X.msg.undo && <Tap testID="tundo" onPress={() => { X.closeToast(); X.msg.undo(); }} style={{ padding: 10 }}><T f={F.bold} s={15} c={C.sun}>Undo</T></Tap>}</View></View>}
  </View>;
}

// Login first, then a group, then the app. Without Supabase settings the app opens directly.
function Gate() {
  const c = useCloud();
  if (!c.on) return <StoreProvider><Shell /></StoreProvider>;
  if (!c.ready) return <Wait />;
  if (!c.user || c.recover) return <Auth />;
  if (!c.groups) return <Wait>{c.fail ? <><T a="center">Your groups could not be loaded. Check your internet connection.</T><Btn kind="go" title="Try again" onPress={() => c.refresh()} /></> : <T c={C.mut}>Getting your scores…</T>}</Wait>;
  if (!c.gid) return <GroupGate />;
  return <StoreProvider key={c.gid} gid={c.gid}><Shell /></StoreProvider>;
}

export default function App() {
  const [ok, err] = useFonts({ BC800i: BarlowCondensed_800ExtraBold_Italic, BC700: BarlowCondensed_700Bold, B500: Barlow_500Medium, B700: Barlow_700Bold });
  useEffect(() => { if (ok || err) SplashScreen.hideAsync().catch(() => {}); }, [ok, err]);
  if (!ok && !err) return null;
  return <SafeAreaProvider><CloudProvider><Gate /></CloudProvider></SafeAreaProvider>;
}
