import { Share } from 'react-native';
import { RANGES, inRange, longToday, plural } from './store';
import { noPts, table, winner } from './rules';

// The result as a WhatsApp message.
export function shareResult(X, r = 'today') {
  const { S, name, team } = X, ms = inRange(S.matches, r), tb = table(ms).filter(t => !S.players[t.id]?.g); if (!ms.length) return;
  const line = m => { const w = winner(m), [a, b] = w === 'A' ? [m.a, m.b] : [m.b, m.a]; return `${team(a)} beat ${team(b)}${noPts(m) ? '' : ' ' + m.games.map(g => w === 'A' ? `${g.a}–${g.b}` : `${g.b}–${g.a}`).join(', ')}`; };
  Share.share({ message: [`*Badminton, ${r === 'today' ? longToday() : RANGES.find(k => k[0] === r)[1].toLowerCase()}*`, `${plural(ms.length, 'game')} played`, ...(tb.length ? ['', `Best player: *${name(tb[0].id)}* (won ${tb[0].w} of ${tb[0].n})`, '', ...tb.map((t, i) => `${i + 1}. ${name(t.id)}: ${t.w} won, ${t.n - t.w} lost`)] : []), ...(r === 'today' ? ['', ...ms.map(line)] : [])].join('\n') }).catch(() => X.toast('Sharing is not available here.'));
}
