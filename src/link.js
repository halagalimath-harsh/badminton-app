// The link in a shared message. It opens a small web page (docs/index.html), and that page opens the app.
// WhatsApp only makes https links tappable, so the message cannot point at the app directly.
export const SITE = 'https://halagalimath-harsh.github.io/badminton-app/';
const VIEWS = ['days', 'ranking', 'history', 'costs', 'cup', 'time'];
// With the group code a friend can also join. Without it the link only opens the group for people who are already in it.
export const linkTo = ({ code, gid, view, join }) => SITE + (join && code ? '#' + code : gid ? '#g-' + gid.slice(0, 8) : '') + (gid && view ? '/' + view : '');
export function readLink(url) {
  const m = /(?:^dailybadminton:\/\/open\/|#)(g-)?([a-z0-9]{8})(?:\/([a-z]+))?\/?$/i.exec(url || ''); if (!m) return null;
  return { [m[1] ? 'gid' : 'code']: m[1] ? m[2].toLowerCase() : m[2].toUpperCase(), view: VIEWS.includes(m[3]) ? m[3] : null };
}
export const linkedGroup = (l, groups) => groups?.find(g => l.code ? g.code === l.code : g.id.startsWith(l.gid)) ?? null;
