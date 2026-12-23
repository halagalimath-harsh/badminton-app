import React, { useEffect, useState } from 'react';
import { Share, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '../theme';
import { Crown, Icon, Trophy } from '../art';
import { Court, Sky, hello } from '../scene';
import { Avatar, Btn, Card, Faces, H, Input, Page, Sheet, T, Tap, st } from '../ui';
import { addNames, dayOf, inRange, plural, today, uid, useStore } from '../store';
import { useCloud } from '../cloud';
import { CountUp, Rise, burst, cheer } from '../motion';
import { shareResult } from '../share';
import { liveState, table } from '../rules';
import { addMin, at, attendance, clock, keyOf, moment, nextGame } from '../plan';
import { allowed } from '../alarm';
import { alarmText, nextAlarm } from './Alarm';
import MatchCard from '../MatchCard';
import Score from './Score';
import { cupState } from '../cup';
import { NearCard } from './Nearby';

const dayName = d => { const n = new Date(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1); return d === keyOf(n) ? 'Today' : d === keyOf(t) ? 'Tomorrow' : at(d, '12:00').toLocaleDateString('en-IN', { weekday: 'long' }); };
const dur = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
export async function answer(X, day, yes) {
  X.mark(day, X.me, { c: yes }); if (!yes) return X.toast('Okay. No alarm that day.');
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

// Every person as a big face. The mark in the corner says it all: came, coming, not coming, or no answer.
const MARK = { yes: ['check', '#0b8a68'], no: ['close', '#c5331f'], ask: [null, '#767b91'] };
const People = ({ X, list, onPress, id, extra }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', margin: -5 }}>{list.map(([i, k, sub]) => { const [ic, col] = MARK[k]; return <Tap key={i} testID={id} selected={k === 'yes'} label={`${X.name(i)}, ${sub}`} onPress={() => onPress(i)} outer={{ width: '33.333%', padding: 5 }} style={{ alignItems: 'center', gap: 3, borderRadius: 24, paddingVertical: 12, paddingHorizontal: 4, backgroundColor: k === 'yes' ? '#dff7ec' : C.soft, borderWidth: 2.5, borderColor: k === 'yes' ? '#0b8a68' : C.soft }}>
  <View style={{ opacity: k === 'no' ? .5 : 1 }}><Avatar p={X.S.players[i]} size={58} /></View><View style={{ position: 'absolute', top: 6, right: 6, width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: ic ? col : '#c9cddb', backgroundColor: ic ? col : '#fff', alignItems: 'center', justifyContent: 'center' }}>{ic ? <Icon n={ic} size={15} color="#fff" w={3.6} /> : <T s={15} f={F.bold} c={C.mut}>?</T>}</View>
  <T s={16} f={F.bold} numberOfLines={1}>{i === X.me ? 'You' : X.name(i)}</T><T s={13} f={F.bold} c={k === 'yes' ? '#08694d' : k === 'no' ? '#a82416' : C.mut} numberOfLines={1}>{sub}</T></Tap>; })}{extra}</View>;

// Where we are now: three steps, always in the same order.
const Steps = ({ at: n, onPress, lock }) => <View style={{ flexDirection: 'row', gap: 6 }}>{['Who came', 'Play', 'Score'].map((t, k) => { const on = k + 1 === n, done = k + 1 < n; return <Tap key={t} testID={'step' + (k + 1)} selected={on} disabled={lock(k + 1)} label={`Step ${k + 1}, ${t}`} outer={{ flex: 1 }} onPress={() => onPress(k + 1)} style={{ opacity: 1, gap: 6, alignItems: 'center', paddingVertical: 6 }}><View style={[st.row, { alignSelf: 'stretch', justifyContent: 'center' }]}><View style={{ position: 'absolute', left: k ? -6 : '50%', right: k === 2 ? '50%' : -6, height: 4, backgroundColor: C.line }} />{k > 0 && <View style={{ position: 'absolute', left: -6, right: '50%', height: 4, backgroundColor: on || done ? '#0b8a68' : C.line }} />}{done && <View style={{ position: 'absolute', left: '50%', right: -6, height: 4, backgroundColor: '#0b8a68' }} />}<View style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.coral : done ? '#0b8a68' : '#e6e8f0' }}>{done ? <Icon n="check" size={19} color="#fff" w={3.4} /> : <T s={20} f={F.num} c={on ? '#fff' : C.mut}>{k + 1}</T>}</View></View><T s={15} f={F.bold} c={on ? C.ink : C.mut}>{t}</T></Tap>; })}</View>;

const Link = ({ title, onPress, id }) => <Tap onPress={onPress} testID={id} style={{ minHeight: 46, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' }}><T f={F.bold} c={C.coral} a="center">{title}</T></Tap>;

// My month in three numbers.
function Mine({ X, now, go }) {
  const { S } = X, key = keyOf(now).slice(0, 7), ids = X.active.filter(p => !p.g).map(p => p.id), A = attendance({ matches: S.matches, att: S.att, plan: X.plan, key, now, ids }), tb = table(S.matches.filter(m => dayOf(m.ts).startsWith(key))).filter(t => !S.players[t.id]?.g), k = tb.findIndex(t => t.id === X.me), me = X.me && A.by[X.me];
  if (!me || !(me.came.length + me.missed.length)) return null;
  return <Tap onPress={() => go('days')} scale={.98} testID="week" label="My month" style={{ borderRadius: 26, padding: 16, gap: 10, backgroundColor: C.ink }}><View style={[st.row, { justifyContent: 'space-between' }]}><T s={20} f={F.head} c="#fff">My {now.toLocaleDateString('en-IN', { month: 'long' })}</T><Icon n="right" size={20} color="#fff" /></View>
    <View style={{ flexDirection: 'row' }}>{[[me.came.length, 'days played', '#5ff0b0', 'myplayed'], [me.missed.length, 'days missed', '#ffb0a3', 'mymissed'], [k < 0 ? 0 : tb[k].w, 'games won', C.sun, 'mywon']].map(([v, l, c, id]) => <View key={l} style={{ flex: 1, alignItems: 'center' }}><CountUp v={v} s={42} f={F.num} c={c} testID={id} /><T s={14} f={F.bold} c="#fff">{l}</T></View>)}</View></Tap>;
}

export default function Home({ go, edit, who, openPlan, openAlarm }) {
  const X = useStore(), { S, name, team, plan } = X, [now, setNow] = useState(new Date()), [force, setForce] = useState(''), [pick, setPick] = useState(null), [guest, setGuest] = useState(false), [gn, setGn] = useState(''), [over, setOver] = useState(null), [want, setWant] = useState(0);
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(t); }, []);
  const real = moment(plan, now), extraDay = force === today() || (S.live && real.phase === 'ask'), play = real.phase === 'play' || extraDay, day = extraDay && real.phase === 'ask' ? today() : real.day, left = extraDay && real.phase === 'ask' ? null : real.left;
  const att = X.att(day), members = X.active.filter(p => !p.g).map(p => p.id), here = X.hereAt(day), hereIds = Object.keys(here).sort((a, b) => here[a] - here[b]), L = S.live, few = X.active.length < 2;
  const from = plan && !extraDay ? +at(day, plan.start) - 3 * 36e5 : 0, games = S.matches.filter(m => from ? m.ts >= from : dayOf(m.ts) === day), done = inRange(S.matches, 'today'), top = table(done).find(x => !S.players[x.id]?.g);
  // A game that nobody closed: ask about it for a while, then let it go if no points were counted.
  const mins = L ? (now - L.start) / 6e4 : 0, old = mins > 45, gone = mins > 360 && !L.cup && !L.games.join('');
  useEffect(() => { if (gone) X.setLive(null); }, [gone]);
  const yes = X.active.filter(p => att[p.id]?.c === true).map(p => p.id), mine = X.me ? att[X.me] : null, kind = p => att[p]?.c === true ? 'yes' : att[p]?.c === false ? 'no' : 'ask', order = { yes: 0, ask: 1, no: 2 };
  const next = play && !L ? nextGame({ here, games, r: X.R.r, rot: plan?.rot }) : null, open = members.filter(p => kind(p) === 'ask');
  useEffect(() => setWant(0), [L?.id, games.length]);
  const step = want === 1 || (want === 2 && next && !L) ? want : L ? 3 : next && (games.length || next.a.length === 2) ? 2 : 1;
  const arrive = p => { const on = !!here[p]; setWant(1); X.mark(day, p, { h: on ? null : Date.now() }); };
  const begin = () => { const late = plan && !extraDay && !games.length ? Math.round((Date.now() - at(day, plan.start)) / 6e4) : 0; X.setLive({ id: uid(), start: Date.now(), a: next.a, b: next.b, target: 21, best: 1, first: 'A', games: [''] }); setNow(new Date()); burst('Play!'); if (late > 0) X.toast(`Started ${late} min late`); };
  const saved = (a, b) => { const g = over, stale = g.id && Date.now() - g.start > 45 * 6e4, win = a > b ? 'A' : 'B'; if (!stale) X.cameMany(day, [...g.a, ...g.b]); X.putMatch({ id: g.id ?? uid(), ts: stale ? g.start + 15 * 6e4 : Date.now(), ...(g.id && g.start ? { st: g.start } : {}), a: g.a, b: g.b, target: g.target, ...(g.cup ? { cup: g.cup, fx: g.fx } : {}), games: [{ a, b }] }); if (g.id) X.setLive(null); setOver(null); cheer({ ids: win === 'A' ? g.a : g.b, side: win, score: a + b === 1 ? '' : a > b ? `${a}–${b}` : `${b}–${a}` }); if (g.cup) go('cup'); };
  const change = () => { X.setting({ dbl: next ? next.a.length === 2 : true, best: 1, sel: next ? [...next.a, ...next.b] : hereIds.slice(0, 4) }); go('setup'); };
  const remind = () => Share.share({ message: `Badminton ${dayName(day).toLowerCase()} at ${clock(plan.start)}${plan.place ? ', ' + plan.place : ''}.\nComing: ${yes.length ? yes.map(name).join(', ') : 'nobody yet'}${open.length ? `\nPlease answer: ${open.map(name).join(', ')}` : ''}` }).catch(() => X.toast('Sharing is not available here.'));
  const cupOn = X.cups.find(c => !c.off && now - c.ts < 3 * 864e5 && cupState(c, S.matches).winner === null);
  const two = (a, b) => <View style={{ flexDirection: 'row', gap: 10 }}>{a}{b}</View>, ring = plan ? nextAlarm(X) : undefined, bell = plan ? (S.set.wakeOn && ring ? alarmText(ring).split(', ')[1] : '') : undefined, my = X.me ? name(X.me) : '';
  const hero = { now, name: my, bell, onBell: openAlarm };

  let head, body;
  if (few) { head = <Hero {...hero} bell={undefined} big="Who plays with you?" sub={X.owner ? 'Add the names of your friends.' : `Ask ${X.boss} to add everyone’s names.`}>{X.owner && <Btn kind="white" title="Add names" onPress={() => go('group')} testID="startm" />}</Hero>;
    body = <><Court X={X} a={[X.active[0]?.id ?? null, null]} b={[null, null]} onEmpty={() => go('group')} onPress={() => go('group')} />{X.gid && <Btn icon="share" title="Invite friends with the group code" onPress={() => go('group')} />}</>; }
  else if (!play) {
    const t = `${dayName(day)}, ${clock(plan.start)}${plan.place ? ', ' + plan.place : ''}`;
    head = !X.me ? <Hero {...hero} big="Who is coming?" sub={t} /> : mine?.c === true ? <Hero {...hero} big="You are coming" sub={t}><Btn kind="white" title="Change to No" onPress={() => answer(X, day, false)} testID="no" /></Hero>
      : mine?.c === false ? <Hero {...hero} big="You are not coming" sub={t}><Btn kind="white" title="Change to Yes" onPress={() => answer(X, day, true)} testID="yes" /></Hero>
      : <Hero {...hero} big="Are you coming?" sub={t}>{two(<Btn kind="white" icon="check" outer={{ flex: 1 }} title="Yes" onPress={() => answer(X, day, true)} testID="yes" style={{ minHeight: 62 }} />, <Btn icon="close" outer={{ flex: 1 }} title="No" onPress={() => answer(X, day, false)} testID="no" style={{ minHeight: 62 }} />)}</Hero>;
    const all = [...yes, ...members.filter(p => !yes.includes(p))].sort((a, b) => order[kind(a)] - order[kind(b)]), s = [...Array(4)].map((_, k) => yes[k] ?? null);
    body = <><View style={{ gap: 12 }}><H>{yes.length ? `${yes.length} coming` : 'Nobody has said yes yet'}</H><View /><T c={C.mut} testID="count" style={{ marginTop: -8 }}>{yes.length >= 4 ? 'Enough players for a game.' : `${plural(4 - yes.length, 'more player')} needed.`}</T>
        <Court X={X} a={[s[0], s[1]]} b={[s[2], s[3]]} onPress={setPick} /></View>
      <People X={X} id="face" onPress={setPick} list={all.map(p => [p, kind(p), { yes: 'Coming', no: 'Not coming', ask: 'No answer' }[kind(p)]])} />
      {two(<Btn outer={{ flex: 1 }} icon="share" title="Ask the group" onPress={remind} testID="remind" />, <Btn outer={{ flex: 1 }} icon="play" title="Play now" onPress={() => setForce(today())} testID="playnow" />)}</>;
  } else {
    const before = !extraDay && real.wait > 0, lost = plan && !extraDay && !before && !games.length && !L ? Math.floor((now - at(day, plan.start)) / 6e4) : 0, counting = L && L.games.join('') !== '', on = L && liveState(L).g, busy = L ? [...L.a, ...L.b] : [], sit = L ? hereIds.filter(p => !busy.includes(p)) : next ? next.wait : [];
    const say = step === 1 ? ['Who has come?', 'Tap each person when they reach the court.'] : step === 2 ? [games.length ? 'Next game' : 'Ready to play!', 'Tap “Start game” when you begin.'] : old ? ['Did this game end?', `It started at ${clock(new Date(L.start).toTimeString().slice(0, 5))}. Tap the team that won.`] : ['Game is on', 'When it ends, tap the team that won.'];
    head = <Hero {...hero} big={say[0]} sub={left === null ? '' : before ? `Starts in ${dur(real.wait)}` : lost > 0 && step < 3 ? `${lost} min late already` : `${dur(left)} left`} />;
    const came = X.active.filter(p => !p.g || here[p.id]).map(p => p.id).sort((a, b) => !!S.players[a].g - !!S.players[b].g || order[kind(a)] - order[kind(b)] || name(a).localeCompare(name(b))), hm = t => { const d = new Date(t); return clock(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`); };
    body = <><Steps at={step} lock={k => k === step || (k === 3 && !L) || (k === 2 && (!next || !!L))} onPress={k => setWant(k === 3 ? 0 : k)} />
      <T s={17} c={C.mut} a="center" testID="tell" style={{ marginTop: -10 }}>{say[1]}</T>
      {step === 1 ? <><People X={X} id="face" onPress={arrive} list={came.map(p => [p, here[p] ? 'yes' : 'ask', here[p] ? `Came ${hm(here[p])}` : 'Not come yet'])} extra={<Tap onPress={() => setGuest(true)} testID="guest" label="Add a guest" outer={{ width: '33.333%', padding: 5 }} style={{ alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 24, minHeight: 124, borderWidth: 2.5, borderStyle: 'dashed', borderColor: '#c9cddb' }}><Icon n="plus" size={30} color={C.coral} w={3} /><T s={16} f={F.bold} c={C.coral}>Guest</T></Tap>} />
          <Btn kind="go" title={L ? 'Back to the game' : hereIds.length < 2 ? 'Tap at least 2 players' : 'Next'} disabled={!L && hereIds.length < 2} onPress={() => setWant(L ? 0 : 2)} testID="next" style={{ minHeight: 62 }} />
          {!L && !games.length && S.set.warm !== new Date().toDateString() && <Link title="Do a 5-minute warm-up" onPress={() => go('warmup')} id="warm" />}</>
        : step === 2 ? <><Court X={X} a={next.a} b={next.b} bench={sit} note="Playing next time" /><Btn kind="go" icon="play" title="Start game" onPress={begin} testID="start" style={{ minHeight: 66 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: -10 }}><Link title="Change players" onPress={change} id="change" /><Link title="Game over? Write score" onPress={() => setOver({ a: next.a, b: next.b, target: 21 })} id="enter" /></View></>
        : <><Court X={X} a={L.a} b={L.b} bench={sit} note="Playing next time" live={!old} score={counting ? { A: on.A, B: on.B } : null} />{L.best === 3 ? <Btn kind="go" icon="edit" title="Write score" onPress={() => go('live')} testID="over" style={{ minHeight: 66 }} /> : <View style={{ gap: 10 }}><T s={26} f={F.head} a="center">Who won?</T><View style={{ flexDirection: 'row', gap: 10 }}>{['A', 'B'].map(s => { const ids = s === 'A' ? L.a : L.b; return <Tap key={s} testID={'won' + s} label={team(ids) + ' won'} outer={{ flex: 1 }} onPress={() => setOver({ ...L, w: s })} style={{ backgroundColor: C[s][1], borderRadius: 24, paddingVertical: 14, paddingHorizontal: 8, alignItems: 'center', gap: 8, minHeight: 118 }}><Faces ids={ids} players={S.players} size={48} /><T s={17} f={F.bold} c="#fff" a="center" numberOfLines={2}>{team(ids)}</T></Tap>; })}</View></View>}
          <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: -10 }}><Link title={counting ? 'Continue counting' : 'Count every point'} onPress={() => go('live')} id="resume" /><Link title="Cancel this game" id="cancel" onPress={() => { const k = L; X.setLive(null); X.toast('Game cancelled', () => X.change(() => ({ live: k }))); }} /></View></>}
      {extraDay && !L && real.phase === 'ask' && <Btn title="Finish for today" onPress={() => setForce('')} testID="finish" />}</>;
  }
  const cameToday = Object.keys(X.hereAt(today())), noted = !play && !few && cameToday.length > 1 && !done.length && S.set.skip !== today();
  return <Page top={head}>{!S.set.help && !play && !few && <Card bg="#e6efff" style={[st.row, { gap: 8 }]}><Tap testID="help" onPress={() => go('help')} outer={{ flex: 1 }} style={[st.row, { gap: 12 }]}><Icon n="play" size={26} color={C.blue} w={2.4} /><View style={{ flex: 1 }}><T s={18} f={F.bold}>See how the app works</T><T s={15} c={C.mut}>5 easy steps</T></View></Tap><Tap testID="nohelp" label="Close" onPress={() => X.setting({ help: true })} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Icon n="close" size={18} color={C.mut} /></Tap></Card>}{!plan && !few && X.owner && <Card bg="#e6efff" style={[st.row, { gap: 12 }]}><View style={{ flex: 1 }}><T s={20} f={F.head}>When do you play?</T><T s={15}>Set the time to get an alarm.</T></View><Btn kind="blue" title="Set time" onPress={openPlan} testID="setplan" /></Card>}
    {X.gid && <NearCard go={go} />}
    {cupOn && !few && <Tap onPress={() => go('cup')} scale={.98} testID="cupcard"><Card bg={C.sun} style={[st.row, { gap: 14 }]}><Trophy size={46} /><View style={{ flex: 1 }}><T s={20} f={F.head} numberOfLines={1}>{cupOn.name}</T><T s={15}>{(q => `${q.done} of ${q.total} games done`)(cupState(cupOn, S.matches))}</T></View><Icon n="right" size={20} /></Card></Tap>}
    {noted && <Card bg={C.sunL} style={{ gap: 12 }}><View><T s={22} f={F.head}>You played today. Who won?</T><T s={15}>{`${plural(cameToday.length, 'player')} came, but no score is written yet.`}</T></View>{two(<Btn kind="go" outer={{ flex: 1.4 }} title="Add scores" testID="addtoday" onPress={() => { X.setting({ sel: [] }); go('add'); }} />, <Btn kind="white" outer={{ flex: 1 }} title="Not now" testID="skiptoday" onPress={() => X.setting({ skip: today() })} />)}</Card>}
    {body}
    {done.length > 0 && <View style={{ gap: 12 }}><H right={<Tap onPress={() => go('history')} style={{ padding: 10, marginRight: -10 }}><T f={F.bold} c={C.coral}>See all</T></Tap>}>Today’s games</H><View />
      {top && <Tap onPress={() => who(top.id)} scale={.98} testID="top"><Card bg={C.sunL} style={[st.row, { gap: 14 }]}><View style={{ alignItems: 'center' }}><Crown size={28} /><Avatar p={S.players[top.id]} size={52} ring={C.sun} /></View><View style={{ flex: 1 }}><T s={15} f={F.bold} c="#7a4300">Best player today</T><T s={30} f={F.num} numberOfLines={1} adjustsFontSizeToFit>{name(top.id)}</T></View><T s={18} f={F.bold}>Won {top.w} of {top.n}</T></Card></Tap>}
      {done.slice(-3).reverse().map((m, k) => <Rise key={m.id} n={k}><MatchCard m={m} onPress={() => edit(m)} /></Rise>)}
      <Btn icon="share" title="Share today’s result" onPress={() => shareResult(X)} testID="sharetoday" /></View>}
    {!few && !play && <Mine X={X} now={now} go={go} />}
    <Sheet open={!!over} onClose={() => setOver(null)}>{over && <Score a={over.a} b={over.b} target={over.target} side={over.w} quick={!over.cup} onSave={saved} />}</Sheet>
    <Sheet open={!!pick} onClose={() => setPick(null)}>{pick && <><View style={[st.row, { gap: 14 }]}><Avatar p={S.players[pick]} size={56} /><T s={30} f={F.head} style={{ flex: 1 }}>{pick === X.me ? 'Are you' : `Is ${name(pick)}`} coming?</T></View>{two(<Btn kind="go" icon="check" outer={{ flex: 1 }} title="Yes" testID="setyes" onPress={() => { pick === X.me ? answer(X, day, true) : X.mark(day, pick, { c: true }); setPick(null); }} />, <Btn icon="close" outer={{ flex: 1 }} title="No" testID="setno" onPress={() => { pick === X.me ? answer(X, day, false) : X.mark(day, pick, { c: false }); setPick(null); }} />)}</>}</Sheet>
    <Sheet open={guest} onClose={() => setGuest(false)}><T s={30} f={F.head}>Add a guest</T><T c={C.mut}>A guest plays today only.</T><View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Input value={gn} onChangeText={setGn} testID="gn" accessibilityLabel="Guest name" autoCapitalize="words" maxLength={60} /></View><Btn kind="go" title="Add" testID="gadd" onPress={() => { if (addNames(X, gn, true, day)) { setWant(1); setGn(''); setGuest(false); } }} /></View>
      {X.active.some(p => p.g && !here[p.id]) && <View style={{ gap: 8 }}><T f={F.bold}>Came before</T><People X={X} id="old" list={X.active.filter(p => p.g && !here[p.id]).map(p => [p.id, 'ask', 'Guest'])} onPress={p => { arrive(p); setGuest(false); }} /></View>}</Sheet>
  </Page>;
}
