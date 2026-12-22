import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, Share, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, N_COLORS } from '../theme';
import { Icon } from '../art';
import { Avatar, Btn, Card, Field, H, Input, Page, Row, Sheet, T, Tap, st } from '../ui';
import { addNames, localData, plural, uid, useStore } from '../store';
import { useCloud } from '../cloud';
import { Hero } from './Auth';
import { PlanFields, daysText } from './Plan';
import { NEW_PLAN, cleanPlan, clock } from '../plan';

export const niceCode = c => c ? c.slice(0, 4) + '-' + c.slice(4) : '';
const Big = ({ bg, icon, title, sub, onPress, id }) => <Tap onPress={onPress} testID={id} scale={.98} style={[st.row, { gap: 14, backgroundColor: bg, borderRadius: 26, padding: 18, minHeight: 96 }]}><View style={{ width: 54, height: 54, borderRadius: 18, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icon n={icon} size={28} color={bg} w={2.4} /></View><View style={{ flex: 1 }}><T s={22} f={F.bold} c="#fff">{title}</T><T s={15} c="#fff">{sub}</T></View><Icon n="right" size={22} color="#fff" /></Tap>;

// Joining comes first, so that friends end up in one group and not in five.
export function GroupForm({ onDone }) {
  const c = useCloud(), [t, setT] = useState(null), [v, setV] = useState(''), [er, setE] = useState(''), [busy, setB] = useState(false), [p, setP] = useState(NEW_PLAN);
  const open = x => { setT(x); setV(''); setE(''); };
  const go = async () => { if (busy) return; const x = v.trim(); if (!x) return setE(t === 'new' ? 'Give your group a name.' : 'Enter the code your friend sent you.'); setE(''); setB(true); const r = await (t === 'new' ? c.createGroup(x, cleanPlan({ ...p, place: p.place.trim() })) : c.joinGroup(x)); setB(false); if (r.error) setE(r.error); else onDone?.(); };
  if (!t) return <View style={{ gap: 14 }}><Big bg={C.coral} icon="people" title="Join my friends" sub="I have a group code" onPress={() => open('join')} id="join" /><Big bg={C.blue} icon="plus" title="Start a new group" sub="My friends have no group yet" onPress={() => open('new')} id="new" /></View>;
  return <View style={{ gap: 16 }}>
    {t === 'new' ? <Card bg={C.sunL}><T f={F.bold}>Only one person starts the group.</T><T s={15}>That person is the owner. Everyone else joins with the group code. If a friend already has a group, ask for the code.</T></Card> : <T c={C.mut}>Ask the friend who started the group. The code has 8 letters and numbers.</T>}
    <Field key={t} label={t === 'new' ? 'Group name' : 'Group code'} value={v} onChangeText={setV} testID="gname" maxLength={t === 'new' ? 30 : 12} autoCapitalize={t === 'new' ? 'words' : 'characters'} autoCorrect={false} onSubmitEditing={go} autoFocus={t === 'join'} />
    {t === 'new' && <><T s={22} f={F.head}>When do you play?</T><PlanFields p={p} set={setP} /></>}
    {!!er && <T f={F.bold} c={C.coral} testID="err">{er}</T>}<Btn kind="go" title={t === 'new' ? 'Start group' : 'Join group'} onPress={go} busy={busy} testID="gogroup" /><Btn kind="white" title="Back" onPress={() => open(null)} testID="gback" /></View>;
}
export function GroupGate() {
  const c = useCloud(), i = useSafeAreaInsets(), { height } = useWindowDimensions();
  return <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: '#fff' }}><StatusBar style="light" /><ScrollView keyboardShouldPersistTaps="handled"><Hero h={Math.min(height * .3, 260)} /><View style={{ padding: 22, gap: 18, paddingBottom: i.bottom + 24, width: '100%', maxWidth: 520, alignSelf: 'center' }}><View style={{ gap: 6 }}><T s={36} f={F.num}>Hi {c.name}!</T><T s={17} c={C.mut}>You and your friends share one group. Only your group can see your scores.</T></View><GroupForm /><Btn kind="white" title="Log out" onPress={c.logOut} /></View></ScrollView></KeyboardAvoidingView>;
}

const flat = t => (t || '').toLowerCase().replace(/[^\p{L}\p{M}\d ]/gu, '').trim();
// "Dinesh" and "Dinesh K" are probably the same person.
export const alike = (a, b) => { const x = flat(a), y = flat(b); if (!x || !y) return false; return x === y || x.split(/\s+/)[0] === y.split(/\s+/)[0] || (Math.min(x.length, y.length) > 3 && (x.startsWith(y) || y.startsWith(x))); };

// After joining or starting a group: bring old scores along, then say which player you are.
export function LinkMe({ open, isNew, onDone }) {
  const X = useStore(), c = useCloud(), [old, setOld] = useState(undefined), [no, setNo] = useState(false), free = X.active.filter(p => !p.u && (!p.g || alike(p.name, c.name))), before = c.user && Object.entries(X.S.players).find(([, p]) => p.off && p.u === c.user.id), same = no ? null : free.find(p => flat(p.name) === flat(c.name)) ?? free.find(p => alike(p.name, c.name));
  useEffect(() => { if (!open) return; if (!isNew) return setOld(null); localData().then(s => setOld(Object.keys(s.players).length ? s : null)); }, [open, isNew]);
  const take = id => { const { g, ...p } = X.S.players[id]; X.putPlayer(id, { ...p, u: c.user.id }); onDone(); };
  const add = () => { let n = c.name || 'Player'; const has = x => X.active.some(p => p.name.toLowerCase() === x.toLowerCase()); for (let k = 2; has(n); k++) n = c.name.slice(0, 15) + ' ' + k; X.putPlayer(uid(), { name: n, c: X.active.length % N_COLORS, off: false, u: c.user.id }); onDone(); };
  const go = open && old !== undefined && X.fresh; useEffect(() => { if (!go || old) return; if (before) { X.putPlayer(before[0], { ...before[1], off: false }); onDone(); } else if (!free.length) add(); }, [go, old]);
  if (!go || (!old && (before || !free.length))) return null;
  return <Sheet open onClose={() => {}}>{old ? <><T s={30} f={F.head}>Bring your old scores?</T><T c={C.mut}>This phone has {plural(Object.keys(old.players).length, 'player')} and {plural(old.matches.length, 'game')} from before. Everyone in the group will see them.</T><Btn kind="go" title="Yes, bring them" testID="bring" onPress={() => { X.change(s => ({ players: { ...old.players, ...s.players }, matches: [...s.matches, ...old.matches], extra: { ...old.extra, ...s.extra } })); setOld(null); }} /><Btn title="No, start fresh" testID="nobring" onPress={() => setOld(null)} /></>
    : same ? <View style={{ gap: 16, alignItems: 'center' }}><Avatar p={same} size={110} ring={C.sun} /><T s={34} f={F.num} a="center">Are you {same.name}?</T><T c={C.mut} a="center">This name is already in the group.</T><Btn kind="go" title={`Yes, I am ${same.name}`} onPress={() => take(same.id)} testID="isme" outer={{ alignSelf: 'stretch' }} /><Btn title="No, I am someone else" onPress={() => setNo(true)} testID="notme" outer={{ alignSelf: 'stretch' }} /></View>
    : <><T s={30} f={F.head}>Which one are you?</T><T c={C.mut}>Tap your name.</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{free.map(p => <Tap key={p.id} testID="iam" onPress={() => take(p.id)} style={[st.row, { gap: 9, backgroundColor: C.soft, borderRadius: 30, padding: 6, paddingRight: 16 }]}><Avatar p={p} size={42} /><T f={F.bold}>{p.name}</T></Tap>)}</View><Btn kind="go" icon="plus" title="My name is not here" onPress={add} testID="iamnew" /></>}</Sheet>;
}

const CAN = {
  all: ['Say “I’m coming” or “not coming”', 'Mark who came', 'Start a game and write scores', 'Change a score for one day', 'Add money spent', 'Make a tournament', 'Add a guest player'],
  own: ['Everything a member can do', 'Set the days, time and place', 'Add, rename or remove players', 'Change or delete any score', 'Change attendance of any day', 'Make a new group code', 'Make someone else the owner'],
};
export function GroupPage({ go, who, openPlan }) {
  const X = useStore(), c = useCloud(), g = c.group, me = c.user?.id, [ppl, setPpl] = useState(null), [sh, setSh] = useState(null), [v, setV] = useState(''), [er, setE] = useState(''), [busy, setB] = useState(false), [seg, setSeg] = useState(X.owner);
  const load = () => g && c.people(g.id).then(r => r.data && setPpl(r.data)); useEffect(() => { load(); }, [g?.id, g?.owner, X.active.length]);
  useEffect(() => setSeg(X.owner), [X.owner]);
  const own = X.owner, off = Object.entries(X.S.players).filter(([, p]) => p.off), linked = new Set(X.active.map(p => p.u).filter(Boolean)), loose = (ppl ?? []).filter(p => !linked.has(p.user_id));
  const close = () => { setSh(null); setE(''); setV(''); }, act = async (f, ok) => { setB(true); const r = await f(); setB(false); if (r?.error) return setE(r.error); close(); load(); if (ok) X.toast(ok); };
  const invite = () => Share.share({ message: `Join our badminton group "${g.name}" in the Daily Badminton app.\nOpen the app, tap “Join my friends” and enter this group code: ${niceCode(g.code)}` }).catch(() => X.toast('Sharing is not available here.'));
  const add = () => { if (addNames(X, v)) setV(''); };
  const tag = p => !g ? (p.g ? ['Guest', C.soft, C.mut] : null) : p.u && p.u === g.owner ? ['Owner', C.sun, C.ink] : p.u ? ['Member', '#dff7ec', '#08694d'] : p.g ? ['Guest', C.soft, C.mut] : ['Not on the app', C.soft, C.mut];
  const Tag = ({ t }) => t && <View style={{ backgroundColor: t[1], borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3 }}><T s={13} f={F.bold} c={t[2]}>{t[0]}</T></View>;
  const alone = ppl?.length === 1, ask = { code: ['Make a new group code?', 'The old code stops working. People already in the group stay.', 'Make new code', () => c.newCode(g.id), 'New code is ready'], leave: ['Leave this group?', alone ? 'You are the only person here. The group and all its scores will be deleted for good.' : own ? 'You are the owner. If you leave, the member who joined first becomes the owner.' : 'You will not see its scores any more. Your past games stay with the group.', 'Leave group', () => alone ? c.deleteGroup(g.id) : c.leaveGroup(g.id)], del: [`Delete ${g?.name}?`, `All its players, ${plural(X.S.matches.length, 'game')} and money records are deleted for everyone. This cannot be undone.`, 'Delete for good', () => c.deleteGroup(g.id)] }[sh];
  const Can = ({ list }) => <View style={{ gap: 8 }}>{list.map(t => <View key={t} style={[st.row, { gap: 10 }]}><Icon n="check" size={18} color={C.mint} w={3} /><T style={{ flex: 1 }}>{t}</T></View>)}</View>;
  return <Page title={g ? 'My group' : 'Players'} onBack={() => go('me')} bar={false}>
    {g && <Card bg={C.blue} style={{ gap: 14, padding: 18 }}><View style={[st.row, { gap: 10 }]}><View style={{ flex: 1 }}><T s={32} f={F.num} c="#fff" numberOfLines={2} testID="ggname">{g.name}</T><T s={15} f={F.bold} c="#fff" testID="role">{own ? 'You are the owner' : `Owner: ${X.boss}`}</T></View>{own && <Tap onPress={() => { setV(g.name); setSh('name'); }} label="Rename group" testID="gren" style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: '#ffffff2e', alignItems: 'center', justifyContent: 'center' }}><Icon n="edit" size={20} color="#fff" /></Tap>}</View>
      <View style={[st.row, { backgroundColor: '#fff', borderRadius: 18, padding: 14, justifyContent: 'space-between', gap: 10 }]}><View style={{ flexShrink: 1 }}><T s={14} c={C.mut}>Group code</T><T s={30} f={F.num} c={C.blue} selectable testID="gcode">{niceCode(g.code)}</T></View><Btn kind="go" icon="share" title="Invite" onPress={invite} /></View>
      {own && <Tap onPress={() => setSh('code')} testID="newcode" style={{ alignSelf: 'center', padding: 4 }}><T s={15} f={F.bold} c="#fff">Make a new code</T></Tap>}</Card>}
    <Row icon="clock" title={X.plan ? `${clock(X.plan.start)} to ${clock(X.plan.end)}` : 'Playing time not set'} sub={X.plan ? `${daysText(X.plan.days).replace(/^e/, 'E')}${X.plan.place ? ', ' + X.plan.place : ''}` : own ? 'Tap to set it' : `Ask ${X.boss} to set it`} onPress={own ? openPlan : undefined} right={own ? <T f={F.bold} c={C.coral}>Change</T> : <View />} testID="toplan" />
    <View style={{ gap: 12 }}><H>People ({X.active.length})</H><View />
      <View style={{ gap: 6 }}><T s={15} f={F.bold}>{own ? 'Add players. Put a comma between names' : 'Add a guest player'}</T><View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Input testID="names" value={sh ? '' : v} onChangeText={setV} accessibilityLabel="Names" onSubmitEditing={add} returnKeyType="done" autoCapitalize="words" /></View><Btn kind="go" title="Add" onPress={add} testID="add" /></View></View>
      <View>{X.active.map(p => <Tap key={p.id} onPress={() => who(p.id)} testID="pl" scale={.98} label={p.name} style={[st.row, { gap: 14, paddingVertical: 9, borderBottomWidth: 1, borderColor: C.line }]}><Avatar p={p} size={48} /><T s={18} f={F.bold} numberOfLines={1} style={{ flex: 1 }}>{p.name}{p.id === X.me ? ' (you)' : ''}</T><Tag t={tag(p)} /><Icon n="right" size={18} color={C.mut} /></Tap>)}
        {loose.map(p => <View key={p.user_id} style={[st.row, { gap: 14, paddingVertical: 9, borderBottomWidth: 1, borderColor: C.line }]}><Avatar p={{ name: p.name, c: 5 }} size={48} /><View style={{ flex: 1 }}><T s={18} f={F.bold}>{p.name}</T><T s={14} c={C.mut}>Joined, name not chosen yet</T></View>{own && p.user_id !== me && <Btn title="Remove" onPress={() => act(() => c.removeMember(g.id, p.user_id), 'Removed')} style={{ minHeight: 44 }} />}</View>)}</View>
      {own && off.length > 0 && <Card style={{ gap: 12 }}><T f={F.bold}>Removed players</T>{off.map(([id, p]) => <View key={id} style={[st.row, { gap: 10 }]}><Avatar p={p} size={36} /><T style={{ flex: 1 }}>{p.name}</T><Btn kind="white" title="Bring back" onPress={() => X.putPlayer(id, { ...p, off: false })} /></View>)}</Card>}</View>
    {g && <Card style={{ gap: 14 }}><T s={22} f={F.head}>What can I do?</T><View style={[st.seg, { backgroundColor: '#fff' }]}>{[[true, 'Owner'], [false, 'Member']].map(([k, l]) => <Tap key={l} outer={{ flex: 1 }} selected={seg === k} testID={'can' + l} onPress={() => setSeg(k)} style={{ minHeight: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: seg === k ? C.ink : '#fff' }}><T f={F.bold} c={seg === k ? '#fff' : C.mut}>{l}{own === k ? ' (you)' : ''}</T></Tap>)}</View><Can list={seg ? CAN.own : CAN.all} /></Card>}
    {g && <View>{c.groups.filter(k => k.id !== g.id).map(k => <Row key={k.id} icon="swap" title={k.name} sub="Open this group" onPress={() => c.pickGroup(k.id)} testID="switch" />)}<Row icon="plus" title="Join or start another group" onPress={() => setSh('group')} testID="another" />
      {own && !alone && <Row icon="star" title="Make someone else the owner" onPress={() => setSh('pass')} testID="pass" />}<Row icon="out" title="Leave this group" onPress={() => setSh('leave')} testID="leaveg" />{own && <Row icon="bin" title="Delete this group" color={C.coral} onPress={() => setSh('del')} testID="delg" />}</View>}
    <Sheet open={sh === 'group'} onClose={close}><T s={30} f={F.head}>Another group</T><GroupForm onDone={close} /></Sheet>
    <Sheet open={sh === 'name'} onClose={close}><T s={30} f={F.head}>Group name</T><Field label="Name" value={v} onChangeText={setV} maxLength={30} autoCapitalize="words" testID="gnew" />{!!er && <T f={F.bold} c={C.coral}>{er}</T>}<Btn kind="go" title="Save" busy={busy} testID="gsave" onPress={() => v.trim() ? act(() => c.nameGroup(g.id, v.trim()), 'Name changed') : setE('Enter a name.')} /></Sheet>
    <Sheet open={sh === 'pass'} onClose={close}><T s={30} f={F.head}>Who will be the owner?</T><T c={C.mut}>You stay in the group as a member. Only the new owner can give it back.</T>{!!er && <T f={F.bold} c={C.coral}>{er}</T>}{(ppl ?? []).filter(p => p.user_id !== me).map(p => { const q = X.active.find(k => k.u === p.user_id); return <Tap key={p.user_id} disabled={busy} testID="heir" onPress={() => act(() => c.passOwner(g.id, p.user_id), `${q?.name ?? p.name} is the owner now`)} style={[st.row, { gap: 12, backgroundColor: C.soft, borderRadius: 20, padding: 12 }]}><Avatar p={q ?? { name: p.name, c: 5 }} size={46} /><T s={18} f={F.bold} style={{ flex: 1 }}>{q?.name ?? p.name}</T><T f={F.bold} c={C.coral}>Make owner</T></Tap>; })}</Sheet>
    <Sheet open={!!ask} onClose={close}>{ask && <><T s={30} f={F.head}>{ask[0]}</T><T c={C.mut}>{ask[1]}</T>{!!er && <T f={F.bold} c={C.coral}>{er}</T>}<Btn kind="go" title={ask[2]} busy={busy} onPress={() => act(ask[3], ask[4])} testID="yes" /><Btn title="Cancel" onPress={close} /></>}</Sheet>
  </Page>;
}
