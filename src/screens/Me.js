import React, { useEffect, useState } from 'react';
import { Share, View } from 'react-native';
import { C, F } from '../theme';
import { Icon, Player } from '../art';
import { Avatar, Btn, Card, Field, H, Page, Row, Seg, Sheet, T, Tap, Tile, st } from '../ui';
import { plural, useStore } from '../store';
import { useCloud } from '../cloud';
import { table } from '../rules';
import Backup from './Backup';
import { balances, money } from '../money';
import { cupState } from '../cup';
import { GroupForm } from './Groups';
import { Step, daysText } from './Plan';
import { addMin, clock } from '../plan';
import { allowed } from '../alarm';

const nice = c => c ? c.slice(0, 4) + '-' + c.slice(4) : '';
export default function Me({ go, who, link, openPlan }) {
  const X = useStore(), c = useCloud(), { S, R } = X, [sh, setSh] = useState(null), [stats, setStats] = useState(null), [nm, setNm] = useState(''), [er, setE] = useState(''), [busy, setB] = useState(false), g = c.group, x = table(S.matches).find(t => t.id === X.me);
  useEffect(() => { if (c.on) c.stats().then(r => setStats(r.data ?? null)); }, []);
  const close = () => { setSh(null); setE(''); };
  const invite = () => Share.share({ message: `Join our badminton group "${g.name}" in the Daily Badminton app. Invite code: ${nice(g.code)}` }).catch(() => X.toast('Sharing is not available here.'));
  const rename = async () => { const v = nm.trim(); if (!v) return setE('Enter your name.'); if (X.active.some(p => p.id !== X.me && p.name.toLowerCase() === v.toLowerCase())) return setE('Another player has that name.'); setB(true); const r = await c.rename(v); setB(false); if (r.error) return setE(r.error); if (X.me) X.putPlayer(X.me, { ...S.players[X.me], name: v }); close(); X.toast('Name changed'); };
  const act = async f => { setB(true); const r = await f(); setB(false); if (r?.error) setE(r.error); else close(); };
  const owe = X.me ? balances(X.costs)[X.me] || 0 : 0, cup = X.cups[0], cs = cup && cupState(cup, S.matches);
  const wait = X.gid ? X.waiting() : 0;
  const ask = { out: ['Log out?', wait ? `${plural(wait, 'change')} from this phone ${wait === 1 ? 'has' : 'have'} not been sent yet and will be lost. Connect to the internet first.` : 'Your scores stay online. Log in again to see them.', 'Log out', c.logOut], leave: ['Leave this group?', 'You will no longer see its scores. Past matches stay with the group. You can join again with the code.', 'Leave group', () => c.leaveGroup(g.id)], del: ['Delete your account?', 'Your login, name and email are removed for good. This cannot be undone. Match results stay with your group under your player name.', 'Delete my account', c.deleteAccount] }[sh];
  return <Page title="Me">
    {c.on ? <Card bg={C.hero} style={{ gap: 14, padding: 18 }}><View style={{ position: 'absolute', right: -40, top: -30, width: 190, height: 190, borderRadius: 95, backgroundColor: C.heroL }} />
      <View style={[st.row, { gap: 14 }]}><Avatar p={S.players[X.me] ?? { name: c.name }} size={72} ring="#fff" /><View style={{ flex: 1 }}><T s={32} f={F.num} c="#fff" numberOfLines={1} adjustsFontSizeToFit>{X.me ? X.name(X.me) : c.name}</T><T s={15} f={F.bold} c="#fff" numberOfLines={1}>{c.user?.email}</T></View><Tap onPress={() => { setNm(X.me ? X.name(X.me) : c.name); setSh('name'); }} label="Change name" style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icon n="edit" size={20} color={C.coral} /></Tap></View>
      {X.me ? <Btn kind="white" title="See my results" onPress={() => who(X.me)} testID="mine" /> : <Btn kind="white" title="Choose which player you are" onPress={link} />}</Card>
      : <Card bg={C.sunL} style={[st.row, { gap: 10, paddingVertical: 12 }]}><Player size={74} shirt={C.coral} /><View style={{ flex: 1 }}><T s={22} f={F.head}>Scores on this phone</T><T s={15}>Accounts and groups are not switched on in this version yet.</T></View></Card>}
    {x && <View style={{ flexDirection: 'row', gap: 10 }}><Tile v={x.w} l="Won" c={2} /><Tile v={x.n} l="Played" c={0} /><Tile v={Math.round(R.r[X.me])} l="Rating" c={1} /></View>}
    {g && <Card style={{ gap: 12 }}><View><T s={15} c={C.mut}>Your group</T><T s={26} f={F.head}>{g.name}</T></View><View style={[st.row, { backgroundColor: '#fff', borderRadius: 18, padding: 14, justifyContent: 'space-between', gap: 10 }]}><View style={{ flexShrink: 1 }}><T s={14} c={C.mut}>Invite code</T><T s={32} f={F.num} c={C.blue} selectable testID="gcode">{nice(g.code)}</T></View><Btn kind="blue" icon="share" title="Invite" onPress={invite} /></View><T s={14} c={C.mut}>Anyone with this code can join and see your group’s scores.</T>
      {c.groups.length > 1 && <View style={{ gap: 8 }}><T s={15} f={F.bold}>Switch group</T>{c.groups.filter(k => k.id !== g.id).map(k => <Btn key={k.id} kind="white" title={k.name} onPress={() => c.pickGroup(k.id)} />)}</View>}</Card>}
    {stats && <View style={{ gap: 20 }}><H>App users</H><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{[[stats.users, 'Accounts'], [stats.new7, 'New this week'], [stats.active7, 'Active this week'], [stats.groups, 'Groups'], [stats.matches, 'Matches']].map(([v, l], k) => <Tile key={l} v={v} l={l} c={k % 4} style={{ flexBasis: '30%', flexGrow: 1 }} />)}</View></View>}
    <View><Row icon="wallet" title="Costs" sub={!X.costs.length ? 'Shuttles, court: who paid, who owes' : !X.me ? plural(X.costs.length, 'entry', 'entries') : owe > 0 ? `You get back ${money(owe, X.cur)}` : owe < 0 ? `You owe ${money(owe, X.cur)}` : 'You are settled'} onPress={() => go('costs')} testID="tocosts" />
      <Row icon="star" title="Tournament" sub={!cup ? 'The app makes the fixtures' : cs.winner !== null ? `${cup.name}: won by ${X.team(cup.teams[cs.winner])}` : `${cup.name}: ${cs.done} of ${cs.total} played`} onPress={() => go('cup')} testID="tocup" />
      {c.on && <Row icon="pair" title="Players nearby" sub={X.conf.city ? `Groups in ${X.conf.city}` : 'Find a player when you are short'} onPress={() => go('nearby')} testID="tonear" />}
      <Row icon="clock" title="Playing time" sub={X.plan ? `${clock(X.plan.start)} to ${clock(X.plan.end)}, ${daysText(X.plan.days)}` : 'Not set yet'} onPress={openPlan} testID="toplan" />
      <Row icon="sun" title="Reminders and alarm" sub={!X.plan ? 'Set your playing time first' : S.set.wakeOn ? `Alarm at ${clock(addMin(X.plan.start, -S.set.wake))} when you are coming` : 'Alarm is off'} onPress={X.plan ? () => { setSh('wake'); allowed(true); } : undefined} testID="towake" />
      <Row icon="people" title="Players" sub={plural(X.active.length, 'player')} onPress={() => go('players')} testID="toplayers" />
      <Row icon={S.set.voice ? 'sound' : 'mute'} title="Read the score aloud" onPress={() => X.setting({ voice: !S.set.voice })} right={<T f={F.bold} c={S.set.voice ? C.mint : C.mut}>{S.set.voice ? 'On' : 'Off'}</T>} />
      <Row icon="share" title="Back up or restore scores" onPress={() => setSh('backup')} testID="backup" />
      {c.on && <><Row icon="plus" title="Start or join another group" onPress={() => setSh('group')} testID="another" /><Row icon="out" title="Log out" onPress={() => setSh('out')} testID="logout" /><Row icon="close" title="Leave this group" onPress={() => setSh('leave')} /><Row icon="bin" title="Delete my account" color={C.coral} onPress={() => setSh('del')} testID="delacc" /></>}</View>
    <Sheet open={sh === 'wake'} onClose={close}>{X.plan && <><T s={30} f={F.head}>Reminders and alarm</T><T c={C.mut}>Only for this phone. The alarm rings only on days when you said you are coming.</T>
      <Seg opts={[[true, 'Alarm on'], [false, 'Alarm off']]} value={S.set.wakeOn} onChange={v => X.setting({ wakeOn: v })} />{S.set.wakeOn && <Step id="wake" label="Ring at" value={clock(addMin(X.plan.start, -S.set.wake))} onMinus={() => S.set.wake < 180 && X.setting({ wake: S.set.wake + 5 })} onPlus={() => S.set.wake > 5 && X.setting({ wake: S.set.wake - 5 })} />}
      <View style={{ gap: 6 }}><T f={F.bold}>Ask me the evening before</T><Seg opts={[['y', 'Yes'], ['n', 'No']]} value={S.set.askOn ? 'y' : 'n'} onChange={v => X.setting({ askOn: v === 'y' })} /></View><Btn kind="go" title="Done" onPress={close} testID="wakedone" /></>}</Sheet>
    <Backup open={sh === 'backup'} onClose={close} />
    <Sheet open={sh === 'group'} onClose={close}><T s={30} f={F.head}>Another group</T><GroupForm onDone={close} /></Sheet>
    <Sheet open={sh === 'name'} onClose={close}><T s={30} f={F.head}>Your name</T><Field label="Name" value={nm} onChangeText={setNm} maxLength={18} autoCapitalize="words" />{!!er && <T f={F.bold} c={C.coral}>{er}</T>}<Btn kind="go" title="Save" onPress={rename} busy={busy} /></Sheet>
    <Sheet open={!!ask} onClose={close}>{ask && <><T s={30} f={F.head}>{ask[0]}</T><T c={C.mut}>{ask[1]}</T>{!!er && <T f={F.bold} c={C.coral}>{er}</T>}<Btn kind="go" title={ask[2]} busy={busy} onPress={() => act(ask[3])} testID="yes" /><Btn title="Cancel" onPress={close} /></>}</Sheet>
  </Page>;
}
