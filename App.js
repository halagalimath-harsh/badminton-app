import React, { useEffect, useState } from 'react';
import { BackHandler, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarlowCondensed_800ExtraBold_Italic } from '@expo-google-fonts/barlow-condensed/800ExtraBold_Italic';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { Barlow_500Medium } from '@expo-google-fonts/barlow/500Medium';
import { Barlow_700Bold } from '@expo-google-fonts/barlow/700Bold';
import { C, F } from './src/theme';
import { Icon, Shuttle } from './src/art';
import { Bg, Sheet, T, Tap, st } from './src/ui';
import { StoreProvider, useStore } from './src/store';
import Home from './src/screens/Home';
import Setup from './src/screens/Setup';
import Live from './src/screens/Live';
import Ranking from './src/screens/Ranking';
import History from './src/screens/History';
import Players from './src/screens/Players';
import { EditMatch, Profile } from './src/screens/Sheets';

SplashScreen.preventAutoHideAsync().catch(() => {});
const TABS = [['home', 'Home', 'home'], ['ranking', 'Ranking', 'rank'], null, ['history', 'History', 'hist'], ['players', 'Players', 'people']];

function Shell() {
  const X = useStore(), i = useSafeAreaInsets(), [v, setV] = useState('home'), [auto, setAuto] = useState(false), [ed, setEd] = useState(null), [pl, setPl] = useState(null);
  const go = (to, pick) => { setAuto(!!pick); setV(to); };
  useEffect(() => { const b = BackHandler.addEventListener('hardwareBackPress', () => { if (v === 'home') return false; go('home'); return true; }); return () => b.remove(); }, [v]);
  if (X.err) return <Bg><View style={{ flex: 1, justifyContent: 'center', padding: 30 }}><T s={20} a="center">{X.err}</T></View></Bg>;
  if (!X.S) return <Bg />;
  const view = v === 'live' && !X.S.live ? 'home' : v, full = view === 'setup' || view === 'live';
  const play = () => go(X.S.live ? 'live' : X.active.length < 2 ? 'players' : 'setup');
  return <View style={{ flex: 1, backgroundColor: C.bg2 }}><StatusBar style="light" />
    {view === 'setup' ? <Setup go={go} pick={auto} /> : view === 'live' ? <Live go={go} /> : <Bg>{view === 'home' ? <Home go={go} edit={setEd} /> : view === 'ranking' ? <Ranking who={setPl} /> : view === 'history' ? <History edit={setEd} /> : <Players who={setPl} />}</Bg>}
    {!full && <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' }}>
      <View style={{ width: '100%', maxWidth: 620, flexDirection: 'row', alignItems: 'flex-end', backgroundColor: '#06302f', borderTopLeftRadius: 26, borderTopRightRadius: 26, borderTopWidth: 1, borderColor: '#ffffff26', paddingBottom: i.bottom + 6, paddingTop: 8 }}>
        {TABS.map(t => t ? <Tap key={t[0]} outer={{ flex: 1 }} testID={'tab-' + t[0]} selected={view === t[0]} onPress={() => go(t[0])} style={{ alignItems: 'center', gap: 2, paddingVertical: 6 }}><Icon n={t[2]} color={view === t[0] ? C.gold : C.mut} w={view === t[0] ? 2.5 : 2} /><T s={13} f={F.bold} c={view === t[0] ? C.gold : C.mut}>{t[1]}</T></Tap>
          : <Tap key="play" outer={{ marginTop: -36, paddingHorizontal: 4 }} testID="tab-play" label="Play" onPress={play} style={st.glow}><LinearGradient colors={['#ffb36b', '#e8324f']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 72, height: 72, borderRadius: 36, borderWidth: 4, borderColor: '#06302f', alignItems: 'center', justifyContent: 'center' }}><Shuttle size={48} tilt={24} /></LinearGradient></Tap>)}
      </View></View>}
    <Sheet open={!!ed} onClose={() => setEd(null)}>{ed && <EditMatch key={ed.id} m={ed} close={() => setEd(null)} />}</Sheet>
    <Sheet open={!!pl} onClose={() => setPl(null)}>{pl && <Profile key={pl} id={pl} close={() => setPl(null)} />}</Sheet>
    {X.msg && <View pointerEvents="box-none" style={{ position: 'absolute', left: 14, right: 14, top: i.top + 8, alignItems: 'center' }}><View accessibilityLiveRegion="polite" style={[st.row, st.glow, { backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 16, minHeight: 46, gap: 14, maxWidth: 560 }]}><T s={15} f={F.bold} c={C.dark} style={{ flexShrink: 1, paddingVertical: 8 }}>{X.msg.text}</T>{X.msg.undo && <Tap testID="tundo" onPress={() => { X.closeToast(); X.msg.undo(); }} style={{ padding: 10 }}><T f={F.bold} s={15} c={C.A[1]}>Undo</T></Tap>}</View></View>}
  </View>;
}

export default function App() {
  const [ok, err] = useFonts({ BC800i: BarlowCondensed_800ExtraBold_Italic, BC700: BarlowCondensed_700Bold, B500: Barlow_500Medium, B700: Barlow_700Bold });
  useEffect(() => { if (ok || err) SplashScreen.hideAsync().catch(() => {}); }, [ok, err]);
  if (!ok && !err) return null;
  return <SafeAreaProvider><StoreProvider><Shell /></StoreProvider></SafeAreaProvider>;
}
