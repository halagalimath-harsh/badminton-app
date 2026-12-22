import React, { useEffect, useState } from 'react';
import { Share, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '../theme';
import { Crown, Icon, Trophy } from '../art';
import { Court, Sky, hello } from '../scene';
import { Avatar, Btn, Card, H, Input, Page, Sheet, T, Tap, st } from '../ui';
import { addNames, dayOf, inRange, plural, today, uid, useStore } from '../store';
import { useCloud } from '../cloud';
import { liveState, table } from '../rules';
import { addMin, at, attendance, clock, fitTarget, keyOf, moment, nextGame, weekTime } from '../plan';
import { allowed } from '../alarm';
import { alarmText, nextAlarm } from './Alarm';
import MatchCard from '../MatchCard';
import Score from './Score';
import { cupState } from '../cup';
import { NearCard } from './Nearby';
import { Bar, useDays } from './Time';

const dayName = d => { const n = new Date(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1); return d === keyOf(n) ? 'Today' : d === keyOf(t) ? 'Tomorrow' : at(d, '12:00').toLocaleDateString('en-IN', { weekday: 'long' }); };
const dur = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
export async function answer(X, day, yes) {
  X.mark(day, X.me, { c: yes }); if (!yes) return X.toast('Okay. The alarm will not ring that day.');
  await allowed(true); const t = X.plan && X.S.set.wakeOn && +at(day, X.plan.start, -X.S.set.wake) > Date.now(); X.toast(t ? `See you there! Alarm at ${clock(addMin(X.plan.start, -X.S.set.wake))}` : 'See you there!');
}

function Hero({ now, sub, big, name, onBell, bell, children }) {
  const { group } = useCloud(), i = useSafeAreaInsets(), w = Math.min(useWindowDimensions().width, 640), [h, setH] = useState(250), hr = now.getHours();
  return <View onLayout={e => setH(e.nativeEvent.layout.height)} style={{ overflow: 'hidden', borderBottomLeftRadius: 36, borderBottomRightRadius: 36, backgroundColor: C.coral, paddingTop: i.top + 14, paddingHorizontal: 20, paddingBottom: 22, minHeight: i.top + 210, gap: 16 }}>
    <Sky w={w} h={h} hour={hr} />
    <View style={[st.row, { gap: 10 }]}><View style={{ flex: 1 }}><T s={17} f={F.bold} c="#fff" numberOfLines={1}>{hello(hr)}{name ? `, ${name}` : ''}</T><T s={14} f={F.bold} c="#ffffffe0" numberOfLines={1}>{group?.name ?? 'Daily Badminton'}</T></View>
      {bell !== undefined && <Tap onPress={onBell} testID="bell" label={bell ? `Alarm ${bell}` : 'Alarm is off'} style={[st.row, { gap: 6, minHeight: 44, borderRadius: 22, paddingHorizontal: 13, backgroundColor: '#ffffff' }]}><Icon n="bell" size={18} color={bell ? C.coral : C.mut} w={2.4} /><T s={15} f={F.bold} c={bell ? C.ink : C.mut}>{bell || 'Off'}</T></Tap>}</View>
    <View style={{ flex: 1, justifyContent: 'center', maxWidth: '88%' }}><T s={Math.min(50, w * .128)} f={F.num} c="#fff" testID="big" style={{ textShadowColor: '#00000040', textShadowRadius: 10, textShadowOffset: { width: 0, height: 2 } }}>{big}</T>{!!sub && <T s={16} f={F.bold} c="#fff" testID="sub" style={{ textShadowColor: '#00000060', textShadowRadius: 8 }}>{sub}</T>}</View>{children}</View>;
}

// People outside the court: tap when they arrive, or to say if they will come.
const Outside = ({ X, title, ids, onPress, id, extra, mark }) => (ids.length > 0 || extra) && <View style={{ gap: 10 }}><T f={F.bold}>{title}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{ids.map(i => <Tap key={i} testID={id} label={X.name(i)} onPress={() => onPress(i)} style={[st.row, { gap: 8, borderRadius: 28, padding: 5, paddingRight: 14, backgroundColor: C.soft, minHeight: 50 }]}><View style={{ opacity: .75 }}><Avatar p={X.S.players[i]} size={40} /></View><T s={16} f={F.bold}>{i === X.me ? 'You' : X.name(i)}</T>{mark && <Icon n={mark} size={16} color={C.mut} w={2.6} />}</Tap>)}{extra}</View></View>;

function Week({ X, now, go }) {
  const { S } = X, key = keyOf(now).slice(0, 7), ids = X.active.filter(p => !p.g).map(p => p.id), look = k => attendance({ matches: S.matches, att: S.att, plan: X.plan, key: k, now, ids }), m = look(key), me = X.me && m.by[X.me], prev = look(keyOf(new Date(now.getFullYear(), now.getMonth(), 0)).slice(0, 7));
  const days = [...Array(7)].map((_, k) => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + k), id = keyOf(d), q = [...m.dates, ...prev.dates].find(x => x.d === id), came = X.me ? m.came[id]?.has(X.me) : !!m.came[id]; return { id, l: 'SMTWTFS'[d.getDay()], t: k === 6, s: came ? 'yes' : q?.s === 'play' && k < 6 ? 'no' : q?.s === 'none' && !X.me ? 'no' : 'x' }; });
  return <Tap onPress={() => go('month')} scale={.98} testID="week" style={[st.lift, { backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, borderRadius: 26, padding: 16, gap: 14 }]}>
    <View style={[st.row, { gap: 16 }]}><View style={{ flex: 1 }}><T s={22} f={F.head}>{X.me ? 'My attendance' : 'Our attendance'}</T><T s={14} c={C.mut}>{now.toLocaleDateString('en-IN', { month: 'long' })}</T></View>{[[me ? me.came.length : m.played, 'played', '#08694d'], [me ? me.missed.length : m.none, 'missed', '#b92a1a']].map(([v, l, c]) => <View key={l} style={{ alignItems: 'center' }}><T s={34} f={F.num} c={c} testID={'my' + l}>{v}</T><T s={14} f={F.bold} c={c}>{l}</T></View>)}</View>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>{days.map(d => <View key={d.id} style={{ alignItems: 'center', gap: 4 }}><View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: d.s === 'yes' ? '#0b8a68' : d.s === 'no' ? '#ffe0da' : C.soft, borderWidth: d.t ? 2.5 : 0, borderColor: C.sun }}>{d.s === 'yes' ? <Icon n="check" size={18} color="#fff" w={3.4} /> : d.s === 'no' ? <Icon n="close" size={16} color="#b92a1a" w={3} /> : null}</View><T s={13} f={F.bold} c={d.t ? C.ink : C.mut}>{d.l}</T></View>)}</View></Tap>;
}

function TimeCard({ X, go }) {
  const days = useDays(X), W = weekTime(days.map(d => d.x)), last = [...days].reverse().find(d => d.x)?.x;
  return W.n ? <Tap onPress={() => go('time')} scale={.98} testID="timecard" style={[st.lift, { backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, borderRadius: 26, padding: 16, gap: 12 }]}><View style={[st.row, { gap: 12 }]}><View style={{ flex: 1 }}><T s={22} f={F.head}>Court time</T><T s={14} c={C.mut}>This week, first game</T></View><View style={{ alignItems: 'flex-end' }}><T s={30} f={F.num} c={W.avg > 5 ? '#b92a1a' : '#08694d'}>{W.avg ? `${W.avg} min late` : 'On time'}</T><T s={14} f={F.bold} c={C.mut}>on average</T></View></View><Bar x={last} /></Tap> : null;
}

export default function Home({ go, edit, who, openPlan, openAlarm }) {
  const X = useStore(), { S, name, team, plan } = X, [now, setNow] = useState(new Date()), [force, setForce] = useState(''), [pick, setPick] = useState(null), [guest, setGuest] = useState(false), [gn, setGn] = useState(''), [over, setOver] = useState(null);
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(t); }, []);
  const real = moment(plan, now), extraDay = force === today() || (S.live && real.phase === 'ask'), play = real.phase === 'play' || extraDay, day = extraDay && real.phase === 'ask' ? today() : real.day, left = extraDay && real.phase === 'ask' ? null : real.left;
  const att = X.att(day), members = X.active.filter(p => !p.g).map(p => p.id), here = X.hereAt(day), hereIds = Object.keys(here).sort((a, b) => here[a] - here[b]), L = S.live, few = X.active.length < 2;
  const from = plan && !extraDay ? +at(day, plan.start) - 3 * 36e5 : 0, games = S.matches.filter(m => from ? m.ts >= from : dayOf(m.ts) === day), done = inRange(S.matches, 'today'), top = table(done).find(x => !S.players[x.id]?.g);
  const yes = X.active.filter(p => att[p.id]?.c === true).map(p => p.id), no = members.filter(p => att[p]?.c === false), open = members.filter(p => (att[p]?.c ?? null) === null), mine = X.me ? att[X.me] : null;
  const next = play && !L ? nextGame({ here, games, r: X.R.r, rot: plan?.rot }) : null, target = fitTarget(plan?.target ?? S.set.target, left);
  const arrive = p => { const on = !!here[p]; X.mark(day, p, { h: on ? null : Date.now() }); if (on) X.toast(`${p === X.me ? 'You are' : name(p) + ' is'} not marked as present`, () => X.mark(day, p, { h: here[p] })); };
  const begin = watch => { const late = plan && !extraDay && !games.length ? Math.round((Date.now() - at(day, plan.start)) / 6e4) : 0; X.setLive({ id: uid(), start: Date.now(), a: next.a, b: next.b, target, best: 1, first: 'A', games: [''] }); setNow(new Date()); if (watch) return go('live'); X.toast(late > 0 ? `Started ${late} min late` : 'Game started. Have fun!'); };
  const saved = (a, b) => { const g = over; X.cameMany(day, [...g.a, ...g.b]); X.putMatch({ id: g.id ?? uid(), ts: Date.now(), ...(g.id && g.start ? { st: g.start } : {}), a: g.a, b: g.b, target: g.target, ...(g.cup ? { cup: g.cup, fx: g.fx } : {}), games: [{ a, b }] }); if (g.id) X.setLive(null); setOver(null); X.toast('Score saved'); if (g.cup) go('cup'); };
  const change = () => { X.setting({ dbl: next ? next.a.length === 2 : true, target, best: 1, sel: next ? [...next.a, ...next.b] : hereIds.slice(0, 4) }); go('setup'); };
  const remind = () => Share.share({ message: `Badminton ${dayName(day).toLowerCase()} at ${clock(plan.start)}${plan.place ? ', ' + plan.place : ''}.\nComing: ${yes.length ? yes.map(name).join(', ') : 'nobody yet'}${open.length ? `\nPlease answer: ${open.map(name).join(', ')}` : ''}` }).catch(() => X.toast('Sharing is not available here.'));
  const cupOn = X.cups.find(c => !c.off && now - c.ts < 3 * 864e5 && cupState(c, S.matches).winner === null), short = play ? hereIds.length + yes.filter(p => !here[p]).length : yes.length;
  const two = (a, b) => <View style={{ flexDirection: 'row', gap: 10 }}>{a}{b}</View>, ring = plan ? nextAlarm(X) : undefined, bell = plan ? (S.set.wakeOn && ring ? alarmText(ring).split(', ')[1] : '') : undefined, my = X.me ? name(X.me) : '';
  const hero = { now, name: my, bell, onBell: openAlarm };

  let head, body;
  if (few) { head = <Hero {...hero} bell={undefined} big="Who plays with you?" sub="Add their names. It takes one minute."><Btn kind="white" title="Add players" onPress={() => go('players')} testID="startm" /></Hero>;
    body = <><Court X={X} a={[X.active[0]?.id ?? null, null]} b={[null, null]} onEmpty={() => go('players')} onPress={() => go('players')} />{X.gid && <Card style={{ gap: 10 }}><T s={22} f={F.head}>Friends can join from their own phone</T><T s={15} c={C.mut}>Add their names first. Then send the invite code, and each friend picks their name.</T><Btn kind="blue" title="See the invite code" onPress={() => go('me')} /></Card>}</>; }
  else if (!play) {
    const t = `${dayName(day)}, ${clock(plan.start)}`;
    head = !X.me ? <Hero {...hero} big="Who is coming?" sub={t} /> : mine?.c === true ? <Hero {...hero} big={`See you ${dayName(day).toLowerCase()}!`} sub={`${clock(plan.start)}${plan.place ? ', ' + plan.place : ''}`}><Btn kind="white" title="I can’t come any more" onPress={() => answer(X, day, false)} testID="no" /></Hero>
      : mine?.c === false ? <Hero {...hero} big="You are not coming" sub={t}><Btn kind="white" title="I can come after all" onPress={() => answer(X, day, true)} testID="yes" /></Hero>
      : <Hero {...hero} big="Are you coming?" sub={t}>{two(<Btn kind="white" outer={{ flex: 1.3 }} title="Yes, I’m coming" onPress={() => answer(X, day, true)} testID="yes" />, <Btn outer={{ flex: 1 }} title="No" onPress={() => answer(X, day, false)} testID="no" />)}</Hero>;
    const s = [...Array(4)].map((_, k) => yes[k] ?? null);
    body = <><View style={{ gap: 10 }}><H right={<Tap onPress={remind} style={{ padding: 10, marginRight: -10 }}><T f={F.bold} c={C.coral}>Tell the group</T></Tap>}>{!yes.length ? 'Who is coming?' : yes.length === 1 ? '1 player is coming' : `${yes.length} players are coming`}</H><View /><T s={15} c={C.mut} testID="count" style={{ marginTop: -8 }}>{yes.length >= 4 ? 'You have enough for doubles.' : `${plural(4 - yes.length, 'more player')} needed for doubles.`}</T><Court X={X} a={[s[0], s[1]]} b={[s[2], s[3]]} bench={yes.slice(4)} note="Also coming" onPress={setPick} onEmpty={remind} /></View>
      <Outside X={X} title="Not answered yet" ids={open} onPress={setPick} id="face" /><Outside X={X} title="Not coming" ids={no} onPress={setPick} id="face" mark="close" />
      <Btn icon="plus" title="Play now, or add a score" onPress={() => setForce(today())} testID="playnow" /></>;
  } else {
    const before = !extraDay && real.wait > 0, lost = plan && !extraDay && !before && !games.length && !L ? Math.floor((now - at(day, plan.start)) / 6e4) : 0, on = L && liveState(L).g, counting = L && L.games.join('') !== '', out = members.filter(p => !here[p] && !(L && [...L.a, ...L.b].includes(p))), sit = L ? hereIds.filter(p => ![...L.a, ...L.b].includes(p)) : next ? next.wait : [];
    head = <Hero {...hero} big={left === null ? 'Let’s play!' : before ? `Starts in ${dur(real.wait)}` : `${dur(left)} left`} sub={plan && !extraDay ? `${clock(plan.start)} to ${clock(plan.end)}${plan.place ? ', ' + plan.place : ''}` : ''}>{X.me && !here[X.me] && <Btn kind="white" title="I’m at the court" icon="check" onPress={() => arrive(X.me)} testID="imhere" />}</Hero>;
    const a = L ? L.a : next ? next.a : [hereIds[0] ?? null, null], b = L ? L.b : next ? next.b : [null, null], pair = next && next.a.length === 1 && !L;
    body = <>{lost > 0 && <Card bg="#ffe4df" style={[st.row, { gap: 14 }]}><T s={46} f={F.num} c="#b92a1a" testID="lostnow">{lost}</T><View style={{ flex: 1 }}><T s={18} f={F.head} c="#8a1f12">{lost === 1 ? 'minute' : 'minutes'} of court time gone</T><T s={15}>{hereIds.length < 4 ? `Waiting for ${plural(4 - hereIds.length, 'more player')}.` : 'Everyone needed is here. Tap Start game.'}</T></View></Card>}<View style={{ gap: 12 }}><H right={!L && next && <Tap onPress={change} testID="change" style={{ padding: 10, marginRight: -10 }}><T f={F.bold} c={C.coral}>Change</T></Tap>}>{L ? `Playing now, ${Math.max(0, Math.floor((now - L.start) / 6e4))} min` : next ? `Game ${games.length + 1}, to ${target}` : 'Who has come?'}</H><View />
        <Court X={X} a={a} b={b} bench={sit} score={counting ? { A: on.A, B: on.B } : null} onPress={L ? undefined : arrive} onEmpty={next ? undefined : () => X.toast('Tap a name below when that person arrives.')} />
        {L ? <><Btn kind="go" title="Enter the final score" onPress={() => L.best === 3 ? go('live') : setOver(L)} testID="over" /><Btn title={counting ? 'Open live score' : 'Count points live'} onPress={() => go('live')} testID="resume" /></>
          : next ? <><Btn kind="go" title="Start game" onPress={() => begin(false)} testID="start" style={{ minHeight: 64 }} />{two(<Btn outer={{ flex: 1 }} title="Already played: enter score" onPress={() => setOver({ a: next.a, b: next.b, target })} testID="enter" />, <Btn outer={{ flex: 1 }} title="Add another score" onPress={() => go('add')} testID="other" />)}{pair && <T s={15} c={C.mut} a="center">Singles until four players arrive.</T>}</> : null}</View>
      <Outside X={X} title={out.length ? 'Not come yet. Tap a name when they arrive' : 'Everyone has come'} ids={out} onPress={arrive} id="face" extra={<Tap onPress={() => setGuest(true)} testID="guest" label="Add a guest" style={[st.row, { gap: 6, borderRadius: 28, paddingHorizontal: 16, minHeight: 50, borderWidth: 2, borderStyle: 'dashed', borderColor: C.coral }]}><Icon n="plus" size={18} color={C.coral} w={3} /><T s={16} f={F.bold} c={C.coral}>Guest</T></Tap>} />
      {!L && !games.length && S.set.warm !== new Date().toDateString() && <Btn title="5-minute warm-up" icon="run" onPress={() => go('warmup')} testID="warm" />}
      {extraDay && !L && real.phase === 'ask' && <Btn title="Finish playing" onPress={() => setForce('')} testID="finish" />}</>;
  }
  return <Page top={head}>{!plan && !few && <Card bg="#e6efff" style={[st.row, { gap: 12 }]}><View style={{ flex: 1 }}><T s={20} f={F.head}>When do you play?</T><T s={15}>Set your time to get the alarm and a countdown.</T></View><Btn kind="blue" title="Set time" onPress={openPlan} testID="setplan" /></Card>}
    {cupOn && !few && <Tap onPress={() => go('cup')} scale={.98} testID="cupcard"><Card bg={C.sun} style={[st.row, { gap: 14 }]}><Trophy size={46} /><View style={{ flex: 1 }}><T s={20} f={F.head} numberOfLines={1}>{cupOn.name}</T><T s={15}>{(q => `${q.done} of ${q.total} games played`)(cupState(cupOn, S.matches))}</T></View><Icon n="right" size={20} /></Card></Tap>}
    {X.gid && !few && <NearCard short={plan && short < 4 && !extraDay} go={go} />}
    {body}
    {play && !L && !cupOn && now.getDay() === 0 && X.active.length > 3 && <Btn icon="star" title="Start a tournament" onPress={() => go('cup')} testID="suncup" />}
    {!few && <Week X={X} now={now} go={go} />}
    {!few && plan && <TimeCard X={X} go={go} />}
    {done.length > 0 && <View style={{ gap: 12 }}><H right={<Tap onPress={() => go('history')} style={{ padding: 10, marginRight: -10 }}><T f={F.bold} c={C.coral}>All matches</T></Tap>}>Today’s result</H><View />
      {top && <Tap onPress={() => who(top.id)} scale={.98} testID="top"><Card bg={C.ink} style={[st.row, { gap: 14 }]}><View style={{ alignItems: 'center' }}><Crown size={28} /><Avatar p={S.players[top.id]} size={52} ring={C.sun} /></View><View style={{ flex: 1 }}><T s={15} f={F.bold} c={C.sun}>Top performer</T><T s={32} f={F.num} c="#fff" numberOfLines={1} adjustsFontSizeToFit>{name(top.id)}</T></View><T s={18} f={F.bold} c="#fff">{top.w} of {top.n} won</T></Card></Tap>}
      {done.slice(-2).reverse().map(m => <MatchCard key={m.id} m={m} onPress={() => edit(m)} />)}</View>}
    <Sheet open={!!over} onClose={() => setOver(null)}>{over && <Score a={over.a} b={over.b} target={over.target} onSave={saved} />}</Sheet>
    <Sheet open={!!pick} onClose={() => setPick(null)}>{pick && <><View style={[st.row, { gap: 14 }]}><Avatar p={S.players[pick]} size={56} /><T s={30} f={F.head}>{pick === X.me ? 'Are you' : `Is ${name(pick)}`} coming?</T></View>{two(<Btn kind="go" outer={{ flex: 1 }} title="Yes, coming" testID="setyes" onPress={() => { pick === X.me ? answer(X, day, true) : X.mark(day, pick, { c: true }); setPick(null); }} />, <Btn outer={{ flex: 1 }} title="No" testID="setno" onPress={() => { pick === X.me ? answer(X, day, false) : X.mark(day, pick, { c: false }); setPick(null); }} />)}</>}</Sheet>
    <Sheet open={guest} onClose={() => setGuest(false)}><T s={30} f={F.head}>Add a guest</T><T c={C.mut}>Guests can play today. They are not asked about other days and are not in the ranking.</T><View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Input value={gn} onChangeText={setGn} testID="gn" accessibilityLabel="Guest name" autoCapitalize="words" maxLength={60} /></View><Btn kind="go" title="Add" testID="gadd" onPress={() => { if (addNames(X, gn, true, day)) { setGn(''); setGuest(false); } }} /></View>
      {X.active.some(p => p.g && !here[p.id]) && <Outside X={X} id="old" title="Played before" ids={X.active.filter(p => p.g && !here[p.id]).map(p => p.id)} onPress={p => { arrive(p); setGuest(false); }} />}</Sheet>
  </Page>;
}
