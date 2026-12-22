import React, { useState } from 'react';
import { Share, View } from 'react-native';
import { C, F, TINT } from '../theme';
import { Icon, Shuttle } from '../art';
import { Avatar, Btn, Card, Field, H, Page, Seg, Sheet, T, Tap, st } from '../ui';
import { dayOf, niceDay, plural, today, uid, useStore } from '../store';
import { useCloud } from '../cloud';
import { CUR, balances, money, parseMoney, settle, shares } from '../money';

const KIND = { shuttle: 'Shuttles', court: 'Court', other: 'Other' };
export default function Costs({ go }) {
  const X = useStore(), c = useCloud(), { S, name, cur } = X, [add, setAdd] = useState(false), [see, setSee] = useState(null), [paid, setPaid] = useState(null), [cs, setCs] = useState(false);
  const b = balances(X.costs), pays = settle(b), mine = X.me ? b[X.me] || 0 : null, mon = today().slice(0, 7), sum = t => X.costs.filter(x => x.t === t && dayOf(x.ts).startsWith(mon)).reduce((n, x) => n + x.amt, 0), $ = n => money(n, cur);
  const remove = id => { const { id: _, ...x } = X.costs.find(q => q.id === id); setSee(null); X.delExtra(id); X.toast('Removed', () => X.putExtra(id, x)); };
  const share = () => Share.share({ message: `*Badminton money*\n${pays.length ? pays.map(p => `${name(p.from)} pays ${name(p.to)} ${$(p.amt)}`).join('\n') : 'Nobody has to pay.'}` }).catch(() => X.toast('Sharing is not available here.'));
  const setCur = async v => { setCs(false); const all = { ...X.conf, cur: v }; if (!X.gid) X.setting({ plan: all }); else { const r = await c.savePlan(X.gid, all); if (r.error) X.toast(r.error); } };
  const x = see && X.costs.find(q => q.id === see);
  return <Page title="Money" onBack={() => go('me')} bar={false} right={X.owner && <Btn title={cur} onPress={() => setCs(true)} style={{ minHeight: 46, minWidth: 52 }} testID="cur" />}>
    {mine !== null && X.costs.length > 0 && <Card bg={mine < 0 ? '#ffe4df' : '#dff7ec'}><T f={F.bold} c={mine < 0 ? '#a82416' : '#08694d'}>{mine > 0 ? 'You will get' : mine < 0 ? 'You must pay' : 'Nothing to pay'}</T><T s={50} f={F.num} testID="mine">{$(Math.abs(mine))}</T></Card>}
    <Btn kind="go" icon="plus" title="Add money spent" onPress={() => setAdd(true)} testID="addcost" />
    {!X.costs.length && <Card bg={C.sunL} style={{ alignItems: 'center', gap: 8, paddingVertical: 26 }}><Shuttle size={80} tilt={24} /><T s={24} f={F.head} a="center">Who bought the shuttles?</T><T a="center">Write the amount once. The app divides it and shows who pays whom.</T></Card>}
    {X.costs.length > 0 && <View style={{ gap: 12 }}><H right={pays.length > 0 && <Tap onPress={share} style={{ padding: 10, marginRight: -10 }}><T f={F.bold} c={C.coral}>Share</T></Tap>}>Who pays whom</H><View />{pays.length ? pays.map(p => <View key={p.from + p.to} testID="pay" style={[st.row, { gap: 10, borderBottomWidth: 1, borderColor: C.line, paddingBottom: 12 }]}><Avatar p={S.players[p.from]} size={42} /><View style={{ flex: 1 }}><T f={F.bold} numberOfLines={2}>{name(p.from)} pays {name(p.to)}</T><T s={24} f={F.num}>{$(p.amt)}</T></View>{(X.owner || X.me === p.from || X.me === p.to) && <Btn title="Paid" onPress={() => setPaid(p)} testID="paid" />}</View>) : <T c={C.mut}>Nobody has to pay.</T>}</View>}
    {(sum('shuttle') > 0 || sum('court') > 0) && <View style={{ flexDirection: 'row', gap: 10 }}>{[['shuttle', 'Shuttles this month', 1], ['court', 'Court this month', 0]].map(([k, l, t]) => <Card key={k} bg={TINT[t][0]} style={{ flex: 1 }}><T s={26} f={F.num} c={TINT[t][1]} numberOfLines={1} adjustsFontSizeToFit>{$(sum(k))}</T><T s={14} f={F.bold} c={TINT[t][1]}>{l}</T></Card>)}</View>}
    {X.costs.length > 0 && <View style={{ gap: 12 }}><H>All entries</H><View />{X.costs.slice(0, 60).map(q => <Tap key={q.id} onPress={() => setSee(q.id)} scale={.98} testID="cost" style={[st.row, { gap: 12, borderBottomWidth: 1, borderColor: C.line, paddingBottom: 10 }]}><View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}>{q.t === 'shuttle' ? <Shuttle size={30} tilt={20} /> : <Icon n={q.t === 'pay' ? 'check' : q.t === 'court' ? 'home' : 'wallet'} size={20} />}</View><View style={{ flex: 1 }}><T f={F.bold} numberOfLines={1}>{q.t === 'pay' ? `${name(q.by)} paid ${name(q.for[0])}` : q.note || KIND[q.t]}</T><T s={14} c={C.mut}>{niceDay(dayOf(q.ts))}{q.t === 'pay' ? '' : `, ${name(q.by)} paid for ${q.for.length}`}</T></View><T s={22} f={F.num}>{$(q.amt)}</T></Tap>)}</View>}
    <T s={14} c={C.mut} a="center">The app only remembers. Pay each other as usual.</T>
    <Sheet open={add} onClose={() => setAdd(false)}><AddCost onDone={() => setAdd(false)} /></Sheet>
    <Sheet open={!!paid} onClose={() => setPaid(null)}>{paid && <><T s={28} f={F.head}>Did {name(paid.from)} give {name(paid.to)} {$(paid.amt)}?</T><T c={C.mut}>Mark it only after the money is given.</T><Btn kind="go" title="Yes, it is paid" testID="yespaid" onPress={() => { X.putExtra(uid(), { k: 'cost', t: 'pay', ts: Date.now(), amt: paid.amt, by: paid.from, for: [paid.to], note: '' }); setPaid(null); X.toast('Marked as paid'); }} /><Btn title="Not yet" onPress={() => setPaid(null)} /></>}</Sheet>
    <Sheet open={!!x} onClose={() => setSee(null)}>{x && <><View><T s={28} f={F.head}>{x.t === 'pay' ? 'Payment' : x.note || KIND[x.t]}</T><T c={C.mut}>{niceDay(dayOf(x.ts))}, paid by {name(x.by)}</T><T s={44} f={F.num}>{$(x.amt)}</T></View>{Object.entries(shares(x.amt, x.for, x.ts)).map(([i, n]) => <View key={i} style={[st.row, { gap: 10 }]}><Avatar p={S.players[i]} size={36} /><T style={{ flex: 1 }}>{name(i)}</T><T f={F.bold}>{$(n)}</T></View>)}{X.canExtra(x) ? <Btn icon="trash" title="Delete" onPress={() => remove(x.id)} testID="delcost" /> : <T s={15} c={C.mut} testID="locked">Only the person who added this, or {X.boss}, can delete it.</T>}</>}</Sheet>
    <Sheet open={cs} onClose={() => setCs(false)}><T s={28} f={F.head}>Currency</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{CUR.map(v => <Btn key={v} kind={v === cur ? 'dark' : 'soft'} title={v} onPress={() => setCur(v)} />)}</View></Sheet>
  </Page>;
}

export const Pick = ({ ids, on, onPress, id }) => { const X = useStore(); return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{ids.map(i => { const s = on.includes(i); return <Tap key={i} testID={id} selected={s} onPress={() => onPress(i)} label={X.name(i)} style={[st.row, { gap: 7, borderRadius: 26, padding: 5, paddingRight: 14, backgroundColor: s ? C.ink : C.soft }]}><Avatar p={X.S.players[i]} size={36} /><T s={15} f={F.bold} c={s ? '#fff' : C.ink}>{X.name(i)}</T></Tap>; })}</View>; };
function AddCost({ onDone }) {
  const X = useStore(), reg = X.active.filter(p => !p.g).map(p => p.id), here = Object.keys(X.hereAt(today())), [t, setT] = useState('shuttle'), [amt, setA] = useState(''), [note, setN] = useState(''), [by, setBy] = useState(X.me ?? reg[0]), first = k => k === 'shuttle' && here.length > 1 ? here : reg, [who, setW] = useState(first('shuttle')), [er, setE] = useState(''), n = parseMoney(amt);
  const ids = X.active.filter(p => !p.g || here.includes(p.id)).map(p => p.id);
  const save = () => { if (!n) return setE('Write the amount, for example 600.'); if (!by || !who.length) return setE('Choose who paid and who will share it.'); X.putExtra(uid(), { k: 'cost', t, ts: Date.now(), amt: n, by, for: who, note: note.trim() }); onDone(); X.toast('Added'); };
  return <><T s={30} f={F.head}>Money spent</T><Seg opts={Object.entries(KIND)} value={t} onChange={k => { setT(k); setW(first(k)); }} />
    <Field label={`Amount in ${X.cur}`} value={amt} onChangeText={v => { setA(v); setE(''); }} keyboardType="decimal-pad" testID="amt" maxLength={11} style={{ fontFamily: F.num, fontSize: 34 }} />
    {t === 'other' && <Field label="What for?" value={note} onChangeText={setN} maxLength={40} testID="note" />}
    <View style={{ gap: 8 }}><T f={F.bold}>Who paid?</T><Pick ids={ids} on={[by]} onPress={setBy} id="by" /></View>
    <View style={{ gap: 8 }}><T f={F.bold}>Divide between {plural(who.length, 'player')}{t === 'shuttle' && here.length > 1 ? ' (who came today)' : ''}</T><Pick ids={ids} on={who} onPress={i => setW(who.includes(i) ? who.filter(q => q !== i) : [...who, i])} id="for" /></View>
    {!!n && who.length > 0 && <T s={18} f={F.bold} testID="each">{(v => v[0] === v.at(-1) ? `${money(v[0], X.cur)} each` : `${money(v[0], X.cur)} or ${money(v.at(-1), X.cur)} each`)(Object.values(shares(n, who)).sort((a, b) => a - b))}</T>}{!!er && <T f={F.bold} c={C.coral} testID="err">{er}</T>}<Btn kind="go" title="Save" onPress={save} testID="savecost" /></>;
}
