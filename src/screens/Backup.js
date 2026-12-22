import React, { useState } from 'react';
import { Share } from 'react-native';
import { C, F } from '../theme';
import { cleanExtra, cleanMatch, cleanPlayer } from '../clean';
import { Btn, Input, Sheet, T } from '../ui';
import { plural, useStore } from '../store';

export function readBackup(text) {
  const d = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
  if (d.app !== 'daily-badminton' || typeof d.players !== 'object' || !Array.isArray(d.matches)) throw 0;
  const players = Object.fromEntries(Object.entries(d.players).map(([k, p]) => { const q = cleanPlayer(p); if (q) delete q.u; return [k, q]; }).filter(x => x[1]));
  const extra = Object.fromEntries(Object.entries(d.extra && typeof d.extra === 'object' ? d.extra : {}).map(([k, x]) => [k, cleanExtra(x)]).filter(x => x[1]));
  return { players, extra, matches: d.matches.map(cleanMatch).filter(m => m && [...m.a, ...m.b].every(i => players[i])) };
}
export default function Backup({ open, onClose }) {
  const X = useStore(), { S } = X, [v, setV] = useState(''), [er, setE] = useState('');
  const out = () => Share.share({ message: JSON.stringify({ app: 'daily-badminton', players: S.players, matches: S.matches, extra: S.extra }) }).catch(() => X.toast('Sharing is not available here.'));
  const add = () => { let d; try { d = readBackup(v); } catch { return setE('This copy is not complete. Copy the whole message, from the first { to the last }.'); }
    const have = new Set(S.matches.map(m => m.id)), fresh = d.matches.filter(m => !have.has(m.id));
    X.change(s => ({ players: { ...d.players, ...s.players }, extra: { ...d.extra, ...s.extra }, matches: [...s.matches, ...fresh].sort((a, b) => a.ts - b.ts) })); setV(''); setE(''); onClose(); X.toast(`${plural(fresh.length, 'game')} added`); };
  return <Sheet open={open} onClose={onClose}><T s={30} f={F.head}>Keep a copy</T><T c={C.mut}>{X.gid ? 'Your scores are already safe online. You can also send a copy to yourself.' : 'Your scores are only on this phone. Send yourself a copy sometimes, on WhatsApp or email.'}</T><Btn kind="go" icon="share" title="Send me a copy" onPress={out} />
    {X.owner && <><T s={22} f={F.head}>Bring scores back</T><T c={C.mut}>Paste a copy here. Games you already have are kept.</T><Input testID="paste" multiline value={v} onChangeText={setV} accessibilityLabel="Copied text" placeholder="Paste here" style={{ minHeight: 100, maxHeight: 160, textAlignVertical: 'top' }} />{!!er && <T f={F.bold} c={C.coral}>{er}</T>}<Btn title="Add these games" disabled={!v.trim()} onPress={add} testID="restore" /></>}</Sheet>;
}
