import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient as LG, Path, Stop } from 'react-native-svg';
import { C, F, N_COLORS } from '../theme';
import { Avatar, Btn, Card, Input, T, Tap, Tile, st } from '../ui';
import { dayOf, niceDay, plural, useStore } from '../store';
import { useCloud } from '../cloud';
import { AddMember } from './Groups';
import { noPts, shots, streak, table, winner } from '../rules';
import { parse, scoreError } from './Score';

export function EditMatch({ m, close }) {
  const X = useStore(), [v, setV] = useState(m.games.map(g => noPts(m) ? ['', ''] : [String(g.a), String(g.b)])), [er, setE] = useState('');
  const set = (i, k, t) => setV(v.map((r, j) => j === i ? r.map((x, l) => l === k ? t : x) : r));
  const save = () => { const gs = []; for (let i = 0; i < v.length; i++) { const [a, b] = v[i].map(parse), e = scoreError(a, b); if (e) return setE(e); const g = m.games[i]; gs.push(g.a === a && g.b === b ? g : { a, b }); }
    if (gs.filter(g => g.a > g.b).length * 2 === gs.length) return setE('Both sides won the same number of games. Check the scores.'); X.putMatch({ ...m, games: gs }); close(); X.toast('Score changed'); };
  if (!X.canMatch(m)) return <><View><T s={30} f={F.head}>{X.team(winner(m) === 'A' ? m.a : m.b)} won</T><T c={C.mut}>{niceDay(dayOf(m.ts))}{noPts(m) ? '' : ', ' + m.games.map(g => `${g.a}–${g.b}`).join(', ')}</T></View><Card><T testID="locked">This game is more than one day old. Only {X.boss}, the group owner, can change it.</T></Card><Btn kind="go" title="Close" onPress={close} /></>;
  return <><View><T s={30} f={F.head}>Change this score</T><T c={C.mut}>{niceDay(dayOf(m.ts))}</T></View>
    {noPts(m) && <Card style={{ gap: 10 }}><T testID="bare"><T f={F.bold}>{X.team(winner(m) === 'A' ? m.a : m.b)}</T> won. The points were not written. You can add them below.</T><Btn kind="white" title={`No, ${X.team(winner(m) === 'A' ? m.b : m.a)} won`} testID="flip" onPress={() => { X.putMatch({ ...m, games: m.games.map(g => ({ a: g.b, b: g.a })) }); close(); X.toast('Winner changed'); }} /></Card>}
    {v.map((r, i) => <View key={i} style={{ flexDirection: 'row', gap: 12 }}>{['A', 'B'].map((s, k) => <Card key={s} bg={C[s][1]} style={{ flex: 1, gap: 8 }}><T f={F.bold} c="#fff" numberOfLines={2} style={{ minHeight: 44 }}>{X.team(k ? m.b : m.a)}</T><Input testID={`e${s}${i}`} accessibilityLabel={X.team(k ? m.b : m.a) + ' score'} value={r[k]} onChangeText={t => set(i, k, t)} keyboardType="number-pad" maxLength={2} style={{ fontFamily: F.num, fontSize: 42, textAlign: 'center' }} /></Card>)}</View>)}
    {!!er && <T f={F.bold} c={C.bad}>{er}</T>}<Btn kind="go" title="Save changes" onPress={save} testID="esave" /><Btn title="Delete this game" testID="edel" onPress={() => { X.delMatch(m.id); close(); X.toast('Game deleted', () => X.putMatch(m)); }} /></>;
}

export function Profile({ id, close }) {
  const X = useStore(), { S, R } = X, p = S.players[id], c = useCloud(), [sure, setSure] = useState(false), [busy, setBusy] = useState(false), may = p && (X.owner || id === X.me || (p.g && !p.u)), [nm, setN] = useState(p?.name ?? ''), ms = S.matches.filter(m => m.a.includes(id) || m.b.includes(id)), x = table(ms).find(t => t.id === id);
  if (!p) return null;
  const rename = () => { const v = nm.trim(); if (!v || v === p.name) return; if (Object.entries(S.players).some(([i, q]) => i !== id && q.name.toLowerCase() === v.toLowerCase())) return X.toast('Another player has that name.'); X.putPlayer(id, { ...p, name: v }); X.toast('Name changed'); };
  let body = <T c={C.mut} a="center">No games yet.</T>;
  if (x) {
    const W = {}, V = {}; let hi = 0;
    for (const m of ms) { const A = m.a.includes(id), won = winner(m) === (A ? 'A' : 'B'); if (!noPts(m)) for (const g of m.games) hi = Math.max(hi, A ? g.a : g.b); for (const [o, t] of [[W, A ? m.a : m.b], [V, A ? m.b : m.a]]) for (const i of t) if (i !== id) { const y = o[i] ??= { i, n: 0, w: 0 }; y.n++; if (won) y.w++; } }
    const s = streak(x.form), bw = Object.values(W).sort((a, b) => b.w / b.n - a.w / a.n || b.n - a.n)[0], h = [1000, ...R.h[id]].slice(-30), lo = Math.min(...h), up = Math.max(...h), pt = h.map((v, i) => [4 + i * 292 / (h.length - 1), 74 - 62 * (v - lo) / (up - lo || 1)]), line = pt.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join('');
    body = <><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{[[x.w, 'Won'], [x.n - x.w, 'Lost'], [Math.round(100 * x.w / x.n) + '%', 'Of games won'], [x.pf, 'Points made'], [hi, 'Most points'], [s.best, 'Wins in a row'], ...(shots(ms)[id] ? [[shots(ms)[id], 'Winning shots']] : [])].map(([v, l], k) => <Tile key={l} v={v} l={l} c={[2, 3, 0, 1, 0, 1, 2][k]} style={{ flexBasis: '30%', flexGrow: 1 }} />)}</View>
      <Card style={{ gap: 8 }}><View style={[st.row, { justifyContent: 'space-between' }]}><View style={{ flex: 1 }}><T f={F.bold}>Level</T><T s={14} c={C.mut}>Goes up when you win. It goes up more against strong players.</T></View><T s={30} f={F.num} c={C.blue}>{Math.round(R.r[id])}</T></View><Svg width="100%" height={80} viewBox="0 0 300 80" preserveAspectRatio="none"><Defs><LG id="pf" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={C.blue} stopOpacity=".45" /><Stop offset="1" stopColor={C.blue} stopOpacity="0" /></LG></Defs><Path d={`${line}L296 80L4 80Z`} fill="url(#pf)" /><Path d={line} stroke={C.blue} strokeWidth="3" fill="none" strokeLinejoin="round" /></Svg></Card>
      <View style={{ gap: 8 }}><T f={F.bold}>Last games, newest on the right</T><View style={{ flexDirection: 'row', gap: 6 }}>{x.form.slice(-10).map((f, i) => <View key={i} style={{ flex: 1, maxWidth: 34, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: f ? '#0b8a68' : '#ffd9d3' }}><T s={15} f={F.bold} c={f ? '#fff' : '#b92a1a'}>{f ? 'W' : 'L'}</T></View>)}</View></View>
      {bw && <Card bg={C.sunL} style={[st.row, { gap: 12 }]}><Avatar p={S.players[bw.i]} size={48} ring="#fff" /><View style={{ flex: 1 }}><T s={15}>Best partner</T><T s={20} f={F.bold}>{X.name(bw.i)}</T></View><T s={28} f={F.num}>{bw.w}/{bw.n}</T></Card>}
      <Card style={{ gap: 12 }}><T f={F.bold}>Played against</T>{Object.values(V).sort((a, b) => b.n - a.n).map(q => <View key={q.i} style={[st.row, { gap: 10 }]}><Avatar p={S.players[q.i]} size={34} /><T style={{ flex: 1 }} numberOfLines={1}>{X.name(q.i)}</T><T c={C.mut}>{q.w} won, {q.n - q.w} lost</T></View>)}</Card></>;
  }
  return <><View style={{ alignItems: 'center', gap: 8 }}><Avatar p={p} size={96} ring={C.sun} /><T s={40} f={F.num}>{p.name}</T></View>{body}
    {may && <Card style={{ gap: 12 }}><T f={F.bold}>Change name or colour</T><View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Input value={nm} onChangeText={setN} maxLength={18} accessibilityLabel="Name" /></View><Btn kind="white" title="Save" onPress={rename} testID="prename" /></View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{[...Array(N_COLORS)].map((_, k) => <Tap key={k} label={'Colour ' + (k + 1)} selected={p.c === k} onPress={() => X.putPlayer(id, { ...p, c: k })}><Avatar p={{ name: p.name, c: k }} size={38} ring={p.c === k ? C.ink : '#ffffff00'} /></Tap>)}</View></Card>}
    {X.gid && X.owner && !p.u && !p.off && <Card style={{ gap: 12 }}><View><T s={20} f={F.head}>Bring {p.name} into the app</T><T s={15} c={C.mut}>{p.name} keeps this name and all past games.</T></View><AddMember g={c.group} player={id} name={p.name} onDone={close} /></Card>}
    {X.owner && id !== X.me && !p.off && <View style={{ gap: 10 }}>{!p.u && <Btn title={p.g ? 'Make a regular player' : 'Make a guest'} onPress={() => { const { g, ...q } = p; X.putPlayer(id, g ? q : { ...q, g: true }); X.toast(g ? 'Now a regular player' : 'Now a guest'); }} />}
      {!sure ? <Btn title="Remove from group" onPress={() => setSure(true)} testID="premove" /> : <Card bg="#f8ebe8" style={{ gap: 10 }}><T f={F.bold}>Remove {p.name}?</T><T s={15}>{p.u ? 'This person will not see the group any more. To stop them joining again, make a new group code.' : 'The name goes from the list.'} Past games stay.</T><Btn kind="go" title="Yes, remove" busy={busy} testID="preallyremove" onPress={async () => { if (p.u && X.gid) { setBusy(true); const r = await c.removeMember(X.gid, p.u); setBusy(false); if (r.error) return X.toast(r.error); } X.putPlayer(id, { ...p, off: true }); close(); X.toast(p.name + ' removed'); }} /></Card>}</View>}<Btn kind="go" title="Close" onPress={close} testID="pclose" /></>;
}
