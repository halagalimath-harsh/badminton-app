import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { C, F, TINT } from '../theme';
import { Icon } from '../art';
import { Avatar, Btn, Card, Field, H, Page, Row, Sheet, T, Tap, Tile, st } from '../ui';
import { plural, useStore } from '../store';
import { Rise } from '../motion';
import { useCloud } from '../cloud';
import Backup from './Backup';
import { balances, money } from '../money';
import { cupState } from '../cup';
import { alarmText, nextAlarm } from './Alarm';

// Everything that is not needed every day, as big pictures.
export default function More({ go, openAlarm }) {
  const X = useStore(), c = useCloud(), { S } = X, owe = X.me ? balances(X.costs)[X.me] || 0 : 0, cup = X.cups[0], cs = cup && cupState(cup, S.matches), al = nextAlarm(X), [, n] = [0, X.active.length];
  const tiles = [
    ['people', c.group ? 'My group' : 'Players', plural(n, 'person', 'people'), 0, () => go('group'), 'togroup'],
    ['bell', 'Alarm', !X.plan ? 'Set the time first' : !S.set.wakeOn ? 'Off' : al ? alarmText(al).replace(/^t/, 'T') : 'Not set', 1, openAlarm, 'towake'],
    ['wallet', 'Money', !X.costs.length ? 'Shuttles and court' : owe > 0 ? `You get ${money(owe, X.cur)}` : owe < 0 ? `You must pay ${money(-owe, X.cur)}` : 'Nothing to pay', 2, () => go('costs'), 'tocosts'],
    ['star', 'Tournament', !cup ? 'Play for a cup' : cs.winner !== null ? 'Finished' : `${cs.done} of ${cs.total} games done`, 3, () => go('cup'), 'tocup'],
    ['clock', 'Late start', 'How much time we lose', 1, () => go('time'), 'totime'],
    ['fire', 'Best records', 'Longest win run and more', 3, () => go('records'), 'torecords'],
    ...(c.on ? [['pair', 'Find players', X.conf.city || S.set.city ? `Near ${S.set.city || X.conf.city}` : 'When you are short', 2, () => go('nearby'), 'tonear']] : []),
    ['me', 'My account', X.me ? X.name(X.me) : c.name || 'Settings', 0, () => go('account'), 'toaccount'],
  ];
  return <Page title="More"><View style={{ flexDirection: 'row', flexWrap: 'wrap', margin: -6 }}>{tiles.map(([i, t, s, k, f, id], q) => <Rise key={t} n={q} style={{ width: '50%' }}><Tap onPress={f} testID={id} label={`${t}. ${s}`} outer={{ width: '100%', padding: 6 }} style={{ backgroundColor: TINT[k][0], borderRadius: 26, padding: 16, minHeight: 142, justifyContent: 'space-between', gap: 10 }}><View style={{ width: 50, height: 50, borderRadius: 17, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icon n={i} size={26} color={TINT[k][1]} w={2.4} /></View><View><T s={18} f={F.bold} numberOfLines={1} adjustsFontSizeToFit>{t}</T><T s={14} c={TINT[k][1]} numberOfLines={2}>{s}</T></View></Tap></Rise>)}</View><Row icon="eye" title="How to use the app" onPress={() => go('help')} testID="tohelp" /></Page>;
}

export function Account({ go, who, link }) {
  const X = useStore(), c = useCloud(), { S } = X, [sh, setSh] = useState(null), [stats, setStats] = useState(null), [nm, setNm] = useState(''), [er, setE] = useState(''), [busy, setB] = useState(false);
  useEffect(() => { if (c.on) c.stats().then(r => setStats(r.data ?? null)); }, []);
  const close = () => { setSh(null); setE(''); };
  const rename = async () => { const v = nm.trim(); if (!v) return setE('Enter your name.'); if (X.active.some(p => p.id !== X.me && p.name.toLowerCase() === v.toLowerCase())) return setE('Another player has that name.'); setB(true); const r = await c.rename(v); setB(false); if (r.error) return setE(r.error); if (X.me) X.putPlayer(X.me, { ...S.players[X.me], name: v }); close(); X.toast('Name changed'); };
  const act = async f => { setB(true); const r = await f(); setB(false); if (r?.error) setE(r.error); else close(); };
  const wait = X.gid ? X.waiting() : 0;
  const ask = { out: ['Log out?', wait ? `${plural(wait, 'change')} from this phone ${wait === 1 ? 'is' : 'are'} not sent yet and will be lost. Connect to the internet first.` : 'Your scores stay safe online. Log in again to see them.', 'Log out', c.logOut], del: ['Delete your account?', 'Your name, email and login are deleted for good. This cannot be undone. Your past games stay with your group.', 'Delete my account', c.deleteAccount] }[sh];
  return <Page title="My account" onBack={() => go('me')} bar={false}>
    {c.on && <Card bg={C.hero} style={{ gap: 14, padding: 18 }}><View style={{ position: 'absolute', right: -40, top: -30, width: 190, height: 190, borderRadius: 95, backgroundColor: C.heroL }} />
      <View style={[st.row, { gap: 14 }]}><Avatar p={S.players[X.me] ?? { name: c.name }} size={72} ring="#fff" /><View style={{ flex: 1 }}><T s={32} f={F.num} c="#fff" numberOfLines={1} adjustsFontSizeToFit>{X.me ? X.name(X.me) : c.name}</T><T s={15} f={F.bold} c="#fff" numberOfLines={1}>{c.user?.email}</T></View><Tap onPress={() => { setNm(X.me ? X.name(X.me) : c.name); setSh('name'); }} label="Change name" style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icon n="edit" size={20} color={C.coral} /></Tap></View>
      {X.me ? <Btn kind="white" title="See my results" onPress={() => who(X.me)} testID="mine" /> : <Btn kind="white" title="Choose which player you are" onPress={link} />}</Card>}
    <View><Row icon={S.set.voice ? 'sound' : 'mute'} title="Read the score aloud" onPress={() => X.setting({ voice: !S.set.voice })} right={<T f={F.bold} c={S.set.voice ? C.mint : C.mut}>{S.set.voice ? 'On' : 'Off'}</T>} />
      <Row icon="share" title="Keep a copy of the scores" onPress={() => setSh('backup')} testID="backup" />
      {c.on && <><Row icon="out" title="Log out" onPress={() => setSh('out')} testID="logout" /><Row icon="bin" title="Delete my account" color={C.coral} onPress={() => setSh('del')} testID="delacc" /></>}</View>
    {stats && <View style={{ gap: 20 }}><H>People using this app</H><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{[[stats.users, 'Accounts'], [stats.new7, 'New this week'], [stats.active7, 'Used this week'], [stats.groups, 'Groups'], [stats.matches, 'Games']].map(([v, l], k) => <Tile key={l} v={v} l={l} c={k % 4} style={{ flexBasis: '30%', flexGrow: 1 }} />)}</View></View>}
    <Backup open={sh === 'backup'} onClose={close} />
    <Sheet open={sh === 'name'} onClose={close}><T s={30} f={F.head}>Your name</T><Field label="Name" value={nm} onChangeText={setNm} maxLength={18} autoCapitalize="words" />{!!er && <T f={F.bold} c={C.coral}>{er}</T>}<Btn kind="go" title="Save" onPress={rename} busy={busy} /></Sheet>
    <Sheet open={!!ask} onClose={close}>{ask && <><T s={30} f={F.head}>{ask[0]}</T><T c={C.mut}>{ask[1]}</T>{!!er && <T f={F.bold} c={C.coral}>{er}</T>}<Btn kind="go" title={ask[2]} busy={busy} onPress={() => act(ask[3])} testID="yes" /><Btn title="Cancel" onPress={close} /></>}</Sheet>
  </Page>;
}
