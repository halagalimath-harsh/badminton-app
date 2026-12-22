import React, { useEffect, useState } from 'react';
import { Share, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '../theme';
import { Crown, Icon, Player, Trophy } from '../art';
import { Avatar, Btn, Card, Faces, H, Input, Page, Sheet, T, Tap, st } from '../ui';
import { addNames, dayOf, inRange, plural, today, uid, useStore } from '../store';
import { useCloud } from '../cloud';
import { liveState, table } from '../rules';
import { addMin, at, clock, fitTarget, keyOf, moment, nextGame, span } from '../plan';
import { allowed, canClock, clockAlarm } from '../alarm';
import MatchCard from '../MatchCard';
import Score from './Score';
import { cupState } from '../cup';
import { NearCard } from './Nearby';

const dayName = d => { const n = new Date(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1); return d === keyOf(n) ? 'Today' : d === keyOf(t) ? 'Tomorrow' : at(d, '12:00').toLocaleDateString('en-IN', { weekday: 'long' }); };
const dur = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
export async function answer(X, day, yes) {
  X.mark(day, X.me, { c: yes }); if (!yes) return X.toast('Okay. Your group can see that.');
  const { wake, wakeOn, clockDay } = X.S.set, t = X.plan && clock(addMin(X.plan.start, -wake)); if (!X.plan || !wakeOn) return X.toast('See you there!');
  const ok = await allowed(true), soon = +at(day, X.plan.start, -wake) - Date.now();
  if (canClock && soon > 0 && soon < 864e5 && clockDay !== day) { X.setting({ clockDay: day }); if (await clockAlarm(X.plan, wake)) return X.toast(`Alarm set for ${t}`); }
  X.toast(ok && soon > 0 ? `Alarm set for ${t}` : 'See you there!');
}

function Hero({ sub, big, children, pic }) {
  const { group } = useCloud(), i = useSafeAreaInsets(), w = Math.min(useWindowDimensions().width, 640), art = w * .38;
  return <View style={{ backgroundColor: C.hero, borderBottomLeftRadius: 36, borderBottomRightRadius: 36, overflow: 'hidden', paddingTop: i.top + 16, paddingHorizontal: 20, paddingBottom: 22, gap: 16 }}>
    <View style={{ position: 'absolute', right: -w * .16, top: i.top - 6, width: w * .66, height: w * .66, borderRadius: w, backgroundColor: C.heroL }} />{pic && <Player size={art} cheer={pic === 'cheer'} style={{ position: 'absolute', right: 6, top: i.top + 10 }} />}
    <View style={{ width: pic ? '62%' : '100%', minHeight: pic ? art * 1.12 : 0, gap: 4 }}><T s={15} f={F.bold} c="#fff" numberOfLines={1}>{group?.name ?? 'Daily Badminton'}</T><View style={{ flex: 1, justifyContent: 'center', gap: 4 }}><T s={Math.min(44, w * .112)} f={F.num} c="#fff" testID="big">{big}</T>{!!sub && <T s={16} f={F.bold} c="#fff" testID="sub">{sub}</T>}</View></View>{children}</View>;
}

function People({ title, ids, X, onPress, dim, extra }) {
  return (ids.length > 0 || extra) && <View style={{ gap: 10 }}><T f={F.bold} c={dim ? C.mut : C.ink}>{title}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, rowGap: 14 }}>{ids.map(i => <Tap key={i} testID="face" label={X.name(i)} onPress={() => onPress(i)} style={{ alignItems: 'center', width: 62, gap: 3 }}><View style={{ opacity: dim ? .4 : 1 }}><Avatar p={X.S.players[i]} size={50} ring={dim ? C.line : '#20b486'} /></View><T s={14} f={F.bold} c={dim ? C.mut : C.ink} numberOfLines={1}>{i === X.me ? 'You' : X.name(i)}</T></Tap>)}{extra}</View></View>;
}

export default function Home({ go, edit, who, openPlan }) {
  const X = useStore(), { S, name, team, plan } = X, [now, setNow] = useState(new Date()), [force, setForce] = useState(''), [pick, setPick] = useState(null), [guest, setGuest] = useState(false), [gn, setGn] = useState(''), [over, setOver] = useState(false);
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(t); }, []);
  const real = moment(plan, now), extraDay = force === today() || (S.live && real.phase === 'ask'), play = real.phase === 'play' || extraDay, day = extraDay && real.phase === 'ask' ? today() : real.day, left = extraDay && real.phase === 'ask' ? null : real.left;
  const att = X.att(day), members = X.active.filter(p => !p.g).map(p => p.id), here = X.hereAt(day), hereIds = Object.keys(here).sort((a, b) => here[a] - here[b]), L = S.live, few = X.active.length < 2;
  const from = plan && !extraDay ? +at(day, plan.start) - 3 * 36e5 : 0, games = S.matches.filter(m => from ? m.ts >= from : dayOf(m.ts) === day), done = inRange(S.matches, 'today'), top = table(done).find(x => !S.players[x.id]?.g);
  const yes = X.active.filter(p => att[p.id]?.c === true).map(p => p.id), no = members.filter(p => att[p]?.c === false), open = members.filter(p => (att[p]?.c ?? null) === null), mine = X.me ? att[X.me] : null;
  const next = play && !L ? nextGame({ here, games, r: X.R.r, rot: plan?.rot }) : null, target = fitTarget(plan?.target ?? S.set.target, left);
  const arrive = p => X.mark(day, p, { h: here[p] ? null : Date.now() });
  const start = () => { if (S.live) return go('live'); X.setLive({ id: uid(), start: Date.now(), a: next.a, b: next.b, target, best: 1, first: 'A', games: [''] }); setNow(new Date()); };
  const finish = (a, b) => { X.putMatch({ id: L.id, ts: Date.now(), a: L.a, b: L.b, target: L.target, ...(L.cup ? { cup: L.cup, fx: L.fx } : {}), games: [{ a, b }] }); X.setLive(null); setOver(false); if (L.cup) go('cup'); X.toast('Match saved'); };
  const change = () => { X.setting({ dbl: next.a.length === 2, target, best: 1, sel: [...next.a, ...next.b] }); go('setup'); };
  const share = t => Share.share({ message: t }).catch(() => X.toast('Sharing is not available here.'));
  const remind = () => share(`Badminton ${dayName(day).toLowerCase()} at ${clock(plan.start)}${plan.place ? ', ' + plan.place : ''}.\nComing: ${yes.length ? yes.map(name).join(', ') : 'nobody yet'}${open.length ? `\nPlease answer: ${open.map(name).join(', ')}` : ''}`);
  const cupOn = X.cups.find(c => !c.off && now - c.ts < 3 * 864e5 && cupState(c, S.matches).winner === null), short = play ? hereIds.length + yes.filter(p => !here[p]).length : yes.length;
  const two = (a, b) => <View style={{ flexDirection: 'row', gap: 10 }}>{a}{b}</View>;

  let hero, body;
  if (few) { hero = <Hero pic big="Add the people you play with" sub="It takes one minute"><Btn kind="white" title="Add players" onPress={() => go('players')} testID="startm" /></Hero>; body = X.gid ? <Card style={{ gap: 10 }}><T s={22} f={F.head}>Friends can join from their own phone</T><T s={15} c={C.mut}>Add their names first. Then send the invite code, and each friend picks their name.</T><Btn kind="blue" title="See the invite code" onPress={() => go('me')} /></Card> : null; }
  else if (!play) {
    const at6 = `${dayName(day)}, ${clock(plan.start)}`;
    hero = !X.me ? <Hero pic big={at6} sub="Tap each player who is coming" /> : mine?.c === true ? <Hero pic="cheer" big={`See you ${dayName(day).toLowerCase()}`} sub={`${clock(plan.start)}${S.set.wakeOn ? `. Alarm at ${clock(addMin(plan.start, -S.set.wake))}` : ''}`}><Btn kind="white" title="I can’t come any more" onPress={() => { answer(X, day, false); if (canClock && S.set.clockDay === day) X.toast('Also switch off the alarm in your Clock app.'); }} testID="no" /></Hero>
      : <Hero pic big={mine?.c === false ? 'You’re not coming' : 'Are you coming?'} sub={at6}>{mine?.c === false ? <Btn kind="white" title="I can come after all" onPress={() => answer(X, day, true)} testID="yes" /> : two(<Btn kind="white" outer={{ flex: 1.3 }} title="Yes, I’m coming" onPress={() => answer(X, day, true)} testID="yes" />, <Btn kind="dark" outer={{ flex: 1 }} title="Not this time" onPress={() => answer(X, day, false)} testID="no" />)}</Hero>;
    body = <><Card bg={yes.length >= 4 ? '#dff7ec' : C.sunL} style={{ gap: 4 }}><T s={22} f={F.head} testID="count">{yes.length} of {Math.max(members.length, yes.length)} coming</T><T s={15}>{yes.length >= 4 ? 'Enough for doubles.' : `${plural(4 - yes.length, 'more player')} needed for doubles.`}</T></Card>
      <People X={X} title="Coming" ids={yes} onPress={setPick} /><People X={X} title="No answer yet" ids={open} onPress={setPick} dim /><People X={X} title="Not coming" ids={no} onPress={setPick} dim />
      {two(<Btn outer={{ flex: 1 }} icon="share" title="Tell the group" onPress={remind} />, <Btn outer={{ flex: 1 }} title="Play now" onPress={() => setForce(today())} testID="playnow" />)}</>;
  } else {
    const before = !extraDay && real.wait > 0, on = L && liveState(L).g;
    const big = left === null ? (hereIds.length ? 'Game on' : 'Who is here?') : before ? `Starts in ${dur(real.wait)}` : `${dur(left)} left`;
    hero = <Hero big={big} sub={plan && !extraDay ? `${clock(plan.start)} to ${clock(plan.end)}${plan.place ? ', ' + plan.place : ''}` : ''}>
      {left !== null && !before && <View style={{ height: 10, borderRadius: 5, backgroundColor: '#ffffff55', overflow: 'hidden' }}><View style={{ height: 10, borderRadius: 5, backgroundColor: '#fff', width: `${100 * left / span(plan)}%` }} /></View>}
      {X.me && !here[X.me] && <Btn kind="white" title="I’m here" icon="check" onPress={() => arrive(X.me)} testID="imhere" />}</Hero>;
    const side = (s, ids, right) => <View style={[st.row, { backgroundColor: C[s][1], borderRadius: 20, padding: 12, gap: 12 }]}><Faces ids={ids} players={S.players} size={44} /><T s={19} f={F.bold} c="#fff" style={{ flex: 1 }} numberOfLines={2}>{team(ids)}</T>{right !== undefined && <T s={44} f={F.num} c="#fff">{right}</T>}</View>;
    const sit = L ? hereIds.filter(p => ![...L.a, ...L.b].includes(p)) : [], late = yes.filter(p => !here[p]), other = X.active.map(p => p.id).filter(p => !here[p] && !late.includes(p) && !S.players[p].g);
    body = <>
      {L ? <View style={{ gap: 8 }}><H right={<T f={F.bold} c={C.mut} testID="mins">{Math.max(0, Math.round((+now - L.start) / 6e4))} min</T>}>Playing now</H><View />{side('A', L.a, L.games.join('') ? on.A : undefined)}{side('B', L.b, L.games.join('') ? on.B : undefined)}
          <Btn kind="go" title="Game over: enter score" onPress={() => L.best === 3 ? go('live') : setOver(true)} testID="over" /><Btn title={L.games.join('') ? 'Open live score' : sit.length ? `Count points live (${name(sit.at(-1))})` : 'Count points live'} onPress={() => go('live')} testID="resume" />
          <T s={15} c={C.mut} a="center">Counting live is optional. The final score is enough.</T></View>
        : next ? <View style={{ gap: 8 }}><H right={<Tap onPress={change} testID="change" style={{ padding: 10, marginRight: -10 }}><T f={F.bold} c={C.coral}>Change</T></Tap>}>{games.length ? 'Next game' : 'First game'}</H><View />{side('A', next.a)}{side('B', next.b)}
          <Btn kind="go" title={`Start game, to ${target}`} onPress={start} testID="start" />
          <T s={15} c={C.mut} a="center" testID="keeper">{next.wait.length ? `Waiting: ${next.wait.map(name).join(', ')}` : 'Just play. Enter the score when you finish.'}</T>{left !== null && left <= 12 && !before && <T s={15} f={F.bold} c={C.coral} a="center">{left <= 6 ? 'Time is nearly over.' : 'This is the last short game.'}</T>}</View>
          : <Card bg={C.sunL}><T s={22} f={F.head}>{hereIds.length ? 'Waiting for one more player' : 'Tap each player who has arrived'}</T><T s={15}>The app then says who plays first.</T></Card>}
      <People X={X} title={`Here (${hereIds.length})`} ids={hereIds} onPress={arrive} extra={<Tap onPress={() => setGuest(true)} testID="guest" label="Add a guest" style={{ alignItems: 'center', width: 62, gap: 3 }}><View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><Icon n="plus" color={C.coral} /></View><T s={14} f={F.bold} c={C.coral}>Guest</T></Tap>} />
      <People X={X} title="On the way" ids={late} onPress={arrive} dim /><People X={X} title="Not here" ids={other} onPress={arrive} dim />
      {!L && !games.length && S.set.warm !== new Date().toDateString() && <Btn title="5-minute warm-up" icon="run" onPress={() => go('warmup')} testID="warm" />}
      {extraDay && !L && real.phase === 'ask' && <Btn title="Finish playing" onPress={() => setForce('')} testID="finish" />}</>;
  }
  return <Page top={hero}>{!plan && !few && <Card bg="#e6efff" style={[st.row, { gap: 12 }]}><View style={{ flex: 1 }}><T s={20} f={F.head}>When do you play?</T><T s={15}>Set your time to get reminders and a countdown.</T></View><Btn kind="blue" title="Set time" onPress={openPlan} testID="setplan" /></Card>}
    {cupOn && !few && <Tap onPress={() => go('cup')} scale={.98} testID="cupcard"><Card bg={C.sun} style={[st.row, { gap: 14 }]}><Trophy size={46} /><View style={{ flex: 1 }}><T s={20} f={F.head} numberOfLines={1}>{cupOn.name}</T><T s={15}>{(q => `${q.done} of ${q.total} games played`)(cupState(cupOn, S.matches))}</T></View><Icon n="right" size={20} /></Card></Tap>}
    {X.gid && !few && <NearCard short={plan && short < 4 && !extraDay} go={go} />}
    {body}
    {play && !L && !cupOn && new Date().getDay() === 0 && X.active.length > 3 && <Btn icon="star" title="Start a tournament" onPress={() => go('cup')} testID="suncup" />}
    {done.length > 0 && !L && <View style={{ gap: 12 }}><H right={<Tap onPress={() => go('history')} style={{ padding: 10, marginRight: -10 }}><T f={F.bold} c={C.coral}>All matches</T></Tap>}>Today’s result</H><View />
      {top && <Tap onPress={() => who(top.id)} scale={.98} testID="top"><Card bg={C.ink} style={[st.row, { gap: 14 }]}><View style={{ alignItems: 'center' }}><Crown size={28} /><Avatar p={S.players[top.id]} size={52} ring={C.sun} /></View><View style={{ flex: 1 }}><T s={15} f={F.bold} c={C.sun}>Top performer</T><T s={32} f={F.num} c="#fff" numberOfLines={1} adjustsFontSizeToFit>{name(top.id)}</T></View><T s={18} f={F.bold} c="#fff">{top.w} of {top.n} won</T></Card></Tap>}
      {done.slice(-2).reverse().map(m => <MatchCard key={m.id} m={m} onPress={() => edit(m)} />)}</View>}
    <Sheet open={over && !!L} onClose={() => setOver(false)}>{L && <Score a={L.a} b={L.b} target={L.target} onSave={finish} />}</Sheet>
    <Sheet open={!!pick} onClose={() => setPick(null)}>{pick && <><View style={[st.row, { gap: 14 }]}><Avatar p={S.players[pick]} size={56} /><T s={30} f={F.head}>{name(pick)}</T></View>{two(<Btn kind="go" outer={{ flex: 1 }} title="Coming" testID="setyes" onPress={() => { pick === X.me ? answer(X, day, true) : X.mark(day, pick, { c: true }); setPick(null); }} />, <Btn outer={{ flex: 1 }} title="Not coming" testID="setno" onPress={() => { X.mark(day, pick, { c: false }); setPick(null); }} />)}</>}</Sheet>
    <Sheet open={guest} onClose={() => setGuest(false)}><T s={30} f={F.head}>Add a guest</T><T c={C.mut}>Guests can play today. They are not asked about other days and are not in the ranking.</T><View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Input value={gn} onChangeText={setGn} testID="gn" accessibilityLabel="Guest name" autoCapitalize="words" maxLength={60} /></View><Btn kind="go" title="Add" testID="gadd" onPress={() => { if (addNames(X, gn, true, day)) { setGn(''); setGuest(false); } }} /></View>
      {X.active.some(p => p.g && !here[p.id]) && <People X={X} title="Played before" ids={X.active.filter(p => p.g && !here[p.id]).map(p => p.id)} onPress={p => { arrive(p); setGuest(false); }} />}</Sheet>
  </Page>;
}
