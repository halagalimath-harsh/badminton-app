import React, { useState } from 'react';
import { Share, View } from 'react-native';
import { C, F } from '../theme';
import { Trophy } from '../art';
import { Btn, Card, Confetti, Faces, Field, H, Page, Seg, Sheet, T, Tap, st } from '../ui';
import { dayOf, niceDay, plural, today, uid, useStore } from '../store';
import { cupState, gameCount, makePairs } from '../cup';
import { Pick } from './Costs';
import Score from './Score';

export default function Cup({ go }) {
  const X = useStore(), { S, team } = X, [id, setId] = useState(null), [mk, setMk] = useState(false), [fx, setFx] = useState(null), [del, setDel] = useState(false);
  const cup = X.cups.find(c => c.id === id) ?? X.cups.find(c => !c.off && Date.now() - c.ts < 3 * 864e5);
  const show = !mk && cup, making = mk === true || !X.cups.length, s = show && cupState(cup, S.matches), nm = i => i === null ? 'To be decided' : team(cup.teams[i]);
  if (!show) return <Page title={making ? 'New tournament' : 'Tournaments'} onBack={() => mk === true && X.cups.length ? setMk('list') : go('me')} bar={false}>{making ? <Make onDone={i => { setId(i); setMk(false); }} /> : <><Btn kind="go" icon="plus" title="New tournament" onPress={() => setMk(true)} testID="newcup" /><List X={X} open={i => { setId(i); setMk(false); }} /></>}</Page>;
  const save = (a, b) => { X.putMatch({ id: uid(), ts: Date.now(), a: cup.teams[fx.a], b: cup.teams[fx.b], target: cup.target, cup: cup.id, fx: fx.key, games: [{ a, b }] }); setFx(null); X.toast('Result saved'); };
  const live = g => { if (S.live) return X.toast('Finish the match that is on first.'); X.setLive({ id: uid(), start: Date.now(), a: cup.teams[g.a], b: cup.teams[g.b], target: cup.target, best: 1, first: 'A', games: [''], cup: cup.id, fx: g.key }); go('live'); };
  const busy = S.live?.cup === cup.id ? S.live.fx : null;
  const share = () => Share.share({ message: [`*${cup.name}*`, ...(s.winner !== null ? [`Winner: *${nm(s.winner)}*`] : []), ...s.rounds.flatMap(r => ['', r.name, ...r.games.map(g => `${nm(g.a)} ${g.r ? `${g.r.pts[g.a]}–${g.r.pts[g.b]}` : 'v'} ${nm(g.b)}`)])].join('\n') }).catch(() => X.toast('Sharing is not available here.'));
  const box = (g, big) => <View key={g.key} style={{ borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: C.line }}>{['a', 'b'].map((k, q) => { const w = g.r?.win === g[k] && g.r, i = g[k]; return <View key={k} style={[st.row, { gap: 10, paddingHorizontal: 12, paddingVertical: big ? 12 : 8, backgroundColor: big ? C[q ? 'B' : 'A'][1] : w ? C.sunL : '#fff', borderTopWidth: q && !big ? 1 : 0, borderColor: C.line }]}>{i !== null && <Faces ids={cup.teams[i]} players={S.players} size={big ? 42 : 30} />}<T s={big ? 19 : 16} f={w || big ? F.bold : F.body} c={big ? '#fff' : i === null ? C.mut : C.ink} style={{ flex: 1 }} numberOfLines={1}>{nm(i)}</T>{g.r && <T s={24} f={F.num}>{g.r.pts[i]}</T>}</View>; })}</View>;
  return <Page title={cup.name} onBack={() => go('me')} bar={false} right={<Btn icon="share" title="" onPress={share} style={{ minHeight: 46 }} />}>
    {s.winner !== null ? <Card bg={C.coral} style={{ alignItems: 'center', gap: 6, paddingVertical: 22 }}><Trophy size={110} /><T f={F.bold} c="#fff">Champions</T><T s={40} f={F.num} c="#fff" a="center" testID="champ">{nm(s.winner)}</T><Confetti /></Card>
      : <View style={{ gap: 6 }}><View style={{ height: 10, borderRadius: 5, backgroundColor: C.soft }}><View style={{ height: 10, borderRadius: 5, backgroundColor: C.coral, width: `${100 * s.done / s.total}%` }} /></View><T s={15} c={C.mut} testID="prog">{s.done} of {plural(s.total, 'game')} played, to {cup.target} points</T></View>}
    {s.next && <View style={{ gap: 10 }}><H>{s.next.key === 'final' || s.rounds.at(-1).games.includes(s.next) ? 'The final' : 'Next game'}</H><View />{box(s.next, true)}{busy === s.next.key ? <Btn kind="go" title="Open live score" onPress={() => go('live')} /> : <><Btn kind="go" title="Enter the score" onPress={() => setFx(s.next)} testID="cupscore" /><Btn title="Count points live" onPress={() => live(s.next)} testID="cuplive" /></>}</View>}
    {s.table && cup.teams.length > 2 && <View style={{ gap: 10 }}><H>Table</H><View />{s.table.map((t, k) => <View key={t.i} style={[st.row, { gap: 10, paddingVertical: 8, borderBottomWidth: k === 1 ? 2 : 1, borderColor: k === 1 ? C.coral : C.line }]}><T s={22} f={F.num} c={k < 2 ? C.coral : C.mut} style={{ width: 22 }}>{k + 1}</T><T f={F.bold} style={{ flex: 1 }} numberOfLines={1}>{nm(t.i)}</T><T s={15}>{t.w} of {t.n} won</T><T s={15} c={C.mut} a="right" style={{ width: 40 }}>{t.d > 0 ? '+' : t.d < 0 ? '−' : ''}{Math.abs(t.d)}</T></View>)}<T s={14} c={C.mut}>The top two play the final.</T></View>}
    {s.rounds.map(r => <View key={r.name} style={{ gap: 10 }}><H>{r.name}</H><View />{r.games.map(g => g.r || g.a === null || g.b === null ? box(g) : <Tap key={g.key} onPress={() => setFx(g)} scale={.98} testID="fx">{box(g)}</Tap>)}</View>)}
    <T s={14} c={C.mut} a="center">Tap a game to enter its score. To correct one, open it in Matches.</T>
    <Btn title="All tournaments and new" onPress={() => setMk('list')} testID="cupclose" /><Btn kind="white" title="Remove this tournament" onPress={() => setDel(true)} />
    <Sheet open={!!fx} onClose={() => setFx(null)}>{fx && <Score a={cup.teams[fx.a]} b={cup.teams[fx.b]} target={cup.target} onSave={save} />}</Sheet>
    <Sheet open={del} onClose={() => setDel(false)}><T s={28} f={F.head}>Remove {cup.name}?</T><T c={C.mut}>The fixtures go away. Its matches stay in the ranking.</T><Btn kind="go" title="Remove" onPress={() => { const { id: i, ...x } = cup; setDel(false); setId(null); X.delExtra(i); X.toast('Removed', () => X.putExtra(i, x)); }} /><Btn title="Cancel" onPress={() => setDel(false)} /></Sheet>
  </Page>;
}
const List = ({ X, open }) => <View style={{ gap: 10 }}>{X.cups.map(c => { const s = cupState(c, X.S.matches); return <Tap key={c.id} testID="oldcup" onPress={() => open(c.id)} scale={.98} style={[st.row, { gap: 14, backgroundColor: C.soft, borderRadius: 22, padding: 14 }]}><Trophy size={44} /><View style={{ flex: 1 }}><T s={18} f={F.bold}>{c.name}</T><T s={14} c={C.mut}>{niceDay(dayOf(c.ts))}. {s.winner !== null ? 'Won by ' + X.team(c.teams[s.winner]) : `${s.done} of ${s.total} played`}</T></View></Tap>; })}</View>;

function Make({ onDone }) {
  const X = useStore(), here = Object.keys(X.hereAt(today())), all = X.active.map(p => p.id), start = here.length > 3 ? here : X.active.filter(p => !p.g).map(p => p.id), [ids, setIds] = useState(start), [size, setSize] = useState(2), [type, setType] = useState('league'), [target, setTg] = useState(11), [shift, setSh] = useState(0), [name, setN] = useState(`${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()]} Cup`);
  const odd = size === 2 && ids.length % 2, teams = odd ? [] : size === 2 ? makePairs(ids, X.R.r, shift) : [...ids].sort((a, b) => (X.R.r[b] ?? 1000) - (X.R.r[a] ?? 1000)).map(i => [i]), n = teams.length, g = n > 1 ? gameCount(n, type) : 0, mins = g * { 11: 7, 15: 10, 21: 14 }[target];
  const bad = odd ? 'Doubles needs an even number of players.' : n < (size === 2 ? 2 : 3) ? `Choose at least ${size === 2 ? 4 : 3} players.` : n > 16 ? 'At most 16 teams.' : '';
  const go = () => { const id = uid(); X.putExtra(id, { k: 'cup', ts: Date.now(), name: name.trim() || 'Tournament', type, target, teams, off: false }); onDone(id); };
  return <><Field label="Name" value={name} onChangeText={setN} maxLength={30} testID="cupname" />
    <View style={{ gap: 8 }}><T f={F.bold}>Who plays? ({ids.length})</T><Pick ids={all} on={ids} onPress={i => setIds(ids.includes(i) ? ids.filter(q => q !== i) : [...ids, i])} id="cp" /></View>
    <Seg opts={[[2, 'Doubles'], [1, 'Singles']]} value={size} onChange={setSize} />
    <View style={{ gap: 6 }}><Seg opts={[['league', 'League and final'], ['ko', 'Knockout']]} value={type} onChange={setType} /><T s={14} c={C.mut}>{type === 'league' ? 'Everyone meets everyone. The best two play the final.' : 'Lose once and you are out. Fewer games.'}</T></View>
    <View style={{ gap: 6 }}><T f={F.bold}>Points in a game</T><Seg opts={[[11, '11'], [15, '15'], [21, '21']]} value={target} onChange={setTg} /></View>
    {bad ? <T f={F.bold} c={C.coral} testID="cupbad">{bad}</T> : <View style={{ gap: 10 }}><H right={size === 2 && n > 1 && <Tap onPress={() => setSh((shift + 1) % n)} testID="cupmix" style={{ padding: 10, marginRight: -10 }}><T f={F.bold} c={C.coral}>Mix pairs</T></Tap>}>Teams</H><View />{teams.map((t, k) => <View key={t.join()} style={[st.row, { gap: 12 }]}><T s={22} f={F.num} c={C.mut} style={{ width: 24 }}>{k + 1}</T><Faces ids={t} players={X.S.players} size={38} /><T f={F.bold} style={{ flex: 1 }}>{X.team(t)}</T></View>)}<Card bg={C.sunL}><T f={F.bold} testID="cupsum">{plural(g, 'game')}, roughly {mins} minutes on one court</T></Card></View>}
    <Btn kind="go" title="Make the fixtures" disabled={!!bad} onPress={go} testID="makecup" /></>;
}
