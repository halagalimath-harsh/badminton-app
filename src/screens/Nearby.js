import React, { useEffect, useRef, useState } from 'react';
import { AppState, View } from 'react-native';
import { C, F } from '../theme';
import { Btn, Card, Field, H, Page, T, Tap, st } from '../ui';
import { plural, uid, useStore } from '../store';
import { useCloud } from '../cloud';
import { N_COLORS } from '../theme';
import { at, clock, keyOf, moment } from '../plan';
import { Step } from './Plan';

// Old and new spellings of a city should meet.
const SAME = { bangalore: 'bengaluru', bombay: 'mumbai', madras: 'chennai', calcutta: 'kolkata', poona: 'pune', gurgaon: 'gurugram', mysore: 'mysuru', belgaum: 'belagavi', hubli: 'hubballi', mangalore: 'mangaluru', trivandrum: 'thiruvananthapuram', cochin: 'kochi', baroda: 'vadodara', vizag: 'visakhapatnam' };
export const cityKey = t => { const k = (t || '').trim().toLowerCase().replace(/[^\p{L}\p{M} ]/gu, '').replace(/\s+/g, ' '); return SAME[k] ?? k; };
const when = t => { const d = new Date(t), n = new Date(), k = keyOf(d); return `${k === keyOf(n) ? 'Today' : k === keyOf(new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1)) ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}, ${clock(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`)}`; };

export function useNear() {
  const X = useStore(), c = useCloud(), key = cityKey(X.conf.city), [v, setV] = useState(null), [er, setE] = useState(''), live = useRef(true), my = c.user?.id;
  const load = async () => { const r = await c.needs(key); if (!live.current) return; if (r.error) return setE(r.error); setE(''); const { near, own, replies } = r.data, groups = new Set((c.groups ?? []).map(g => g.id)), mine = replies.filter(q => q.user_id === my), soon = q => +new Date(q.needs?.starts_at) > Date.now() - 36e5;
    setV({ near: near.filter(n => !groups.has(n.group_id) && +new Date(n.starts_at) > Date.now()).map(n => ({ ...n, st: mine.find(q => q.need_id === n.id)?.status })), own: own && +new Date(own.starts_at) > Date.now() - 36e5 ? own : null, asks: own ? replies.filter(q => q.need_id === own.id) : [], mine: mine.filter(q => soon(q) && ['asked', 'yes'].includes(q.status)) }); };
  useEffect(() => { live.current = true; load(); const t = setInterval(() => AppState.currentState !== 'background' && load(), 30000); return () => { live.current = false; clearInterval(t); }; }, [key]);
  return { v, er, load, key };
}

// On Today: only when there is something to do.
export function NearCard({ short, go }) {
  const { v } = useNear(); if (!v) return null;
  const wait = v.asks.filter(q => q.status === 'asked').length, yes = v.mine.find(q => q.status === 'yes'), free = v.near.filter(n => !n.st).length;
  const [bg, t, s] = wait ? [C.sunL, `${plural(wait, 'player')} can join you`, 'Tap to accept or refuse'] : yes ? ['#dff7ec', `You’re in: ${yes.needs.group_name}`, `${when(yes.needs.starts_at)}${yes.needs.place ? ', ' + yes.needs.place : ''}`] : v.own && !v.own.closed && short ? ['#e6efff', 'Asking nearby groups', 'No new replies yet'] : short ? ['#e6efff', 'Short of players?', 'Ask groups near you'] : free ? ['#e6efff', `${plural(free, 'group')} nearby ${free === 1 ? 'needs' : 'need'} a player`, 'Tap to see'] : [];
  return t ? <Tap onPress={() => go('nearby')} scale={.98} testID="nearcard"><Card bg={bg} style={[st.row, { gap: 12 }]}><View style={{ flex: 1 }}><T s={20} f={F.head}>{t}</T><T s={15}>{s}</T></View><T f={F.bold} c={C.coral}>Open</T></Card></Tap> : null;
}

export default function Nearby({ go }) {
  const X = useStore(), c = useCloud(), N = useNear(), { v } = N, [city, setCity] = useState(X.conf.city || ''), [ed, setEd] = useState(!X.conf.city), [n, setN] = useState(1), [er, setE] = useState(''), [busy, setB] = useState(false), m = X.plan ? moment(X.plan) : null;
  const act = async (f, a, ok) => { if (busy) return; setB(true); const r = await c.rpc(f, a); setB(false); if (r.error) { setE(r.error); return false; } setE(''); if (ok) X.toast(ok); N.load(); return true; };
  const saveCity = async () => { const t = city.trim(); if (cityKey(t).length < 2) return setE('Enter your city or area.'); setB(true); const r = await c.savePlan(X.gid, { ...X.conf, city: t }); setB(false); if (r.error) return setE(r.error); setE(''); setEd(false); };
  const start = m && at(m.day, X.plan.start), late = start && +start < Date.now();
  const post = () => act('post_need', { g: X.gid, in_city: N.key, at: new Date(late ? Date.now() + 6e5 : +start).toISOString(), on_day: m.day, how_many: n }, 'Your request is out');
  const accept = async q => { if (!await act('decide_reply', { n: v.own.id, who: q.user_id, yes: true }, `${q.name} is coming as a guest`)) return; const names = X.active.map(p => p.name.toLowerCase()), id = uid(); let nm = q.name; for (let k = 2; names.includes(nm.toLowerCase()); k++) nm = q.name.slice(0, 15) + ' ' + k; X.change(s => ({ players: { ...s.players, [id]: { name: nm, c: Object.keys(s.players).length % N_COLORS, off: false, g: true } }, att: { ...s.att, [v.own.day]: { ...s.att[v.own.day], [id]: { c: true, h: null } } } })); };
  const open = v?.own && !v.own.closed;
  return <Page title="Players nearby" onBack={() => go('home')} bar={false}>
    {!!(er || N.er) && <Card bg="#ffe4df"><T f={F.bold} c="#a82416" testID="err">{er || N.er}</T></Card>}
    {ed ? <Card style={{ gap: 12 }}><Field label="Your city or area" value={city} onChangeText={setCity} testID="city" autoCapitalize="words" maxLength={40} /><T s={14} c={C.mut}>Groups see each other only when they write the same city.</T><Btn kind="go" title="Save" onPress={saveCity} busy={busy} testID="savecity" /></Card>
      : <View style={[st.row, { justifyContent: 'space-between' }]}><T s={18} f={F.bold}>{X.conf.city}</T><Tap onPress={() => setEd(true)} style={{ padding: 10 }}><T f={F.bold} c={C.coral}>Change</T></Tap></View>}
    {!ed && <><View style={{ gap: 12 }}><H>Your group</H><View />{!m ? <T c={C.mut}>Set your playing time first, under Me.</T> : open || v?.asks.some(q => q.status === 'yes') ? <Card style={{ gap: 14 }}><T f={F.bold}>{open ? `Asking for ${plural(v.own.spots, 'player')}, ${when(v.own.starts_at)}` : 'You have enough players'}</T>{v.asks.filter(q => q.status !== 'left').map(q => <View key={q.user_id} testID="ask" style={{ gap: 8 }}><T s={20} f={F.head}>{q.name}{q.status === 'yes' ? ' is coming' : q.status === 'no' ? ', refused' : ' can come'}</T>{q.status === 'asked' && <View style={{ flexDirection: 'row', gap: 10 }}><Btn kind="go" outer={{ flex: 1 }} title="Accept" onPress={() => accept(q)} testID="accept" /><Btn kind="white" outer={{ flex: 1 }} title="No, thanks" onPress={() => act('decide_reply', { n: v.own.id, who: q.user_id, yes: false })} /></View>}</View>)}{open && !v.asks.length && <T c={C.mut}>No replies yet. Others see it when they open the app.</T>}{open && <Btn kind="white" title="Stop asking" onPress={() => act('close_need', { n: v.own.id }, 'Request closed')} testID="stopneed" />}</Card>
      : <Card style={{ gap: 14 }}><Step id="spots" label="Players needed" value={n} onMinus={() => setN(Math.max(1, n - 1))} onPlus={() => setN(Math.min(6, n + 1))} /><T s={15} c={C.mut}>Anyone using this app in {X.conf.city} will see: “{c.group?.name}”{X.plan.place ? `, ${X.plan.place}` : ''}, {when(late ? Date.now() : start)}. No names, phone numbers or emails.</T><Btn kind="go" title="Ask nearby groups" onPress={post} busy={busy} testID="post" /></Card>}</View>
      <View style={{ gap: 12 }}><H>Groups that need a player</H><View />{!v ? <T c={C.mut}>Looking…</T> : !v.near.length ? <T c={C.mut}>Nobody is asking in {X.conf.city} right now.</T> : v.near.map(q => <Card key={q.id} style={{ gap: 10 }}><View testID="near"><T s={22} f={F.head}>{q.group_name}</T><T>{when(q.starts_at)}{q.place ? `, ${q.place}` : ''}</T><T s={15} c={C.mut}>Needs {plural(q.spots, 'player')}</T></View>{q.st === 'asked' ? <><T f={F.bold} c={C.mint}>Waiting for their answer</T><Btn kind="white" title="I can’t come" onPress={() => act('answer_need', { n: q.id, come: false })} /></> : q.st === 'no' ? <T c={C.mut}>They have found someone else.</T> : <Btn kind="go" title="I can come" onPress={() => act('answer_need', { n: q.id, come: true }, 'They can see your name now')} testID="cancome" />}<Tap onPress={() => act('report_need', { n: q.id }, 'Thank you. You won’t see it again.')} testID="report" style={{ padding: 6, alignSelf: 'center' }}><T s={14} c={C.mut}>Report this request</T></Tap></Card>)}
        {v?.mine.filter(q => q.status === 'yes').map(q => <Card key={q.need_id} bg="#dff7ec" style={{ gap: 6 }}><T s={22} f={F.head} testID="imin">You’re in: {q.needs.group_name}</T><T>{when(q.needs.starts_at)}{q.needs.place ? `, ${q.needs.place}` : ''}</T><Btn kind="white" title="I can’t come any more" onPress={() => act('answer_need', { n: q.need_id, come: false }, 'They can see that')} /></Card>)}</View>
      <T s={14} c={C.mut} a="center">You are meeting new people. Meet at the court, and go with a friend the first time.</T></>}
  </Page>;
}
