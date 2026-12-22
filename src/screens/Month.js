import React, { useEffect, useState } from 'react';
import { Share, View } from 'react-native';
import { C, F, TINT } from '../theme';
import { Icon } from '../art';
import { Avatar, Btn, Card, Faces, H, T, Tap, Tile, st } from '../ui';
import { dayOf, plural, today, useStore } from '../store';
import { sb } from '../cloud';
import { monthly } from '../rules';

const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const move = (k, d) => { const [y, m] = k.split('-').map(Number), t = new Date(y, m - 1 + d, 1); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}`; };
export default function Month({ who }) {
  const X = useStore(), { S, name, team } = X, now = today().slice(0, 7), [k, setK] = useState(now), [far, setFar] = useState({});
  // Days marked "here" without a game are kept online, so ask for them.
  useEffect(() => { let on = true; setFar({}); if (X.gid && sb) sb.from('attendance').select('day,player_id').eq('group_id', X.gid).not('here_at', 'is', null).gte('day', k + '-01').lt('day', move(k, 1) + '-01').limit(1000).then(({ data }) => { if (!on || !data) return; const o = {}; for (const r of data) (o[r.player_id] ??= []).push(r.day); setFar(o); }, () => {}); return () => { on = false; }; }, [k]);
  const here = Object.fromEntries(Object.entries(far).filter(([i]) => S.players[i])), R = monthly(S.matches, k, t => dayOf(t).slice(0, 7), dayOf, here, i => !!S.players[i]?.g || !S.players[i]), title = `${NAMES[+k.slice(5) - 1]} ${k.slice(0, 4)}`;
  const best = [R.top && ['star', 'Player of the month', [R.top.id], `${name(R.top.id)} won ${R.top.w} of ${plural(R.top.n, 'match', 'matches')}`], R.up && ['run', 'Most improved', [R.up.id], `${name(R.up.id)} gained ${plural(R.up.d, 'rating point')}`], R.pair && ['pair', 'Best pair', R.pair.ids, `${team(R.pair.ids)} won ${R.pair.w} of ${R.pair.n} together`], R.att[0] && ['sun', 'Most regular', [R.att[0].id], `${name(R.att[0].id)} came on ${plural(R.att[0].n, 'day')}`]].filter(Boolean);
  const share = () => Share.share({ message: [`*Badminton report, ${title}*`, `${plural(R.days, 'day')}, ${plural(R.ms.length, 'match', 'matches')}`, '', ...best.map(b => `${b[1]}: ${b[3]}`), '', '*Days attended*', ...R.att.map(a => `${name(a.id)}: ${a.n} of ${R.days}`)].join('\n') }).catch(() => X.toast('Sharing is not available here.'));
  const arrow = (d, off) => <Tap disabled={off} onPress={() => setK(move(k, d))} label={d < 0 ? 'Month before' : 'Month after'} testID={d < 0 ? 'mprev' : 'mnext'} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}><Icon n={d < 0 ? 'back' : 'right'} size={20} /></Tap>;
  return <View style={{ gap: 22 }}><View style={[st.row, { justifyContent: 'space-between' }]}>{arrow(-1)}<T s={28} f={F.head} testID="mtitle">{title}</T>{arrow(1, k >= now)}</View>
    {!R.days ? <Card bg={C.sunL}><T a="center">Nobody played in this month.</T></Card> : <>
      <View style={{ flexDirection: 'row', gap: 10 }}><Tile v={R.days} l="Days" c={0} /><Tile v={R.ms.length} l="Matches" c={3} /><Tile v={R.points} l="Points" c={1} /></View>
      {best.map((b, i) => { const [bg, c] = TINT[i % 4]; return <Card key={b[1]} bg={bg} style={[st.row, { gap: 14 }]}><View style={{ width: 66, alignItems: 'center' }}><Faces ids={b[2]} players={S.players} size={b[2].length > 1 ? 38 : 52} /></View><View style={{ flex: 1 }}><T s={15} f={F.bold} c={c}>{b[1]}</T><T s={18} f={F.bold}>{b[3]}</T></View></Card>; })}
      {!R.up && <T s={14} c={C.mut}>“Most improved” appears when someone has played 5 matches in the month and gone up.</T>}
      <View style={{ gap: 12 }}><H>Days attended</H><View />{R.att.map(a => <Tap key={a.id} onPress={() => who(a.id)} testID="att" scale={.98} style={[st.row, { gap: 12 }]}><Avatar p={S.players[a.id]} size={38} /><View style={{ flex: 1, gap: 5 }}><View style={[st.row, { justifyContent: 'space-between' }]}><T f={F.bold} numberOfLines={1} style={{ flex: 1 }}>{name(a.id)}</T><T f={F.bold}>{a.n} of {R.days}</T></View><View style={{ height: 10, borderRadius: 5, backgroundColor: C.soft }}><View style={{ height: 10, borderRadius: 5, backgroundColor: C.blue, width: `${100 * a.n / R.days}%` }} /></View></View></Tap>)}</View>
      <Btn kind="go" icon="share" title="Share this report" onPress={share} /></>}</View>;
}
